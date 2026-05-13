"""Generate architecture diagrams for Cipher Clash using Graphviz."""

import graphviz
import os

OUT_DIR = os.path.join(os.path.dirname(__file__), '..', 'docs', 'diagrams')
os.makedirs(OUT_DIR, exist_ok=True)


def monorepo_dependency_graph():
    g = graphviz.Digraph('monorepo', format='png')
    g.attr(rankdir='TB', bgcolor='#0A0A1A', fontcolor='#F9FAFB', fontname='Arial',
           label='Monorepo Dependency Graph', labelloc='t', fontsize='20', pad='0.5')
    g.attr('node', shape='box', style='filled,rounded', fontname='Arial', fontsize='12',
           color='#374151', fontcolor='#F9FAFB')
    g.attr('edge', color='#9CA3AF', arrowsize='0.7')

    g.node('mobile', 'apps/mobile', fillcolor='#A855F7')
    g.node('web', 'apps/web', fillcolor='#A855F7')
    g.node('ui', 'packages/ui', fillcolor='#3B82F6')
    g.node('config', 'packages/config', fillcolor='#3B82F6')
    g.node('engine', 'packages/game-engine', fillcolor='#FF3B5C')
    g.node('types', 'packages/types', fillcolor='#10B981')
    g.node('utils', 'packages/utils', fillcolor='#10B981')
    g.node('supabase_pkg', 'packages/supabase', fillcolor='#F59E0B')
    g.node('supabase_be', 'supabase/', fillcolor='#F59E0B')

    g.edge('mobile', 'ui')
    g.edge('mobile', 'engine')
    g.edge('mobile', 'types')
    g.edge('mobile', 'utils')
    g.edge('mobile', 'supabase_pkg')
    g.edge('mobile', 'config')
    g.edge('web', 'ui')
    g.edge('web', 'config')
    g.edge('ui', 'config')
    g.edge('engine', 'types')
    g.edge('supabase_pkg', 'types')
    g.edge('supabase_pkg', 'supabase_be')
    g.edge('utils', 'types')

    g.render(os.path.join(OUT_DIR, 'monorepo-deps'), cleanup=True)


def app_architecture():
    g = graphviz.Digraph('architecture', format='png')
    g.attr(rankdir='TB', bgcolor='#0A0A1A', fontcolor='#F9FAFB', fontname='Arial',
           label='App Architecture Overview', labelloc='t', fontsize='20', pad='0.5')
    g.attr('node', shape='box', style='filled,rounded', fontname='Arial', fontsize='11',
           color='#374151', fontcolor='#F9FAFB')
    g.attr('edge', color='#9CA3AF', arrowsize='0.7')

    with g.subgraph(name='cluster_ui') as c:
        c.attr(label='UI Layer', style='dashed', color='#A855F7', fontcolor='#A855F7')
        c.node('screens', 'Screens\n(Expo Router)', fillcolor='#1A1A2E')
        c.node('components', 'Components\n(@cipher-clash/ui)', fillcolor='#1A1A2E')

    with g.subgraph(name='cluster_state') as c:
        c.attr(label='State Layer', style='dashed', color='#3B82F6', fontcolor='#3B82F6')
        c.node('zustand', 'Zustand Stores', fillcolor='#1A1A2E')
        c.node('tanstack', 'TanStack Query', fillcolor='#1A1A2E')

    with g.subgraph(name='cluster_logic') as c:
        c.attr(label='Logic Layer', style='dashed', color='#FF3B5C', fontcolor='#FF3B5C')
        c.node('game_engine', 'Game Engine', fillcolor='#1A1A2E')
        c.node('validation', 'Validation (Zod)', fillcolor='#1A1A2E')

    with g.subgraph(name='cluster_data') as c:
        c.attr(label='Data Layer', style='dashed', color='#F59E0B', fontcolor='#F59E0B')
        c.node('supabase', 'Supabase Client', fillcolor='#1A1A2E')
        c.node('realtime', 'Realtime\nSubscriptions', fillcolor='#1A1A2E')

    g.edge('screens', 'components')
    g.edge('screens', 'zustand')
    g.edge('screens', 'tanstack')
    g.edge('zustand', 'game_engine')
    g.edge('tanstack', 'supabase')
    g.edge('supabase', 'realtime')
    g.edge('game_engine', 'validation')

    g.render(os.path.join(OUT_DIR, 'app-architecture'), cleanup=True)


def navigation_flow():
    g = graphviz.Digraph('navigation', format='png')
    g.attr(rankdir='LR', bgcolor='#0A0A1A', fontcolor='#F9FAFB', fontname='Arial',
           label='Navigation Flow', labelloc='t', fontsize='20', pad='0.5')
    g.attr('node', shape='box', style='filled,rounded', fontname='Arial', fontsize='11',
           color='#374151', fontcolor='#F9FAFB', fillcolor='#1A1A2E')
    g.attr('edge', color='#9CA3AF', arrowsize='0.7')

    with g.subgraph(name='cluster_auth') as c:
        c.attr(label='(auth)', style='dashed', color='#A855F7', fontcolor='#A855F7')
        c.node('splash', 'Splash')
        c.node('welcome', 'Welcome')
        c.node('login', 'Login')
        c.node('username', 'Username Setup')

    with g.subgraph(name='cluster_tabs') as c:
        c.attr(label='(tabs)', style='dashed', color='#3B82F6', fontcolor='#3B82F6')
        c.node('home', 'Home')
        c.node('profile', 'Profile')
        c.node('settings', 'Settings')

    g.node('room', 'Room Lobby\n/room/[roomId]', fillcolor='#FF3B5C22')
    g.node('game', 'Game Board\n/game/[gameId]', fillcolor='#FF3B5C')
    g.node('postgame', 'Post Game\n/post-game/[gameId]', fillcolor='#10B981')

    g.edge('splash', 'welcome')
    g.edge('welcome', 'login')
    g.edge('login', 'username')
    g.edge('login', 'home')
    g.edge('username', 'home')
    g.edge('home', 'room')
    g.edge('room', 'game')
    g.edge('game', 'postgame')
    g.edge('postgame', 'home')

    g.render(os.path.join(OUT_DIR, 'navigation-flow'), cleanup=True)


def state_management_flow():
    g = graphviz.Digraph('state', format='png')
    g.attr(rankdir='LR', bgcolor='#0A0A1A', fontcolor='#F9FAFB', fontname='Arial',
           label='State Management Flow', labelloc='t', fontsize='20', pad='0.5')
    g.attr('node', shape='box', style='filled,rounded', fontname='Arial', fontsize='11',
           color='#374151', fontcolor='#F9FAFB', fillcolor='#1A1A2E')
    g.attr('edge', color='#9CA3AF', arrowsize='0.7')

    with g.subgraph(name='cluster_stores') as c:
        c.attr(label='Zustand Stores', style='dashed', color='#A855F7', fontcolor='#A855F7')
        c.node('auth_store', 'auth-store\n(user, session)')
        c.node('room_store', 'room-store\n(room, players)')
        c.node('game_store', 'game-store\n(cards, clues, scores)')
        c.node('ui_store', 'ui-store\n(modals, theme)')

    with g.subgraph(name='cluster_query') as c:
        c.attr(label='TanStack Query', style='dashed', color='#3B82F6', fontcolor='#3B82F6')
        c.node('query_cache', 'Query Cache')
        c.node('mutations', 'Mutations')

    g.node('supabase_rt', 'Supabase\nRealtime', fillcolor='#F59E0B')
    g.node('supabase_api', 'Supabase\nAPI', fillcolor='#F59E0B')
    g.node('ui', 'React\nComponents', fillcolor='#A855F7')

    g.edge('ui', 'auth_store', label='read')
    g.edge('ui', 'game_store', label='read')
    g.edge('ui', 'room_store', label='read')
    g.edge('ui', 'ui_store', label='read')
    g.edge('ui', 'mutations', label='dispatch')
    g.edge('mutations', 'supabase_api')
    g.edge('supabase_api', 'query_cache')
    g.edge('supabase_rt', 'game_store', label='sync')
    g.edge('supabase_rt', 'room_store', label='sync')

    g.render(os.path.join(OUT_DIR, 'state-management'), cleanup=True)


if __name__ == '__main__':
    monorepo_dependency_graph()
    app_architecture()
    navigation_flow()
    state_management_flow()
    print('Diagrams generated in docs/diagrams/')
