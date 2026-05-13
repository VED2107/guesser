const UINT32_MAX = 4294967296;

const normalizeSeed = (seed: number): number => {
  if (!Number.isFinite(seed)) {
    throw new Error('Seed must be a finite number');
  }

  return seed >>> 0;
};

export const createSeededRandom = (seed = 0): (() => number) => {
  let state = normalizeSeed(seed) || 1;

  return () => {
    state += 0x6d2b79f5;

    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);

    return ((value ^ (value >>> 14)) >>> 0) / UINT32_MAX;
  };
};

export const shuffleArray = <T>(items: readonly T[], seed = 0): T[] => {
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

export const pickRandom = <T>(items: readonly T[], count: number, seed = 0): T[] => {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error('Count must be a non-negative integer');
  }

  if (count > items.length) {
    throw new Error('Count cannot exceed array length');
  }

  return shuffleArray(items, seed).slice(0, count);
};
