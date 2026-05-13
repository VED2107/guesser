import type { Card, GuessResult, Team } from './game';
import type { PlayerRole } from './room';

export interface RoomJoinedEvent {
  event: 'room_joined';
  payload: {
    user_id: string;
    username: string;
    avatar_url: string | null;
    team: Team | null;
    role: PlayerRole | null;
  };
}

export interface RoomLeftEvent {
  event: 'room_left';
  payload: {
    user_id: string;
  };
}

export interface TeamChangedEvent {
  event: 'team_changed';
  payload: {
    user_id: string;
    new_team: Team;
  };
}

export interface RoleChangedEvent {
  event: 'role_changed';
  payload: {
    user_id: string;
    new_role: PlayerRole;
  };
}

export interface PlayerReadyEvent {
  event: 'player_ready';
  payload: {
    user_id: string;
    is_ready: boolean;
  };
}

export interface GameStartedEvent {
  event: 'game_started';
  payload: {
    game_id: string;
    starting_team: Team;
    board: Card[];
  };
}

export interface ClueSubmittedEvent {
  event: 'clue_submitted';
  payload: {
    team: Team;
    clue_word: string;
    clue_number: number;
    remaining_guesses: number;
  };
}

export interface CardRevealedEvent {
  event: 'card_revealed';
  payload: {
    card_id: string;
    card_type: Card['type'];
    position: number;
    guessed_by: string;
    remaining_guesses: number;
    turn_ended: boolean;
    game_ended: boolean;
  };
}

export interface TurnEndedEvent {
  event: 'turn_ended';
  payload: {
    previous_team: Team;
    next_team: Team;
    reason: 'voluntary' | 'wrong_guess' | 'neutral_guess' | 'guesses_exhausted';
  };
}

export interface GameFinishedEvent {
  event: 'game_finished';
  payload: {
    winner: Team;
    reason: 'all_cards_revealed' | 'assassin_revealed';
    final_board: Card[];
  };
}

export interface GuessRecordedEvent {
  event: 'guess_recorded';
  payload: {
    game_id: string;
    card_id: string;
    player_id: string;
    result: GuessResult;
  };
}

export type RoomEvent =
  | RoomJoinedEvent
  | RoomLeftEvent
  | TeamChangedEvent
  | RoleChangedEvent
  | PlayerReadyEvent;

export type GameEvent =
  | GameStartedEvent
  | ClueSubmittedEvent
  | CardRevealedEvent
  | TurnEndedEvent
  | GameFinishedEvent
  | GuessRecordedEvent;
