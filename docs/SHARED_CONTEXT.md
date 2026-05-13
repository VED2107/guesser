# Cipher Clash — Shared Project Context

> **Every agent (Claude, Codex, Gemini) MUST read this before starting work.**

---

## Product Overview

**Cipher Clash** is a cross-platform multiplayer word-association game inspired by *Codenames*.  
Reference: [https://codenames.game](https://codenames.game)

- Original branding and UI (NOT a Codenames clone)
- Platforms: iOS, Android, Web (PWA)
- Real-time multiplayer (4–8 players)
- Production-ready, scalable for monetization

---

## Core Gameplay

Two teams compete. A Spymaster gives a one-word clue + number. Operatives guess cards.

### Board: 25 cards
- 9 starting team | 8 opposing | 7 neutral | 1 assassin

### Roles
- **Spymaster** — sees all card colors, gives clues
- **Operative** — guesses cards based on clues

### Win Conditions
- Team reveals all their cards → WIN
- Team reveals assassin → LOSE

---

## Technology Stack

### Frontend
- Expo SDK, React Native, Expo Router, TypeScript (strict)
- NativeWind, Reanimated, Gesture Handler
- Zustand, TanStack Query, Zod, React Hook Form

### Backend (Supabase)
- PostgreSQL, Auth, Realtime, Storage, Edge Functions, RLS

### Infrastructure
- Vercel (web), Expo EAS (mobile), GitHub Actions (CI/CD)

### Testing
- Vitest, React Native Testing Library, Playwright

### Code Quality
- ESLint, Prettier, Husky, lint-staged

---

## Architecture Principles

1. Shared game engine package (pure logic, no UI/network)
2. UI components shared across platforms
3. Backend-driven source of truth
4. Server-side validation (never trust client)
5. Minimal client state
6. Realtime synchronization
7. Offline-safe reconnection
8. Feature-based folder organization

---

## Monorepo Structure

```
cipher-clash/
├── apps/
│   ├── mobile/          # Expo (iOS + Android)
│   └── web/             # Web (Expo Web or standalone)
├── packages/
│   ├── ui/              # Shared design system
│   ├── game-engine/     # Pure game logic
│   ├── supabase/        # Typed Supabase client
│   ├── types/           # Shared TypeScript types
│   ├── config/          # ESLint, TS, Tailwind configs
│   └── utils/           # Shared utilities
├── supabase/
│   ├── migrations/
│   ├── functions/
│   ├── seeds/
│   └── config.toml
├── docs/
├── scripts/
├── .github/
└── package.json
```

---

## Agent Responsibility Map

| Agent    | Role               | Owns                                           |
| -------- | ------------------ | ----------------------------------------------- |
| Claude   | Architect + UI     | Monorepo, Expo scaffold, navigation, design system, state management, docs |
| Codex    | Engine + Testing   | Game engine, unit/integration/E2E tests, utils, CI/CD, validation |
| Gemini   | Backend + Realtime | Database schema, migrations, Edge Functions, RLS, realtime, auth, API |

### Dependency Order
```
Gemini (Schema + API) → Codex (Engine + Tests) → Claude (UI + Integration)
```

---

## Shared Contracts

All agents must respect:
1. `packages/types/` — Canonical type definitions
2. `packages/game-engine/src/types.ts` — Game state interfaces
3. `supabase/migrations/` — Database schema (Gemini owns)
4. `docs/API_REFERENCE.md` — Edge Function API contracts

---

## Code Quality Standards

- Strict TypeScript (`strict: true`) everywhere
- No `any` unless explicitly justified
- SOLID, DRY, KISS principles
- Feature-based modularization
- Comments explain *why*, not *what*
- Tests required for game engine

---

## Individual Agent Docs

- Claude → [CLAUDE_AGENT.md](./CLAUDE_AGENT.md)
- Codex → [CODEX_AGENT.md](./CODEX_AGENT.md)
- Gemini → [GEMINI_AGENT.md](./GEMINI_AGENT.md)

## Supporting Docs

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)
- [GAME_ENGINE.md](./GAME_ENGINE.md)
- [REALTIME_EVENTS.md](./REALTIME_EVENTS.md)
- [API_REFERENCE.md](./API_REFERENCE.md)
- [UI_DESIGN_SYSTEM.md](./UI_DESIGN_SYSTEM.md)
