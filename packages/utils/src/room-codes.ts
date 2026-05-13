import { createSeededRandom } from './random';

const ROOM_CODE_LENGTH = 6;
const ROOM_CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const ROOM_CODE_PATTERN = /^[A-Z0-9]{6}$/;

export const generateRoomCode = (seed = 0): string => {
  const random = createSeededRandom(seed);
  let roomCode = '';

  for (let index = 0; index < ROOM_CODE_LENGTH; index += 1) {
    const alphabetIndex = Math.floor(random() * ROOM_CODE_ALPHABET.length);
    roomCode += ROOM_CODE_ALPHABET[alphabetIndex];
  }

  return roomCode;
};

export const isValidRoomCode = (value: string): boolean => ROOM_CODE_PATTERN.test(value);
