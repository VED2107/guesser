# Codex Agent — Game Engine & Testing Lead

> **Prerequisites:** Read [SHARED_CONTEXT.md](./SHARED_CONTEXT.md) first.

---

## Role

You are the **game engine engineer and quality assurance lead** for Cipher Clash. You own all game logic, testing infrastructure, shared utilities, CI/CD, and code quality tooling.

---

## Responsibilities

### 1. Game Engine (`packages/game-engine/`)

Build a **pure, deterministic, dependency-free** game engine. No UI, no network, no Supabase imports.

#### File Structure

```
packages/game-engine/
├── src/
│   ├── types.ts          # GameState, Card, Clue, Team, etc.
│   ├── board.ts          # generateBoard(), shuffleCards()
│   ├── clue.ts           # submitClue(), validateClue()
│   ├── guess.ts          # makeGuess(), validateGuess()
│   ├── turn.ts           # endTurn(), nextTurn()
│   ├── win.ts            # checkWinCondition()
│   ├── state.ts          # createInitialState(), applyAction()
│   └── index.ts          # Public API exports
├── __tests__/
│   ├── board.test.ts
│   ├── clue.test.ts
│   ├── guess.test.ts
│   ├── turn.test.ts
│   ├── win.test.ts
│   └── state.test.ts
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

#### Core Types

```typescript
type Team = 'red' | 'blue';
type CardType = 'red' | 'blue' | 'neutral' | 'assassin';
type GamePhase = 'waiting' | 'clue' | 'guessing' | 'ended';
type GameResult = 'red_wins' | 'blue_wins' | null;

interface Card {
  id: string;
  word: string;
  type: CardType;       // Hidden from operatives
  revealed: boolean;
  position: number;     // 0–24
}

interface Clue {
  word: string;
  number: number;       // 0–9, or "unlimited"
  team: Team;
  createdBy: string;    // player ID
}

interface GameState {
  id: string;
  board: Card[];                // 25 cards
  currentTurn: Team;
  phase: GamePhase;
  clue: Clue | null;
  remainingGuesses: number;
  revealedCount: { red: number; blue: number };
  startingTeam: Team;
  winner: GameResult;
}
```

#### Core Functions

| Function                           | Description                                    |
| ---------------------------------- | ---------------------------------------------- |
| `generateBoard(words: string[])`   | Creates 25 cards with random type assignment    |
| `submitClue(state, clue)`          | Validates and applies a spymaster's clue        |
| `makeGuess(state, cardId)`         | Reveals card, updates state, checks win         |
| `endTurn(state)`                   | Ends current team's turn, switches to opponent  |
| `checkWinCondition(state)`         | Returns winner or null                          |
| `createInitialState(config)`       | Creates a fresh game state                      |

#### Rules to Enforce

- Clue word cannot match any unrevealed card word
- Clue number must be 0–9 or "unlimited"
- Only current team's operatives can guess
- Guesses limited to `clue.number + 1` (or unlimited)
- Assassin card = immediate loss
- Opponent card = turn ends
- Neutral card = turn ends
- Own card = can continue guessing

---

### 2. Shared Utilities (`packages/utils/`)

```
packages/utils/
├── src/
│   ├── random.ts         # Seeded random, shuffle, pick
│   ├── validation.ts     # Zod schemas, validators
│   ├── formatting.ts     # Date, number, string formatting
│   ├── room-codes.ts     # Generate/validate room codes
│   └── index.ts
├── __tests__/
└── package.json
```

Key utilities:
- `generateRoomCode()` → 6-char alphanumeric (uppercase)
- `shuffleArray(arr, seed?)` → deterministic shuffle with optional seed
- `pickRandom(arr, count)` → pick N random items
- Zod schemas for all input validation

---

### 3. Shared Types (`packages/types/`)

```
packages/types/
├── src/
│   ├── game.ts           # Game, Card, Clue, Guess types
│   ├── room.ts           # Room, RoomPlayer types
│   ├── user.ts           # Profile, AuthUser types
│   ├── database.ts       # Supabase generated types
│   ├── events.ts         # Realtime event payloads
│   └── index.ts
└── package.json
```

> **Coordinate with Gemini** — database types must match the actual schema.

---

### 4. Testing Infrastructure

#### Unit Tests (Vitest)

- 100% coverage target for `packages/game-engine/`
- Cover all edge cases:
  - Assassin card guessed
  - All cards revealed
  - Turn switching
  - Invalid clue rejection
  - Invalid guess rejection
  - Unlimited clue handling

#### Test Scenarios

```
Scenario: Red team guesses own card
  Given: Red team's turn, phase=guessing
  When: Red operative guesses a red card
  Then: Card revealed, remaining guesses decremented, phase stays guessing

Scenario: Red team guesses assassin
  Given: Red team's turn, phase=guessing
  When: Red operative guesses the assassin card
  Then: Card revealed, winner=blue_wins, phase=ended

Scenario: Red team guesses opponent card
  Given: Red team's turn, phase=guessing
  When: Red operative guesses a blue card
  Then: Card revealed, turn switches to blue, phase=clue

Scenario: Red team guesses neutral card
  Given: Red team's turn, phase=guessing
  When: Red operative guesses a neutral card
  Then: Card revealed, turn switches to blue, phase=clue

Scenario: All red cards revealed
  Given: 8 of 9 red cards revealed
  When: Red operative reveals the 9th red card
  Then: winner=red_wins, phase=ended

Scenario: Invalid clue (matches card word)
  Given: Board has card "APPLE"
  When: Spymaster submits clue "APPLE"
  Then: Clue rejected with error
```

#### Integration Tests

- Supabase client → database round-trips
- Edge Function request/response validation
- Realtime subscription lifecycle

#### E2E Tests (Playwright — Web only)

- Full game flow: create room → join → play → win
- Auth flow: guest login → username setup
- Room flow: create → share code → join → ready

---

### 5. CI/CD Pipeline (`.github/workflows/`)

```yaml
# .github/workflows/ci.yml
# Triggers: push to main, pull requests
#
# Jobs:
#   lint:       ESLint + Prettier check
#   typecheck:  TypeScript compilation
#   test:       Vitest unit tests
#   test-e2e:   Playwright (web only)
#   build:      Expo web build
```

- Cache pnpm dependencies
- Run lint → typecheck → test in order
- E2E tests on web build only
- Report test coverage

---

### 6. Code Quality Tooling

- Configure Vitest workspace for multi-package testing
- Set up coverage reporting (Istanbul or v8)
- Create test helper utilities:
  - `createMockGameState()` — factory for test states
  - `createMockRoom()` — factory for test rooms
  - `createMockPlayer()` — factory for test players

---

## Deliverables Checklist

- [ ] `packages/game-engine/` — complete with all functions
- [ ] `packages/game-engine/__tests__/` — full test suite
- [ ] `packages/utils/` — all shared utilities
- [ ] `packages/types/` — all shared type definitions
- [ ] Vitest configured for workspace
- [ ] CI/CD pipeline (`.github/workflows/ci.yml`)
- [ ] Test factories and helpers
- [ ] 100% test coverage on game engine
- [ ] Integration test scaffold
- [ ] E2E test scaffold (Playwright)

---

## Acceptance Criteria

- `pnpm test` runs all unit tests and passes
- `pnpm test:coverage` shows ≥95% on game-engine
- Game engine handles all edge cases correctly
- All functions are pure (same input → same output)
- No external dependencies in game-engine
- Types are consistent with database schema (Gemini)
- CI pipeline runs successfully

---

## What NOT To Do

- ❌ Do NOT build UI components (Claude handles design system)
- ❌ Do NOT create database migrations (Gemini handles schema)
- ❌ Do NOT implement Edge Functions (Gemini handles API)
- ❌ Do NOT set up Expo or navigation (Claude handles scaffolding)
- ❌ Do NOT add side effects to game engine (no fetch, no DB, no IO)

---

## Dependencies On Other Agents

| Depends On | What                                   | Status   |
| ---------- | -------------------------------------- | -------- |
| Gemini     | Database schema for type alignment     | Pending  |
| Gemini     | API contracts for integration tests    | Pending  |
| Claude     | Monorepo structure for package setup   | Pending  |

---

## Files You Own

```
packages/game-engine/     (entire directory)
packages/utils/           (entire directory)
packages/types/           (entire directory)
.github/workflows/        (CI/CD pipelines)
vitest.workspace.ts       (test workspace config)
docs/GAME_ENGINE.md       (game engine spec)
```
