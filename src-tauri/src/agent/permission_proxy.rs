//! Permission proxy: intercepts permission requests from Claude Code and routes
//! them to the frontend, blocking the stream until the user responds.

use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

/// The action stored in a permission rule.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum PermissionAction {
    Allow,
    Deny,
}

/// A persisted rule that auto-approves or auto-denies permission requests.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PermissionRule {
    pub workspace_id: String,
    pub tool_name: String,
    /// Optional glob-style path pattern (e.g. `src/**`).
    pub pattern: Option<String>,
    pub action: PermissionAction,
}

/// A pending permission request awaiting user decision.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PendingPermission {
    pub request_id: String,
    pub agent_id: String,
    pub tool_name: String,
    pub description: String,
    pub created_at_ms: i64,
}

/// Thread-safe proxy that manages pending permission requests and auto-approve rules.
#[derive(Clone, Default)]
pub struct PermissionProxy {
    pending: Arc<Mutex<HashMap<String, PendingPermission>>>,
    rules: Arc<Mutex<Vec<PermissionRule>>>,
    /// Timeout in seconds before a pending request auto-denies. Default 300s.
    timeout_secs: u64,
}

impl PermissionProxy {
    /// Create a proxy with the default 5-minute timeout.
    pub fn new() -> Self {
        Self {
            pending: Arc::new(Mutex::new(HashMap::new())),
            rules: Arc::new(Mutex::new(Vec::new())),
            timeout_secs: 300,
        }
    }

    /// Add or replace a permission rule for a workspace.
    pub fn add_rule(&self, rule: PermissionRule) {
        let mut rules = self.rules.lock().expect("rules mutex poisoned");
        rules.retain(|r| {
            !(r.workspace_id == rule.workspace_id
                && r.tool_name == rule.tool_name
                && r.pattern == rule.pattern)
        });
        rules.push(rule);
    }

    /// Check whether an existing rule auto-resolves this request.
    /// Returns `Some(true)` for auto-allow, `Some(false)` for auto-deny, `None` for prompt user.
    pub fn check_rules(
        &self,
        workspace_id: &str,
        tool_name: &str,
        description: &str,
    ) -> Option<bool> {
        let rules = self.rules.lock().expect("rules mutex poisoned");
        for rule in rules.iter() {
            if rule.workspace_id != workspace_id || rule.tool_name != tool_name {
                continue;
            }
            // Simple substring match on pattern
            if let Some(ref pattern) = rule.pattern {
                if !description.contains(pattern.as_str()) {
                    continue;
                }
            }
            return Some(rule.action == PermissionAction::Allow);
        }
        None
    }

    /// Register a new pending permission request.
    pub fn add_pending(&self, perm: PendingPermission) {
        let mut pending = self.pending.lock().expect("pending mutex poisoned");
        pending.insert(perm.request_id.clone(), perm);
    }

    /// Resolve a pending request with the user's decision. Returns the resolved permission.
    pub fn resolve(&self, request_id: &str, approved: bool) -> Option<PendingPermission> {
        let mut pending = self.pending.lock().expect("pending mutex poisoned");
        if let Some(perm) = pending.remove(request_id) {
            log::info!(
                "Permission request {} resolved: approved={}",
                request_id,
                approved
            );
            return Some(perm);
        }
        None
    }

    /// Return all pending permissions (used for batch approval).
    pub fn list_pending(&self) -> Vec<PendingPermission> {
        let pending = self.pending.lock().expect("pending mutex poisoned");
        pending.values().cloned().collect()
    }

    /// Expire pending requests older than `timeout_secs`.
    /// Returns the IDs of expired requests.
    pub fn expire_old(&self) -> Vec<String> {
        let now_ms = chrono::Utc::now().timestamp_millis();
        let timeout_ms = (self.timeout_secs as i64) * 1000;
        let mut pending = self.pending.lock().expect("pending mutex poisoned");
        let expired: Vec<String> = pending
            .values()
            .filter(|p| now_ms - p.created_at_ms > timeout_ms)
            .map(|p| p.request_id.clone())
            .collect();
        for id in &expired {
            pending.remove(id);
        }
        expired
    }
}
