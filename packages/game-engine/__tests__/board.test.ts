import { describe, expect, it } from 'vitest';

import { BOARD_SIZE, generateBoard } from '../src/board';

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
  'ZEPHYR',
];

describe('generateBoard', () => {
  it('creates a deterministic 25-card board with the correct distribution', () => {
    const board = generateBoard(words, 'red', 7);

    expect(board).toHaveLength(BOARD_SIZE);
    expect(board.map((card) => card.position)).toEqual([...Array(25).keys()]);
    expect(board.filter((card) => card.type === 'red')).toHaveLength(9);
    expect(board.filter((card) => card.type === 'blue')).toHaveLength(8);
    expect(board.filter((card) => card.type === 'neutral')).toHaveLength(7);
    expect(board.filter((card) => card.type === 'assassin')).toHaveLength(1);
    expect(board).toEqual(generateBoard(words, 'red', 7));
  });
});
