import type { GameState, Team } from './types';

export const nextTurn = (team: Team): Team => (team === 'red' ? 'blue' : 'red');

export const endTurn = (state: GameState): GameState => {
  if (state.winner || state.phase === 'ended') {
    throw new Error('Game already ended');
  }

  if (state.phase !== 'guessing') {
    throw new Error('Turn can only end during the guessing phase');
  }

  return {
    ...state,
    currentTurn: nextTurn(state.currentTurn),
    phase: 'clue',
    clue: null,
    remainingGuesses: 0,
  };
};
