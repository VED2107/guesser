# Gemini Agent — Backend & Realtime Lead

> **Prerequisites:** Read [SHARED_CONTEXT.md](./SHARED_CONTEXT.md) first.

---

## Role

You are the **backend architect and realtime systems engineer** for Cipher Clash. You own the database, authentication, server-side logic, realtime events, and security.

---

## Responsibilities

### 1. Database Schema (PostgreSQL via Supabase)

> See full schema spec: [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)

Create SQL migrations in `supabase/migrations/`.

#### Tables Summary

| Table          | Purpose                        | Key Columns                           |
| -------------- | ------------------------------ | ------------------------------------- |
| `profiles`     | User profiles                  | id, username, avatar_url, rating      |
| `rooms`        | Game lobbies                   | id, room_code, host_id, status        |
| `room_players` | Players in a room              | room_id, user_id, team, role          |
| `games`        | Active/completed games         | id, room_id, status, current_turn     |
| `cards`        | Board cards per game           | id, game_id, word, card_type, revealed|
| `clues`        | Clue history                   | id, game_id, team, clue_word          |
| `guesses`      | Guess history                  | id, game_id, card_id, player_id       |
| `messages`     | Chat messages                  | id, room_id, user_id, message         |
| `word_packs`   | Word pack definitions          | id, name, category                    |
| `words`        | Individual words in packs      | id, word_pack_id, word                |

#### Migration Files

```
supabase/migrations/
├── 00001_create_profiles.sql
├── 00002_create_rooms.sql
├── 00003_create_room_players.sql
├── 00004_create_games.sql
├── 00005_create_cards.sql
├── 00006_create_clues.sql
├── 00007_create_guesses.sql
├── 00008_create_messages.sql
├── 00009_create_word_packs.sql
├── 00010_create_words.sql
├── 00011_enable_rls.sql
├── 00012_create_rls_policies.sql
└── 00013_create_functions.sql
```

---

### 2. Row Level Security (RLS)

**Enable RLS on ALL tables.** Key policies:

#### profiles
- SELECT: Anyone can read public profiles
- UPDATE: Only own profile
- INSERT: Only on signup (via trigger)

#### rooms
- SELECT: Public rooms visible to all; private rooms only to members
- INSERT: Any authenticated user
- UPDATE: Only host can update room settings
- DELETE: Only host

#### room_players
- SELECT: All players in the room
- INSERT: Authenticated users (self only)
- DELETE: Self or host can remove

#### cards
- SELECT: **CRITICAL** — Operatives can only see `word`, `position`, `revealed`. Card `type` is hidden until `revealed = true`. Spymasters see all.
- INSERT/UPDATE: Only Edge Functions (service role)

#### games
- SELECT: Players in the room
- UPDATE: Only Edge Functions (service role)

#### clues / guesses
- SELECT: Players in the game
- INSERT: Only via Edge Functions

---

### 3. Edge Functions (`supabase/functions/`)

> See full API spec: [API_REFERENCE.md](./API_REFERENCE.md)

Each Edge Function handles one game action. All written in **Deno/TypeScript**.

```
supabase/functions/
├── create-room/index.ts
├── join-room/index.ts
├── leave-room/index.ts
├── start-game/index.ts
├── submit-clue/index.ts
├── make-guess/index.ts
├── end-turn/index.ts
└── rematch/index.ts
```

#### Edge Function Pattern

```typescript
// Every Edge Function follows this pattern:
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req: Request) => {
  // 1. Authenticate user
  // 2. Parse and validate input (Zod)
  // 3. Check permissions
  // 4. Execute game logic (import from game-engine concepts)
  // 5. Update database
  // 6. Return response
})
```

#### Function Specifications

**`create-room`**
- Input: `{ is_private: boolean }`
- Auth: Required
- Logic: Generate room code, insert room, add host as player
- Returns: `{ room_id, room_code }`

**`join-room`**
- Input: `{ room_code: string }`
- Auth: Required
- Validation: Room exists, not full, not started
- Logic: Add player to room_players
- Returns: `{ room_id }`

**`start-game`**
- Input: `{ room_id: string }`
- Auth: Host only
- Validation: All players ready, valid team composition (1 spymaster each)
- Logic: Generate board, create game, create cards
- Returns: `{ game_id }`

**`submit-clue`**
- Input: `{ game_id, clue_word, clue_number }`
- Auth: Current team's spymaster only
- Validation: Phase is 'clue', valid clue word, valid number
- Logic: Insert clue, update game phase to 'guessing'
- Returns: `{ success: true }`

**`make-guess`**
- Input: `{ game_id, card_id }`
- Auth: Current team's operative only
- Validation: Phase is 'guessing', card not revealed
- Logic: Reveal card, check result, update state
- Returns: `{ card_type, game_state }`

**`end-turn`**
- Input: `{ game_id }`
- Auth: Current team's operative only
- Validation: Phase is 'guessing'
- Logic: Switch turn, reset phase to 'clue'
- Returns: `{ success: true }`

---

### 4. Realtime Architecture

> See full spec: [REALTIME_EVENTS.md](./REALTIME_EVENTS.md)

#### Channels

| Channel Pattern          | Purpose                     |
| ------------------------ | --------------------------- |
| `room:{roomId}`          | Room state + player changes |
| `game:{gameId}`          | Game state changes          |
| `chat:{roomId}`          | Chat messages               |
| `presence:{roomId}`      | Online/offline status       |

#### Realtime Flow

```
Player Action → Edge Function → Database Update → Realtime Broadcast → All Clients
```

#### Events

| Event              | Payload                              | Trigger                     |
| ------------------ | ------------------------------------ | --------------------------- |
| `room_joined`      | `{ user_id, team, role }`            | Player joins room           |
| `room_left`        | `{ user_id }`                        | Player leaves room          |
| `team_changed`     | `{ user_id, new_team }`             | Player switches team        |
| `player_ready`     | `{ user_id, is_ready }`             | Player toggles ready        |
| `game_started`     | `{ game_id }`                        | Host starts game            |
| `clue_submitted`   | `{ clue_word, clue_number, team }`  | Spymaster gives clue        |
| `card_revealed`    | `{ card_id, card_type, guessed_by }`| Operative guesses card      |
| `turn_ended`       | `{ next_team }`                      | Turn passes                 |
| `game_finished`    | `{ winner, reason }`                | Win condition met           |

---

### 5. Authentication

Configure Supabase Auth:
- **Guest login** — anonymous auth (no email required)
- **Email OTP** — passwordless email login
- Username setup flow (update `profiles` table post-auth)
- Avatar selection (preset URLs or Supabase Storage)

Auth trigger:
```sql
-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (new.id);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

---

### 6. Seed Data (`supabase/seeds/`)

Create default word packs:

```
supabase/seeds/
├── word_packs.sql        # Default pack definitions
└── words.sql             # 400+ words across categories
```

Categories: General, Animals, Food, Technology, Geography, Science

---

### 7. Supabase Client Package (`packages/supabase/`)

```
packages/supabase/
├── src/
│   ├── client.ts         # Typed Supabase client factory
│   ├── queries/
│   │   ├── rooms.ts      # Room query functions
│   │   ├── games.ts      # Game query functions
│   │   └── profiles.ts   # Profile query functions
│   ├── mutations/
│   │   ├── rooms.ts      # Room mutation functions
│   │   ├── games.ts      # Game mutation functions
│   │   └── profiles.ts   # Profile mutation functions
│   ├── realtime/
│   │   ├── room-channel.ts
│   │   ├── game-channel.ts
│   │   └── presence.ts
│   └── index.ts
└── package.json
```

---

## Security Rules (CRITICAL)

### Client Must NEVER:
- Decide turn outcomes
- See unrevealed card types (as operative)
- Trust local state for game authority
- Directly modify game/cards/clues/guesses tables

### Server Must:
- Validate ALL actions via Edge Functions
- Enforce role permissions (spymaster vs operative)
- Prevent cheating (validate turn order, card visibility)
- Use service role key for privileged operations
- Rate limit Edge Function calls

---

## Deliverables Checklist

- [ ] All database migration files
- [ ] RLS policies on every table
- [ ] Auth trigger for profile creation
- [ ] All Edge Functions implemented
- [ ] Realtime channel configuration
- [ ] Supabase client package (`packages/supabase/`)
- [ ] Seed data for word packs (400+ words)
- [ ] `supabase/config.toml` configured
- [ ] Generated database types
- [ ] API contracts documented

---

## Acceptance Criteria

- `supabase db push` applies all migrations
- `supabase functions serve` runs Edge Functions locally
- RLS blocks unauthorized access
- Edge Functions validate all inputs
- Realtime events fire on state changes
- Auth flow works (guest + email OTP)
- Card types hidden from operatives via RLS
- Seed data loads correctly

---

## What NOT To Do

- ❌ Do NOT build UI components (Claude handles frontend)
- ❌ Do NOT write the game engine logic (Codex handles it)
- ❌ Do NOT configure Expo or navigation (Claude handles it)
- ❌ Do NOT write unit tests for game logic (Codex handles testing)
- ❌ Do NOT set up CI/CD (Codex handles pipeline)

---

## Dependencies On Other Agents

| Depends On | What                                     | Status   |
| ---------- | ---------------------------------------- | -------- |
| Codex      | Game engine types for consistency        | Pending  |
| Claude     | Monorepo structure for package placement | Pending  |

---

## Files You Own

```
supabase/                 (entire directory)
packages/supabase/        (entire directory)
docs/DATABASE_SCHEMA.md
docs/API_REFERENCE.md
docs/REALTIME_EVENTS.md
```
