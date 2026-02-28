//! Smart notification grouping: collapse similar notifications into one.

use crate::models::Notification;
use std::collections::HashMap;

/// A group key for collapsing similar notifications.
#[derive(Debug, Clone, PartialEq, Eq, Hash)]
struct GroupKey {
    category: String,
    workspace_id: Option<String>,
}

/// A collapsed notification group.
#[derive(Debug, Clone, serde::Serialize)]
pub struct NotificationGroup {
    pub key_category: String,
    pub workspace_id: Option<String>,
    pub count: usize,
    pub latest: Notification,
    pub all_ids: Vec<String>,
}

/// Group a list of notifications by category + workspace within a 5-second window.
pub fn group_notifications(notifications: &[Notification]) -> Vec<NotificationGroup> {
    const WINDOW_MS: i64 = 5_000;

    let mut groups: HashMap<GroupKey, NotificationGroup> = HashMap::new();

    let mut sorted = notifications.to_vec();
    sorted.sort_by_key(|n| n.created_at);

    for notif in &sorted {
        let key = GroupKey {
            category: notif.category.clone(),
            workspace_id: notif.workspace_id.clone(),
        };

        if let Some(group) = groups.get_mut(&key) {
            // Check if this notification falls within the window of the latest in the group
            if notif.created_at - group.latest.created_at <= WINDOW_MS {
                group.count += 1;
                group.all_ids.push(notif.id.clone());
                group.latest = notif.clone();
                continue;
            }
        }

        // Start a new group
        groups.insert(
            key.clone(),
            NotificationGroup {
                key_category: notif.category.clone(),
                workspace_id: notif.workspace_id.clone(),
                count: 1,
                latest: notif.clone(),
                all_ids: vec![notif.id.clone()],
            },
        );
    }

    let mut result: Vec<NotificationGroup> = groups.into_values().collect();
    result.sort_by(|a, b| b.latest.created_at.cmp(&a.latest.created_at));
    result
}
