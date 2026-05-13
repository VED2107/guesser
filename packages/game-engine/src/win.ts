import type { Card, GameResult, GameState } from './types';

const countRevealed = (board: Card[], team: 'red' | 'blue'): number =>
  board.filter((card) => card.type === team && card.revealed).length;

export const checkWinCondition = (state: GameState): GameResult => {
  if (state.winner) {
    return state.winner;
  }

  const assassinRevealed = state.board.some(
    (card) => card.type === 'assassin' && card.revealed,
  );

  if (assassinRevealed) {
    return state.currentTurn === 'red' ? 'blue_wins' : 'red_wins';
  }

  const redTarget = state.startingTeam === 'red' ? 9 : 8;
  const blueTarget = state.startingTeam === 'blue' ? 9 : 8;

  if (countRevealed(state.board, 'red') === redTarget) {
    return 'red_wins';
  }

  if (countRevealed(state.board, 'blue') === blueTarget) {
    return 'blue_wins';
  }

  return null;
};
