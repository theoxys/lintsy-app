use async_trait::async_trait;
use reqwest::Client;
use serde::{Deserialize, Serialize};
use std::time::Duration;

use super::{
    prompt::{format_analysis_prompt, parse_llm_response},
    types::{AnalysisRequest, AnalysisResponse, LLMError, TokenUsage},
    LLMService,
};

const OPENAI_API_URL: &str = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL: &str = "gpt-4o";
const MAX_TOKENS: u32 = 4096;
const TIMEOUT_SECS: u64 = 120;

// ============================================================================
// Request Types
// ============================================================================

#[derive(Debug, Serialize)]
struct OpenAIRequest {
    model: String,
    messages: Vec<OpenAIMessage>,
    max_tokens: u32,
    temperature: f32,
}

#[derive(Debug, Serialize)]
struct OpenAIMessage {
    role: String,
    content: String,
}

// ============================================================================
// Response Types
// ============================================================================

#[derive(Debug, Deserialize)]
struct OpenAIResponse {
    choices: Vec<OpenAIChoice>,
    usage: Option<OpenAIUsage>,
}

#[derive(Debug, Deserialize)]
struct OpenAIChoice {
    message: OpenAIMessageResponse,
    #[allow(dead_code)]
    finish_reason: Option<String>,
}

#[derive(Debug, Deserialize)]
struct OpenAIMessageResponse {
    #[allow(dead_code)]
    role: String,
    content: String,
}

#[derive(Debug, Deserialize)]
struct OpenAIUsage {
    prompt_tokens: u32,
    completion_tokens: u32,
    #[allow(dead_code)]
    total_tokens: u32,
}

#[derive(Debug, Deserialize)]
struct OpenAIErrorResponse {
    error: OpenAIErrorDetail,
}

#[derive(Debug, Deserialize)]
struct OpenAIErrorDetail {
    message: String,
    #[serde(rename = "type")]
    #[allow(dead_code)]
    error_type: String,
    code: Option<String>,
}

// ============================================================================
// OpenAI Service Implementation
// ============================================================================

/// OpenAI LLM Service implementation
pub struct OpenAIService {
    api_key: String,
    client: Client,
    model: String,
}

impl OpenAIService {
    pub fn new(api_key: String) -> Self {
        let client = Client::builder()
            .timeout(Duration::from_secs(TIMEOUT_SECS))
            .build()
            .expect("Failed to create HTTP client");

        Self {
            api_key,
            client,
            model: DEFAULT_MODEL.to_string(),
        }
    }
}

#[async_trait]
impl LLMService for OpenAIService {
    fn provider_name(&self) -> &'static str {
        "openai"
    }

    async fn analyze_pr(&self, request: AnalysisRequest) -> Result<AnalysisResponse, LLMError> {
        let (system_prompt, user_prompt) = format_analysis_prompt(&request);

        let openai_request = OpenAIRequest {
            model: self.model.clone(),
            messages: vec![
                OpenAIMessage {
                    role: "system".to_string(),
                    content: system_prompt,
                },
                OpenAIMessage {
                    role: "user".to_string(),
                    content: user_prompt,
                },
            ],
            max_tokens: MAX_TOKENS,
            temperature: 0.1,
        };

        let response = self
            .client
            .post(OPENAI_API_URL)
            .header("Authorization", format!("Bearer {}", self.api_key))
            .header("Content-Type", "application/json")
            .json(&openai_request)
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

        if status == 401 {
            return Err(LLMError::AuthenticationError(
                "Invalid OpenAI API key".to_string(),
            ));
        }

        if status == 429 {
            return Err(LLMError::RateLimitError { retry_after: None });
        }

        if !status.is_success() {
            let error_body = response
                .json::<OpenAIErrorResponse>()
                .await
                .map_err(|e| LLMError::InvalidResponse(e.to_string()))?;

            return Err(LLMError::ProviderError {
                code: error_body.error.code.unwrap_or_else(|| status.to_string()),
                message: error_body.error.message,
            });
        }

        let openai_response: OpenAIResponse = response
            .json()
            .await
            .map_err(|e| LLMError::InvalidResponse(e.to_string()))?;

        let content = openai_response
            .choices
            .first()
            .map(|c| c.message.content.clone())
            .ok_or_else(|| LLMError::InvalidResponse("No content in response".to_string()))?;

        let comments =
            parse_llm_response(&content).map_err(|e| LLMError::InvalidResponse(e.to_string()))?;

        let usage = openai_response.usage.map(|u| TokenUsage {
            input_tokens: u.prompt_tokens,
            output_tokens: u.completion_tokens,
        });

        Ok(AnalysisResponse { comments, usage })
    }

    async fn validate_connection(&self) -> Result<bool, LLMError> {
        let test_request = OpenAIRequest {
            model: self.model.clone(),
            messages: vec![OpenAIMessage {
                role: "user".to_string(),
                content: "Say 'ok'".to_string(),
            }],
            max_tokens: 10,
            temperature: 0.0,
        };

        let response = self
            .client
            .post(OPENAI_API_URL)
            .header("Authorization", format!("Bearer {}", self.api_key))
            .header("Content-Type", "application/json")
            .json(&test_request)
            .send()
            .await
            .map_err(|e| {
                if e.is_timeout() {
                    LLMError::Timeout
                } else {
                    LLMError::NetworkError(e.to_string())
                }
            })?;

        if response.status() == 401 {
            return Err(LLMError::AuthenticationError(
                "Invalid OpenAI API key".to_string(),
            ));
        }

        Ok(response.status().is_success())
    }
}
