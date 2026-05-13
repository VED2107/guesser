import type { Room, RoomPlayer } from '@cipher-clash/types';

import type { Card, CardType, Clue, GameState, Team } from '../src/types';

const createCard = (
  position: number,
  word: string,
  type: CardType,
  revealed = false,
): Card => ({
  id: `card-${position}`,
  word,
  type,
  revealed,
  position,
});

export const createMockGameState = (overrides: Partial<GameState> = {}): GameState => {
  const board: Card[] = [
    createCard(0, 'APPLE', 'red'),
    createCard(1, 'BRIDGE', 'red'),
    createCard(2, 'CROWN', 'red'),
    createCard(3, 'DRAGON', 'red'),
    createCard(4, 'EMBER', 'red'),
    createCard(5, 'FALCON', 'red'),
    createCard(6, 'GALAXY', 'red'),
    createCard(7, 'HARBOR', 'red'),
    createCard(8, 'ISLAND', 'red'),
    createCard(9, 'JUNGLE', 'blue'),
    createCard(10, 'KETTLE', 'blue'),
    createCard(11, 'LANTERN', 'blue'),
    createCard(12, 'MAGNET', 'blue'),
    createCard(13, 'NEBULA', 'blue'),
    createCard(14, 'ORCHID', 'blue'),
    createCard(15, 'PLANET', 'blue'),
    createCard(16, 'QUARTZ', 'blue'),
    createCard(17, 'RIVER', 'neutral'),
    createCard(18, 'SUMMIT', 'neutral'),
    createCard(19, 'TEMPLE', 'neutral'),
    createCard(20, 'UMBRELLA', 'neutral'),
    createCard(21, 'VALLEY', 'neutral'),
    createCard(22, 'WHALE', 'neutral'),
    createCard(23, 'XYLOPHONE', 'neutral'),
    createCard(24, 'YACHT', 'assassin'),
  ];

  return {
    id: 'game-test',
    board,
    currentTurn: 'red',
    phase: 'clue',
    clue: null,
    remainingGuesses: 0,
    revealedCount: {
      red: 0,
      blue: 0,
    },
    startingTeam: 'red',
    winner: null,
    ...overrides,
  };
};

export const createGuessingState = (
  team: Team = 'red',
  clue: Clue = {
    word: 'fruit',
    number: 2,
    team,
    createdBy: 'spy-1',
  },
): GameState =>
  createMockGameState({
    currentTurn: team,
    phase: 'guessing',
    clue,
    remainingGuesses: clue.number + 1,
  });

export const createMockRoom = (overrides: Partial<Room> = {}): Room => ({
  id: 'room-1',
  roomCode: 'ABC123',
  hostId: 'user-1',
  status: 'waiting',
  isPrivate: false,
  maxPlayers: 8,
  createdAt: '2026-05-13T00:00:00.000Z',
  ...overrides,
});

export const createMockPlayer = (overrides: Partial<RoomPlayer> = {}): RoomPlayer => ({
  roomId: 'room-1',
  userId: 'user-1',
  team: 'red',
  role: 'operative',
  isReady: true,
  joinedAt: '2026-05-13T00:00:00.000Z',
  ...overrides,
});
