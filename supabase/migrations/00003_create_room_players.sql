-- Create room_players table
CREATE TABLE public.room_players (
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    team TEXT CHECK (team IN ('red', 'blue')),
    role TEXT CHECK (role IN ('spymaster', 'operative')),
    is_ready BOOLEAN NOT NULL DEFAULT FALSE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (room_id, user_id)
);

CREATE INDEX idx_room_players_room ON public.room_players(room_id);

ALTER TABLE public.room_players ENABLE ROW LEVEL SECURITY;
