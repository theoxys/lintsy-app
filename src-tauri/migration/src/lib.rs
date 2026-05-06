pub use sea_orm_migration::prelude::*;

mod m20250117_000001_create_tables;
mod m20250118_000002_add_icon_and_tags_to_profiles;
mod m20250122_000003_add_github_profile_to_settings;

pub struct Migrator;

#[async_trait::async_trait]
impl MigratorTrait for Migrator {
    fn migrations() -> Vec<Box<dyn MigrationTrait>> {
        vec![
            Box::new(m20250117_000001_create_tables::Migration),
            Box::new(m20250118_000002_add_icon_and_tags_to_profiles::Migration),
            Box::new(m20250122_000003_add_github_profile_to_settings::Migration),
        ]
    }
}
