import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { CORS_HEADERS } from '../_shared/cors.ts'

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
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
      .select('*')
      .eq('id', room_id)
      .single()

    if (roomError) throw roomError
    if (room.host_id !== user.id) return new Response(JSON.stringify({ error: 'Not the host' }), { status: 403, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

    const { data: players, error: playersError } = await supabaseClient
      .from('room_players')
      .select('*')
      .eq('room_id', room_id)

    if (playersError) throw playersError
    if (players.length < 4) return new Response(JSON.stringify({ error: 'Not enough players' }), { status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })
    if (players.some(p => !p.is_ready)) return new Response(JSON.stringify({ error: 'Not all players ready' }), { status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

    const redSpymasters = players.filter(p => p.team === 'red' && p.role === 'spymaster')
    const blueSpymasters = players.filter(p => p.team === 'blue' && p.role === 'spymaster')
    
    if (redSpymasters.length !== 1 || blueSpymasters.length !== 1) {
       return new Response(JSON.stringify({ error: 'Invalid team composition' }), { status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })
    }

    // Start game
    const { data: game, error: gameError } = await supabaseAdmin
      .from('games')
      .insert({
        room_id,
        status: 'active',
        current_turn: 'red' // Red usually starts
      })
      .select()
      .single()

    if (gameError) throw gameError

    await supabaseAdmin
      .from('rooms')
      .update({ status: 'playing' })
      .eq('id', room_id)

    // Generate cards (Board)
    // Fetch 25 random words from active word packs
    const { data: words } = await supabaseAdmin
      .from('words')
      .select('word')
      .limit(25) // In a real app, this should be more sophisticated

    const types = [
      ...Array(9).fill('red'),
      ...Array(8).fill('blue'),
      ...Array(7).fill('neutral'),
      'assassin'
    ].sort(() => Math.random() - 0.5)

    const cards = words!.map((w, i) => ({
      game_id: game.id,
      word: w.word,
      card_type: types[i],
      revealed: false,
      position: i
    }))

    await supabaseAdmin.from('cards').insert(cards)

    return new Response(JSON.stringify({ game_id: game.id, starting_team: 'red' }), {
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
