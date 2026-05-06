use crate::{repository::SettingsRepository, AppState};
use reqwest::header::{HeaderMap, HeaderValue, AUTHORIZATION, USER_AGENT};
use serde::{Deserialize, Serialize};
use tauri::State;

// ============================================================================
// Types
// ============================================================================

#[derive(Debug, Deserialize)]
struct GitHubUserApi {
    login: String,
    #[allow(dead_code)]
    id: i64,
    name: Option<String>,
    avatar_url: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GitHubUser {
    pub login: String,
    pub name: Option<String>,
    pub avatar_url: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ParsedPRUrl {
    pub owner: String,
    pub repo: String,
    pub number: i32,
}

#[derive(Debug, Deserialize)]
struct GitHubUserRef {
    login: String,
    avatar_url: String,
}

#[derive(Debug, Deserialize)]
struct GitHubBranchRef {
    #[serde(rename = "ref")]
    ref_name: String,
    sha: String,
}

#[derive(Debug, Deserialize)]
struct GitHubPRApi {
    id: i64,
    number: i32,
    title: String,
    body: Option<String>,
    state: String,
    html_url: String,
    user: GitHubUserRef,
    head: GitHubBranchRef,
    base: GitHubBranchRef,
    additions: i32,
    deletions: i32,
    changed_files: i32,
    created_at: String,
    updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PullRequest {
    pub id: i64,
    pub number: i32,
    pub title: String,
    pub body: Option<String>,
    pub state: String,
    pub html_url: String,
    pub user: PRUser,
    pub head: PRBranch,
    pub base: PRBranch,
    pub additions: i32,
    pub deletions: i32,
    pub changed_files: i32,
    pub created_at: String,
    pub updated_at: String,
    pub repository: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PRUser {
    pub login: String,
    pub avatar_url: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PRBranch {
    pub ref_name: String,
    pub sha: String,
}

#[derive(Debug, Deserialize)]
struct GitHubSearchResult {
    items: Vec<GitHubSearchItem>,
}

#[derive(Debug, Deserialize)]
struct GitHubSearchItem {
    number: i32,
    title: String,
    user: GitHubUserRef,
    created_at: String,
    pull_request: Option<GitHubSearchPR>,
    repository_url: String,
}

#[derive(Debug, Deserialize)]
struct GitHubSearchPR {
    #[allow(dead_code)]
    url: String,
}

// PR Comments types
#[derive(Debug, Deserialize)]
struct GitHubPRCommentUser {
    login: String,
    avatar_url: String,
}

#[derive(Debug, Deserialize)]
struct GitHubPRCommentApi {
    id: i64,
    body: String,
    path: String,
    line: Option<i32>,
    original_line: Option<i32>,
    user: GitHubPRCommentUser,
    created_at: String,
    in_reply_to_id: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PRCommentUser {
    pub login: String,
    pub avatar_url: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PRComment {
    pub id: i64,
    pub body: String,
    pub path: String,
    pub line: Option<i32>,
    pub original_line: Option<i32>,
    pub user: PRCommentUser,
    pub created_at: String,
    pub in_reply_to_id: Option<i64>,
}

// ============================================================================
// Helper Functions
// ============================================================================

fn create_github_headers(token: &str) -> Result<HeaderMap, String> {
    let mut headers = HeaderMap::new();
    headers.insert(
        AUTHORIZATION,
        HeaderValue::from_str(&format!("Bearer {}", token))
            .map_err(|e| format!("Invalid token format: {}", e))?,
    );
    headers.insert(USER_AGENT, HeaderValue::from_static("Lintsy-App"));
    headers.insert(
        "Accept",
        HeaderValue::from_static("application/vnd.github+json"),
    );
    headers.insert(
        "X-GitHub-Api-Version",
        HeaderValue::from_static("2022-11-28"),
    );
    Ok(headers)
}

async fn get_token_from_settings(state: &State<'_, AppState>) -> Result<String, String> {
    let settings = SettingsRepository::get_or_create_default(&state.db)
        .await
        .map_err(|e| e.to_string())?;

    settings
        .github_pat
        .ok_or_else(|| "GitHub PAT not configured".to_string())
}

// ============================================================================
// Commands
// ============================================================================

/// Validate a GitHub token and return user information
#[tauri::command]
pub async fn validate_github_token(token: String) -> Result<GitHubUser, String> {
    if token.trim().is_empty() {
        return Err("Token cannot be empty".to_string());
    }

    let client = reqwest::Client::new();
    let headers = create_github_headers(&token)?;

    let response = client
        .get("https://api.github.com/user")
        .headers(headers)
        .send()
        .await
        .map_err(|e| format!("Network error: {}", e))?;

    if response.status().is_success() {
        let user: GitHubUserApi = response
            .json()
            .await
            .map_err(|e| format!("Invalid response: {}", e))?;

        Ok(GitHubUser {
            login: user.login,
            name: user.name,
            avatar_url: user.avatar_url,
        })
    } else if response.status().as_u16() == 401 {
        Err("Invalid token or insufficient permissions".to_string())
    } else {
        Err(format!("GitHub API error: {}", response.status()))
    }
}

/// Fetch GitHub user data using the stored PAT
#[tauri::command]
pub async fn fetch_github_user(state: State<'_, AppState>) -> Result<GitHubUser, String> {
    let token = get_token_from_settings(&state).await?;
    validate_github_token(token).await
}

/// Parse a GitHub PR URL and extract owner, repo, and PR number
#[tauri::command]
pub fn parse_github_pr_url(url: String) -> Result<ParsedPRUrl, String> {
    // Supported formats:
    // https://github.com/owner/repo/pull/123
    // https://www.github.com/owner/repo/pull/123
    // github.com/owner/repo/pull/123

    let url = url.trim();

    // Remove protocol if present
    let path = url
        .strip_prefix("https://")
        .or_else(|| url.strip_prefix("http://"))
        .unwrap_or(url);

    // Remove www. if present
    let path = path.strip_prefix("www.").unwrap_or(path);

    // Remove github.com/
    let path = path
        .strip_prefix("github.com/")
        .ok_or_else(|| "Invalid GitHub URL: must be a github.com URL".to_string())?;

    // Split by /
    let parts: Vec<&str> = path.split('/').collect();

    // Expected format: owner/repo/pull/number
    if parts.len() < 4 || parts[2] != "pull" {
        return Err(
            "Invalid GitHub PR URL format. Expected: https://github.com/owner/repo/pull/123"
                .to_string(),
        );
    }

    let owner = parts[0].to_string();
    let repo = parts[1].to_string();
    let number: i32 = parts[3]
        .parse()
        .map_err(|_| "Invalid PR number in URL".to_string())?;

    if owner.is_empty() || repo.is_empty() {
        return Err("Owner and repo cannot be empty".to_string());
    }

    Ok(ParsedPRUrl {
        owner,
        repo,
        number,
    })
}

/// Fetch details of a specific PR
#[tauri::command]
pub async fn fetch_pr_details(
    state: State<'_, AppState>,
    owner: String,
    repo: String,
    number: i32,
) -> Result<PullRequest, String> {
    let token = get_token_from_settings(&state).await?;
    let client = reqwest::Client::new();
    let headers = create_github_headers(&token)?;

    let url = format!(
        "https://api.github.com/repos/{}/{}/pulls/{}",
        owner, repo, number
    );

    let response = client
        .get(&url)
        .headers(headers)
        .send()
        .await
        .map_err(|e| format!("Network error: {}", e))?;

    if response.status().is_success() {
        let pr: GitHubPRApi = response
            .json()
            .await
            .map_err(|e| format!("Invalid response: {}", e))?;

        Ok(PullRequest {
            id: pr.id,
            number: pr.number,
            title: pr.title,
            body: pr.body,
            state: pr.state,
            html_url: pr.html_url,
            user: PRUser {
                login: pr.user.login,
                avatar_url: pr.user.avatar_url,
            },
            head: PRBranch {
                ref_name: pr.head.ref_name,
                sha: pr.head.sha,
            },
            base: PRBranch {
                ref_name: pr.base.ref_name,
                sha: pr.base.sha,
            },
            additions: pr.additions,
            deletions: pr.deletions,
            changed_files: pr.changed_files,
            created_at: pr.created_at,
            updated_at: pr.updated_at,
            repository: format!("{}/{}", owner, repo),
        })
    } else if response.status().as_u16() == 404 {
        Err("Pull request not found".to_string())
    } else if response.status().as_u16() == 401 {
        Err("Invalid token or insufficient permissions".to_string())
    } else {
        Err(format!("GitHub API error: {}", response.status()))
    }
}

/// Fetch PRs where the user is requested as a reviewer
#[tauri::command]
pub async fn fetch_user_review_requests(
    state: State<'_, AppState>,
) -> Result<Vec<PullRequest>, String> {
    let token = get_token_from_settings(&state).await?;
    let client = reqwest::Client::new();
    let headers = create_github_headers(&token)?;

    // Search for PRs where the user is a requested reviewer
    // Using the search API: review-requested:@me
    let url = "https://api.github.com/search/issues?q=is:pr+is:open+review-requested:@me&sort=updated&order=desc&per_page=50";

    let response = client
        .get(url)
        .headers(headers.clone())
        .send()
        .await
        .map_err(|e| format!("Network error: {}", e))?;

    if !response.status().is_success() {
        if response.status().as_u16() == 401 {
            return Err("Invalid token or insufficient permissions".to_string());
        }
        return Err(format!("GitHub API error: {}", response.status()));
    }

    let search_result: GitHubSearchResult = response
        .json()
        .await
        .map_err(|e| format!("Invalid response: {}", e))?;

    // For each search result, we need to fetch the full PR details
    // Extract owner/repo from repository_url
    let mut prs = Vec::new();

    for item in search_result.items {
        // repository_url format: https://api.github.com/repos/owner/repo
        let repo_parts: Vec<&str> = item
            .repository_url
            .trim_start_matches("https://api.github.com/repos/")
            .split('/')
            .collect();

        if repo_parts.len() >= 2 {
            let owner = repo_parts[0].to_string();
            let repo = repo_parts[1].to_string();

            // Fetch full PR details
            match fetch_pr_details_internal(&client, &headers, &owner, &repo, item.number).await {
                Ok(pr) => prs.push(pr),
                Err(_) => {
                    // Skip PRs that fail to fetch (might be permission issues)
                    continue;
                }
            }
        }
    }

    Ok(prs)
}

// ============================================================================
// PR Files Types
// ============================================================================

#[derive(Debug, Deserialize)]
struct GitHubPRFileApi {
    sha: String,
    filename: String,
    status: String,
    additions: i32,
    deletions: i32,
    patch: Option<String>,
    previous_filename: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PRFile {
    pub sha: String,
    pub filename: String,
    pub status: String,
    pub additions: i32,
    pub deletions: i32,
    pub patch: Option<String>,
    pub previous_filename: Option<String>,
}

/// Fetch files changed in a PR with their diffs
#[tauri::command]
pub async fn fetch_pr_files(
    state: State<'_, AppState>,
    owner: String,
    repo: String,
    number: i32,
) -> Result<Vec<PRFile>, String> {
    let token = get_token_from_settings(&state).await?;
    let client = reqwest::Client::new();
    let headers = create_github_headers(&token)?;

    // Fetch all files - GitHub API paginates at 30 by default, max 100
    let mut all_files = Vec::new();
    let mut page = 1;

    loop {
        let url = format!(
            "https://api.github.com/repos/{}/{}/pulls/{}/files?per_page=100&page={}",
            owner, repo, number, page
        );

        let response = client
            .get(&url)
            .headers(headers.clone())
            .send()
            .await
            .map_err(|e| format!("Network error: {}", e))?;

        if !response.status().is_success() {
            if response.status().as_u16() == 404 {
                return Err("Pull request not found".to_string());
            } else if response.status().as_u16() == 401 {
                return Err("Invalid token or insufficient permissions".to_string());
            }
            return Err(format!("GitHub API error: {}", response.status()));
        }

        let files: Vec<GitHubPRFileApi> = response
            .json()
            .await
            .map_err(|e| format!("Invalid response: {}", e))?;

        if files.is_empty() {
            break;
        }

        for file in files {
            all_files.push(PRFile {
                sha: file.sha,
                filename: file.filename,
                status: file.status,
                additions: file.additions,
                deletions: file.deletions,
                patch: file.patch,
                previous_filename: file.previous_filename,
            });
        }

        page += 1;

        // Safety limit to prevent infinite loops
        if page > 10 {
            break;
        }
    }

    Ok(all_files)
}

/// Internal function to fetch PR details (without state)
async fn fetch_pr_details_internal(
    client: &reqwest::Client,
    headers: &HeaderMap,
    owner: &str,
    repo: &str,
    number: i32,
) -> Result<PullRequest, String> {
    let url = format!(
        "https://api.github.com/repos/{}/{}/pulls/{}",
        owner, repo, number
    );

    let response = client
        .get(&url)
        .headers(headers.clone())
        .send()
        .await
        .map_err(|e| format!("Network error: {}", e))?;

    if response.status().is_success() {
        let pr: GitHubPRApi = response
            .json()
            .await
            .map_err(|e| format!("Invalid response: {}", e))?;

        Ok(PullRequest {
            id: pr.id,
            number: pr.number,
            title: pr.title,
            body: pr.body,
            state: pr.state,
            html_url: pr.html_url,
            user: PRUser {
                login: pr.user.login,
                avatar_url: pr.user.avatar_url,
            },
            head: PRBranch {
                ref_name: pr.head.ref_name,
                sha: pr.head.sha,
            },
            base: PRBranch {
                ref_name: pr.base.ref_name,
                sha: pr.base.sha,
            },
            additions: pr.additions,
            deletions: pr.deletions,
            changed_files: pr.changed_files,
            created_at: pr.created_at,
            updated_at: pr.updated_at,
            repository: format!("{}/{}", owner, repo),
        })
    } else {
        Err(format!("Failed to fetch PR: {}", response.status()))
    }
}

/// Fetch comments from a PR (review comments on specific lines)
#[tauri::command]
pub async fn fetch_pr_comments(
    state: State<'_, AppState>,
    owner: String,
    repo: String,
    number: i32,
) -> Result<Vec<PRComment>, String> {
    let token = get_token_from_settings(&state).await?;
    let client = reqwest::Client::new();
    let headers = create_github_headers(&token)?;

    let mut all_comments = Vec::new();
    let mut page = 1;

    loop {
        let url = format!(
            "https://api.github.com/repos/{}/{}/pulls/{}/comments?per_page=100&page={}",
            owner, repo, number, page
        );

        let response = client
            .get(&url)
            .headers(headers.clone())
            .send()
            .await
            .map_err(|e| format!("Network error: {}", e))?;

        if !response.status().is_success() {
            if response.status().as_u16() == 404 {
                return Err("Pull request not found".to_string());
            } else if response.status().as_u16() == 401 {
                return Err("Invalid token or insufficient permissions".to_string());
            }
            return Err(format!("GitHub API error: {}", response.status()));
        }

        let comments: Vec<GitHubPRCommentApi> = response
            .json()
            .await
            .map_err(|e| format!("Invalid response: {}", e))?;

        if comments.is_empty() {
            break;
        }

        for comment in comments {
            all_comments.push(PRComment {
                id: comment.id,
                body: comment.body,
                path: comment.path,
                line: comment.line,
                original_line: comment.original_line,
                user: PRCommentUser {
                    login: comment.user.login,
                    avatar_url: comment.user.avatar_url,
                },
                created_at: comment.created_at,
                in_reply_to_id: comment.in_reply_to_id,
            });
        }

        page += 1;

        // Safety limit to prevent infinite loops
        if page > 10 {
            break;
        }
    }

    Ok(all_comments)
}

// ============================================================================
// Create PR Review Comment
// ============================================================================

#[derive(Debug, Deserialize)]
struct GitHubCreatedCommentApi {
    id: i64,
    body: String,
    path: String,
    line: Option<i32>,
    created_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CreatedReviewComment {
    pub id: i64,
    pub body: String,
    pub path: String,
    pub line: Option<i32>,
    pub created_at: String,
}

/// Create a review comment on a specific line of a PR
#[tauri::command]
pub async fn create_pr_review_comment(
    state: State<'_, AppState>,
    owner: String,
    repo: String,
    number: i32,
    body: String,
    commit_id: String,
    path: String,
    line: i32,
) -> Result<CreatedReviewComment, String> {
    let token = get_token_from_settings(&state).await?;
    let client = reqwest::Client::new();
    let headers = create_github_headers(&token)?;

    let url = format!(
        "https://api.github.com/repos/{}/{}/pulls/{}/comments",
        owner, repo, number
    );

    // Build the request body
    // Using "line" for the new position and "side" as RIGHT (added lines)
    let request_body = serde_json::json!({
        "body": body,
        "commit_id": commit_id,
        "path": path,
        "line": line,
        "side": "RIGHT"
    });

    let response = client
        .post(&url)
        .headers(headers)
        .json(&request_body)
        .send()
        .await
        .map_err(|e| format!("Network error: {}", e))?;

    let status = response.status();

    if status.is_success() {
        let comment: GitHubCreatedCommentApi = response
            .json()
            .await
            .map_err(|e| format!("Invalid response: {}", e))?;

        Ok(CreatedReviewComment {
            id: comment.id,
            body: comment.body,
            path: comment.path,
            line: comment.line,
            created_at: comment.created_at,
        })
    } else if status.as_u16() == 401 {
        Err("Invalid token or insufficient permissions".to_string())
    } else if status.as_u16() == 404 {
        Err("Pull request not found".to_string())
    } else if status.as_u16() == 422 {
        // GitHub returns 422 when the line is not valid in the diff
        let error_body = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".to_string());
        Err(format!(
            "Invalid comment position. The line may not exist in the diff: {}",
            error_body
        ))
    } else {
        let error_body = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".to_string());
        Err(format!("GitHub API error ({}): {}", status, error_body))
    }
}

// ============================================================================
// Submit PR Review
// ============================================================================

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ReviewEvent {
    Approve,
    RequestChanges,
    Comment,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReviewCommentInput {
    pub path: String,
    pub line: i32,
    pub body: String,
}

#[derive(Debug, Deserialize)]
struct GitHubSubmittedReviewApi {
    id: i64,
    state: String,
    body: Option<String>,
    submitted_at: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SubmittedReview {
    pub id: i64,
    pub state: String,
    pub body: Option<String>,
    pub submitted_at: Option<String>,
}

/// Submit a complete PR review with optional inline comments
#[tauri::command]
pub async fn submit_pr_review(
    state: State<'_, AppState>,
    owner: String,
    repo: String,
    number: i32,
    commit_id: String,
    body: Option<String>,
    event: ReviewEvent,
    comments: Vec<ReviewCommentInput>,
) -> Result<SubmittedReview, String> {
    let token = get_token_from_settings(&state).await?;
    let client = reqwest::Client::new();
    let headers = create_github_headers(&token)?;

    log::info!(
        "Submitting PR review on {}/{} PR #{} with event {:?}",
        owner,
        repo,
        number,
        event
    );

    let url = format!(
        "https://api.github.com/repos/{}/{}/pulls/{}/reviews",
        owner, repo, number
    );

    // Build the request body
    // Convert ReviewEvent to GitHub API format (APPROVE, REQUEST_CHANGES, COMMENT)
    let event_str = match event {
        ReviewEvent::Approve => "APPROVE",
        ReviewEvent::RequestChanges => "REQUEST_CHANGES",
        ReviewEvent::Comment => "COMMENT",
    };

    // Build comments array for GitHub API
    let github_comments: Vec<serde_json::Value> = comments
        .iter()
        .map(|c| {
            serde_json::json!({
                "path": c.path,
                "line": c.line,
                "body": c.body,
                "side": "RIGHT"
            })
        })
        .collect();

    let mut request_body = serde_json::json!({
        "commit_id": commit_id,
        "event": event_str,
    });

    if let Some(b) = &body {
        request_body["body"] = serde_json::Value::String(b.clone());
    }

    if !github_comments.is_empty() {
        request_body["comments"] = serde_json::Value::Array(github_comments);
    }

    let response = client
        .post(&url)
        .headers(headers)
        .json(&request_body)
        .send()
        .await
        .map_err(|e| {
            log::error!("Network error submitting review: {}", e);
            format!("Network error: {}", e)
        })?;

    let status = response.status();

    if status.is_success() {
        let review: GitHubSubmittedReviewApi = response
            .json()
            .await
            .map_err(|e| format!("Invalid response: {}", e))?;

        log::info!(
            "Review submitted successfully: id={}, state={}",
            review.id,
            review.state
        );

        Ok(SubmittedReview {
            id: review.id,
            state: review.state,
            body: review.body,
            submitted_at: review.submitted_at,
        })
    } else if status.as_u16() == 401 {
        log::error!("Authentication failed when submitting review");
        Err("Invalid token or insufficient permissions".to_string())
    } else if status.as_u16() == 403 {
        log::error!("Permission denied when submitting review");
        Err("You don't have permission to review this PR".to_string())
    } else if status.as_u16() == 404 {
        Err("Pull request not found".to_string())
    } else if status.as_u16() == 422 {
        let error_body = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".to_string());
        log::error!("Invalid review request: {}", error_body);
        Err(format!(
            "Invalid review request. Some comments may be on outdated lines: {}",
            error_body
        ))
    } else if status.as_u16() == 429 {
        log::warn!("Rate limited when submitting review");
        Err("GitHub API rate limit exceeded. Please try again later.".to_string())
    } else {
        let error_body = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".to_string());
        log::error!("GitHub API error ({}): {}", status, error_body);
        Err(format!("GitHub API error ({}): {}", status, error_body))
    }
}

// ============================================================================
// Check Repository Permissions
// ============================================================================

#[derive(Debug, Deserialize)]
struct GitHubRepoPermissionsApi {
    admin: Option<bool>,
    push: Option<bool>,
    pull: Option<bool>,
}

#[derive(Debug, Deserialize)]
struct GitHubRepoApi {
    permissions: Option<GitHubRepoPermissionsApi>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RepoPermissions {
    pub can_admin: bool,
    pub can_push: bool,
    pub can_pull: bool,
}

/// Check user permissions on a repository
#[tauri::command]
pub async fn check_repo_permissions(
    state: State<'_, AppState>,
    owner: String,
    repo: String,
) -> Result<RepoPermissions, String> {
    let token = get_token_from_settings(&state).await?;
    let client = reqwest::Client::new();
    let headers = create_github_headers(&token)?;

    let url = format!("https://api.github.com/repos/{}/{}", owner, repo);

    let response = client
        .get(&url)
        .headers(headers)
        .send()
        .await
        .map_err(|e| format!("Network error: {}", e))?;

    let status = response.status();

    if status.is_success() {
        let repo_data: GitHubRepoApi = response
            .json()
            .await
            .map_err(|e| format!("Invalid response: {}", e))?;

        let permissions = repo_data.permissions.unwrap_or(GitHubRepoPermissionsApi {
            admin: Some(false),
            push: Some(false),
            pull: Some(true),
        });

        Ok(RepoPermissions {
            can_admin: permissions.admin.unwrap_or(false),
            can_push: permissions.push.unwrap_or(false),
            can_pull: permissions.pull.unwrap_or(true),
        })
    } else if status.as_u16() == 401 {
        Err("Invalid token or insufficient permissions".to_string())
    } else if status.as_u16() == 404 {
        Err("Repository not found or you don't have access".to_string())
    } else {
        let error_body = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".to_string());
        Err(format!("GitHub API error ({}): {}", status, error_body))
    }
}
