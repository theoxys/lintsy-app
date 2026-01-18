use serde::{Deserialize, Serialize};
use tauri::State;
use crate::{AppState, repository::ReviewProfilesRepository};
use ::entity::review_profiles;
use sea_orm::Set;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ReviewProfileResponse {
    pub id: i32,
    pub name: String,
    pub prompt: String,
    pub icon: String,
    pub tags: Vec<String>,
    pub is_default: bool,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
}

impl From<review_profiles::Model> for ReviewProfileResponse {
    fn from(model: review_profiles::Model) -> Self {
        let tags: Vec<String> = if model.tags.is_empty() {
            Vec::new()
        } else {
            model.tags.split(',').map(|s| s.trim().to_string()).collect()
        };

        Self {
            id: model.id,
            name: model.name,
            prompt: model.prompt,
            icon: model.icon,
            tags,
            is_default: model.is_default == 1,
            created_at: model.created_at,
            updated_at: model.updated_at,
        }
    }
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ProfileTemplate {
    pub name: String,
    pub icon: String,
    pub tags: Vec<String>,
    pub prompt: String,
}

#[tauri::command]
pub async fn get_review_profiles(state: State<'_, AppState>) -> Result<Vec<ReviewProfileResponse>, String> {
    let profiles = ReviewProfilesRepository::get_all(&state.db)
        .await
        .map_err(|e| e.to_string())?;
    Ok(profiles.into_iter().map(Into::into).collect())
}

#[tauri::command]
pub async fn get_review_profile(state: State<'_, AppState>, id: i32) -> Result<Option<ReviewProfileResponse>, String> {
    let profile = ReviewProfilesRepository::get_by_id(&state.db, id)
        .await
        .map_err(|e| e.to_string())?;
    Ok(profile.map(Into::into))
}

#[tauri::command]
pub async fn get_default_review_profile(state: State<'_, AppState>) -> Result<Option<ReviewProfileResponse>, String> {
    let profile = ReviewProfilesRepository::get_default(&state.db)
        .await
        .map_err(|e| e.to_string())?;
    Ok(profile.map(Into::into))
}

#[tauri::command]
pub async fn create_review_profile(
    state: State<'_, AppState>,
    name: String,
    prompt: String,
    icon: String,
    tags: Option<Vec<String>>,
    is_default: Option<bool>,
) -> Result<ReviewProfileResponse, String> {
    // Validate name
    if name.trim().is_empty() || name.len() < 3 || name.len() > 50 {
        return Err("Name must be between 3 and 50 characters".to_string());
    }

    // Validate prompt
    if prompt.trim().is_empty() || prompt.len() < 20 || prompt.len() > 2000 {
        return Err("Prompt must be between 20 and 2000 characters".to_string());
    }

    // Validate icon
    let valid_icons = vec!["palette", "stack", "shield", "lightning", "bug", "code", "database", "device-mobile"];
    if !valid_icons.contains(&icon.as_str()) {
        return Err("Invalid icon".to_string());
    }

    // Validate and format tags
    let tags_str = if let Some(tag_vec) = tags {
        for tag in &tag_vec {
            if tag.len() < 2 || tag.len() > 20 {
                return Err("Each tag must be between 2 and 20 characters".to_string());
            }
        }
        tag_vec.join(",")
    } else {
        String::new()
    };

    let active_model = review_profiles::ActiveModel {
        name: Set(name),
        prompt: Set(prompt),
        icon: Set(icon),
        tags: Set(tags_str),
        is_default: Set(if is_default.unwrap_or(false) { 1 } else { 0 }),
        created_at: Set(Some(chrono::Utc::now().to_rfc3339())),
        updated_at: Set(Some(chrono::Utc::now().to_rfc3339())),
        ..Default::default()
    };

    let profile = ReviewProfilesRepository::create(&state.db, active_model)
        .await
        .map_err(|e| e.to_string())?;
    Ok(profile.into())
}

#[tauri::command]
pub async fn update_review_profile(
    state: State<'_, AppState>,
    id: i32,
    name: Option<String>,
    prompt: Option<String>,
    icon: Option<String>,
    tags: Option<Vec<String>>,
    is_default: Option<bool>,
) -> Result<ReviewProfileResponse, String> {
    // Validate name if provided
    if let Some(ref n) = name {
        if n.trim().is_empty() || n.len() < 3 || n.len() > 50 {
            return Err("Name must be between 3 and 50 characters".to_string());
        }
    }

    // Validate prompt if provided
    if let Some(ref p) = prompt {
        if p.trim().is_empty() || p.len() < 20 || p.len() > 2000 {
            return Err("Prompt must be between 20 and 2000 characters".to_string());
        }
    }

    // Validate icon if provided
    if let Some(ref i) = icon {
        let valid_icons = vec!["palette", "stack", "shield", "lightning", "bug", "code", "database", "device-mobile"];
        if !valid_icons.contains(&i.as_str()) {
            return Err("Invalid icon".to_string());
        }
    }

    // Validate and format tags if provided
    let tags_str = if let Some(ref tag_vec) = tags {
        for tag in tag_vec {
            if tag.len() < 2 || tag.len() > 20 {
                return Err("Each tag must be between 2 and 20 characters".to_string());
            }
        }
        Some(tag_vec.join(","))
    } else {
        None
    };

    let mut active_model = review_profiles::ActiveModel {
        id: Set(id),
        ..Default::default()
    };

    if let Some(n) = name {
        active_model.name = Set(n);
    }
    if let Some(p) = prompt {
        active_model.prompt = Set(p);
    }
    if let Some(i) = icon {
        active_model.icon = Set(i);
    }
    if let Some(t) = tags_str {
        active_model.tags = Set(t);
    }
    if let Some(d) = is_default {
        active_model.is_default = Set(if d { 1 } else { 0 });
    }

    let profile = ReviewProfilesRepository::update(&state.db, id, active_model)
        .await
        .map_err(|e| e.to_string())?;
    Ok(profile.into())
}

#[tauri::command]
pub async fn delete_review_profile(state: State<'_, AppState>, id: i32) -> Result<(), String> {
    ReviewProfilesRepository::delete(&state.db, id)
        .await
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub async fn set_default_review_profile(state: State<'_, AppState>, id: i32) -> Result<ReviewProfileResponse, String> {
    let profile = ReviewProfilesRepository::set_default(&state.db, id)
        .await
        .map_err(|e| e.to_string())?;
    Ok(profile.into())
}

#[tauri::command]
pub async fn get_profile_templates() -> Result<Vec<ProfileTemplate>, String> {
    Ok(vec![
        ProfileTemplate {
            name: "Frontend Reviewer".to_string(),
            icon: "palette".to_string(),
            tags: vec!["React".to_string(), "CSS".to_string(), "A11y".to_string()],
            prompt: "Focus on React best practices, component architecture, accessibility standards (WCAG), responsive design patterns, and CSS optimization. Check for proper state management and hooks usage.".to_string(),
        },
        ProfileTemplate {
            name: "Backend Reviewer".to_string(),
            icon: "stack".to_string(),
            tags: vec!["Node.js".to_string(), "API".to_string(), "Database".to_string()],
            prompt: "Review API design, database queries optimization, error handling, logging practices, and scalability concerns. Verify proper use of design patterns and SOLID principles.".to_string(),
        },
        ProfileTemplate {
            name: "Deep Security Reviewer".to_string(),
            icon: "shield".to_string(),
            tags: vec!["Security".to_string(), "OWASP".to_string(), "Auth".to_string()],
            prompt: "Perform thorough security analysis including SQL injection, XSS vulnerabilities, authentication flaws, authorization issues, data exposure risks, and dependency vulnerabilities.".to_string(),
        },
        ProfileTemplate {
            name: "Performance Reviewer".to_string(),
            icon: "lightning".to_string(),
            tags: vec!["Optimization".to_string(), "Caching".to_string()],
            prompt: "Analyze code for performance bottlenecks, memory leaks, inefficient algorithms, unnecessary re-renders, and optimization opportunities. Suggest caching strategies and lazy loading.".to_string(),
        },
    ])
}
