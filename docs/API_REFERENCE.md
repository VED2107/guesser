# Cipher Clash — API Reference (Edge Functions)

> **Owner:** Gemini Agent | **Consumers:** All agents

---

## Base URL

```
Local:      http://localhost:54321/functions/v1
Production: https://<project-ref>.supabase.co/functions/v1
```

## Authentication

All endpoints require a valid Supabase JWT in the `Authorization` header:
```
Authorization: Bearer <access_token>
```

---

## Endpoints

### POST `/create-room`

Creates a new game room.

**Request:**
```json
{
  "is_private": false
}
```

**Response (201):**
```json
{
  "room_id": "uuid",
  "room_code": "ABC123"
}
```

**Errors:**
| Code | Reason                    |
| ---- | ------------------------- |
| 401  | Not authenticated         |
| 429  | Rate limited              |

---

### POST `/join-room`

Joins an existing room by code.

**Request:**
```json
{
  "room_code": "ABC123"
}
```

**Response (200):**
```json
{
  "room_id": "uuid",
  "players": []
}
```

**Errors:**
| Code | Reason                    |
| ---- | ------------------------- |
| 401  | Not authenticated         |
| 404  | Room not found            |
| 409  | Room full                 |
| 409  | Game already started      |

---

### POST `/leave-room`

Leaves a room. If host leaves, host transfers to next player or room closes.

**Request:**
```json
{
  "room_id": "uuid"
}
```

**Response (200):**
```json
{
  "success": true
}
```

---

### POST `/start-game`

Starts a new game in a room. Host only.

**Request:**
```json
{
  "room_id": "uuid"
}
```

**Validation:**
- Caller must be host
- At least 4 players
- Each team has exactly 1 spymaster
- All players ready

**Response (201):**
```json
{
  "game_id": "uuid",
  "starting_team": "red"
}
```

**Errors:**
| Code | Reason                    |
| ---- | ------------------------- |
| 401  | Not authenticated         |
| 403  | Not the host              |
| 422  | Invalid team composition  |
| 422  | Not all players ready     |
| 422  | Not enough players        |

---

### POST `/submit-clue`

Spymaster submits a clue.

**Request:**
```json
{
  "game_id": "uuid",
  "clue_word": "fruit",
  "clue_number": 3
}
```

**Validation:**
- Caller is current team's spymaster
- Game phase is `clue`
- Clue word is single word (no spaces)
- Clue word doesn't match unrevealed card
- Number is 0–9

**Response (200):**
```json
{
  "success": true,
  "remaining_guesses": 4
}
```

**Errors:**
| Code | Reason                    |
| ---- | ------------------------- |
| 401  | Not authenticated         |
| 403  | Not your turn             |
| 403  | Not a spymaster           |
| 422  | Invalid clue word         |
| 422  | Invalid clue number       |
| 422  | Wrong game phase          |

---

### POST `/make-guess`

Operative guesses a card.

**Request:**
```json
{
  "game_id": "uuid",
  "card_id": "uuid"
}
```

**Validation:**
- Caller is current team's operative
- Game phase is `guessing`
- Card not already revealed
- Remaining guesses > 0

**Response (200):**
```json
{
  "card_type": "red",
  "guess_result": "correct",
  "remaining_guesses": 2,
  "turn_ended": false,
  "game_ended": false,
  "winner": null
}
```

**Errors:**
| Code | Reason                    |
| ---- | ------------------------- |
| 401  | Not authenticated         |
| 403  | Not your turn             |
| 403  | Not an operative          |
| 404  | Card not found            |
| 422  | Card already revealed     |
| 422  | No guesses remaining      |
| 422  | Wrong game phase          |

---

### POST `/end-turn`

Operative voluntarily ends their team's turn.

**Request:**
```json
{
  "game_id": "uuid"
}
```

**Response (200):**
```json
{
  "success": true,
  "next_team": "blue"
}
```

**Errors:**
| Code | Reason                    |
| ---- | ------------------------- |
| 403  | Not your turn             |
| 422  | Wrong game phase          |

---

### POST `/rematch`

Creates a new game in the same room with same players.

**Request:**
```json
{
  "room_id": "uuid"
}
```

**Response (201):**
```json
{
  "game_id": "uuid",
  "starting_team": "blue"
}
```

---

## Common Error Response Format

All errors follow this structure:

```json
{
  "error": {
    "code": "INVALID_CLUE",
    "message": "Clue word matches a card on the board",
    "details": {
      "clue_word": "apple",
      "matching_card": "APPLE"
    }
  }
}
```

## Error Codes

| Code                    | HTTP | Description                       |
| ----------------------- | ---- | --------------------------------- |
| `UNAUTHORIZED`          | 401  | Missing or invalid auth token     |
| `FORBIDDEN`             | 403  | Insufficient permissions          |
| `NOT_FOUND`             | 404  | Resource not found                |
| `CONFLICT`              | 409  | State conflict (room full, etc.)  |
| `VALIDATION_ERROR`      | 422  | Input validation failed           |
| `INVALID_CLUE`          | 422  | Clue word matches board card      |
| `WRONG_PHASE`           | 422  | Action not valid in current phase |
| `NOT_YOUR_TURN`         | 403  | Not the current team's turn       |
| `RATE_LIMITED`           | 429  | Too many requests                 |
| `INTERNAL_ERROR`        | 500  | Unexpected server error           |
