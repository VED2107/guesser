import graphviz

def generate_er_diagram():
    dot = graphviz.Digraph('ER_Diagram', comment='Cipher Clash ER Diagram', format='png')
    dot.attr(rankdir='LR')

    # Tables
    dot.node('profiles', 'profiles\n(id, username, avatar_url, rating, wins, losses, created_at)')
    dot.node('rooms', 'rooms\n(id, room_code, host_id, status, is_private, max_players, created_at)')
    dot.node('room_players', 'room_players\n(room_id, user_id, team, role, is_ready, joined_at)')
    dot.node('games', 'games\n(id, room_id, status, current_turn, clue_word, clue_number, remaining_guesses, winner_team, started_at, ended_at)')
    dot.node('cards', 'cards\n(id, game_id, word, card_type, revealed, position)')
    dot.node('clues', 'clues\n(id, game_id, team, clue_word, clue_number, created_by, created_at)')
    dot.node('guesses', 'guesses\n(id, game_id, card_id, player_id, result, created_at)')
    dot.node('messages', 'messages\n(id, room_id, user_id, message, created_at)')
    dot.node('word_packs', 'word_packs\n(id, name, category)')
    dot.node('words', 'words\n(id, word_pack_id, word)')

    # Relationships
    dot.edge('profiles', 'rooms', label='hosts')
    dot.edge('profiles', 'room_players', label='joins')
    dot.edge('profiles', 'clues', label='creates')
    dot.edge('profiles', 'guesses', label='makes')
    dot.edge('profiles', 'messages', label='sends')
    
    dot.edge('rooms', 'room_players', label='contains')
    dot.edge('rooms', 'games', label='has')
    dot.edge('rooms', 'messages', label='has')
    
    dot.edge('games', 'cards', label='contains')
    dot.edge('games', 'clues', label='has')
    dot.edge('games', 'guesses', label='has')
    
    dot.edge('cards', 'guesses', label='target of')
    
    dot.edge('word_packs', 'words', label='contains')

    dot.render('docs/diagrams/database_er')

def generate_event_flow():
    dot = graphviz.Digraph('Event_Flow', comment='Cipher Clash Event Flow', format='png')
    
    dot.node('client', 'Client (App)')
    dot.node('edge_func', 'Edge Function')
    dot.node('db', 'Database (PostgreSQL)')
    dot.node('realtime', 'Supabase Realtime')
    dot.node('subscribers', 'Other Clients')

    dot.edge('client', 'edge_func', label='1. Player Action')
    dot.edge('edge_func', 'db', label='2. Validate & Write')
    dot.edge('db', 'realtime', label='3. DB Changes')
    dot.edge('realtime', 'subscribers', label='4. Broadcast Event')

    dot.render('docs/diagrams/event_flow')

if __name__ == '__main__':
    generate_er_diagram()
    generate_event_flow()
