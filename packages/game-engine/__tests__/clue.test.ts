import { describe, expect, it } from 'vitest';

import { submitClue } from '../src/clue';
import { createMockGameState } from './helpers';

describe('submitClue', () => {
  it('accepts a valid clue and enters the guessing phase', () => {
    const state = createMockGameState();
    const result = submitClue(state, {
      word: 'fruit',
      number: 2,
      team: 'red',
      createdBy: 'spy-1',
    });

    expect(result.success).toBe(true);
    expect(result.state.phase).toBe('guessing');
    expect(result.state.remainingGuesses).toBe(3);
    expect(result.state.clue?.word).toBe('fruit');
  });

  it('rejects a clue that matches a card word', () => {
    const state = createMockGameState();
    const result = submitClue(state, {
      word: 'apple',
      number: 1,
      team: 'red',
      createdBy: 'spy-1',
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain('matches an unrevealed card');
    expect(result.state).toBe(state);
  });

  it('rejects a clue during the guessing phase', () => {
    const state = createMockGameState({
      phase: 'guessing',
      remainingGuesses: 2,
    });
    const result = submitClue(state, {
      word: 'orbit',
      number: 2,
      team: 'red',
      createdBy: 'spy-1',
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain('clue phase');
  });
});
