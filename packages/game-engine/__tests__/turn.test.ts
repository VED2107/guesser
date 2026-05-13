import { describe, expect, it } from 'vitest';

import { makeGuess } from '../src/guess';
import { endTurn } from '../src/turn';
import { createGuessingState } from './helpers';

describe('endTurn', () => {
  it('allows a zero clue to still grant one guess, then auto-switch after use', () => {
    const zeroClueState = createGuessingState('red', {
      word: 'void',
      number: 0,
      team: 'red',
      createdBy: 'spy-1',
    });

    expect(zeroClueState.remainingGuesses).toBe(1);
    const result = makeGuess(zeroClueState, 'card-0');

    expect(result.success).toBe(true);
    expect(result.turnEnded).toBe(true);
    expect(result.state.currentTurn).toBe('blue');
    expect(result.state.phase).toBe('clue');
  });

  it('supports ending a turn voluntarily', () => {
    const state = createGuessingState('red');
    const nextState = endTurn(state);

    expect(nextState.currentTurn).toBe('blue');
    expect(nextState.phase).toBe('clue');
    expect(nextState.clue).toBeNull();
    expect(nextState.remainingGuesses).toBe(0);
  });
});
