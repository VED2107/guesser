import { create } from 'zustand';

type Team = 'red' | 'blue';
type CardType = 'red' | 'blue' | 'neutral' | 'assassin';
type GamePhase = 'waiting' | 'spymaster-turn' | 'operative-turn' | 'game-over';

interface GameCard {
  id: string;
  word: string;
  type: CardType;
  revealed: boolean;
  revealedBy?: string;
}

interface Clue {
  word: string;
  count: number;
  team: Team;
}

interface GameState {
  gameId: string | null;
  cards: GameCard[];
  currentTeam: Team;
  phase: GamePhase;
  currentClue: Clue | null;
  guessesRemaining: number;
  scores: Record<Team, number>;
  winner: Team | null;
  setGameId: (gameId: string) => void;
  setCards: (cards: GameCard[]) => void;
  setPhase: (phase: GamePhase) => void;
  setCurrentClue: (clue: Clue | null) => void;
  setGuessesRemaining: (count: number) => void;
  revealCard: (cardId: string) => void;
  setWinner: (winner: Team) => void;
  resetGame: () => void;
}

const initialState = {
  gameId: null,
  cards: [],
  currentTeam: 'red' as Team,
  phase: 'waiting' as GamePhase,
  currentClue: null,
  guessesRemaining: 0,
  scores: { red: 0, blue: 0 },
  winner: null,
};

export const useGameStore = create<GameState>((set) => ({
  ...initialState,
  setGameId: (gameId) => set({ gameId }),
  setCards: (cards) => set({ cards }),
  setPhase: (phase) => set({ phase }),
  setCurrentClue: (clue) => set({ currentClue: clue }),
  setGuessesRemaining: (count) => set({ guessesRemaining: count }),
  revealCard: (cardId) =>
    set((state) => ({
      cards: state.cards.map((c) => (c.id === cardId ? { ...c, revealed: true } : c)),
    })),
  setWinner: (winner) => set({ winner, phase: 'game-over' }),
  resetGame: () => set(initialState),
}));
