-- Create word_packs table
CREATE TABLE public.word_packs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL
);

ALTER TABLE public.word_packs ENABLE ROW LEVEL SECURITY;
