import { SupabaseClient } from '@supabase/supabase-js'

export const updateProfile = async (supabase: SupabaseClient, profile: { username?: string, avatar_url?: string }) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(profile)
    .eq('id', (await supabase.auth.getUser()).data.user?.id)
  
  if (error) throw error
  return data
}
