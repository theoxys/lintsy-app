# Lintsy - AI-Powered Code Review Assistant

## Project Overview

Lintsy is an open-source desktop application that uses AI to assist developers with GitHub Pull Request code reviews. The key differentiator is keeping humans in control: AI suggests comments, but developers decide what gets published.

**Core Philosophy**: Accelerate code review without removing human judgment.

## Tech Stack

| Category | Technology |
|----------|------------|
| Desktop Framework | Tauri 2 (Rust backend + WebView) |
| Frontend | React 19 + TypeScript |
| Build Tool | Vite |
| Router | TanStack Router (file-based routing) |
| State Management | Zustand |
| Data Fetching | TanStack Query |
| Styling | Tailwind CSS v4 |
| UI Components | shadcn/ui |
| Icons | Phosphor Icons |
| i18n | react-i18next |
| Database | SQLite via SeaORM |
| Package Manager | Bun |

## Project Structure

```
lintsy-app/
├── src/                           # Frontend (React)
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components
│   │   ├── onboarding/            # Onboarding flow components
│   │   └── settings/              # Settings page components
│   ├── routes/                    # TanStack Router pages
│   │   ├── __root.tsx             # Root layout
│   │   ├── index.tsx              # Home page
│   │   ├── settings.tsx           # Settings page
│   │   └── onboarding/            # 4-step onboarding flow
│   │       ├── step-1.tsx         # Language & theme
│   │       ├── step-2.tsx         # GitHub PAT
│   │       ├── step-3.tsx         # LLM API keys
│   │       └── step-4.tsx         # First review profile
│   ├── stores/                    # Zustand stores
│   │   ├── settingsStore.ts
│   │   ├── llmKeysStore.ts
│   │   └── reviewProfilesStore.ts
│   ├── hooks/                     # Custom React hooks
│   ├── lib/                       # Utilities
│   │   ├── tauri.ts               # Tauri invoke wrapper
│   │   ├── i18n.ts                # i18next configuration
│   │   └── utils.ts               # General utilities
│   ├── types/                     # TypeScript types
│   ├── locales/                   # i18n translations (en.json, pt.json)
│   └── styles.css                 # Global styles
│
├── src-tauri/                     # Backend (Rust)
│   ├── src/
│   │   ├── lib.rs                 # Tauri app setup & command registration
│   │   ├── commands/              # Tauri commands (IPC handlers)
│   │   │   ├── database.rs        # Settings commands
│   │   │   ├── github.rs          # GitHub API commands
│   │   │   ├── llm.rs             # LLM key management
│   │   │   └── review_profiles.rs # Review profile CRUD
│   │   ├── repository/            # Database repositories
│   │   ├── services/              # External service integrations
│   │   │   ├── github.rs          # GitHub API client
│   │   │   └── llm/               # LLM provider clients
│   │   │       ├── claude.rs
│   │   │       ├── openai.rs
│   │   │       ├── gemini.rs
│   │   │       └── deepseek.rs
│   │   └── db/                    # Database setup
│   ├── entity/                    # SeaORM entities
│   ├── migration/                 # Database migrations
│   ├── Cargo.toml
│   └── tauri.conf.json
│
├── .product/                      # Product documentation
│   ├── product-requirements-document.md
│   └── technical-design-document.md
└── package.json
```

## Key Concepts

### Architecture

- **Frontend (React)**: Handles UI, routing, and state management
- **Backend (Rust/Tauri)**: Handles API calls, database operations, and security
- **Communication**: Frontend calls Tauri commands via `invoke()`. All sensitive operations (API calls, key storage) happen in Rust to keep credentials secure.

### Data Flow

```
React Component → TanStack Query → invoke() → Tauri Command → Service/Repository → External API/SQLite
```

### State Management

- **Zustand stores** hold application state (settings, LLM keys, review profiles)
- **TanStack Query** handles server state and caching
- Stores sync with SQLite database via Tauri commands

## Common Commands

```bash
# Development
bun dev                    # Start frontend dev server
bun run tauri dev          # Run full Tauri app in dev mode

# Building
bun run tauri build        # Build production app

# Linting/Formatting
bun run lint               # Run Biome linter
bun run format             # Format code with Biome

# Type checking
bun run typecheck          # Run TypeScript type checker
```

## Database Schema

### Tables

- **settings**: App settings (language, theme, github_pat, selected_llm_provider, onboarding_completed)
- **llm_keys**: API keys for LLM providers (provider, api_key)
- **review_profiles**: Custom review profiles (name, prompt, icon, tags, is_default)
- **ai_comments**: AI-generated comments (pr_url, file_path, line_number, content, category, status)

### Migrations

Located in `src-tauri/migration/src/`. Run automatically on app startup.

## Tauri Commands

Commands are registered in `src-tauri/src/lib.rs`. Call from frontend:

```typescript
import { invoke } from '@tauri-apps/api/core';

// Settings
await invoke('get_settings');
await invoke('update_settings', { updates: { theme: 'dark' } });

// GitHub
await invoke('validate_github_token', { token: 'ghp_xxx' });

// LLM Keys
await invoke('get_llm_keys');
await invoke('save_llm_key', { provider: 'claude', apiKey: 'sk-xxx' });
await invoke('delete_llm_key', { provider: 'claude' });
await invoke('validate_api_key_format', { provider: 'claude', apiKey: 'sk-xxx' });

// Review Profiles
await invoke('get_review_profiles');
await invoke('create_review_profile', { name, prompt, icon, tags });
await invoke('update_review_profile', { id, name, prompt, icon, tags });
await invoke('delete_review_profile', { id });
await invoke('set_default_review_profile', { id });
await invoke('get_profile_templates');
```

## Internationalization

Uses react-i18next with translations in `src/locales/`.

```typescript
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
t('settings.title');  // Access translation
```

Supported languages: English (en), Portuguese (pt)

## Routing

TanStack Router with file-based routing in `src/routes/`.

- `/` - Home (redirects to onboarding if not completed)
- `/onboarding/step-1` through `/onboarding/step-4` - Onboarding flow
- `/settings` - Settings page

## UI Components

shadcn/ui components in `src/components/ui/`. Import and use directly:

```typescript
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
```

## Type Definitions

### Settings

```typescript
interface Settings {
  id: number;
  language: 'pt' | 'en';
  theme: 'light' | 'dark';
  github_pat: string | null;
  selected_llm_provider: LLMProvider | null;
  onboarding_completed: boolean;
}

type LLMProvider = 'claude' | 'openai' | 'gemini' | 'deepseek';
```

### Review Profile

```typescript
interface ReviewProfile {
  id: number;
  name: string;
  prompt: string;
  icon: ProfileIcon;
  tags: string[];
  isDefault: boolean;
}

type ProfileIcon = 'palette' | 'stack' | 'shield' | 'lightning' | 'bug' | 'code' | 'database' | 'device-mobile';
```

### AI Comment

```typescript
interface AIComment {
  id: number;
  prUrl: string;
  filePath: string;
  lineNumber: number;
  content: string;
  originalContent: string;
  category: 'bug' | 'suggestion' | 'nitpick' | 'security' | 'performance';
  status: 'pending' | 'sent' | 'discarded';
  githubCommentId: number | null;
}
```

## Current Implementation Status

### Completed

- 4-step onboarding flow
- Settings page (theme, language, LLM keys, review profiles)
- All Zustand stores
- Tauri commands for settings, LLM keys, review profiles
- Database schema and migrations
- i18n (English & Portuguese)
- GitHub PAT validation
- LLM API key validation

### TODO (Core Features)

- Main dashboard with PR list
- PR sidebar (PRs where user is reviewer)
- URL input to open any PR
- Diff viewer with syntax highlighting
- AI analysis integration (call LLM providers)
- AI comment display and management
- Comment actions (edit, discard, regenerate, send)
- Submit review (approve, request changes, comment)

## Development Guidelines

### Adding a New Tauri Command

1. Create/update command in `src-tauri/src/commands/`
2. Register in `src-tauri/src/lib.rs`
3. Create TypeScript types in `src/types/`
4. Add to Zustand store if needed

### Adding a New Page

1. Create route file in `src/routes/`
2. TanStack Router auto-generates route tree
3. Use existing stores and components

### Adding Translations

1. Add keys to both `src/locales/en.json` and `src/locales/pt.json`
2. Use `t('key.path')` in components

### UI Styling

- Use Tailwind CSS utility classes
- Follow existing patterns in shadcn components
- Dark mode: classes are applied via `dark:` prefix
- Theme is managed by next-themes ThemeProvider
