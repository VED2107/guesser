export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          avatar_url: string | null;
          rating: number;
          wins: number;
          losses: number;
          created_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          avatar_url?: string | null;
          rating?: number;
          wins?: number;
          losses?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string | null;
          avatar_url?: string | null;
          rating?: number;
          wins?: number;
          losses?: number;
          created_at?: string;
        };
      };
      rooms: {
        Row: {
          id: string;
          room_code: string;
          host_id: string;
          status: 'waiting' | 'playing' | 'finished' | 'abandoned';
          is_private: boolean;
          max_players: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_code: string;
          host_id: string;
          status?: 'waiting' | 'playing' | 'finished' | 'abandoned';
          is_private?: boolean;
          max_players?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          room_code?: string;
          host_id?: string;
          status?: 'waiting' | 'playing' | 'finished' | 'abandoned';
          is_private?: boolean;
          max_players?: number;
          created_at?: string;
        };
      };
      room_players: {
        Row: {
          room_id: string;
          user_id: string;
          team: 'red' | 'blue' | null;
          role: 'spymaster' | 'operative' | null;
          is_ready: boolean;
          joined_at: string;
        };
        Insert: {
          room_id: string;
          user_id: string;
          team?: 'red' | 'blue' | null;
          role?: 'spymaster' | 'operative' | null;
          is_ready?: boolean;
          joined_at?: string;
        };
        Update: {
          room_id?: string;
          user_id?: string;
          team?: 'red' | 'blue' | null;
          role?: 'spymaster' | 'operative' | null;
          is_ready?: boolean;
          joined_at?: string;
        };
      };
      games: {
        Row: {
          id: string;
          room_id: string;
          status: 'active' | 'finished';
          current_turn: 'red' | 'blue';
          clue_word: string | null;
          clue_number: number | null;
          remaining_guesses: number | null;
          winner_team: 'red' | 'blue' | null;
          started_at: string;
          ended_at: string | null;
        };
        Insert: {
          id?: string;
          room_id: string;
          status?: 'active' | 'finished';
          current_turn: 'red' | 'blue';
          clue_word?: string | null;
          clue_number?: number | null;
          remaining_guesses?: number | null;
          winner_team?: 'red' | 'blue' | null;
          started_at?: string;
          ended_at?: string | null;
        };
        Update: {
          id?: string;
          room_id?: string;
          status?: 'active' | 'finished';
          current_turn?: 'red' | 'blue';
          clue_word?: string | null;
          clue_number?: number | null;
          remaining_guesses?: number | null;
          winner_team?: 'red' | 'blue' | null;
          started_at?: string;
          ended_at?: string | null;
        };
      };
      cards: {
        Row: {
          id: string;
          game_id: string;
          word: string;
          card_type: 'red' | 'blue' | 'neutral' | 'assassin';
          revealed: boolean;
          position: number;
        };
        Insert: {
          id?: string;
          game_id: string;
          word: string;
          card_type: 'red' | 'blue' | 'neutral' | 'assassin';
          revealed?: boolean;
          position: number;
        };
        Update: {
          id?: string;
          game_id?: string;
          word?: string;
          card_type?: 'red' | 'blue' | 'neutral' | 'assassin';
          revealed?: boolean;
          position?: number;
        };
      };
      clues: {
        Row: {
          id: string;
          game_id: string;
          team: 'red' | 'blue';
          clue_word: string;
          clue_number: number;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          team: 'red' | 'blue';
          clue_word: string;
          clue_number: number;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          team?: 'red' | 'blue';
          clue_word?: string;
          clue_number?: number;
          created_by?: string;
          created_at?: string;
        };
      };
      guesses: {
        Row: {
          id: string;
          game_id: string;
          card_id: string;
          player_id: string;
          result: 'correct' | 'opponent' | 'neutral' | 'assassin';
          created_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          card_id: string;
          player_id: string;
          result: 'correct' | 'opponent' | 'neutral' | 'assassin';
          created_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          card_id?: string;
          player_id?: string;
          result?: 'correct' | 'opponent' | 'neutral' | 'assassin';
          created_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          room_id: string;
          user_id: string;
          message: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          user_id: string;
          message: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          user_id?: string;
          message?: string;
          created_at?: string;
        };
      };
      word_packs: {
        Row: {
          id: string;
          name: string;
          category: string;
        };
        Insert: {
          id?: string;
          name: string;
          category: string;
        };
        Update: {
          id?: string;
          name?: string;
          category?: string;
        };
      };
      words: {
        Row: {
          id: string;
          word_pack_id: string;
          word: string;
        };
        Insert: {
          id?: string;
          word_pack_id: string;
          word: string;
        };
        Update: {
          id?: string;
          word_pack_id?: string;
          word?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_game_cards: {
        Args: {
          p_game_id: string;
        };
        Returns: {
          id: string;
          game_id: string;
          word: string;
          position: number;
          revealed: boolean;
          card_type: string;
        }[];
      };
      is_spymaster: {
        Args: {
          user_uuid: string;
          game_uuid: string;
        };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
