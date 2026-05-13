import { generateBoard } from './board';
import { submitClue } from './clue';
import { makeGuess } from './guess';
import { endTurn } from './turn';
import type { ActionResult, GameAction, GameConfig, GameState } from './types';

const pickStartingTeam = (seed = 0): 'red' | 'blue' => (seed % 2 === 0 ? 'red' : 'blue');

export const createInitialState = (config: GameConfig): GameState => {
  const startingTeam = config.startingTeam ?? pickStartingTeam(config.seed ?? 0);
  const board = generateBoard(config.words, startingTeam, config.seed ?? 0);

  return {
    id: config.gameId ?? `game-${startingTeam}-${config.seed ?? 0}`,
    board,
    currentTurn: startingTeam,
    phase: 'clue',
    clue: null,
    remainingGuesses: 0,
    revealedCount: {
      red: 0,
      blue: 0,
    },
    startingTeam,
    winner: null,
  };
};

export const applyAction = (state: GameState, action: GameAction): ActionResult => {
  if (state.winner || state.phase === 'ended') {
    return {
      success: false,
      error: 'Game already ended',
      state,
    };
  }

  switch (action.type) {
    case 'submit_clue':
      return submitClue(state, action.payload);
    case 'make_guess':
      return makeGuess(state, action.payload.cardId);
    case 'end_turn':
      try {
        return {
          success: true,
          state: endTurn(state),
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unable to end turn',
          state,
        };
      }
    default:
      return {
        success: false,
        error: 'Unsupported action',
        state,
      };
  }
};
