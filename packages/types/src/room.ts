import type { Team } from './game';

export type RoomStatus = 'waiting' | 'playing' | 'finished' | 'abandoned';

export type PlayerRole = 'spymaster' | 'operative';

export interface Room {
  id: string;
  roomCode: string;
  hostId: string;
  status: RoomStatus;
  isPrivate: boolean;
  maxPlayers: number;
  createdAt: string;
}

export interface RoomPlayer {
  roomId: string;
  userId: string;
  team: Team | null;
  role: PlayerRole | null;
  isReady: boolean;
  joinedAt: string;
}
