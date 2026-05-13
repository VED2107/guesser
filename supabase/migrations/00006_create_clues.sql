-- Create clues table
CREATE TABLE public.clues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    team TEXT NOT NULL CHECK (team IN ('red', 'blue')),
    clue_word TEXT NOT NULL,
    clue_number INTEGER NOT NULL,
    created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_clues_game ON public.clues(game_id);

ALTER TABLE public.clues ENABLE ROW LEVEL SECURITY;
