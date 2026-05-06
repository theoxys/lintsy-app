use crate::{repository::AiCommentsRepository, AppState};
use serde::{Deserialize, Serialize};
use tauri::State;

// ============================================================================
// Response DTO
// ============================================================================

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct AICommentResponse {
    pub id: i32,
    pub file_path: String,
    pub line_number: i32,
    pub content: String,
    pub original_content: String,
    pub category: String,
    pub status: String,
    pub github_comment_id: Option<i64>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
}

impl From<entity::ai_comments::Model> for AICommentResponse {
    fn from(model: entity::ai_comments::Model) -> Self {
        Self {
            id: model.id,
            file_path: model.file_path,
            line_number: model.line_number,
            content: model.content,
            original_content: model.original_content,
            category: model.category,
            status: model.status,
            github_comment_id: model.github_comment_id,
            created_at: model.created_at,
            updated_at: model.updated_at,
        }
    }
}

// ============================================================================
// Input DTOs
// ============================================================================

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateAICommentInput {
    pub file_path: String,
    pub line_number: i32,
    pub content: String,
    pub category: String,
}

// ============================================================================
// Commands
// ============================================================================

/// Get all AI comments for a PR
#[tauri::command]
pub async fn get_ai_comments(
    state: State<'_, AppState>,
    pr_url: String,
) -> Result<Vec<AICommentResponse>, String> {
    let comments = AiCommentsRepository::get_by_pr_url(&state.db, &pr_url)
        .await
        .map_err(|e| e.to_string())?;

    Ok(comments.into_iter().map(|c| c.into()).collect())
}

/// Save multiple AI comments for a PR (used after LLM analysis)
#[tauri::command]
pub async fn save_ai_comments(
    state: State<'_, AppState>,
    pr_url: String,
    comments: Vec<CreateAICommentInput>,
) -> Result<Vec<AICommentResponse>, String> {
    // Convert input to repository format
    let inputs: Vec<crate::repository::ai_comments::CreateAICommentInput> = comments
        .into_iter()
        .map(|c| crate::repository::ai_comments::CreateAICommentInput {
            file_path: c.file_path,
            line_number: c.line_number,
            content: c.content,
            category: c.category,
        })
        .collect();

    let saved = AiCommentsRepository::create_batch(&state.db, &pr_url, inputs)
        .await
        .map_err(|e| e.to_string())?;

    Ok(saved.into_iter().map(|c| c.into()).collect())
}

/// Update the content of an AI comment
#[tauri::command]
pub async fn update_ai_comment_content(
    state: State<'_, AppState>,
    id: i32,
    content: String,
) -> Result<AICommentResponse, String> {
    let updated = AiCommentsRepository::update_content(&state.db, id, &content)
        .await
        .map_err(|e| e.to_string())?;

    Ok(updated.into())
}

/// Update the status of an AI comment
#[tauri::command]
pub async fn update_ai_comment_status(
    state: State<'_, AppState>,
    id: i32,
    status: String,
    github_comment_id: Option<i64>,
) -> Result<AICommentResponse, String> {
    // Validate status
    let valid_statuses = ["pending", "sent", "discarded"];
    if !valid_statuses.contains(&status.as_str()) {
        return Err(format!(
            "Invalid status '{}'. Must be one of: {}",
            status,
            valid_statuses.join(", ")
        ));
    }

    let updated = AiCommentsRepository::update_status(&state.db, id, &status, github_comment_id)
        .await
        .map_err(|e| e.to_string())?;

    Ok(updated.into())
}

/// Delete a single AI comment
#[tauri::command]
pub async fn delete_ai_comment(state: State<'_, AppState>, id: i32) -> Result<(), String> {
    AiCommentsRepository::delete(&state.db, id)
        .await
        .map_err(|e| e.to_string())?;

    Ok(())
}

/// Delete all AI comments for a PR (used before re-analysis)
#[tauri::command]
pub async fn delete_ai_comments_by_pr(
    state: State<'_, AppState>,
    pr_url: String,
) -> Result<u64, String> {
    let deleted = AiCommentsRepository::delete_by_pr_url(&state.db, &pr_url)
        .await
        .map_err(|e| e.to_string())?;

    Ok(deleted)
}
