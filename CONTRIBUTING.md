# Contributing to Cipher Clash

## Development Workflow

1. Create a feature branch from `main`
2. Make your changes
3. Run `pnpm lint` and `pnpm typecheck` to verify
4. Commit with a descriptive message
5. Open a pull request

## Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `refactor/description` - Code refactoring
- `docs/description` - Documentation changes

## Commit Messages

Use conventional commits:

```
feat: add game card flip animation
fix: resolve room join race condition
refactor: extract query key factory
docs: update API reference
```

## Code Standards

- **TypeScript strict mode** everywhere - no `any` unless justified
- **ESLint + Prettier** - run `pnpm lint` before committing
- **Feature-based organization** - group by feature, not file type
- **Comments explain _why_, not _what_**

## Agent Ownership

| Agent  | Scope                                         |
| ------ | --------------------------------------------- |
| Claude | Monorepo, UI, navigation, state, docs         |
| Codex  | Game engine, tests, utilities, CI/CD          |
| Gemini | Database, migrations, Edge Functions, realtime |

Only modify files within your agent's scope. See `docs/SHARED_CONTEXT.md` for details.

## Pull Request Process

1. Ensure all checks pass (`pnpm lint && pnpm typecheck`)
2. Update documentation if needed
3. Request review from the appropriate agent owner
4. Squash merge into `main`

## Testing

- Unit tests: `pnpm test`
- Type checking: `pnpm typecheck`
- Linting: `pnpm lint`
