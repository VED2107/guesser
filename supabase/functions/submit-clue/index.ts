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

    const { game_id, clue_word, clue_number } = await req.json()

    const { data: game, error: gameError } = await supabaseClient
      .from('games')
      .select('*')
      .eq('id', game_id)
      .single()

    if (gameError) throw gameError
    
    const { data: player, error: playerError } = await supabaseClient
      .from('room_players')
      .select('*')
      .eq('room_id', game.room_id)
      .eq('user_id', user.id)
      .single()

    if (playerError) throw playerError
    if (player.role !== 'spymaster') return new Response(JSON.stringify({ error: 'Not a spymaster' }), { status: 403, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })
    if (player.team !== game.current_turn) return new Response(JSON.stringify({ error: 'Not your turn' }), { status: 403, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })
    if (game.clue_word) return new Response(JSON.stringify({ error: 'Wrong game phase' }), { status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

    // Update game with clue
    await supabaseAdmin
      .from('games')
      .update({
        clue_word,
        clue_number,
        remaining_guesses: clue_number + 1
      })
      .eq('id', game_id)

    // Log clue
    await supabaseAdmin
      .from('clues')
      .insert({
        game_id,
        team: player.team,
        clue_word,
        clue_number,
        created_by: user.id
      })

    return new Response(JSON.stringify({ success: true, remaining_guesses: clue_number + 1 }), {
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
