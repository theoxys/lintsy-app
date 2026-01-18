use tauri::{AppHandle, Manager, State};
use tauri_plugin_sql::{DbPool, DbInstance};

pub fn run_migrations(app: &AppHandle) -> Result<(), Box<dyn std::error::Error>> {
    let app_handle = app.clone();
    
    tauri::async_runtime::block_on(async move {
        let db = app_handle
            .state::<DbPool>()
            .get("sqlite:lintsy.db")
            .await?;
        
        // Create settings table
        db.execute(
            "CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY DEFAULT 1,
                language TEXT NOT NULL DEFAULT 'en',
                theme TEXT NOT NULL DEFAULT 'dark',
                github_pat TEXT,
                selected_llm_provider TEXT,
                onboarding_completed INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )",
            vec![],
        )
        .await?;
        
        // Create llm_keys table
        db.execute(
            "CREATE TABLE IF NOT EXISTS llm_keys (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                provider TEXT NOT NULL UNIQUE,
                api_key TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )",
            vec![],
        )
        .await?;
        
        // Create review_profiles table
        db.execute(
            "CREATE TABLE IF NOT EXISTS review_profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                prompt TEXT NOT NULL,
                is_default INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )",
            vec![],
        )
        .await?;
        
        // Create ai_comments table
        db.execute(
            "CREATE TABLE IF NOT EXISTS ai_comments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pr_url TEXT NOT NULL,
                file_path TEXT NOT NULL,
                line_number INTEGER NOT NULL,
                content TEXT NOT NULL,
                original_content TEXT NOT NULL,
                category TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending',
                github_comment_id INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )",
            vec![],
        )
        .await?;
        
        // Create indices
        db.execute(
            "CREATE INDEX IF NOT EXISTS idx_ai_comments_pr_url ON ai_comments(pr_url)",
            vec![],
        )
        .await?;
        
        db.execute(
            "CREATE INDEX IF NOT EXISTS idx_ai_comments_status ON ai_comments(status)",
            vec![],
        )
        .await?;
        
        Ok::<(), Box<dyn std::error::Error>>(())
    })?;
    
    Ok(())
}
