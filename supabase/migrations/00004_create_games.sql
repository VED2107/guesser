-- Create games table
CREATE TABLE public.games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'finished')),
    current_turn TEXT NOT NULL CHECK (current_turn IN ('red', 'blue')),
    clue_word TEXT,
    clue_number INTEGER,
    remaining_guesses INTEGER,
    winner_team TEXT CHECK (winner_team IN ('red', 'blue')),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ended_at TIMESTAMPTZ
);

CREATE INDEX idx_games_room ON public.games(room_id);

ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
