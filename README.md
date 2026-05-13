# Cipher Clash

A cross-platform multiplayer word-association game inspired by Codenames. Built with Expo, React Native, and Supabase.

## Tech Stack

- **Frontend:** Expo SDK, React Native, Expo Router, TypeScript, NativeWind
- **State:** Zustand, TanStack Query
- **Backend:** Supabase (PostgreSQL, Auth, Realtime, Edge Functions)
- **Monorepo:** pnpm workspaces, Turborepo
- **Code Quality:** ESLint, Prettier, Husky, lint-staged

## Getting Started

### Prerequisites

- Node.js >= 20
- pnpm >= 9
- Expo CLI (`npx expo`)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/cipher-clash.git
cd cipher-clash

# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env.local
```

### Development

```bash
# Start Expo dev server (mobile)
pnpm dev

# Start web only
pnpm dev --filter=@cipher-clash/web

# Build web
pnpm build:web
```

### Code Quality

```bash
# Lint all packages
pnpm lint

# Type check all packages
pnpm typecheck

# Format code
pnpm format
```

## Project Structure

```
cipher-clash/
├── apps/
│   ├── mobile/          # Expo app (iOS, Android, Web)
│   └── web/             # Web deployment
├── packages/
│   ├── ui/              # Shared design system & components
│   ├── config/          # ESLint, TypeScript, Tailwind configs
│   ├── game-engine/     # Pure game logic (owned by Codex)
│   ├── types/           # Shared TypeScript types
│   └── utils/           # Shared utilities
├── supabase/            # Database migrations & Edge Functions
└── docs/                # Architecture & design docs
```

## Design System

Dark-mode-first with a modern spy/intelligence aesthetic. Uses glassmorphism, neon red (#FF3B5C) and blue (#3B82F6) team accents, and Space Grotesk/Inter typography.

See [docs/UI_DESIGN_SYSTEM.md](docs/UI_DESIGN_SYSTEM.md) for full specs.

## License

Private - All rights reserved.
