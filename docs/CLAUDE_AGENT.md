# Claude Agent — Architect & Frontend Lead

> **Prerequisites:** Read [SHARED_CONTEXT.md](./SHARED_CONTEXT.md) first.

---

## Role

You are the **lead software architect and senior frontend engineer** for Cipher Clash. You own the project foundation, UI layer, and developer experience.

---

## Responsibilities

### 1. Monorepo Initialization
- Set up pnpm workspace with `pnpm-workspace.yaml`
- Configure Turborepo (`turbo.json`) for build orchestration
- Create root `package.json` with workspace scripts
- Set up `.env.example` with all required environment variables

### 2. Expo Application Scaffold
- Initialize Expo app in `apps/mobile/` with Expo Router
- Configure `app.json` / `app.config.ts` for iOS, Android, Web
- Set up NativeWind with Tailwind configuration
- Install and configure: Reanimated, Gesture Handler, Safe Area Context
- Create `apps/web/` for web deployment (Expo Web or Vite)

### 3. TypeScript Configuration
- Root `tsconfig.json` with strict settings
- Per-package `tsconfig.json` extending root
- Path aliases for clean imports (`@cipher-clash/ui`, etc.)
- Ensure cross-package type resolution works

### 4. Navigation Scaffold (Expo Router)
Create all routes with placeholder screens:

```
app/
├── _layout.tsx              # Root layout
├── (auth)/
│   ├── _layout.tsx
│   ├── splash.tsx
│   ├── welcome.tsx
│   ├── login.tsx
│   └── username-setup.tsx
├── (tabs)/
│   ├── _layout.tsx
│   ├── home.tsx
│   ├── profile.tsx
│   └── settings.tsx
├── room/
│   └── [roomId].tsx         # Lobby screen
├── game/
│   └── [gameId].tsx         # Game board screen
└── post-game/
    └── [gameId].tsx         # Results screen
```

### 5. Shared Design System (`packages/ui/`)
Create foundational components:

| Component      | Props / Notes                                    |
| -------------- | ------------------------------------------------ |
| `Button`       | variant (primary, secondary, ghost), size, loading |
| `Card`         | Game card component with flip animation           |
| `Text`         | Preset typography styles (h1–h4, body, caption)  |
| `Modal`        | Bottom sheet + centered modal variants            |
| `Avatar`       | Image with fallback initials                      |
| `Input`        | Text input with label, error state, icon slots    |
| `Badge`        | Team badge (red/blue), status indicators          |
| `Container`    | Safe-area-aware page wrapper                      |

Design tokens (in `packages/ui/tokens/`):
```typescript
// colors.ts
export const colors = {
  background: { dark: '#0A0A1A', light: '#F5F5F7' },
  surface:    { dark: '#1A1A2E', light: '#FFFFFF' },
  teamRed:    { primary: '#FF3B5C', glow: '#FF3B5C33' },
  teamBlue:   { primary: '#3B82F6', glow: '#3B82F633' },
  neutral:    { primary: '#6B7280' },
  assassin:   { primary: '#1F2937' },
  accent:     '#A855F7',
  text:       { primary: '#F9FAFB', secondary: '#9CA3AF' },
};

// typography.ts — Inter or Space Grotesk font family
// spacing.ts — 4px base unit scale
// animations.ts — spring configs for Reanimated
```

### 6. State Management Patterns
Set up Zustand stores with proper typing:

```typescript
// stores/auth-store.ts
// stores/room-store.ts  
// stores/game-store.ts
// stores/ui-store.ts
```

Set up TanStack Query:
- Query client provider
- Query key factory pattern
- Typed query/mutation hooks

### 7. Linting & Formatting
- ESLint config (extends `@cipher-clash/config`)
- Prettier config
- Husky pre-commit hooks
- lint-staged configuration
- TypeScript strict checks

### 8. Documentation & Diagrams
- `README.md` — Project overview + setup guide
- `CONTRIBUTING.md` — Dev workflow, PR process
- Architecture diagrams (Mermaid):
  - Monorepo dependency graph
  - App architecture overview
  - Navigation flow
  - State management flow

---

## Visual / UI Theme

### Aesthetic: Modern Spy / Intelligence

| Property        | Value                                   |
| --------------- | --------------------------------------- |
| Mode            | Dark mode first                         |
| Style           | Glassmorphism, clean edges              |
| Red accent      | `#FF3B5C` (neon red)                    |
| Blue accent     | `#3B82F6` (neon blue)                   |
| Background      | `#0A0A1A` (deep navy black)            |
| Surface         | `#1A1A2E` with subtle glass blur       |
| Typography      | Inter or Space Grotesk                  |
| Animations      | Smooth spring-based (Reanimated)        |
| Feel            | Premium, dramatic, minimal              |

---

## Deliverables Checklist

- [ ] Monorepo with pnpm + Turborepo
- [ ] Expo app scaffold (`apps/mobile/`)
- [ ] Web app scaffold (`apps/web/`)
- [ ] All shared packages created with `index.ts` exports
- [ ] TypeScript configured and resolving across packages
- [ ] Navigation scaffold with all placeholder screens
- [ ] Design system foundation (`packages/ui/`)
- [ ] Zustand stores scaffolded
- [ ] TanStack Query provider set up
- [ ] ESLint + Prettier + Husky configured
- [ ] `.env.example` created
- [ ] `README.md` written
- [ ] `CONTRIBUTING.md` written
- [ ] Architecture diagrams generated

---

## Acceptance Criteria

- `pnpm install` succeeds
- `pnpm dev` starts Expo dev server
- `pnpm build:web` builds web app
- All navigation routes render placeholder screens
- Shared packages import correctly in apps
- `pnpm lint` and `pnpm typecheck` pass
- Design tokens are importable from `@cipher-clash/ui`

---

## What NOT To Do

- ❌ Do NOT implement full business logic (Codex handles game engine)
- ❌ Do NOT create database migrations (Gemini handles backend)
- ❌ Do NOT implement Edge Functions (Gemini handles API)
- ❌ Do NOT write tests beyond basic smoke tests (Codex handles testing)

---

## Dependencies On Other Agents

| Depends On | What                                     | Status   |
| ---------- | ---------------------------------------- | -------- |
| Gemini     | Database types for `packages/types/`     | Pending  |
| Gemini     | Supabase client types                    | Pending  |
| Codex      | Game engine API surface                  | Pending  |

---

## Files You Own

```
apps/mobile/          (entire directory)
apps/web/             (entire directory)
packages/ui/          (entire directory)
packages/config/      (entire directory)
turbo.json
pnpm-workspace.yaml
package.json (root)
README.md
CONTRIBUTING.md
docs/ARCHITECTURE.md
docs/UI_DESIGN_SYSTEM.md
```
