import { SupabaseClient } from '@supabase/supabase-js'

export const subscribeToRoom = (supabase: SupabaseClient, roomId: string, onEvent: (payload: any) => void) => {
  return supabase
    .channel(`room:${roomId}`)
    .on('broadcast', { event: '*' }, (payload) => onEvent(payload))
    .subscribe()
}
