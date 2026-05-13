import { describe, expect, it } from 'vitest';

import { makeGuess } from '../src/guess';
import { createGuessingState, createMockGameState } from './helpers';

describe('makeGuess', () => {
  it('keeps the turn active when the team guesses its own card', () => {
    const state = createGuessingState('red');
    const result = makeGuess(state, 'card-0');

    expect(result.success).toBe(true);
    expect(result.guessResult).toBe('correct');
    expect(result.turnEnded).toBe(false);
    expect(result.gameEnded).toBe(false);
    expect(result.state.board[0]?.revealed).toBe(true);
    expect(result.state.remainingGuesses).toBe(2);
    expect(result.state.phase).toBe('guessing');
  });

  it('ends the game when the assassin is guessed', () => {
    const state = createGuessingState('red');
    const result = makeGuess(state, 'card-24');

    expect(result.success).toBe(true);
    expect(result.guessResult).toBe('assassin');
    expect(result.turnEnded).toBe(true);
    expect(result.gameEnded).toBe(true);
    expect(result.state.winner).toBe('blue_wins');
    expect(result.state.phase).toBe('ended');
  });

  it('switches turns after guessing an opponent card', () => {
    const state = createGuessingState('red');
    const result = makeGuess(state, 'card-9');

    expect(result.success).toBe(true);
    expect(result.guessResult).toBe('opponent');
    expect(result.turnEnded).toBe(true);
    expect(result.state.currentTurn).toBe('blue');
    expect(result.state.phase).toBe('clue');
    expect(result.state.clue).toBeNull();
  });

  it('switches turns after guessing a neutral card', () => {
    const state = createGuessingState('red');
    const result = makeGuess(state, 'card-17');

    expect(result.success).toBe(true);
    expect(result.guessResult).toBe('neutral');
    expect(result.turnEnded).toBe(true);
    expect(result.state.currentTurn).toBe('blue');
    expect(result.state.phase).toBe('clue');
  });

  it('rejects guesses during the clue phase', () => {
    const state = createMockGameState();
    const result = makeGuess(state, 'card-0');

    expect(result.success).toBe(false);
    expect(result.error).toContain('guessing phase');
  });
});
