use ::entity::ai_comments;
use sea_orm::*;

pub struct AiCommentsRepository;

/// Input for creating a new AI comment
pub struct CreateAICommentInput {
    pub file_path: String,
    pub line_number: i32,
    pub content: String,
    pub category: String,
}

impl AiCommentsRepository {
    /// Get all AI comments for a PR
    pub async fn get_by_pr_url(
        db: &DatabaseConnection,
        pr_url: &str,
    ) -> Result<Vec<ai_comments::Model>, DbErr> {
        ai_comments::Entity::find()
            .filter(ai_comments::Column::PrUrl.eq(pr_url))
            .order_by_asc(ai_comments::Column::FilePath)
            .order_by_asc(ai_comments::Column::LineNumber)
            .all(db)
            .await
    }

    /// Get AI comments by PR URL and status
    pub async fn get_by_pr_url_and_status(
        db: &DatabaseConnection,
        pr_url: &str,
        status: &str,
    ) -> Result<Vec<ai_comments::Model>, DbErr> {
        ai_comments::Entity::find()
            .filter(ai_comments::Column::PrUrl.eq(pr_url))
            .filter(ai_comments::Column::Status.eq(status))
            .order_by_asc(ai_comments::Column::FilePath)
            .order_by_asc(ai_comments::Column::LineNumber)
            .all(db)
            .await
    }

    /// Get a single AI comment by ID
    pub async fn get_by_id(
        db: &DatabaseConnection,
        id: i32,
    ) -> Result<Option<ai_comments::Model>, DbErr> {
        ai_comments::Entity::find_by_id(id).one(db).await
    }

    /// Create multiple AI comments in batch
    pub async fn create_batch(
        db: &DatabaseConnection,
        pr_url: &str,
        comments: Vec<CreateAICommentInput>,
    ) -> Result<Vec<ai_comments::Model>, DbErr> {
        let now = chrono::Utc::now().to_rfc3339();
        let mut created_comments = Vec::new();

        for input in comments {
            let model = ai_comments::ActiveModel {
                pr_url: Set(pr_url.to_string()),
                file_path: Set(input.file_path),
                line_number: Set(input.line_number),
                content: Set(input.content.clone()),
                original_content: Set(input.content),
                category: Set(input.category),
                status: Set("pending".to_string()),
                github_comment_id: Set(None),
                created_at: Set(Some(now.clone())),
                updated_at: Set(Some(now.clone())),
                ..Default::default()
            };

            let result = model.insert(db).await?;
            created_comments.push(result);
        }

        Ok(created_comments)
    }

    /// Update the content of an AI comment
    pub async fn update_content(
        db: &DatabaseConnection,
        id: i32,
        content: &str,
    ) -> Result<ai_comments::Model, DbErr> {
        let comment = ai_comments::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Comment not found".to_string()))?;

        let mut active: ai_comments::ActiveModel = comment.into();
        active.content = Set(content.to_string());
        active.updated_at = Set(Some(chrono::Utc::now().to_rfc3339()));

        active.update(db).await
    }

    /// Update the status of an AI comment
    pub async fn update_status(
        db: &DatabaseConnection,
        id: i32,
        status: &str,
        github_comment_id: Option<i64>,
    ) -> Result<ai_comments::Model, DbErr> {
        let comment = ai_comments::Entity::find_by_id(id)
            .one(db)
            .await?
            .ok_or(DbErr::Custom("Comment not found".to_string()))?;

        let mut active: ai_comments::ActiveModel = comment.into();
        active.status = Set(status.to_string());
        if let Some(gh_id) = github_comment_id {
            active.github_comment_id = Set(Some(gh_id));
        }
        active.updated_at = Set(Some(chrono::Utc::now().to_rfc3339()));

        active.update(db).await
    }

    /// Delete an AI comment by ID
    pub async fn delete(db: &DatabaseConnection, id: i32) -> Result<(), DbErr> {
        ai_comments::Entity::delete_by_id(id).exec(db).await?;
        Ok(())
    }

    /// Delete all AI comments for a PR
    pub async fn delete_by_pr_url(db: &DatabaseConnection, pr_url: &str) -> Result<u64, DbErr> {
        let result = ai_comments::Entity::delete_many()
            .filter(ai_comments::Column::PrUrl.eq(pr_url))
            .exec(db)
            .await?;

        Ok(result.rows_affected)
    }
}
