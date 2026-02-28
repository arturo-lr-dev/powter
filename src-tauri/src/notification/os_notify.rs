//! OS-native notification dispatcher using `tauri-plugin-notification`.

use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

/// Send a native OS notification.
///
/// Falls back silently if the platform doesn't support notifications.
pub fn send_os_notification(app: &AppHandle, title: &str, body: &str) {
    let result = app
        .notification()
        .builder()
        .title(title)
        .body(body)
        .show();

    if let Err(e) = result {
        log::warn!("Failed to send OS notification: {e}");
    }
}
