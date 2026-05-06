mod commands;
mod repository;
mod services;

use migration::{Migrator, MigratorTrait};
use sea_orm::{Database, DatabaseConnection};
use tauri::Manager;

pub struct AppState {
    pub db: DatabaseConnection,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_os::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            // Get database path
            // In development, use local file in project root for easier debugging
            // In production, use app data directory
            let db_path = if cfg!(debug_assertions) {
                // current_dir in Tauri points to src-tauri, so go up one level to project root
                std::env::current_dir()
                    .unwrap()
                    .parent()
                    .unwrap()
                    .to_path_buf()
                    .join("lintsy.db")
            } else {
                let path = app.path().app_data_dir().unwrap().join("lintsy.db");

                // Ensure directory exists (only needed for production path)
                if let Some(parent) = path.parent() {
                    std::fs::create_dir_all(parent).unwrap();
                }

                path
            };

            let db_url = format!("sqlite:{}?mode=rwc", db_path.display());

            // Connect to database and run migrations
            tauri::async_runtime::block_on(async {
                let db = Database::connect(&db_url)
                    .await
                    .expect("Failed to connect to database");

                // Run migrations
                Migrator::up(&db, None)
                    .await
                    .expect("Failed to run migrations");

                // Initialize default settings
                repository::SettingsRepository::get_or_create_default(&db)
                    .await
                    .expect("Failed to initialize default settings");

                // Initialize default review profile if needed
                repository::ReviewProfilesRepository::get_or_create_default(&db)
                    .await
                    .expect("Failed to initialize default review profile");

                Ok::<DatabaseConnection, Box<dyn std::error::Error>>(db)
            })
            .map(|db| {
                app.manage(AppState { db });
            })?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::github::validate_github_token,
            commands::github::fetch_github_user,
            commands::github::parse_github_pr_url,
            commands::github::fetch_pr_details,
            commands::github::fetch_user_review_requests,
            commands::github::fetch_pr_files,
            commands::github::fetch_pr_comments,
            commands::github::create_pr_review_comment,
            commands::github::submit_pr_review,
            commands::github::check_repo_permissions,
            commands::database::get_settings,
            commands::database::update_settings,
            commands::llm::get_llm_keys,
            commands::llm::save_llm_key,
            commands::llm::delete_llm_key,
            commands::llm::get_configured_providers,
            commands::llm::validate_api_key_format,
            commands::llm::analyze_pr_with_llm,
            commands::review_profiles::get_review_profiles,
            commands::review_profiles::get_review_profile,
            commands::review_profiles::get_default_review_profile,
            commands::review_profiles::create_review_profile,
            commands::review_profiles::update_review_profile,
            commands::review_profiles::delete_review_profile,
            commands::review_profiles::set_default_review_profile,
            commands::review_profiles::get_profile_templates,
            commands::ai_comments::get_ai_comments,
            commands::ai_comments::save_ai_comments,
            commands::ai_comments::update_ai_comment_content,
            commands::ai_comments::update_ai_comment_status,
            commands::ai_comments::delete_ai_comment,
            commands::ai_comments::delete_ai_comments_by_pr,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
