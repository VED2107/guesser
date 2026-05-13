import { SupabaseClient } from '@supabase/supabase-js'

export const subscribeToGame = (supabase: SupabaseClient, gameId: string, onEvent: (payload: any) => void) => {
  return supabase
    .channel(`game:${gameId}`)
    .on('broadcast', { event: '*' }, (payload) => onEvent(payload))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'games', filter: `id=eq.${gameId}` }, (payload) => onEvent(payload))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cards', filter: `game_id=eq.${gameId}` }, (payload) => onEvent(payload))
    .subscribe()
}
