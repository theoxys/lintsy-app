use sea_orm_migration::prelude::*;

#[derive(DeriveMigrationName)]
pub struct Migration;

#[async_trait::async_trait]
impl MigrationTrait for Migration {
    async fn up(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // Add icon column to review_profiles table
        manager
            .alter_table(
                Table::alter()
                    .table(ReviewProfiles::Table)
                    .add_column(
                        ColumnDef::new(ReviewProfiles::Icon)
                            .string()
                            .not_null()
                            .default("code"),
                    )
                    .to_owned(),
            )
            .await?;

        // Add tags column to review_profiles table
        manager
            .alter_table(
                Table::alter()
                    .table(ReviewProfiles::Table)
                    .add_column(
                        ColumnDef::new(ReviewProfiles::Tags)
                            .string()
                            .default(""),
                    )
                    .to_owned(),
            )
            .await?;

        Ok(())
    }

    async fn down(&self, manager: &SchemaManager) -> Result<(), DbErr> {
        // Drop tags column
        manager
            .alter_table(
                Table::alter()
                    .table(ReviewProfiles::Table)
                    .drop_column(ReviewProfiles::Tags)
                    .to_owned(),
            )
            .await?;

        // Drop icon column
        manager
            .alter_table(
                Table::alter()
                    .table(ReviewProfiles::Table)
                    .drop_column(ReviewProfiles::Icon)
                    .to_owned(),
            )
            .await?;

        Ok(())
    }
}

#[derive(DeriveIden)]
enum ReviewProfiles {
    Table,
    Icon,
    Tags,
}
