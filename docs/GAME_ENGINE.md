# Cipher Clash — Game Engine Specification

> **Owner:** Codex Agent | **Consumers:** Gemini (Edge Functions), Claude (UI)

---

## Overview

The game engine is a **pure, deterministic, dependency-free** TypeScript package. It contains all game rules and state transitions. No UI, no networking, no database access.

**Location:** `packages/game-engine/`

---

## Type Definitions

```typescript
// ── Teams & Cards ──────────────────────────────

type Team = 'red' | 'blue';

type CardType = 'red' | 'blue' | 'neutral' | 'assassin';

type GamePhase = 'waiting' | 'clue' | 'guessing' | 'ended';

type GameResult = 'red_wins' | 'blue_wins' | null;

type GuessResult = 'correct' | 'opponent' | 'neutral' | 'assassin';

// ── Card ───────────────────────────────────────

interface Card {
  id: string;
  word: string;
  type: CardType;
  revealed: boolean;
  position: number; // 0–24
}

// ── Clue ───────────────────────────────────────

interface Clue {
  word: string;
  number: number; // 0–9
  team: Team;
  createdBy: string;
}

// ── Game State ─────────────────────────────────

interface GameState {
  id: string;
  board: Card[]; // exactly 25 cards
  currentTurn: Team;
  phase: GamePhase;
  clue: Clue | null;
  remainingGuesses: number;
  revealedCount: { red: number; blue: number };
  startingTeam: Team;
  winner: GameResult;
}

// ── Config ─────────────────────────────────────

interface GameConfig {
  words: string[]; // must have ≥ 25 words
  startingTeam?: Team; // defaults to random
  seed?: number; // optional deterministic seed
}

// ── Action Results ─────────────────────────────

interface ClueResult {
  success: boolean;
  error?: string;
  state: GameState;
}

interface GuessResultPayload {
  success: boolean;
  error?: string;
  cardType: CardType;
  guessResult: GuessResult;
  turnEnded: boolean;
  gameEnded: boolean;
  state: GameState;
}
```

---

## Public API

### `createInitialState(config: GameConfig): GameState`

Creates a fresh game. Selects 25 random words, assigns card types, determines starting team.

**Rules:**
- Starting team gets 9 cards, other gets 8
- 7 neutral cards, 1 assassin card
- Positions 0–24 assigned randomly
- Phase starts as `'clue'`
- If no `startingTeam` given, pick randomly

---

### `generateBoard(words: string[], startingTeam: Team, seed?: number): Card[]`

Internal function. Shuffles words, picks 25, assigns types.

**Card Distribution:**
| Type       | Starting Team | Other Team |
| ---------- | ------------- | ---------- |
| Team cards | 9             | 8          |
| Neutral    | 7             | —          |
| Assassin   | 1             | —          |

---

### `submitClue(state: GameState, clue: { word: string; number: number; team: Team; createdBy: string }): ClueResult`

Spymaster submits a clue.

**Validation:**
- Phase must be `'clue'`
- `clue.team` must equal `state.currentTurn`
- `clue.word` cannot match any unrevealed card's word (case-insensitive)
- `clue.number` must be between 0 and 9 inclusive
- `clue.word` must be a single word (no spaces)

**State Transition:**
- `phase` → `'guessing'`
- `clue` → submitted clue
- `remainingGuesses` → `clue.number + 1` (0-clue = 1 guess minimum)

---

### `makeGuess(state: GameState, cardId: string): GuessResultPayload`

Operative guesses a card.

**Validation:**
- Phase must be `'guessing'`
- Card must exist in board
- Card must not already be revealed
- `remainingGuesses` must be > 0

**Logic:**
```
Reveal the card.
Update revealedCount.

If card.type == 'assassin':
  → winner = other team, phase = 'ended'

If card.type == opponent's color:
  → turn switches, phase = 'clue', clue = null

If card.type == 'neutral':
  → turn switches, phase = 'clue', clue = null

If card.type == current team's color:
  → decrement remainingGuesses
  → check if all team cards revealed → winner = current team
  → if remainingGuesses == 0 → turn switches, phase = 'clue'
  → else → stay in guessing phase
```

---

### `endTurn(state: GameState): GameState`

Operative voluntarily ends turn early.

**Validation:**
- Phase must be `'guessing'`

**State Transition:**
- Switch `currentTurn` to other team
- Set `phase` → `'clue'`
- Set `clue` → null
- Set `remainingGuesses` → 0

---

### `checkWinCondition(state: GameState): GameResult`

Checks if a team has won.

**Conditions:**
- All red cards revealed → `'red_wins'`
- All blue cards revealed → `'blue_wins'`
- Assassin revealed → other team wins
- Otherwise → `null`

---

## Edge Cases

| Scenario                          | Expected Behavior                         |
| --------------------------------- | ----------------------------------------- |
| Spymaster gives clue "0"          | 1 guess allowed (0 + 1)                   |
| All guesses used                  | Turn auto-switches                        |
| Last card of team revealed        | Game ends immediately                     |
| Assassin guessed                  | Game ends, guessing team loses            |
| Clue matches card word            | Rejected with error                       |
| Clue with spaces                  | Rejected with error                       |
| Guess on revealed card            | Rejected with error                       |
| Guess during clue phase           | Rejected with error                       |
| Clue during guessing phase        | Rejected with error                       |
| Game already ended                | All actions rejected                       |

---

## Determinism

All functions must be deterministic for the same inputs:
- Use **seeded random** (provide `seed` parameter)
- No `Date.now()`, no `Math.random()` without seed
- No side effects

This enables:
- Reproducible tests
- Server-side replay
- Debugging with exact state snapshots

---

## Test Plan

### Required Test Files

```
__tests__/
├── board.test.ts       # Board generation, card distribution
├── clue.test.ts        # Clue validation, state transitions
├── guess.test.ts       # Guess logic, all card type outcomes
├── turn.test.ts        # Turn switching, phase transitions
├── win.test.ts         # All win/lose conditions
└── state.test.ts       # Full game simulation, edge cases
```

### Coverage Target: ≥ 95%

### Key Test Scenarios

1. **Happy path:** Full game from start to red team win
2. **Assassin loss:** Operative guesses assassin
3. **Wrong guess:** Operative guesses opponent card
4. **Neutral guess:** Operative guesses neutral card
5. **Zero clue:** Spymaster gives 0, operative gets 1 guess
6. **All guesses used:** Auto-switch after clue number + 1
7. **Early end turn:** Operative ends turn voluntarily
8. **Invalid clue word:** Matches card on board
9. **Last card win:** Both team's last card scenarios
10. **Phase enforcement:** Actions rejected in wrong phase
