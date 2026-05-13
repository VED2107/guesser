import { SupabaseClient } from '@supabase/supabase-js'

export const getGame = async (supabase: SupabaseClient, gameId: string) => {
  const { data, error } = await supabase
    .from('games')
    .select('*, cards(*), clues(*), guesses(*)')
    .eq('id', gameId)
    .single()
  
  if (error) throw error
  return data
}

export const getCards = async (supabase: SupabaseClient, gameId: string) => {
  // Use the RPC function we created in migration 00013
  const { data, error } = await supabase
    .rpc('get_game_cards', { p_game_id: gameId })
  
  if (error) throw error
  return data
}
