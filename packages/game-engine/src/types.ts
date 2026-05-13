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

export interface GameState {
  id: string;
  board: Card[];
  currentTurn: Team;
  phase: GamePhase;
  clue: Clue | null;
  remainingGuesses: number;
  revealedCount: { red: number; blue: number };
  startingTeam: Team;
  winner: GameResult;
}

export interface GameConfig {
  words: string[];
  startingTeam?: Team;
  seed?: number;
  gameId?: string;
}

export interface ClueResult {
  success: boolean;
  error?: string;
  state: GameState;
}

export interface GuessResultPayload {
  success: boolean;
  error?: string;
  cardType: CardType;
  guessResult: GuessResult;
  turnEnded: boolean;
  gameEnded: boolean;
  state: GameState;
}

export type GameAction =
  | {
      type: 'submit_clue';
      payload: Clue;
    }
  | {
      type: 'make_guess';
      payload: {
        cardId: string;
      };
    }
  | {
      type: 'end_turn';
    };

export interface ActionResult {
  success: boolean;
  error?: string;
  state: GameState;
}
