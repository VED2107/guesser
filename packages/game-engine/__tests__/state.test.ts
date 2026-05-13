import { describe, expect, it } from 'vitest';

import { makeGuess } from '../src/guess';
import { applyAction, createInitialState } from '../src/state';
import { submitClue } from '../src/clue';
import { createGuessingState, createMockGameState } from './helpers';

const words = [
  'APPLE',
  'BRIDGE',
  'CROWN',
  'DRAGON',
  'EMBER',
  'FALCON',
  'GALAXY',
  'HARBOR',
  'ISLAND',
  'JUNGLE',
  'KETTLE',
  'LANTERN',
  'MAGNET',
  'NEBULA',
  'ORCHID',
  'PLANET',
  'QUARTZ',
  'RIVER',
  'SUMMIT',
  'TEMPLE',
  'UMBRELLA',
  'VALLEY',
  'WHALE',
  'XYLOPHONE',
  'YACHT',
];

describe('state transitions', () => {
  it('creates an initial deterministic state', () => {
    const initial = createInitialState({
      words,
      startingTeam: 'blue',
      seed: 4,
      gameId: 'game-1',
    });

    expect(initial.id).toBe('game-1');
    expect(initial.currentTurn).toBe('blue');
    expect(initial.phase).toBe('clue');
    expect(initial.board).toHaveLength(25);
  });

  it('plays a happy-path sequence from clue submission to a red-team win', () => {
    const preWinState = createMockGameState({
      board: createMockGameState().board.map((card, index) =>
        card.type === 'red' && index !== 0 ? { ...card, revealed: true } : card,
      ),
      revealedCount: { red: 8, blue: 0 },
    });
    const clueResult = applyAction(preWinState, {
      type: 'submit_clue',
      payload: {
        word: 'finale',
        number: 0,
        team: 'red',
        createdBy: 'spy-1',
      },
    });
    const guessResult = applyAction(clueResult.state, {
      type: 'make_guess',
      payload: {
        cardId: 'card-0',
      },
    });

    expect(clueResult.success).toBe(true);
    expect(guessResult.success).toBe(true);
    expect(guessResult.state.winner).toBe('red_wins');
    expect(guessResult.state.phase).toBe('ended');
  });

  it('auto-switches when all allowed guesses are used', () => {
    const state = createGuessingState('red', {
      word: 'pair',
      number: 1,
      team: 'red',
      createdBy: 'spy-1',
    });
    const afterFirstGuess = makeGuess(state, 'card-0');
    const afterSecondGuess = makeGuess(afterFirstGuess.state, 'card-1');

    expect(afterSecondGuess.success).toBe(true);
    expect(afterSecondGuess.turnEnded).toBe(true);
    expect(afterSecondGuess.state.currentTurn).toBe('blue');
    expect(afterSecondGuess.state.phase).toBe('clue');
  });

  it('ends the game on the last unrevealed red card', () => {
    const preWinState = createGuessingState('red', {
      word: 'finish',
      number: 1,
      team: 'red',
      createdBy: 'spy-1',
    });
    preWinState.board = preWinState.board.map((card, index) =>
      card.type === 'red' && index !== 0 ? { ...card, revealed: true } : card,
    );
    preWinState.revealedCount = { red: 8, blue: 0 };

    const result = makeGuess(preWinState, 'card-0');

    expect(result.success).toBe(true);
    expect(result.gameEnded).toBe(true);
    expect(result.state.winner).toBe('red_wins');
    expect(result.state.phase).toBe('ended');
  });

  it('rejects actions after the game has ended', () => {
    const endedState = createMockGameState({
      phase: 'ended',
      winner: 'red_wins',
    });

    const clueResult = submitClue(endedState, {
      word: 'ghost',
      number: 1,
      team: 'red',
      createdBy: 'spy-1',
    });
    const actionResult = applyAction(endedState, {
      type: 'end_turn',
    });

    expect(clueResult.success).toBe(false);
    expect(actionResult.success).toBe(false);
    expect(actionResult.error).toContain('ended');
  });

  it('supports the full happy-path action flow through applyAction', () => {
    const clueState = createMockGameState();
    const clueResult = applyAction(clueState, {
      type: 'submit_clue',
      payload: {
        word: 'signal',
        number: 1,
        team: 'red',
        createdBy: 'spy-1',
      },
    });

    const guessResult = applyAction(clueResult.state, {
      type: 'make_guess',
      payload: {
        cardId: 'card-0',
      },
    });

    expect(clueResult.success).toBe(true);
    expect(guessResult.success).toBe(true);
    expect(guessResult.state.board[0]?.revealed).toBe(true);
  });
});
