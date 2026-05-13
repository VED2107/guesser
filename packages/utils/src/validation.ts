import { z } from 'zod';

const roomCodePattern = /^[A-Z0-9]{6}$/;

export const teamSchema = z.enum(['red', 'blue']);
export const cardTypeSchema = z.enum(['red', 'blue', 'neutral', 'assassin']);
export const gamePhaseSchema = z.enum(['waiting', 'clue', 'guessing', 'ended']);
export const playerRoleSchema = z.enum(['spymaster', 'operative']);
export const roomStatusSchema = z.enum(['waiting', 'playing', 'finished', 'abandoned']);
export const guessResultSchema = z.enum(['correct', 'opponent', 'neutral', 'assassin']);

export const roomCodeSchema = z.string().regex(roomCodePattern, 'Room code must be 6 uppercase letters or digits');

export const clueInputSchema = z.object({
  word: z
    .string()
    .trim()
    .min(1)
    .regex(/^\S+$/, 'Clue word must be a single word'),
  number: z.number().int().min(0).max(9),
  team: teamSchema,
  createdBy: z.string().min(1),
});

export const createRoomSchema = z.object({
  is_private: z.boolean().default(false),
});

export const joinRoomSchema = z.object({
  room_code: roomCodeSchema,
});

export const makeGuessSchema = z.object({
  game_id: z.string().uuid(),
  card_id: z.string().min(1),
});

export const validateWithSchema = <T>(schema: z.ZodType<T>, value: unknown): T => schema.parse(value);
