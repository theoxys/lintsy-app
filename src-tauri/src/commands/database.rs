use crate::{repository::SettingsRepository, AppState};
use serde::{Deserialize, Serialize};
use tauri::State;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Settings {
    pub id: i32,
    pub language: String,
    pub theme: String,
    pub github_pat: Option<String>,
    pub selected_llm_provider: Option<String>,
    pub onboarding_completed: bool,
    pub github_username: Option<String>,
    pub github_avatar_url: Option<String>,
    pub github_display_name: Option<String>,
}

impl From<::entity::settings::Model> for Settings {
    fn from(model: ::entity::settings::Model) -> Self {
        Self {
            id: model.id,
            language: model.language,
            theme: model.theme,
            github_pat: model.github_pat,
            selected_llm_provider: model.selected_llm_provider,
            onboarding_completed: model.onboarding_completed != 0,
            github_username: model.github_username,
            github_avatar_url: model.github_avatar_url,
            github_display_name: model.github_display_name,
        }
    }
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PartialSettings {
    pub language: Option<String>,
    pub theme: Option<String>,
    pub github_pat: Option<String>,
    pub selected_llm_provider: Option<String>,
    pub onboarding_completed: Option<bool>,
    pub github_username: Option<String>,
    pub github_avatar_url: Option<String>,
    pub github_display_name: Option<String>,
}

#[tauri::command]
pub async fn get_settings(state: State<'_, AppState>) -> Result<Settings, String> {
    let settings = SettingsRepository::get_or_create_default(&state.db)
        .await
        .map_err(|e| e.to_string())?;

    Ok(settings.into())
}

#[tauri::command]
pub async fn update_settings(
    state: State<'_, AppState>,
    updates: PartialSettings,
) -> Result<Settings, String> {
    let github_pat = updates.github_pat.map(Some);
    let selected_llm_provider = updates.selected_llm_provider.map(Some);
    let onboarding_completed = updates.onboarding_completed.map(|b| if b { 1 } else { 0 });
    let github_username = updates.github_username.map(Some);
    let github_avatar_url = updates.github_avatar_url.map(Some);
    let github_display_name = updates.github_display_name.map(Some);

    let updated = SettingsRepository::update(
        &state.db,
        1,
        updates.language,
        updates.theme,
        github_pat,
        selected_llm_provider,
        onboarding_completed,
        github_username,
        github_avatar_url,
        github_display_name,
    )
    .await
    .map_err(|e| e.to_string())?;

    Ok(updated.into())
}

// validate_github_token moved to src/commands/github.rs
