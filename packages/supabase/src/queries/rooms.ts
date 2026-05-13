import { SupabaseClient } from '@supabase/supabase-js'

export const getRooms = async (supabase: SupabaseClient) => {
  const { data, error } = await supabase
    .from('rooms')
    .select('*, room_players(*)')
    .eq('is_private', false)
    .eq('status', 'waiting')
  
  if (error) throw error
  return data
}

export const getRoomByCode = async (supabase: SupabaseClient, code: string) => {
  const { data, error } = await supabase
    .from('rooms')
    .select('*, room_players(*)')
    .eq('room_code', code.toUpperCase())
    .single()
  
  if (error) throw error
  return data
}

export const getRoomPlayers = async (supabase: SupabaseClient, roomId: string) => {
  const { data, error } = await supabase
    .from('room_players')
    .select('*, profiles(*)')
    .eq('room_id', roomId)
  
  if (error) throw error
  return data
}
