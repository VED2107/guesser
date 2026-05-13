# Cipher Clash — Realtime Events

> **Owner:** Gemini Agent | **Consumers:** Claude (UI subscriptions), Codex (integration tests)

---

## Overview

Cipher Clash uses **Supabase Realtime** for live game updates. All state changes flow through the database, and Realtime broadcasts changes to subscribed clients.

---

## Architecture

```
Player Action → Edge Function → Database Write → Realtime Broadcast → All Clients
```

**Key principle:** The client NEVER directly writes game state. All mutations go through Edge Functions which validate, then write to the database. Supabase Realtime picks up the database changes and pushes them to subscribers.

---

## Channel Structure

| Channel Pattern        | Type       | Purpose                          |
| ---------------------- | ---------- | -------------------------------- |
| `room:{roomId}`        | Broadcast  | Room lifecycle events            |
| `game:{gameId}`        | DB Changes | Game state + card reveals        |
| `chat:{roomId}`        | DB Changes | Chat messages                    |
| `presence:{roomId}`    | Presence   | Online/offline player status     |

---

## Room Events (`room:{roomId}`)

### `room_joined`
Fired when a player joins the room.
```typescript
{
  event: 'room_joined',
  payload: {
    user_id: string;
    username: string;
    avatar_url: string | null;
    team: 'red' | 'blue' | null;
    role: 'spymaster' | 'operative' | null;
  }
}
```

### `room_left`
```typescript
{
  event: 'room_left',
  payload: {
    user_id: string;
  }
}
```

### `team_changed`
```typescript
{
  event: 'team_changed',
  payload: {
    user_id: string;
    new_team: 'red' | 'blue';
  }
}
```

### `role_changed`
```typescript
{
  event: 'role_changed',
  payload: {
    user_id: string;
    new_role: 'spymaster' | 'operative';
  }
}
```

### `player_ready`
```typescript
{
  event: 'player_ready',
  payload: {
    user_id: string;
    is_ready: boolean;
  }
}
```

---

## Game Events (`game:{gameId}`)

### `game_started`
```typescript
{
  event: 'game_started',
  payload: {
    game_id: string;
    starting_team: 'red' | 'blue';
    board: Card[];  // card_type hidden for operatives via RLS
  }
}
```

### `clue_submitted`
```typescript
{
  event: 'clue_submitted',
  payload: {
    team: 'red' | 'blue';
    clue_word: string;
    clue_number: number;
    remaining_guesses: number;
  }
}
```

### `card_revealed`
```typescript
{
  event: 'card_revealed',
  payload: {
    card_id: string;
    card_type: 'red' | 'blue' | 'neutral' | 'assassin';
    position: number;
    guessed_by: string;  // player ID
    remaining_guesses: number;
    turn_ended: boolean;
    game_ended: boolean;
  }
}
```

### `turn_ended`
```typescript
{
  event: 'turn_ended',
  payload: {
    previous_team: 'red' | 'blue';
    next_team: 'red' | 'blue';
    reason: 'voluntary' | 'wrong_guess' | 'neutral_guess' | 'guesses_exhausted';
  }
}
```

### `game_finished`
```typescript
{
  event: 'game_finished',
  payload: {
    winner: 'red' | 'blue';
    reason: 'all_cards_revealed' | 'assassin_revealed';
    final_board: Card[];  // all card types now visible
  }
}
```

---

## Chat Events (`chat:{roomId}`)

Uses Supabase Realtime **postgres_changes** on the `messages` table filtered by `room_id`.

```typescript
// Subscribe to INSERT events on messages where room_id matches
{
  event: 'INSERT',
  schema: 'public',
  table: 'messages',
  filter: `room_id=eq.${roomId}`,
  payload: {
    id: string;
    user_id: string;
    message: string;
    created_at: string;
  }
}
```

---

## Presence (`presence:{roomId}`)

Uses Supabase Realtime **Presence** feature.

```typescript
// Track
channel.track({
  user_id: string;
  username: string;
  online_at: string;
});

// Presence state
{
  [presenceKey]: {
    user_id: string;
    username: string;
    online_at: string;
  }
}
```

---

## Client Subscription Pattern

```typescript
// Example: Subscribe to game events
const gameChannel = supabase
  .channel(`game:${gameId}`)
  .on('broadcast', { event: 'clue_submitted' }, (payload) => {
    // Update UI with new clue
  })
  .on('broadcast', { event: 'card_revealed' }, (payload) => {
    // Animate card flip, update board
  })
  .on('broadcast', { event: 'turn_ended' }, (payload) => {
    // Switch turn indicator
  })
  .on('broadcast', { event: 'game_finished' }, (payload) => {
    // Show winner modal
  })
  .subscribe();

// Cleanup on unmount
return () => {
  supabase.removeChannel(gameChannel);
};
```

---

## Reconnection Strategy

1. Client detects disconnect (WebSocket close event)
2. Show "Reconnecting..." banner in UI
3. Supabase client auto-reconnects with exponential backoff
4. On reconnect:
   - Re-subscribe to all channels
   - Fetch latest game state via REST (TanStack Query invalidation)
   - Reconcile local state with server state
5. Hide banner once state is synchronized

---

## Rate Limiting

| Action           | Max Rate            |
| ---------------- | ------------------- |
| Submit clue      | 1 per 2 seconds     |
| Make guess       | 1 per 1 second      |
| Send message     | 5 per 10 seconds    |
| Join room        | 3 per minute        |
