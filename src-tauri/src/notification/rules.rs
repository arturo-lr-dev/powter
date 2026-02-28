//! Notification routing rules: decides which notifications become OS alerts.

use crate::models::Notification;

/// Priority levels for notifications.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord)]
pub enum Priority {
    Low,
    Medium,
    High,
    Critical,
}

impl Priority {
    pub fn from_str(s: &str) -> Self {
        match s {
            "critical" => Self::Critical,
            "high" => Self::High,
            "medium" => Self::Medium,
            _ => Self::Low,
        }
    }
}

/// Determine whether a notification should trigger an OS-level alert.
pub fn should_send_os_notification(notification: &Notification, dnd_enabled: bool) -> bool {
    let priority = Priority::from_str(&notification.priority);

    // DND: only critical breaks through
    if dnd_enabled && priority < Priority::Critical {
        return false;
    }

    // Low/medium: never send OS notification by default
    matches!(priority, Priority::High | Priority::Critical)
}

/// Return how long (ms) before an OS notification should auto-dismiss.
/// Returns `None` for notifications that should persist.
pub fn auto_dismiss_ms(notification: &Notification) -> Option<u64> {
    match notification.priority.as_str() {
        "critical" => None, // Persist until actioned
        "high" => Some(10_000),
        "medium" => Some(5_000),
        _ => Some(3_000),
    }
}
