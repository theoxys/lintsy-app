use sea_orm::*;
use ::entity::llm_keys;

pub struct LlmKeysRepository;

impl LlmKeysRepository {
    /// Get all LLM keys
    pub async fn get_all(db: &DatabaseConnection) -> Result<Vec<llm_keys::Model>, DbErr> {
        llm_keys::Entity::find().all(db).await
    }

    /// Get LLM key by provider
    pub async fn get_by_provider(
        db: &DatabaseConnection,
        provider: &str,
    ) -> Result<Option<llm_keys::Model>, DbErr> {
        llm_keys::Entity::find()
            .filter(llm_keys::Column::Provider.eq(provider))
            .one(db)
            .await
    }

    /// Upsert (insert or update) LLM key
    pub async fn upsert(
        db: &DatabaseConnection,
        provider: String,
        api_key: String,
    ) -> Result<llm_keys::Model, DbErr> {
        // Check if key exists for this provider
        let existing = Self::get_by_provider(db, &provider).await?;

        if let Some(existing_key) = existing {
            // Update existing
            let mut active: llm_keys::ActiveModel = existing_key.into();
            active.api_key = Set(api_key);
            active.update(db).await
        } else {
            // Insert new
            let new_key = llm_keys::ActiveModel {
                id: NotSet,
                provider: Set(provider),
                api_key: Set(api_key),
                created_at: NotSet,
            };
            new_key.insert(db).await
        }
    }

    /// Delete LLM key by provider
    pub async fn delete(db: &DatabaseConnection, provider: &str) -> Result<DeleteResult, DbErr> {
        llm_keys::Entity::delete_many()
            .filter(llm_keys::Column::Provider.eq(provider))
            .exec(db)
            .await
    }

    /// Get list of configured providers
    pub async fn get_configured_providers(db: &DatabaseConnection) -> Result<Vec<String>, DbErr> {
        let keys = Self::get_all(db).await?;
        Ok(keys.into_iter().map(|k| k.provider).collect())
    }
}
