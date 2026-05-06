pub mod claude;
pub mod deepseek;
pub mod gemini;
pub mod openai;
pub mod prompt;
pub mod types;

use async_trait::async_trait;
use types::{AnalysisRequest, AnalysisResponse, LLMError};

/// Trait that all LLM providers must implement
#[async_trait]
pub trait LLMService: Send + Sync {
    /// Returns the provider name (claude, openai, gemini, deepseek)
    fn provider_name(&self) -> &'static str;

    /// Analyzes a PR and returns comment suggestions
    async fn analyze_pr(&self, request: AnalysisRequest) -> Result<AnalysisResponse, LLMError>;

    /// Validates that the API key is working
    async fn validate_connection(&self) -> Result<bool, LLMError>;
}

/// Factory to create the correct provider instance
pub fn create_provider(provider: &str, api_key: String) -> Result<Box<dyn LLMService>, String> {
    match provider {
        "claude" => Ok(Box::new(claude::ClaudeService::new(api_key))),
        "openai" => Ok(Box::new(openai::OpenAIService::new(api_key))),
        "gemini" => Ok(Box::new(gemini::GeminiService::new(api_key))),
        "deepseek" => Ok(Box::new(deepseek::DeepseekService::new(api_key))),
        _ => Err(format!("Unknown provider: {}", provider)),
    }
}
