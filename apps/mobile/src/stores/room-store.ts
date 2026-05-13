import { create } from 'zustand';

type Team = 'red' | 'blue';
type Role = 'spymaster' | 'operative';

interface Player {
  id: string;
  username: string;
  team: Team;
  role: Role;
  isHost: boolean;
}

interface RoomState {
  roomId: string | null;
  roomCode: string | null;
  players: Player[];
  isHost: boolean;
  setRoom: (roomId: string, roomCode: string) => void;
  setPlayers: (players: Player[]) => void;
  setIsHost: (isHost: boolean) => void;
  leaveRoom: () => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  roomId: null,
  roomCode: null,
  players: [],
  isHost: false,
  setRoom: (roomId, roomCode) => set({ roomId, roomCode }),
  setPlayers: (players) => set({ players }),
  setIsHost: (isHost) => set({ isHost }),
  leaveRoom: () => set({ roomId: null, roomCode: null, players: [], isHost: false }),
}));
