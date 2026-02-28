mod agent;
mod ipc;
pub mod models;
mod notification;
mod settings;
pub mod storage;
pub mod workspace;

use agent::process_manager::ProcessManager;
use ipc::agent_commands::{
    get_agent_status, list_agents, pause_agent, respond_permission, resume_agent, send_message,
    set_permission_rule, spawn_agent, terminate_agent,
};
use ipc::env_var_commands::{delete_env_var, get_env_vars, set_env_var};
use ipc::notification_commands::{clear_notifications, list_notifications, mark_notification_read};
use ipc::ping;
use ipc::session_commands::{
    collapse_block, get_session, get_session_blocks, list_sessions, pin_block, search_blocks,
};
use ipc::settings_commands::{get_all_settings, get_setting, set_setting};
use ipc::workspace_commands::{
    create_workspace, delete_workspace, get_git_info, get_workspace, list_workspaces,
    read_claude_md, update_workspace, write_claude_md,
};
use tauri::Manager;
use workspace::env_vars::EncryptionKey;
use workspace::manager::ActiveWorkspace;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::new().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_shell::init())
        // updater plugin registered after release signing keys are configured
        // .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_store::Builder::new().build())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            // Initialize database
            let app_data_dir = app
                .path()
                .app_data_dir()
                .expect("failed to resolve app data dir");
            let db_pool = storage::init_db(&app_data_dir).expect("failed to initialize database");
            app.manage(db_pool);

            // Initialize encryption key for env vars
            let enc_key = EncryptionKey::load_or_generate(&app_data_dir)
                .expect("failed to load or generate encryption key");
            app.manage(enc_key);

            // Initialize active workspace tracker
            app.manage(ActiveWorkspace::new());

            // Initialize process manager for agent subprocesses (max 5 concurrent)
            app.manage(ProcessManager::new(5));

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            ping,
            // Workspace commands
            create_workspace,
            list_workspaces,
            get_workspace,
            update_workspace,
            delete_workspace,
            get_git_info,
            read_claude_md,
            write_claude_md,
            // Session & block commands
            list_sessions,
            get_session,
            get_session_blocks,
            search_blocks,
            pin_block,
            collapse_block,
            // Notification commands
            list_notifications,
            mark_notification_read,
            clear_notifications,
            // Settings commands
            get_setting,
            set_setting,
            get_all_settings,
            // Env var commands
            set_env_var,
            get_env_vars,
            delete_env_var,
            // Agent commands
            spawn_agent,
            terminate_agent,
            pause_agent,
            resume_agent,
            list_agents,
            get_agent_status,
            send_message,
            respond_permission,
            set_permission_rule,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
