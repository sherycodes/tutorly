import { createClient } from '@/lib/supabase/server';

export const getProfile = async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', data?.claims.sub ?? '')
    .maybeSingle();

  return profile;
};
