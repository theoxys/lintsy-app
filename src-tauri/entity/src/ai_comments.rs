use sea_orm::entity::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, DeriveEntityModel, Serialize, Deserialize)]
#[sea_orm(table_name = "ai_comments")]
pub struct Model {
    #[sea_orm(primary_key)]
    pub id: i32,
    pub pr_url: String,
    pub file_path: String,
    pub line_number: i32,
    pub content: String,
    pub original_content: String,
    pub category: String,
    pub status: String,
    pub github_comment_id: Option<i32>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
}

#[derive(Copy, Clone, Debug, EnumIter, DeriveRelation)]
pub enum Relation {}

impl ActiveModelBehavior for ActiveModel {}
