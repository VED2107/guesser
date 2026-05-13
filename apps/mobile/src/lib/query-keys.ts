export const queryKeys = {
  auth: {
    session: ['auth', 'session'] as const,
    profile: (userId: string) => ['auth', 'profile', userId] as const,
  },
  rooms: {
    all: ['rooms'] as const,
    detail: (roomId: string) => ['rooms', roomId] as const,
    players: (roomId: string) => ['rooms', roomId, 'players'] as const,
  },
  games: {
    detail: (gameId: string) => ['games', gameId] as const,
    history: (userId: string) => ['games', 'history', userId] as const,
  },
} as const;
