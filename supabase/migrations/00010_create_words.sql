-- Create words table
CREATE TABLE public.words (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    word_pack_id UUID NOT NULL REFERENCES public.word_packs(id) ON DELETE CASCADE,
    word TEXT NOT NULL
);

CREATE INDEX idx_words_pack ON public.words(word_pack_id);

ALTER TABLE public.words ENABLE ROW LEVEL SECURITY;
