import { nextTurn } from './turn';
import type { Card, CardType, GameState, GuessResult, GuessResultPayload } from './types';
import { checkWinCondition } from './win';

const getRevealedCount = (board: Card[]): { red: number; blue: number } => ({
  red: board.filter((card) => card.type === 'red' && card.revealed).length,
  blue: board.filter((card) => card.type === 'blue' && card.revealed).length,
});

const toGuessResult = (cardType: CardType, currentTurn: GameState['currentTurn']): GuessResult => {
  if (cardType === 'assassin') {
    return 'assassin';
  }

  if (cardType === 'neutral') {
    return 'neutral';
  }

  return cardType === currentTurn ? 'correct' : 'opponent';
};

export const validateGuess = (state: GameState, cardId: string): string | null => {
  if (state.winner || state.phase === 'ended') {
    return 'Game already ended';
  }

  if (state.phase !== 'guessing') {
    return 'Guesses can only be made during the guessing phase';
  }

  if (state.remainingGuesses <= 0) {
    return 'No guesses remaining';
  }

  const card = state.board.find((entry) => entry.id === cardId);

  if (!card) {
    return 'Card not found';
  }

  if (card.revealed) {
    return 'Card has already been revealed';
  }

  return null;
};

export const makeGuess = (state: GameState, cardId: string): GuessResultPayload => {
  const error = validateGuess(state, cardId);

  if (error) {
    return {
      success: false,
      error,
      cardType: 'neutral',
      guessResult: 'neutral',
      turnEnded: false,
      gameEnded: Boolean(state.winner),
      state,
    };
  }

  const updatedBoard = state.board.map((card) =>
    card.id === cardId ? { ...card, revealed: true } : card,
  );
  const revealedCard = updatedBoard.find((card) => card.id === cardId) as Card;
  const guessResult = toGuessResult(revealedCard.type, state.currentTurn);
  const revealedCount = getRevealedCount(updatedBoard);
  const baseState: GameState = {
    ...state,
    board: updatedBoard,
    revealedCount,
  };

  if (revealedCard.type === 'assassin') {
    const winner = state.currentTurn === 'red' ? 'blue_wins' : 'red_wins';
    const endedState: GameState = {
      ...baseState,
      winner,
      phase: 'ended',
      remainingGuesses: 0,
    };

    return {
      success: true,
      cardType: revealedCard.type,
      guessResult,
      turnEnded: true,
      gameEnded: true,
      state: endedState,
    };
  }

  if (guessResult === 'opponent' || guessResult === 'neutral') {
    const switchedState: GameState = {
      ...baseState,
      currentTurn: nextTurn(state.currentTurn),
      phase: 'clue',
      clue: null,
      remainingGuesses: 0,
    };

    return {
      success: true,
      cardType: revealedCard.type,
      guessResult,
      turnEnded: true,
      gameEnded: false,
      state: switchedState,
    };
  }

  const remainingGuesses = state.remainingGuesses - 1;
  const progressedState: GameState = {
    ...baseState,
    remainingGuesses,
  };
  const winner = checkWinCondition(progressedState);

  if (winner) {
    const endedState: GameState = {
      ...progressedState,
      winner,
      phase: 'ended',
      remainingGuesses: 0,
    };

    return {
      success: true,
      cardType: revealedCard.type,
      guessResult,
      turnEnded: true,
      gameEnded: true,
      state: endedState,
    };
  }

  if (remainingGuesses === 0) {
    const switchedState: GameState = {
      ...progressedState,
      currentTurn: nextTurn(state.currentTurn),
      phase: 'clue',
      clue: null,
    };

    return {
      success: true,
      cardType: revealedCard.type,
      guessResult,
      turnEnded: true,
      gameEnded: false,
      state: switchedState,
    };
  }

  return {
    success: true,
    cardType: revealedCard.type,
    guessResult,
    turnEnded: false,
    gameEnded: false,
    state: progressedState,
  };
};
