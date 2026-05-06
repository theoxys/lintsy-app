use ::entity::settings;
use sea_orm::*;

pub struct SettingsRepository;

impl SettingsRepository {
    /// Find settings by ID
    pub async fn find_by_id(
        db: &DatabaseConnection,
        id: i32,
    ) -> Result<Option<settings::Model>, DbErr> {
        settings::Entity::find_by_id(id).one(db).await
    }

    /// Get settings or create default if not exists
    pub async fn get_or_create_default(db: &DatabaseConnection) -> Result<settings::Model, DbErr> {
        match Self::find_by_id(db, 1).await? {
            Some(s) => Ok(s),
            None => {
                let default = settings::ActiveModel {
                    id: Set(1),
                    language: Set("en".to_string()),
                    theme: Set("dark".to_string()),
                    github_pat: NotSet,
                    selected_llm_provider: NotSet,
                    onboarding_completed: Set(0),
                    github_username: NotSet,
                    github_avatar_url: NotSet,
                    github_display_name: NotSet,
                    created_at: NotSet,
                    updated_at: NotSet,
                };
                default.insert(db).await
            }
        }
    }

    /// Update settings
    #[allow(clippy::too_many_arguments)]
    pub async fn update(
        db: &DatabaseConnection,
        id: i32,
        language: Option<String>,
        theme: Option<String>,
        github_pat: Option<Option<String>>,
        selected_llm_provider: Option<Option<String>>,
        onboarding_completed: Option<i32>,
        github_username: Option<Option<String>>,
        github_avatar_url: Option<Option<String>>,
        github_display_name: Option<Option<String>>,
    ) -> Result<settings::Model, DbErr> {
        let model = settings::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or(DbErr::RecordNotFound("Settings not found".to_string()))?;

        let mut active: settings::ActiveModel = model.into();

        if let Some(lang) = language {
            active.language = Set(lang);
        }
        if let Some(t) = theme {
            active.theme = Set(t);
        }
        if let Some(pat) = github_pat {
            active.github_pat = Set(pat);
        }
        if let Some(provider) = selected_llm_provider {
            active.selected_llm_provider = Set(provider);
        }
        if let Some(completed) = onboarding_completed {
            active.onboarding_completed = Set(completed);
        }
        if let Some(username) = github_username {
            active.github_username = Set(username);
        }
        if let Some(avatar_url) = github_avatar_url {
            active.github_avatar_url = Set(avatar_url);
        }
        if let Some(display_name) = github_display_name {
            active.github_display_name = Set(display_name);
        }

        // Update timestamp
        active.updated_at = Set(Some(chrono::Utc::now().to_rfc3339()));

        active.update(db).await
    }
}
