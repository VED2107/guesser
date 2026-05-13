import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { CORS_HEADERS } from '../_shared/cors.ts'

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
    if (authError || !user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

    const { room_id } = await req.json()

    const { data: room, error: roomError } = await supabaseClient
      .from('rooms')
      .select('host_id')
      .eq('id', room_id)
      .single()

    if (roomError) throw roomError

    const { error: leaveError } = await supabaseClient
      .from('room_players')
      .delete()
      .eq('room_id', room_id)
      .eq('user_id', user.id)

    if (leaveError) throw leaveError

    if (room.host_id === user.id) {
      // Transfer host or close room
      const { data: nextPlayer } = await supabaseClient
        .from('room_players')
        .select('user_id')
        .eq('room_id', room_id)
        .limit(1)
        .maybeSingle()

      if (nextPlayer) {
        await supabaseClient
          .from('rooms')
          .update({ host_id: nextPlayer.user_id })
          .eq('id', room_id)
      } else {
        await supabaseClient
          .from('rooms')
          .update({ status: 'abandoned' })
          .eq('id', room_id)
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  }
})
