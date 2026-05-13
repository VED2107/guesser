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

    const { game_id, card_id } = await req.json()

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
    if (player.role !== 'operative') return new Response(JSON.stringify({ error: 'Not an operative' }), { status: 403, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })
    if (player.team !== game.current_turn) return new Response(JSON.stringify({ error: 'Not your turn' }), { status: 403, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })
    if (!game.clue_word) return new Response(JSON.stringify({ error: 'Wrong game phase' }), { status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })
    if (game.remaining_guesses <= 0) return new Response(JSON.stringify({ error: 'No guesses remaining' }), { status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

    const { data: card, error: cardError } = await supabaseAdmin
      .from('cards')
      .select('*')
      .eq('id', card_id)
      .single()

    if (cardError) throw cardError
    if (card.revealed) return new Response(JSON.stringify({ error: 'Card already revealed' }), { status: 422, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } })

    // Reveal card
    await supabaseAdmin
      .from('cards')
      .update({ revealed: true })
      .eq('id', card_id)

    const result = card.card_type === player.team ? 'correct' : 
                   card.card_type === 'assassin' ? 'assassin' :
                   card.card_type === 'neutral' ? 'neutral' : 'opponent'

    // Log guess
    await supabaseAdmin
      .from('guesses')
      .insert({
        game_id,
        card_id,
        player_id: user.id,
        result
      })

    let turn_ended = false
    let game_ended = false
    let winner = null
    let new_remaining_guesses = game.remaining_guesses - 1

    if (result === 'assassin') {
      game_ended = true
      winner = player.team === 'red' ? 'blue' : 'red'
    } else if (result === 'opponent' || result === 'neutral') {
      turn_ended = true
    } else if (new_remaining_guesses <= 0) {
      turn_ended = true
    }

    // Check for win by all cards revealed
    const { data: remainingTeamCards } = await supabaseAdmin
      .from('cards')
      .select('id')
      .eq('game_id', game_id)
      .eq('card_type', player.team)
      .eq('revealed', false)

    if (remainingTeamCards!.length === 0) {
      game_ended = true
      winner = player.team
    }

    const update: any = {
      remaining_guesses: new_remaining_guesses
    }

    if (turn_ended || game_ended) {
      update.current_turn = game.current_turn === 'red' ? 'blue' : 'red'
      update.clue_word = null
      update.clue_number = null
      update.remaining_guesses = null
    }

    if (game_ended) {
      update.status = 'finished'
      update.winner_team = winner
      update.ended_at = new Date().toISOString()
      
      await supabaseAdmin
        .from('rooms')
        .update({ status: 'finished' })
        .eq('id', game.room_id)
    }

    await supabaseAdmin
      .from('games')
      .update(update)
      .eq('id', game_id)

    return new Response(JSON.stringify({
      card_type: card.card_type,
      guess_result: result,
      remaining_guesses: update.remaining_guesses,
      turn_ended,
      game_ended,
      winner
    }), {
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
