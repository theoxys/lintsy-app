use serde::{Deserialize, Serialize};
use tauri::State;
use crate::{AppState, repository::SettingsRepository};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Settings {
    pub id: i32,
    pub language: String,
    pub theme: String,
    pub github_pat: Option<String>,
    pub selected_llm_provider: Option<String>,
    pub onboarding_completed: bool,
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

    let updated = SettingsRepository::update(
        &state.db,
        1,
        updates.language,
        updates.theme,
        github_pat,
        selected_llm_provider,
        onboarding_completed,
    )
    .await
    .map_err(|e| e.to_string())?;
    
    Ok(updated.into())
}

#[tauri::command]
pub async fn validate_github_token(token: String) -> Result<bool, String> {
    // Simple validation - check if token is not empty and has reasonable format
    // In production, this would make an API call to GitHub to validate
    if token.trim().is_empty() {
        return Ok(false);
    }
    
    // GitHub personal access tokens typically start with "ghp_" or "github_pat_"
    if token.starts_with("ghp_") || token.starts_with("github_pat_") {
        Ok(true)
    } else {
        // Legacy tokens without prefix are also valid
        Ok(token.len() >= 40)
    }
}
