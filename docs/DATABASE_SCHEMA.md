# Cipher Clash — Database Schema

> **Owner:** Gemini Agent | **Consumers:** All agents

---

## Entity Relationship Diagram

```mermaid
erDiagram
    profiles ||--o{ rooms : "hosts"
    profiles ||--o{ room_players : "joins"
    profiles ||--o{ guesses : "makes"
    profiles ||--o{ clues : "creates"
    profiles ||--o{ messages : "sends"

    rooms ||--o{ room_players : "contains"
    rooms ||--o{ games : "has"
    rooms ||--o{ messages : "has"

    games ||--o{ cards : "contains"
    games ||--o{ clues : "has"
    games ||--o{ guesses : "has"

    cards ||--o{ guesses : "target of"

    word_packs ||--o{ words : "contains"

    profiles {
        uuid id PK
        text username UK
        text avatar_url
        int rating
        int wins
        int losses
        timestamp created_at
    }

    rooms {
        uuid id PK
        text room_code UK
        uuid host_id FK
        text status
        boolean is_private
        int max_players
        timestamp created_at
    }

    room_players {
        uuid room_id FK
        uuid user_id FK
        text team
        text role
        boolean is_ready
        timestamp joined_at
    }

    games {
        uuid id PK
        uuid room_id FK
        text status
        text current_turn
        text clue_word
        int clue_number
        int remaining_guesses
        text winner_team
        timestamp started_at
        timestamp ended_at
    }

    cards {
        uuid id PK
        uuid game_id FK
        text word
        text card_type
        boolean revealed
        int position
    }

    clues {
        uuid id PK
        uuid game_id FK
        text team
        text clue_word
        int clue_number
        uuid created_by FK
        timestamp created_at
    }

    guesses {
        uuid id PK
        uuid game_id FK
        uuid card_id FK
        uuid player_id FK
        text result
        timestamp created_at
    }

    messages {
        uuid id PK
        uuid room_id FK
        uuid user_id FK
        text message
        timestamp created_at
    }

    word_packs {
        uuid id PK
        text name
        text category
    }

    words {
        uuid id PK
        uuid word_pack_id FK
        text word
    }
```

---

## Table Definitions

### `profiles`

| Column      | Type        | Constraints          | Default            |
| ----------- | ----------- | -------------------- | ------------------- |
| id          | uuid        | PK, FK → auth.users | `auth.uid()`       |
| username    | text        | UNIQUE, nullable     | null                |
| avatar_url  | text        | nullable             | null                |
| rating      | integer     | NOT NULL             | 1000                |
| wins        | integer     | NOT NULL             | 0                   |
| losses      | integer     | NOT NULL             | 0                   |
| created_at  | timestamptz | NOT NULL             | `now()`             |

### `rooms`

| Column      | Type        | Constraints          | Default            |
| ----------- | ----------- | -------------------- | ------------------- |
| id          | uuid        | PK                   | `gen_random_uuid()` |
| room_code   | text(6)     | UNIQUE, NOT NULL     | —                   |
| host_id     | uuid        | FK → profiles.id     | —                   |
| status      | text        | NOT NULL             | `'waiting'`         |
| is_private  | boolean     | NOT NULL             | false               |
| max_players | integer     | NOT NULL             | 8                   |
| created_at  | timestamptz | NOT NULL             | `now()`             |

**Status enum:** `waiting`, `playing`, `finished`, `abandoned`

### `room_players`

| Column    | Type        | Constraints                      | Default   |
| --------- | ----------- | -------------------------------- | --------- |
| room_id   | uuid        | FK → rooms.id, PK (composite)   | —         |
| user_id   | uuid        | FK → profiles.id, PK (composite)| —         |
| team      | text        | nullable                         | null      |
| role      | text        | nullable                         | null      |
| is_ready  | boolean     | NOT NULL                         | false     |
| joined_at | timestamptz | NOT NULL                         | `now()`   |

**Team enum:** `red`, `blue`  
**Role enum:** `spymaster`, `operative`

### `games`

| Column            | Type        | Constraints      | Default             |
| ----------------- | ----------- | ---------------- | -------------------- |
| id                | uuid        | PK               | `gen_random_uuid()`  |
| room_id           | uuid        | FK → rooms.id    | —                    |
| status            | text        | NOT NULL         | `'active'`           |
| current_turn      | text        | NOT NULL         | —                    |
| clue_word         | text        | nullable         | null                 |
| clue_number       | integer     | nullable         | null                 |
| remaining_guesses | integer     | nullable         | null                 |
| winner_team       | text        | nullable         | null                 |
| started_at        | timestamptz | NOT NULL         | `now()`              |
| ended_at          | timestamptz | nullable         | null                 |

**Status enum:** `active`, `finished`

### `cards`

| Column    | Type    | Constraints       | Default             |
| --------- | ------- | ----------------- | -------------------- |
| id        | uuid    | PK                | `gen_random_uuid()`  |
| game_id   | uuid    | FK → games.id     | —                    |
| word      | text    | NOT NULL          | —                    |
| card_type | text    | NOT NULL          | —                    |
| revealed  | boolean | NOT NULL          | false                |
| position  | integer | NOT NULL          | —                    |

**Card type enum:** `red`, `blue`, `neutral`, `assassin`

> ⚠️ **SECURITY CRITICAL:** `card_type` must be hidden from operatives via RLS until `revealed = true`.

### `clues`

| Column      | Type        | Constraints        | Default             |
| ----------- | ----------- | ------------------ | -------------------- |
| id          | uuid        | PK                 | `gen_random_uuid()`  |
| game_id     | uuid        | FK → games.id      | —                    |
| team        | text        | NOT NULL           | —                    |
| clue_word   | text        | NOT NULL           | —                    |
| clue_number | integer     | NOT NULL           | —                    |
| created_by  | uuid        | FK → profiles.id   | —                    |
| created_at  | timestamptz | NOT NULL           | `now()`              |

### `guesses`

| Column     | Type        | Constraints        | Default             |
| ---------- | ----------- | ------------------ | -------------------- |
| id         | uuid        | PK                 | `gen_random_uuid()`  |
| game_id    | uuid        | FK → games.id      | —                    |
| card_id    | uuid        | FK → cards.id      | —                    |
| player_id  | uuid        | FK → profiles.id   | —                    |
| result     | text        | NOT NULL           | —                    |
| created_at | timestamptz | NOT NULL           | `now()`              |

**Result enum:** `correct`, `opponent`, `neutral`, `assassin`

### `messages`

| Column     | Type        | Constraints        | Default             |
| ---------- | ----------- | ------------------ | -------------------- |
| id         | uuid        | PK                 | `gen_random_uuid()`  |
| room_id    | uuid        | FK → rooms.id      | —                    |
| user_id    | uuid        | FK → profiles.id   | —                    |
| message    | text        | NOT NULL           | —                    |
| created_at | timestamptz | NOT NULL           | `now()`              |

### `word_packs`

| Column   | Type | Constraints   | Default             |
| -------- | ---- | ------------- | -------------------- |
| id       | uuid | PK            | `gen_random_uuid()`  |
| name     | text | NOT NULL, UK  | —                    |
| category | text | NOT NULL      | —                    |

### `words`

| Column       | Type | Constraints          | Default             |
| ------------ | ---- | -------------------- | -------------------- |
| id           | uuid | PK                   | `gen_random_uuid()`  |
| word_pack_id | uuid | FK → word_packs.id   | —                    |
| word         | text | NOT NULL             | —                    |

---

## Indexes

```sql
CREATE INDEX idx_rooms_code ON rooms(room_code);
CREATE INDEX idx_rooms_status ON rooms(status);
CREATE INDEX idx_room_players_room ON room_players(room_id);
CREATE INDEX idx_games_room ON games(room_id);
CREATE INDEX idx_cards_game ON cards(game_id);
CREATE INDEX idx_clues_game ON clues(game_id);
CREATE INDEX idx_guesses_game ON guesses(game_id);
CREATE INDEX idx_messages_room ON messages(room_id);
CREATE INDEX idx_words_pack ON words(word_pack_id);
```

---

## Key Constraints Summary

- `room_players` has composite PK: `(room_id, user_id)` — a player can only join a room once
- `cards.position` should be unique within a game: `UNIQUE(game_id, position)`
- `rooms.room_code` is globally unique, 6 characters, uppercase alphanumeric
- All FKs use `ON DELETE CASCADE` where appropriate
