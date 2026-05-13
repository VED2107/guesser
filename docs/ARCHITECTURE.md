# Cipher Clash — Architecture

> Full architectural overview with diagrams. Referenced by all agents.

---

## System Architecture

```mermaid
graph TB
    subgraph Clients
        iOS["iOS App (Expo)"]
        Android["Android App (Expo)"]
        Web["Web App (Expo Web)"]
    end

    subgraph Supabase["Supabase Cloud"]
        Auth["Auth Service"]
        Realtime["Realtime (WebSocket)"]
        EdgeFns["Edge Functions (Deno)"]
        PG["PostgreSQL + RLS"]
        Storage["Storage (Avatars)"]
    end

    iOS --> Auth
    Android --> Auth
    Web --> Auth

    iOS --> EdgeFns
    Android --> EdgeFns
    Web --> EdgeFns

    iOS --> Realtime
    Android --> Realtime
    Web --> Realtime

    EdgeFns --> PG
    Realtime --> PG
    Auth --> PG

    subgraph SharedPackages["Shared Packages"]
        GameEngine["game-engine (Pure Logic)"]
        Types["types (Shared Types)"]
        UI["ui (Design System)"]
        Utils["utils (Utilities)"]
        SupaClient["supabase (Typed Client)"]
    end

    iOS --> UI
    Android --> UI
    Web --> UI
    iOS --> GameEngine
    Web --> GameEngine
    EdgeFns --> GameEngine
```

---

## Monorepo Dependency Graph

```mermaid
graph LR
    mobile["apps/mobile"] --> ui["packages/ui"]
    mobile --> types["packages/types"]
    mobile --> supabase["packages/supabase"]
    mobile --> utils["packages/utils"]
    mobile --> config["packages/config"]

    web["apps/web"] --> ui
    web --> types
    web --> supabase
    web --> utils
    web --> config

    supabase --> types
    ui --> types
    ui --> config
    utils --> types

    engine["packages/game-engine"] --> types

    edgefns["supabase/functions"] --> engine
    edgefns --> types
```

---

## Game Flow

```mermaid
sequenceDiagram
    participant H as Host
    participant S as Supabase
    participant SM as Spymaster
    participant OP as Operatives
    participant RT as Realtime

    H->>S: POST /create-room
    S-->>H: room_id, room_code
    H->>RT: Subscribe room:{roomId}

    Note over H,OP: Players join via room code

    H->>S: POST /start-game
    S-->>RT: game_started event
    RT-->>SM: Board (all card types visible)
    RT-->>OP: Board (card types hidden)

    loop Each Turn
        SM->>S: POST /submit-clue
        S-->>RT: clue_submitted event
        RT-->>OP: Show clue

        loop Guessing Phase
            OP->>S: POST /make-guess
            S-->>RT: card_revealed event
            RT-->>SM: Updated board
            RT-->>OP: Updated board

            alt Assassin revealed
                S-->>RT: game_finished (other team wins)
            else All team cards revealed
                S-->>RT: game_finished (team wins)
            else Wrong team or neutral
                Note over S: Turn ends automatically
            end
        end

        OP->>S: POST /end-turn (optional early end)
        S-->>RT: turn_ended event
    end
```

---

## Navigation Flow

```mermaid
graph TD
    Splash --> Welcome
    Welcome --> Login
    Login --> UsernameSetup["Username Setup"]
    UsernameSetup --> Home

    Home --> CreateRoom["Create Room"]
    Home --> JoinRoom["Join Room"]
    Home --> Profile
    Home --> Settings

    CreateRoom --> Lobby["Room Lobby"]
    JoinRoom --> Lobby

    Lobby --> GameBoard["Game Board"]
    GameBoard --> PostGame["Post-Game Results"]
    PostGame --> Lobby
    PostGame --> Home
```

---

## State Management

```mermaid
graph TB
    subgraph Zustand["Zustand (Client State)"]
        AuthStore["authStore: user, session, isGuest"]
        UIStore["uiStore: theme, modals, toasts"]
        RoomStore["roomStore: currentRoom, players"]
        GameStore["gameStore: board, turn, clue (cache)"]
    end

    subgraph TanStack["TanStack Query (Server State)"]
        RoomQuery["useRoom(roomId)"]
        GameQuery["useGame(gameId)"]
        ProfileQuery["useProfile(userId)"]
    end

    subgraph Realtime["Supabase Realtime"]
        RoomChannel["room:{roomId}"]
        GameChannel["game:{gameId}"]
        PresenceChannel["presence:{roomId}"]
    end

    RoomChannel --> RoomQuery
    GameChannel --> GameQuery
    PresenceChannel --> RoomStore

    RoomQuery --> RoomStore
    GameQuery --> GameStore
```

---

## Data Flow: Making a Guess

```mermaid
sequenceDiagram
    participant UI as UI (Operative)
    participant Store as Zustand
    participant EF as Edge Function
    participant DB as PostgreSQL
    participant RT as Realtime
    participant All as All Clients

    UI->>EF: POST /make-guess {game_id, card_id}
    EF->>EF: Validate auth + role
    EF->>EF: Validate game phase
    EF->>EF: Validate card not revealed
    EF->>DB: UPDATE cards SET revealed=true
    EF->>DB: INSERT INTO guesses
    EF->>EF: Check win condition
    EF->>DB: UPDATE games (state changes)
    DB-->>RT: Change event
    RT-->>All: card_revealed payload
    All->>Store: Update local state
    Store-->>UI: Re-render board
```

---

## Security Architecture

```mermaid
graph TB
    Client["Client App"] -->|"Auth Token"| EdgeFn["Edge Function"]
    EdgeFn -->|"Validate Token"| Auth["Supabase Auth"]
    EdgeFn -->|"Check Permissions"| RLS["RLS Policies"]
    EdgeFn -->|"Service Role Key"| DB["PostgreSQL"]

    Client -->|"anon key"| Realtime["Realtime"]
    Realtime -->|"RLS Filtered"| DB

    subgraph SecurityLayers["Security Layers"]
        L1["1. Auth Token Validation"]
        L2["2. Role Check (Spymaster/Operative)"]
        L3["3. Turn Check (Correct Team)"]
        L4["4. Phase Check (Correct Phase)"]
        L5["5. RLS (Data Filtering)"]
    end
```

---

## Performance Targets

| Metric                  | Target        |
| ----------------------- | ------------- |
| App launch              | < 3 seconds   |
| Board update latency    | < 200ms       |
| Animations              | 60 FPS        |
| Realtime message delay  | < 100ms       |
| Edge Function response  | < 500ms       |
| Bundle size (web)       | < 1MB gzipped |
