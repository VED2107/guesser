import { SupabaseClient } from '@supabase/supabase-js'

export const createRoom = async (supabase: SupabaseClient, isPrivate: boolean) => {
  const { data, error } = await supabase.functions.invoke('create-room', {
    body: { is_private: isPrivate }
  })
  if (error) throw error
  return data
}

export const joinRoom = async (supabase: SupabaseClient, roomCode: string) => {
  const { data, error } = await supabase.functions.invoke('join-room', {
    body: { room_code: roomCode }
  })
  if (error) throw error
  return data
}

export const leaveRoom = async (supabase: SupabaseClient, roomId: string) => {
  const { data, error } = await supabase.functions.invoke('leave-room', {
    body: { room_id: roomId }
  })
  if (error) throw error
  return data
}
