use crate::{
    repository::LlmKeysRepository,
    services::llm::{
        create_provider,
        types::{AnalysisRequest, DiffFileForLLM, LLMError, PRContext, ReviewProfileForLLM},
    },
    AppState,
};
use serde::{Deserialize, Serialize};
use tauri::State;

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
#[serde(rename_all = "camelCase")]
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
pub async fn delete_llm_key(state: State<'_, AppState>, provider: String) -> Result<(), String> {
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

// ============================================================================
// PR Analysis with LLM
// ============================================================================

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AnalyzePRRequest {
    pub provider: String,
    pub pr_title: String,
    pub pr_description: Option<String>,
    pub base_branch: String,
    pub head_branch: String,
    pub files: Vec<PRFileForAnalysis>,
    pub profile_name: String,
    pub profile_prompt: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PRFileForAnalysis {
    pub path: String,
    pub status: String,
    pub patch: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AnalyzePRResponse {
    pub comments: Vec<AICommentResponse>,
    pub input_tokens: Option<u32>,
    pub output_tokens: Option<u32>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AICommentResponse {
    pub file_path: String,
    pub line_number: i32,
    pub content: String,
    pub category: String,
}

#[tauri::command]
pub async fn analyze_pr_with_llm(
    state: State<'_, AppState>,
    request: AnalyzePRRequest,
) -> Result<AnalyzePRResponse, String> {
    // Get API key for the provider
    let key = LlmKeysRepository::get_by_provider(&state.db, &request.provider)
        .await
        .map_err(|e| e.to_string())?
        .ok_or_else(|| format!("No API key configured for provider: {}", request.provider))?;

    // Create provider instance
    let service = create_provider(&request.provider, key.api_key)?;

    // Build analysis request
    let analysis_request = AnalysisRequest {
        diff_files: request
            .files
            .iter()
            .filter(|f| f.patch.len() > 0) // Only include files with patches
            .map(|f| DiffFileForLLM {
                path: f.path.clone(),
                status: f.status.clone(),
                patch: f.patch.clone(),
            })
            .collect(),
        review_profile: ReviewProfileForLLM {
            name: request.profile_name,
            prompt: request.profile_prompt,
        },
        pr_context: PRContext {
            title: request.pr_title,
            description: request.pr_description,
            base_branch: request.base_branch,
            head_branch: request.head_branch,
        },
    };

    // Check if there are files to analyze
    if analysis_request.diff_files.is_empty() {
        return Ok(AnalyzePRResponse {
            comments: vec![],
            input_tokens: None,
            output_tokens: None,
        });
    }

    // Execute analysis
    let response = service
        .analyze_pr(analysis_request)
        .await
        .map_err(|e| match e {
            LLMError::AuthenticationError(msg) => format!("Authentication failed: {}", msg),
            LLMError::RateLimitError { .. } => {
                "Rate limit exceeded. Please try again later.".to_string()
            }
            LLMError::InvalidResponse(msg) => format!("Invalid response from LLM: {}", msg),
            LLMError::NetworkError(msg) => format!("Network error: {}", msg),
            LLMError::ProviderError { code, message } => {
                format!("Provider error [{}]: {}", code, message)
            }
            LLMError::Timeout => "Request timed out. The PR might be too large.".to_string(),
        })?;

    // Convert response
    Ok(AnalyzePRResponse {
        comments: response
            .comments
            .iter()
            .map(|c| AICommentResponse {
                file_path: c.file_path.clone(),
                line_number: c.line_number,
                content: c.content.clone(),
                category: c.category.as_str().to_string(),
            })
            .collect(),
        input_tokens: response.usage.as_ref().map(|u| u.input_tokens),
        output_tokens: response.usage.as_ref().map(|u| u.output_tokens),
    })
}
