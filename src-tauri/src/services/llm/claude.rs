use async_trait::async_trait;
use reqwest::Client;
use serde::{Deserialize, Serialize};

use super::{
    prompt::{format_analysis_prompt, parse_llm_response},
    types::{AnalysisRequest, AnalysisResponse, LLMError, TokenUsage},
    LLMService,
};

const CLAUDE_API_URL: &str = "https://api.anthropic.com/v1/messages";
const DEFAULT_MODEL: &str = "claude-sonnet-4-20250514";
const DEFAULT_MAX_TOKENS: u32 = 4096;
const REQUEST_TIMEOUT_SECS: u64 = 120;

/// Claude/Anthropic LLM Service implementation
pub struct ClaudeService {
    api_key: String,
    client: Client,
    model: String,
}

impl ClaudeService {
    pub fn new(api_key: String) -> Self {
        Self {
            api_key,
            client: Client::builder()
                .timeout(std::time::Duration::from_secs(REQUEST_TIMEOUT_SECS))
                .build()
                .expect("Failed to create HTTP client"),
            model: DEFAULT_MODEL.to_string(),
        }
    }
}

// ============================================================================
// API Request/Response Types
// ============================================================================

#[derive(Serialize)]
struct ClaudeRequest {
    model: String,
    max_tokens: u32,
    system: String,
    messages: Vec<ClaudeMessage>,
}

#[derive(Serialize)]
struct ClaudeMessage {
    role: String,
    content: String,
}

#[derive(Deserialize)]
struct ClaudeResponse {
    content: Vec<ClaudeContent>,
    usage: Option<ClaudeUsage>,
}

#[derive(Deserialize)]
struct ClaudeContent {
    text: String,
}

#[derive(Deserialize)]
struct ClaudeUsage {
    input_tokens: u32,
    output_tokens: u32,
}

#[derive(Deserialize)]
struct ClaudeErrorResponse {
    error: ClaudeErrorDetail,
}

#[derive(Deserialize)]
struct ClaudeErrorDetail {
    #[serde(rename = "type")]
    error_type: String,
    message: String,
}

// ============================================================================
// LLMService Implementation
// ============================================================================

#[async_trait]
impl LLMService for ClaudeService {
    fn provider_name(&self) -> &'static str {
        "claude"
    }

    async fn analyze_pr(&self, request: AnalysisRequest) -> Result<AnalysisResponse, LLMError> {
        let (system_prompt, user_prompt) = format_analysis_prompt(&request);

        let claude_request = ClaudeRequest {
            model: self.model.clone(),
            max_tokens: DEFAULT_MAX_TOKENS,
            system: system_prompt,
            messages: vec![ClaudeMessage {
                role: "user".to_string(),
                content: user_prompt,
            }],
        };

        let response = self
            .client
            .post(CLAUDE_API_URL)
            .header("x-api-key", &self.api_key)
            .header("anthropic-version", "2023-06-01")
            .header("content-type", "application/json")
            .json(&claude_request)
            .send()
            .await
            .map_err(|e| {
                if e.is_timeout() {
                    LLMError::Timeout
                } else {
                    LLMError::NetworkError(e.to_string())
                }
            })?;

        let status = response.status();

        if !status.is_success() {
            let error_text = response.text().await.unwrap_or_default();

            if status.as_u16() == 401 {
                return Err(LLMError::AuthenticationError("Invalid API key".to_string()));
            }

            if status.as_u16() == 429 {
                return Err(LLMError::RateLimitError { retry_after: None });
            }

            if let Ok(error_response) = serde_json::from_str::<ClaudeErrorResponse>(&error_text) {
                return Err(LLMError::ProviderError {
                    code: error_response.error.error_type,
                    message: error_response.error.message,
                });
            }

            return Err(LLMError::ProviderError {
                code: status.to_string(),
                message: error_text,
            });
        }

        let claude_response: ClaudeResponse = response
            .json()
            .await
            .map_err(|e| LLMError::InvalidResponse(e.to_string()))?;

        let text = claude_response
            .content
            .first()
            .map(|c| c.text.clone())
            .unwrap_or_default();

        let comments = parse_llm_response(&text).map_err(|e| LLMError::InvalidResponse(e))?;

        Ok(AnalysisResponse {
            comments,
            usage: claude_response.usage.map(|u| TokenUsage {
                input_tokens: u.input_tokens,
                output_tokens: u.output_tokens,
            }),
        })
    }

    async fn validate_connection(&self) -> Result<bool, LLMError> {
        // Make a simple call to validate the API key
        let request = ClaudeRequest {
            model: self.model.clone(),
            max_tokens: 10,
            system: "You are a helpful assistant.".to_string(),
            messages: vec![ClaudeMessage {
                role: "user".to_string(),
                content: "Say 'ok'".to_string(),
            }],
        };

        let response = self
            .client
            .post(CLAUDE_API_URL)
            .header("x-api-key", &self.api_key)
            .header("anthropic-version", "2023-06-01")
            .header("content-type", "application/json")
            .json(&request)
            .send()
            .await
            .map_err(|e| LLMError::NetworkError(e.to_string()))?;

        if response.status().as_u16() == 401 {
            return Err(LLMError::AuthenticationError("Invalid API key".to_string()));
        }

        Ok(response.status().is_success())
    }
}
