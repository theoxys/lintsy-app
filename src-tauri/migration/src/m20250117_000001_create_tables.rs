use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // Create settings table
        manager
            .create_table(
                Table::create()
                    .table(Settings::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(Settings::Id)
                            .integer()
                            .not_null()
                            .primary_key()
                            .default(1),
                    )
                    .col(ColumnDef::new(Settings::Language).string().not_null().default("en"))
                    .col(ColumnDef::new(Settings::Theme).string().not_null().default("dark"))
                    .col(ColumnDef::new(Settings::GithubPat).string())
                    .col(ColumnDef::new(Settings::SelectedLlmProvider).string())
                    .col(ColumnDef::new(Settings::OnboardingCompleted).integer().default(0))
                    .col(
                        ColumnDef::new(Settings::CreatedAt)
                            .date_time()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(Settings::UpdatedAt)
                            .date_time()
                            .default(Expr::current_timestamp()),
                    )
                    .to_owned(),
            )
            .await?;

        // Create llm_keys table
        manager
            .create_table(
                Table::create()
                    .table(LlmKeys::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(LlmKeys::Id)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(LlmKeys::Provider).string().not_null().unique_key())
                    .col(ColumnDef::new(LlmKeys::ApiKey).string().not_null())
                    .col(
                        ColumnDef::new(LlmKeys::CreatedAt)
                            .date_time()
                            .default(Expr::current_timestamp()),
                    )
                    .to_owned(),
            )
            .await?;

        // Create review_profiles table
        manager
            .create_table(
                Table::create()
                    .table(ReviewProfiles::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(ReviewProfiles::Id)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(ReviewProfiles::Name).string().not_null())
                    .col(ColumnDef::new(ReviewProfiles::Prompt).string().not_null())
                    .col(ColumnDef::new(ReviewProfiles::IsDefault).integer().default(0))
                    .col(
                        ColumnDef::new(ReviewProfiles::CreatedAt)
                            .date_time()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(ReviewProfiles::UpdatedAt)
                            .date_time()
                            .default(Expr::current_timestamp()),
                    )
                    .to_owned(),
            )
            .await?;

        // Create ai_comments table
        manager
            .create_table(
                Table::create()
                    .table(AiComments::Table)
                    .if_not_exists()
                    .col(
                        ColumnDef::new(AiComments::Id)
                            .integer()
                            .not_null()
                            .auto_increment()
                            .primary_key(),
                    )
                    .col(ColumnDef::new(AiComments::PrUrl).string().not_null())
                    .col(ColumnDef::new(AiComments::FilePath).string().not_null())
                    .col(ColumnDef::new(AiComments::LineNumber).integer().not_null())
                    .col(ColumnDef::new(AiComments::Content).string().not_null())
                    .col(ColumnDef::new(AiComments::OriginalContent).string().not_null())
                    .col(ColumnDef::new(AiComments::Category).string().not_null())
                    .col(ColumnDef::new(AiComments::Status).string().not_null().default("pending"))
                    .col(ColumnDef::new(AiComments::GithubCommentId).integer())
                    .col(
                        ColumnDef::new(AiComments::CreatedAt)
                            .date_time()
                            .default(Expr::current_timestamp()),
                    )
                    .col(
                        ColumnDef::new(AiComments::UpdatedAt)
                            .date_time()
                            .default(Expr::current_timestamp()),
                    )
                    .to_owned(),
            )
            .await?;

        // Create indices
        manager
            .create_index(
                Index::create()
                    .if_not_exists()
                    .name("idx_ai_comments_pr_url")
                    .table(AiComments::Table)
                    .col(AiComments::PrUrl)
                    .to_owned(),
            )
            .await?;

        manager
            .create_index(
                Index::create()
                    .if_not_exists()
                    .name("idx_ai_comments_status")
                    .table(AiComments::Table)
                    .col(AiComments::Status)
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        manager
            .drop_table(Table::drop().table(AiComments::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(ReviewProfiles::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(LlmKeys::Table).to_owned())
            .await?;
        manager
            .drop_table(Table::drop().table(Settings::Table).to_owned())
            .await?;
        Ok(())
    }
}

#[derive(DeriveIden)]
enum Settings {
    Table,
    Id,
    Language,
    Theme,
    GithubPat,
    SelectedLlmProvider,
    OnboardingCompleted,
    CreatedAt,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum LlmKeys {
    Table,
    Id,
    Provider,
    ApiKey,
    CreatedAt,
}

#[derive(DeriveIden)]
enum ReviewProfiles {
    Table,
    Id,
    Name,
    Prompt,
    IsDefault,
    CreatedAt,
    UpdatedAt,
}

#[derive(DeriveIden)]
enum AiComments {
    Table,
    Id,
    PrUrl,
    FilePath,
    LineNumber,
    Content,
    OriginalContent,
    Category,
    Status,
    GithubCommentId,
    CreatedAt,
    UpdatedAt,
}
