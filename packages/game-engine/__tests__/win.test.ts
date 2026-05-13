import { describe, expect, it } from 'vitest';

import { checkWinCondition } from '../src/win';
import { createMockGameState } from './helpers';

describe('checkWinCondition', () => {
  it('declares red the winner when all red cards are revealed', () => {
    const baseState = createMockGameState();
    const state = createMockGameState({
      board: baseState.board.map((card) =>
        card.type === 'red' ? { ...card, revealed: true } : card,
      ),
      revealedCount: { red: 9, blue: 0 },
    });

    expect(checkWinCondition(state)).toBe('red_wins');
  });

  it('declares blue the winner when blue reveals its final card count', () => {
    const baseState = createMockGameState();
    const state = createMockGameState({
      board: baseState.board.map((card) =>
        card.type === 'blue' ? { ...card, revealed: true } : card,
      ),
      revealedCount: { red: 0, blue: 8 },
      startingTeam: 'red',
    });

    expect(checkWinCondition(state)).toBe('blue_wins');
  });
});
