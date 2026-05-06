use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // Add github_username column to settings table
        manager
            .alter_table(
                Table::alter()
                    .table(Settings::Table)
                    .add_column(ColumnDef::new(Settings::GithubUsername).string())
                    .to_owned(),
            )
            .await?;

        // Add github_avatar_url column to settings table
        manager
            .alter_table(
                Table::alter()
                    .table(Settings::Table)
                    .add_column(ColumnDef::new(Settings::GithubAvatarUrl).string())
                    .to_owned(),
            )
            .await?;

        // Add github_display_name column to settings table
        manager
            .alter_table(
                Table::alter()
                    .table(Settings::Table)
                    .add_column(ColumnDef::new(Settings::GithubDisplayName).string())
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // Drop github_display_name column
        manager
            .alter_table(
                Table::alter()
                    .table(Settings::Table)
                    .drop_column(Settings::GithubDisplayName)
                    .to_owned(),
            )
            .await?;

        // Drop github_avatar_url column
        manager
            .alter_table(
                Table::alter()
                    .table(Settings::Table)
                    .drop_column(Settings::GithubAvatarUrl)
                    .to_owned(),
            )
            .await?;

        // Drop github_username column
        manager
            .alter_table(
                Table::alter()
                    .table(Settings::Table)
                    .drop_column(Settings::GithubUsername)
                    .to_owned(),
            )
            .await?;

        Ok(())
    }
}

#[derive(DeriveIden)]
enum Settings {
    Table,
    GithubUsername,
    GithubAvatarUrl,
    GithubDisplayName,
}
