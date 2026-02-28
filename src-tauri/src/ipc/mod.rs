//! IPC command handlers exposed to the frontend via Tauri's invoke system.

pub mod agent_commands;
pub mod env_var_commands;
pub mod error;
pub mod notification_commands;
pub mod session_commands;
pub mod settings_commands;
pub mod workspace_commands;

/// Ping command to verify the IPC bridge is working.
#[tauri::command]
pub fn ping() -> String {
    "pong".to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_ping() {
        assert_eq!(ping(), "pong");
    }
}
