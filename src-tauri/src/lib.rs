mod commands;
mod services;
mod repository;

use sea_orm::{Database, DatabaseConnection};
use migration::{Migrator, MigratorTrait};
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
            let db_path = app
                .path()
                .app_data_dir()
                .unwrap()
                .join("lintsy.db");

            // Ensure directory exists
            if let Some(parent) = db_path.parent() {
                std::fs::create_dir_all(parent).unwrap();
            }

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
            commands::database::validate_github_token,
            commands::database::get_settings,
            commands::database::update_settings,
            commands::llm::get_llm_keys,
            commands::llm::save_llm_key,
            commands::llm::delete_llm_key,
            commands::llm::get_configured_providers,
            commands::llm::validate_api_key_format,
            commands::review_profiles::get_review_profiles,
            commands::review_profiles::get_review_profile,
            commands::review_profiles::get_default_review_profile,
            commands::review_profiles::create_review_profile,
            commands::review_profiles::update_review_profile,
            commands::review_profiles::delete_review_profile,
            commands::review_profiles::set_default_review_profile,
            commands::review_profiles::get_profile_templates,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
