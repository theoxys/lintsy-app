use serde::{Deserialize, Serialize};

// ============================================================================
// Input Types for Analysis
// ============================================================================

/// Request to analyze a PR with an LLM
#[derive(Debug, Clone)]
pub struct AnalysisRequest {
    pub diff_files: Vec<DiffFileForLLM>,
    pub review_profile: ReviewProfileForLLM,
    pub pr_context: PRContext,
}

/// A file diff to be analyzed
#[derive(Debug, Clone)]
pub struct DiffFileForLLM {
    pub path: String,
    pub status: String,
    pub patch: String,
}

/// Review profile containing custom instructions
#[derive(Debug, Clone)]
pub struct ReviewProfileForLLM {
    pub name: String,
    pub prompt: String,
}

/// Context about the PR being analyzed
#[derive(Debug, Clone)]
pub struct PRContext {
    pub title: String,
    pub description: Option<String>,
    pub base_branch: String,
    pub head_branch: String,
}

// ============================================================================
// Output Types
// ============================================================================

/// Response from LLM analysis
#[derive(Debug, Clone)]
pub struct AnalysisResponse {
    pub comments: Vec<AICommentSuggestion>,
    pub usage: Option<TokenUsage>,
}

/// A comment suggestion from the LLM
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AICommentSuggestion {
    pub file_path: String,
    pub line_number: i32,
    pub content: String,
    pub category: CommentCategory,
}

/// Category of an AI comment
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum CommentCategory {
    Bug,
    Suggestion,
    Nitpick,
    Security,
    Performance,
}

impl CommentCategory {
    pub fn as_str(&self) -> &'static str {
        match self {
            CommentCategory::Bug => "bug",
            CommentCategory::Suggestion => "suggestion",
            CommentCategory::Nitpick => "nitpick",
            CommentCategory::Security => "security",
            CommentCategory::Performance => "performance",
        }
    }

    pub fn from_str(s: &str) -> Self {
        match s.to_lowercase().as_str() {
            "bug" => CommentCategory::Bug,
            "security" => CommentCategory::Security,
            "performance" => CommentCategory::Performance,
            "nitpick" => CommentCategory::Nitpick,
            _ => CommentCategory::Suggestion,
        }
    }
}

/// Token usage information from the LLM
#[derive(Debug, Clone)]
pub struct TokenUsage {
    pub input_tokens: u32,
    pub output_tokens: u32,
}

// ============================================================================
// Error Types
// ============================================================================

/// Errors that can occur during LLM operations
#[derive(Debug, Clone)]
pub enum LLMError {
    /// Authentication failed (invalid API key)
    AuthenticationError(String),
    /// Rate limit exceeded
    RateLimitError { retry_after: Option<u64> },
    /// Invalid response from LLM
    InvalidResponse(String),
    /// Network error
    NetworkError(String),
    /// Provider-specific error
    ProviderError { code: String, message: String },
    /// Request timeout
    Timeout,
}

impl std::fmt::Display for LLMError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            LLMError::AuthenticationError(msg) => write!(f, "Authentication failed: {}", msg),
            LLMError::RateLimitError { retry_after } => {
                if let Some(seconds) = retry_after {
                    write!(f, "Rate limit exceeded. Retry after {} seconds", seconds)
                } else {
                    write!(f, "Rate limit exceeded. Please try again later")
                }
            }
            LLMError::InvalidResponse(msg) => write!(f, "Invalid response from LLM: {}", msg),
            LLMError::NetworkError(msg) => write!(f, "Network error: {}", msg),
            LLMError::ProviderError { code, message } => {
                write!(f, "Provider error [{}]: {}", code, message)
            }
            LLMError::Timeout => write!(f, "Request timed out"),
        }
    }
}

impl std::error::Error for LLMError {}
