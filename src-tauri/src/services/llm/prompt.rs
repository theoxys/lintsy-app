use super::types::{AICommentSuggestion, AnalysisRequest, CommentCategory};

/// Base system prompt that will be combined with the review profile
const BASE_SYSTEM_PROMPT: &str = r#"You are an expert code reviewer. Your task is to analyze the provided code changes (diff) and provide helpful, actionable feedback.

IMPORTANT RULES:
1. Only comment on meaningful issues - avoid nitpicking obvious things
2. Be constructive and explain WHY something is an issue
3. Suggest specific fixes when possible
4. Focus on: bugs, security issues, performance problems, and code quality
5. The line_number MUST be a line that exists in the diff (look at the @@ headers and count lines)
6. Only comment on ADDED lines (lines starting with +) or context lines, never on removed lines

You MUST respond with a JSON array of comments in this exact format:
```json
[
  {
    "file_path": "path/to/file.ts",
    "line_number": 42,
    "content": "Your comment here explaining the issue and suggestion",
    "category": "bug|suggestion|nitpick|security|performance"
  }
]
```

If there are no issues to report, return an empty array: []

CRITICAL: Always respond with valid JSON. Do not include any text before or after the JSON array."#;

/// Format the complete prompt for sending to the LLM
pub fn format_analysis_prompt(request: &AnalysisRequest) -> (String, String) {
    // System prompt = base + review profile custom prompt
    let system_prompt = format!(
        "{}\n\n## Additional Instructions from Review Profile \"{}\":\n{}",
        BASE_SYSTEM_PROMPT, request.review_profile.name, request.review_profile.prompt
    );

    // User prompt = PR context + diffs
    let user_prompt = format_user_prompt(request);

    (system_prompt, user_prompt)
}

fn format_user_prompt(request: &AnalysisRequest) -> String {
    let mut prompt = String::new();

    // PR context
    prompt.push_str(&format!("## Pull Request: {}\n", request.pr_context.title));
    prompt.push_str(&format!(
        "Branch: {} → {}\n\n",
        request.pr_context.head_branch, request.pr_context.base_branch
    ));

    if let Some(desc) = &request.pr_context.description {
        if !desc.is_empty() {
            prompt.push_str(&format!("## Description:\n{}\n\n", desc));
        }
    }

    // Diffs
    prompt.push_str("## Code Changes:\n\n");
    for file in &request.diff_files {
        prompt.push_str(&format!("### File: {} ({})\n", file.path, file.status));
        prompt.push_str("```diff\n");
        prompt.push_str(&file.patch);
        if !file.patch.ends_with('\n') {
            prompt.push('\n');
        }
        prompt.push_str("```\n\n");
    }

    prompt.push_str(
        "Please analyze these changes and provide your review comments in the JSON format specified.",
    );

    prompt
}

/// Parse the JSON response from the LLM into AICommentSuggestion
pub fn parse_llm_response(response: &str) -> Result<Vec<AICommentSuggestion>, String> {
    // Extract JSON from response (may be in code block)
    let json_str = extract_json_from_response(response)?;

    // Parse the JSON
    let parsed: Vec<serde_json::Value> =
        serde_json::from_str(&json_str).map_err(|e| format!("Failed to parse JSON: {}", e))?;

    let mut comments = Vec::new();
    for item in parsed {
        let file_path = item["file_path"].as_str().unwrap_or("").to_string();
        let line_number = item["line_number"].as_i64().unwrap_or(0) as i32;
        let content = item["content"].as_str().unwrap_or("").to_string();
        let category_str = item["category"].as_str().unwrap_or("suggestion");
        let category = CommentCategory::from_str(category_str);

        // Skip invalid comments
        if file_path.is_empty() || line_number <= 0 || content.is_empty() {
            continue;
        }

        comments.push(AICommentSuggestion {
            file_path,
            line_number,
            content,
            category,
        });
    }

    Ok(comments)
}

fn extract_json_from_response(response: &str) -> Result<String, String> {
    let trimmed = response.trim();

    // Try to extract JSON from ```json ... ``` code block
    if let Some(start) = trimmed.find("```json") {
        let json_start = start + 7;
        if let Some(end) = trimmed[json_start..].find("```") {
            return Ok(trimmed[json_start..json_start + end].trim().to_string());
        }
    }

    // Try to extract JSON from ``` ... ``` code block
    if let Some(start) = trimmed.find("```") {
        let json_start = start + 3;
        // Skip optional language identifier on the same line
        let actual_start = if let Some(newline) = trimmed[json_start..].find('\n') {
            json_start + newline + 1
        } else {
            json_start
        };
        if let Some(end) = trimmed[actual_start..].find("```") {
            let content = trimmed[actual_start..actual_start + end].trim();
            // Check if it looks like JSON
            if content.starts_with('[') || content.starts_with('{') {
                return Ok(content.to_string());
            }
        }
    }

    // Try to find JSON array directly
    if let Some(start) = trimmed.find('[') {
        if let Some(end) = trimmed.rfind(']') {
            if end > start {
                return Ok(trimmed[start..=end].to_string());
            }
        }
    }

    // If the whole response is already valid JSON
    if trimmed.starts_with('[') && trimmed.ends_with(']') {
        return Ok(trimmed.to_string());
    }

    Err("Could not extract JSON from LLM response".to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_extract_json_code_block() {
        let response = r#"Here are my findings:
```json
[{"file_path": "test.ts", "line_number": 10, "content": "Test", "category": "bug"}]
```"#;
        let result = extract_json_from_response(response).unwrap();
        assert!(result.contains("test.ts"));
    }

    #[test]
    fn test_extract_json_direct() {
        let response = r#"[{"file_path": "test.ts", "line_number": 10, "content": "Test", "category": "bug"}]"#;
        let result = extract_json_from_response(response).unwrap();
        assert!(result.contains("test.ts"));
    }

    #[test]
    fn test_extract_json_empty_array() {
        let response = "[]";
        let result = extract_json_from_response(response).unwrap();
        assert_eq!(result, "[]");
    }

    #[test]
    fn test_parse_llm_response() {
        let json = r#"[
            {"file_path": "src/main.ts", "line_number": 42, "content": "Consider using const", "category": "suggestion"},
            {"file_path": "src/utils.ts", "line_number": 10, "content": "Potential null reference", "category": "bug"}
        ]"#;
        let comments = parse_llm_response(json).unwrap();
        assert_eq!(comments.len(), 2);
        assert_eq!(comments[0].file_path, "src/main.ts");
        assert_eq!(comments[0].category, CommentCategory::Suggestion);
        assert_eq!(comments[1].category, CommentCategory::Bug);
    }
}
