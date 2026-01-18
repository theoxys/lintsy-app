use serde::{Deserialize, Serialize};
use tauri::State;
use crate::{AppState, repository::LlmKeysRepository};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct LLMKey {
    pub id: i32,
    pub provider: String,
    pub api_key: String,
    pub created_at: Option<String>,
}

impl From<::entity::llm_keys::Model> for LLMKey {
    fn from(model: ::entity::llm_keys::Model) -> Self {
        Self {
            id: model.id,
            provider: model.provider,
            api_key: model.api_key,
            created_at: model.created_at,
        }
    }
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct MaskedLLMKey {
    pub id: i32,
    pub provider: String,
    pub api_key_masked: String,
    pub is_configured: bool,
    pub created_at: Option<String>,
}

fn mask_api_key(key: &str) -> String {
    if key.len() <= 8 {
        return "*".repeat(key.len());
    }
    let visible_start = 4;
    let visible_end = 4;
    let start = &key[..visible_start];
    let end = &key[key.len() - visible_end..];
    let masked_middle = "*".repeat(key.len() - visible_start - visible_end);
    format!("{}{}{}", start, masked_middle, end)
}

impl From<::entity::llm_keys::Model> for MaskedLLMKey {
    fn from(model: ::entity::llm_keys::Model) -> Self {
        Self {
            id: model.id,
            provider: model.provider.clone(),
            api_key_masked: mask_api_key(&model.api_key),
            is_configured: true,
            created_at: model.created_at,
        }
    }
}

#[tauri::command]
pub async fn get_llm_keys(state: State<'_, AppState>) -> Result<Vec<MaskedLLMKey>, String> {
    let keys = LlmKeysRepository::get_all(&state.db)
        .await
        .map_err(|e| e.to_string())?;
    
    Ok(keys.into_iter().map(|k| k.into()).collect())
}

#[tauri::command]
pub async fn save_llm_key(
    state: State<'_, AppState>,
    provider: String,
    api_key: String,
) -> Result<MaskedLLMKey, String> {
    // Validate format before saving
    let is_valid = validate_api_key_format(provider.clone(), api_key.clone()).await?;
    if !is_valid {
        return Err("Invalid API key format for this provider".to_string());
    }

    let saved = LlmKeysRepository::upsert(&state.db, provider, api_key)
        .await
        .map_err(|e| e.to_string())?;
    
    Ok(saved.into())
}

#[tauri::command]
pub async fn delete_llm_key(
    state: State<'_, AppState>,
    provider: String,
) -> Result<(), String> {
    LlmKeysRepository::delete(&state.db, &provider)
        .await
        .map_err(|e| e.to_string())?;
    
    Ok(())
}

#[tauri::command]
pub async fn get_configured_providers(state: State<'_, AppState>) -> Result<Vec<String>, String> {
    LlmKeysRepository::get_configured_providers(&state.db)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn validate_api_key_format(provider: String, api_key: String) -> Result<bool, String> {
    let key = api_key.trim();
    
    if key.is_empty() {
        return Ok(false);
    }

    let is_valid = match provider.as_str() {
        "claude" => {
            // Claude: sk-ant-api03-* (starts with sk-ant-)
            key.starts_with("sk-ant-") && key.len() >= 100
        }
        "openai" => {
            // OpenAI: sk-* or sk-proj-* (starts with sk-)
            key.starts_with("sk-") && key.len() >= 40
        }
        "gemini" => {
            // Gemini: AIza* (starts with AIza)
            key.starts_with("AIza") && key.len() >= 39
        }
        "deepseek" => {
            // Deepseek: free format, just check length
            key.len() >= 20
        }
        _ => false,
    };

    Ok(is_valid)
}
