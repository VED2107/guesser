-- Create guesses table
CREATE TABLE public.guesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    card_id UUID NOT NULL REFERENCES public.cards(id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    result TEXT NOT NULL CHECK (result IN ('correct', 'opponent', 'neutral', 'assassin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_guesses_game ON public.guesses(game_id);

ALTER TABLE public.guesses ENABLE ROW LEVEL SECURITY;
