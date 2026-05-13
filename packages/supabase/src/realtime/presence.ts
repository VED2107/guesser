import { SupabaseClient } from '@supabase/supabase-js'

export const trackPresence = (supabase: SupabaseClient, roomId: string, userData: any, onSync: (state: any) => void) => {
  const channel = supabase.channel(`presence:${roomId}`)
  
  channel
    .on('presence', { event: 'sync' }, () => {
      onSync(channel.presenceState())
    })
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.track(userData)
      }
    })
    
  return channel
}
