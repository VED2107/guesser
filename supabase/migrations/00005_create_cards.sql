-- Create cards table
CREATE TABLE public.cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
    word TEXT NOT NULL,
    card_type TEXT NOT NULL CHECK (card_type IN ('red', 'blue', 'neutral', 'assassin')),
    revealed BOOLEAN NOT NULL DEFAULT FALSE,
    position INTEGER NOT NULL,
    UNIQUE(game_id, position)
);

CREATE INDEX idx_cards_game ON public.cards(game_id);

ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;
