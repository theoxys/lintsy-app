use sea_orm::*;
use sea_orm::sea_query::Expr;
use ::entity::review_profiles;

pub struct ReviewProfilesRepository;

impl ReviewProfilesRepository {
    /// Get all review profiles
    pub async fn get_all(db: &DatabaseConnection) -> Result<Vec<review_profiles::Model>, DbErr> {
        review_profiles::Entity::find()
            .order_by_desc(review_profiles::Column::IsDefault)
            .order_by_desc(review_profiles::Column::UpdatedAt)
            .all(db)
            .await
    }

    /// Get review profile by ID
    pub async fn get_by_id(db: &DatabaseConnection, id: i32) -> Result<Option<review_profiles::Model>, DbErr> {
        review_profiles::Entity::find_by_id(id).one(db).await
    }

    /// Get default review profile
    pub async fn get_default(db: &DatabaseConnection) -> Result<Option<review_profiles::Model>, DbErr> {
        review_profiles::Entity::find()
            .filter(review_profiles::Column::IsDefault.eq(1))
            .one(db)
            .await
    }

    /// Create new review profile
    pub async fn create(db: &DatabaseConnection, model: review_profiles::ActiveModel) -> Result<review_profiles::Model, DbErr> {
        // If this profile is being set as default, unset all others
        if let Set(1) = model.is_default {
            Self::unset_all_defaults(db).await?;
        }

        let result = model.insert(db).await?;
        Ok(result)
    }

    /// Update review profile
    pub async fn update(db: &DatabaseConnection, id: i32, model: review_profiles::ActiveModel) -> Result<review_profiles::Model, DbErr> {
        // If this profile is being set as default, unset all others
        if let Set(1) = model.is_default {
            Self::unset_all_defaults(db).await?;
        }

        let profile = review_profiles::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Profile not found".to_string()))?;

        let mut active: review_profiles::ActiveModel = profile.into();

        // Apply updates
        if let Set(name) = model.name {
            active.name = Set(name);
        }
        if let Set(prompt) = model.prompt {
            active.prompt = Set(prompt);
        }
        if let Set(icon) = model.icon {
            active.icon = Set(icon);
        }
        if let Set(tags) = model.tags {
            active.tags = Set(tags);
        }
        if let Set(is_default) = model.is_default {
            active.is_default = Set(is_default);
        }

        // Update timestamp
        active.updated_at = Set(Some(chrono::Utc::now().to_rfc3339()));

        active.update(db).await
    }

    /// Delete review profile
    pub async fn delete(db: &DatabaseConnection, id: i32) -> Result<(), DbErr> {
        let profile = review_profiles::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Profile not found".to_string()))?;

        // Check if it's the default profile
        if profile.is_default == 1 {
            return Err(DbErr::Custom("Cannot delete default profile. Set another profile as default first.".to_string()));
        }

        // Check if it's the last profile
        let count = review_profiles::Entity::find().count(db).await?;
        if count <= 1 {
            return Err(DbErr::Custom("Cannot delete the last profile. At least one profile must exist.".to_string()));
        }

        review_profiles::Entity::delete_by_id(id).exec(db).await?;
        Ok(())
    }

    /// Set profile as default
    pub async fn set_default(db: &DatabaseConnection, id: i32) -> Result<review_profiles::Model, DbErr> {
        // Verify profile exists
        let profile = review_profiles::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Profile not found".to_string()))?;

        // Unset all defaults
        Self::unset_all_defaults(db).await?;

        // Set this profile as default
        let mut active: review_profiles::ActiveModel = profile.into();
        active.is_default = Set(1);
        active.updated_at = Set(Some(chrono::Utc::now().to_rfc3339()));

        active.update(db).await
    }

    /// Unset all profiles as default
    async fn unset_all_defaults(db: &DatabaseConnection) -> Result<(), DbErr> {
        review_profiles::Entity::update_many()
            .col_expr(review_profiles::Column::IsDefault, Expr::value(0))
            .exec(db)
            .await?;
        Ok(())
    }

    /// Get or create default profile (used during initialization)
    pub async fn get_or_create_default(db: &DatabaseConnection) -> Result<review_profiles::Model, DbErr> {
        // Check if any profile exists
        if let Some(default) = Self::get_default(db).await? {
            return Ok(default);
        }

        // If no profiles exist, create a default one
        let profile = review_profiles::ActiveModel {
            name: Set("General".to_string()),
            prompt: Set("Revise o código focando em:\n- Bugs e erros lógicos\n- Qualidade e legibilidade\n- Sugestões de melhorias gerais\nSeja construtivo e objetivo.".to_string()),
            icon: Set("code".to_string()),
            tags: Set("".to_string()),
            is_default: Set(1),
            created_at: Set(Some(chrono::Utc::now().to_rfc3339())),
            updated_at: Set(Some(chrono::Utc::now().to_rfc3339())),
            ..Default::default()
        };

        profile.insert(db).await
    }
}
