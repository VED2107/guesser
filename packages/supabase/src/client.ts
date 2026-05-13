import { createClient } from '@supabase/supabase-js'

// In a real app, these types would be generated via Supabase CLI
// For now, we'll use 'any' or basic interfaces
export type Database = any 

export const createSupabaseClient = (supabaseUrl: string, supabaseAnonKey: string) => {
  return createClient<Database>(supabaseUrl, supabaseAnonKey)
}
