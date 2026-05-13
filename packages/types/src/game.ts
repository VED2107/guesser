export type Team = 'red' | 'blue';

export type CardType = 'red' | 'blue' | 'neutral' | 'assassin';

export type GamePhase = 'waiting' | 'clue' | 'guessing' | 'ended';

export type GameResult = 'red_wins' | 'blue_wins' | null;

export type GuessResult = 'correct' | 'opponent' | 'neutral' | 'assassin';

export interface Card {
  id: string;
  word: string;
  type: CardType;
  revealed: boolean;
  position: number;
}

export interface Clue {
  word: string;
  number: number;
  team: Team;
  createdBy: string;
}

export interface RevealedCount {
  red: number;
  blue: number;
}

export interface Game {
  id: string;
  roomId: string;
  status: 'active' | 'finished';
  currentTurn: Team;
  phase: GamePhase;
  board: Card[];
  clue: Clue | null;
  remainingGuesses: number;
  revealedCount: RevealedCount;
  startingTeam: Team;
  winner: GameResult;
  startedAt: string;
  endedAt: string | null;
}

export interface Guess {
  id: string;
  gameId: string;
  cardId: string;
  playerId: string;
  result: GuessResult;
  createdAt: string;
}
