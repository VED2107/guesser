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

    const { room_code } = await req.json()

    const { data: room, error: roomError } = await supabaseClient
      .from('rooms')
      .select('id, status, max_players')
      .eq('room_code', room_code)
      .single()

    if (roomError || !room) return new Response(JSON.stringify({ error: 'Room not found' }), { status: 404, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })
    if (room.status !== 'waiting') return new Response(JSON.stringify({ error: 'Game already started' }), { status: 409, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

    const { count, error: countError } = await supabaseClient
      .from('room_players')
      .select('*', { count: 'exact', head: true })
      .eq('room_id', room.id)

    if (countError) throw countError
    if (count! >= room.max_players) return new Response(JSON.stringify({ error: 'Room full' }), { status: 409, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

    const { error: joinError } = await supabaseClient
      .from('room_players')
      .insert({
        room_id: room.id,
        user_id: user.id,
        is_ready: false
      })

    if (joinError) throw joinError

    return new Response(JSON.stringify({ room_id: room.id }), {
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
