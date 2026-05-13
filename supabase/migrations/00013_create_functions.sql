-- 00013_create_functions.sql

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (new.id);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- We can also add a function to mask card types for operatives
CREATE OR REPLACE FUNCTION public.get_game_cards(p_game_id UUID)
RETURNS TABLE (
    id UUID,
    game_id UUID,
    word TEXT,
    position INTEGER,
    revealed BOOLEAN,
    card_type TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id, 
        c.game_id, 
        c.word, 
        c.position, 
        c.revealed,
        CASE 
            WHEN c.revealed = true OR public.is_spymaster(auth.uid(), p_game_id) THEN c.card_type 
            ELSE NULL 
        END as card_type
    FROM public.cards c
    WHERE c.game_id = p_game_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
