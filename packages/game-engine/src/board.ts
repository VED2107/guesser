import type { Card, CardType, Team } from './types';

export const BOARD_SIZE = 25;

const createSeededRandom = (seed = 0): (() => number) => {
  let state = (seed >>> 0) || 1;

  return () => {
    state += 0x6d2b79f5;

    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const normalizeWord = (word: string): string => word.trim().toUpperCase();

export const shuffleCards = <T>(items: readonly T[], seed = 0): T[] => {
  const random = createSeededRandom(seed);
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = shuffled[index];

    shuffled[index] = shuffled[swapIndex] as T;
    shuffled[swapIndex] = current as T;
  }

  return shuffled;
};

const createCardId = (word: string, position: number): string =>
  `card-${position}-${normalizeWord(word).replace(/[^A-Z0-9]+/g, '-')}`;

const buildTypePool = (startingTeam: Team): CardType[] => {
  const otherTeam: Team = startingTeam === 'red' ? 'blue' : 'red';

  return [
    ...Array<CardType>(9).fill(startingTeam),
    ...Array<CardType>(8).fill(otherTeam),
    ...Array<CardType>(7).fill('neutral'),
    'assassin',
  ];
};

export const generateBoard = (words: string[], startingTeam: Team, seed = 0): Card[] => {
  const uniqueWords = Array.from(
    new Map(words.map((word) => [normalizeWord(word), word.trim()])).values(),
  );

  if (uniqueWords.length < BOARD_SIZE) {
    throw new Error('At least 25 unique words are required to generate a board');
  }

  const selectedWords = shuffleCards(uniqueWords, seed).slice(0, BOARD_SIZE);
  const cardTypes = shuffleCards(buildTypePool(startingTeam), seed + 1);

  return selectedWords.map((word, position) => ({
    id: createCardId(word, position),
    word,
    type: cardTypes[position] as CardType,
    revealed: false,
    position,
  }));
};
