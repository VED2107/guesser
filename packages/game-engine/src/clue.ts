import type { Clue, ClueResult, GameState } from './types';

const normalizeWord = (value: string): string => value.trim().toUpperCase();

export const validateClue = (state: GameState, clue: Clue): string | null => {
  if (state.winner || state.phase === 'ended') {
    return 'Game already ended';
  }

  if (state.phase !== 'clue') {
    return 'Clues can only be submitted during the clue phase';
  }

  if (clue.team !== state.currentTurn) {
    return 'Clue team must match the current turn';
  }

  if (!/^\S+$/.test(clue.word.trim())) {
    return 'Clue word must be a single word';
  }

  if (!Number.isInteger(clue.number) || clue.number < 0 || clue.number > 9) {
    return 'Clue number must be an integer between 0 and 9';
  }

  const normalizedClue = normalizeWord(clue.word);

  if (
    state.board.some(
      (card) => !card.revealed && normalizeWord(card.word) === normalizedClue,
    )
  ) {
    return 'Clue word matches an unrevealed card on the board';
  }

  if (!clue.createdBy.trim()) {
    return 'Clue creator is required';
  }

  return null;
};

export const submitClue = (state: GameState, clue: Clue): ClueResult => {
  const error = validateClue(state, clue);

  if (error) {
    return {
      success: false,
      error,
      state,
    };
  }

  return {
    success: true,
    state: {
      ...state,
      phase: 'guessing',
      clue: {
        ...clue,
        word: clue.word.trim(),
      },
      remainingGuesses: clue.number + 1,
    },
  };
};
