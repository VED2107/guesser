import { SupabaseClient } from '@supabase/supabase-js'

export const startGame = async (supabase: SupabaseClient, roomId: string) => {
  const { data, error } = await supabase.functions.invoke('start-game', {
    body: { room_id: roomId }
  })
  if (error) throw error
  return data
}

export const submitClue = async (supabase: SupabaseClient, gameId: string, word: string, number: number) => {
  const { data, error } = await supabase.functions.invoke('submit-clue', {
    body: { game_id: gameId, clue_word: word, clue_number: number }
  })
  if (error) throw error
  return data
}

export const makeGuess = async (supabase: SupabaseClient, gameId: string, cardId: string) => {
  const { data, error } = await supabase.functions.invoke('make-guess', {
    body: { game_id: gameId, card_id: cardId }
  })
  if (error) throw error
  return data
}

export const endTurn = async (supabase: SupabaseClient, gameId: string) => {
  const { data, error } = await supabase.functions.invoke('end-turn', {
    body: { game_id: gameId }
  })
  if (error) throw error
  return data
}
