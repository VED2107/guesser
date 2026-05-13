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

    const { is_private } = await req.json()
    
    // Generate 6-char room code
    const room_code = Math.random().toString(36).substring(2, 8).toUpperCase()

    const { data: room, error: roomError } = await supabaseClient
      .from('rooms')
      .insert({
        room_code,
        host_id: user.id,
        is_private: is_private ?? false,
        status: 'waiting'
      })
      .select()
      .single()

    if (roomError) throw roomError

    // Add host as player
    const { error: playerError } = await supabaseClient
      .from('room_players')
      .insert({
        room_id: room.id,
        user_id: user.id,
        is_ready: true
      })

    if (playerError) throw playerError

    return new Response(JSON.stringify({ room_id: room.id, room_code: room.room_code }), {
      status: 201,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  }
})
