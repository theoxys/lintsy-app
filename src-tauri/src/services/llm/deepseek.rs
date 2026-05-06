use async_trait::async_trait;
use reqwest::Client;

use super::{
    types::{AnalysisRequest, AnalysisResponse, LLMError},
    LLMService,
};

const REQUEST_TIMEOUT_SECS: u64 = 120;

/// Deepseek LLM Service implementation (stub - to be implemented in Task 21)
pub struct DeepseekService {
    #[allow(dead_code)]
    api_key: String,
    #[allow(dead_code)]
    client: Client,
}

impl DeepseekService {
    pub fn new(api_key: String) -> Self {
        Self {
            api_key,
            client: Client::builder()
                .timeout(std::time::Duration::from_secs(REQUEST_TIMEOUT_SECS))
                .build()
                .expect("Failed to create HTTP client"),
        }
    }
}

#[async_trait]
impl LLMService for DeepseekService {
    fn provider_name(&self) -> &'static str {
        "deepseek"
    }

    async fn analyze_pr(&self, _request: AnalysisRequest) -> Result<AnalysisResponse, LLMError> {
        // TODO: Implement in Task 21
        Err(LLMError::ProviderError {
            code: "not_implemented".to_string(),
            message: "Deepseek provider not yet implemented".to_string(),
        })
    }

    async fn validate_connection(&self) -> Result<bool, LLMError> {
        // TODO: Implement in Task 21
        Err(LLMError::ProviderError {
            code: "not_implemented".to_string(),
            message: "Deepseek provider not yet implemented".to_string(),
        })
    }
}
