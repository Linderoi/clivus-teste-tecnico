import { isSupabaseConfigured } from '@/integrations/supabase/client';

export function requireSupabaseInProduction() {
  if (import.meta.env.PROD && !isSupabaseConfigured()) {
    throw new Error(
      'Supabase não configurado em produção. Defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.',
    );
  }
}
