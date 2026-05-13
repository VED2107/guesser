-- 00012_create_rls_policies.sql

-- Helper function to check if a user is a spymaster in a game
CREATE OR REPLACE FUNCTION public.is_spymaster(user_uuid UUID, game_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.room_players rp
    JOIN public.games g ON g.room_id = rp.room_id
    WHERE g.id = game_uuid AND rp.user_id = user_uuid AND rp.role = 'spymaster'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = id);

-- Rooms
CREATE POLICY "Rooms are viewable by everyone" ON public.rooms
FOR SELECT USING (NOT is_private OR EXISTS (
  SELECT 1 FROM public.room_players WHERE room_id = id AND user_id = auth.uid()
));

CREATE POLICY "Authenticated users can create rooms" ON public.rooms
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Hosts can update their rooms" ON public.rooms
FOR UPDATE USING (host_id = auth.uid());

CREATE POLICY "Hosts can delete their rooms" ON public.rooms
FOR DELETE USING (host_id = auth.uid());

-- Room Players
CREATE POLICY "Players can view others in the same room" ON public.room_players
FOR SELECT USING (EXISTS (
  SELECT 1 FROM public.room_players WHERE room_id = public.room_players.room_id AND user_id = auth.uid()
));

CREATE POLICY "Users can join rooms" ON public.room_players
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave rooms or host can remove" ON public.room_players
FOR DELETE USING (auth.uid() = user_id OR EXISTS (
  SELECT 1 FROM public.rooms WHERE id = room_id AND host_id = auth.uid()
));

-- Games
CREATE POLICY "Players can view games in their rooms" ON public.games
FOR SELECT USING (EXISTS (
  SELECT 1 FROM public.room_players WHERE room_id = public.games.room_id AND user_id = auth.uid()
));

-- Cards
-- NOTE: Hiding columns via RLS is not directly supported. 
-- The application/edge functions must handle the sensitive 'card_type' field.
-- However, we can restrict who can see the cards at all.
CREATE POLICY "Players can view cards in their games" ON public.cards
FOR SELECT USING (EXISTS (
  SELECT 1 FROM public.room_players rp
  JOIN public.games g ON g.room_id = rp.room_id
  WHERE g.id = public.cards.game_id AND rp.user_id = auth.uid()
));

-- Clues
CREATE POLICY "Players can view clues in their games" ON public.clues
FOR SELECT USING (EXISTS (
  SELECT 1 FROM public.room_players rp
  JOIN public.games g ON g.room_id = rp.room_id
  WHERE g.id = public.clues.game_id AND rp.user_id = auth.uid()
));

-- Guesses
CREATE POLICY "Players can view guesses in their games" ON public.guesses
FOR SELECT USING (EXISTS (
  SELECT 1 FROM public.room_players rp
  JOIN public.games g ON g.room_id = rp.room_id
  WHERE g.id = public.guesses.game_id AND rp.user_id = auth.uid()
));

-- Messages
CREATE POLICY "Players can view messages in their rooms" ON public.messages
FOR SELECT USING (EXISTS (
  SELECT 1 FROM public.room_players WHERE room_id = public.messages.room_id AND user_id = auth.uid()
));

CREATE POLICY "Players can send messages in their rooms" ON public.messages
FOR INSERT WITH CHECK (EXISTS (
  SELECT 1 FROM public.room_players WHERE room_id = public.messages.room_id AND user_id = auth.uid()
) AND auth.uid() = user_id);

-- Word Packs & Words
CREATE POLICY "Word packs are viewable by everyone" ON public.word_packs
FOR SELECT USING (true);

CREATE POLICY "Words are viewable by everyone" ON public.words
FOR SELECT USING (true);
