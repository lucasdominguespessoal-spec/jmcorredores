import { createClient } from '@supabase/supabase-js';

// Resolvendo as variáveis de ambiente locais
let envUrl = '';
let anonKey = '';

try {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    envUrl = import.meta.env.VITE_SUPABASE_URL || '';
    anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  }
} catch (e) {
  console.warn('Ambiente host não possui metavars estáveis:', e);
}

// ⚠️ ADICIONE SUAS CHAVES REAIS DO NOVO SUPABASE AQUI EMBAIXO:
const rawUrl = envUrl || 'COLE_AQUI_A_SUA_API_URL_DO_SUPABASE';
const finalAnonKey = anonKey || 'COLE_AQUI_A_SUA_PUBLISHABLE_KEY_DO_SUPABASE';

const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
export const supabaseUrl = cleanUrl;

let supabaseClient: any;
try {
  if (!cleanUrl || !finalAnonKey) {
    throw new Error('Chaves de configuração ausentes');
  }
  supabaseClient = createClient(cleanUrl, finalAnonKey);
} catch (error) {
  console.error('Modo fail-safe ativado no banco:', error);
  supabaseClient = {
    from: () => ({
      upsert: async () => ({ error: null }),
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: null }),
        }),
      }),
    }),
  };
}

export const supabase = supabaseClient;

export async function saveStateToCloud(
  key: string,
  value: any
): Promise<{ success: boolean; error?: string }> {
  localStorage.setItem(key, JSON.stringify(value));
  try {
    const { error } = await supabase
      .from('athlete_sync')
      .upsert(
        { key, value, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function getStateFromCloud<T>(
  key: string,
  defaultValue: T
): Promise<{
  data: T;
  source: 'supabase' | 'local' | 'default';
  error?: string;
}> {
  let localData: T | null = null;
  const cached = localStorage.getItem(key);
  if (cached) {
    try {
      localData = JSON.parse(cached);
    } catch (_) {}
  }

  try {
    const { data, error } = await supabase
      .from('athlete_sync')
      .select('value')
      .eq('key', key)
      .maybeSingle();

    if (error)
      return {
        data: localData ?? defaultValue,
        source: localData ? 'local' : 'default',
        error: error.message,
      };
    if (data && data.value !== undefined) {
      const parsedValue = data.value as T;
      localStorage.setItem(key, JSON.stringify(parsedValue));
      return { data: parsedValue, source: 'supabase' };
    }
    return {
      data: localData ?? defaultValue,
      source: localData ? 'local' : 'default',
    };
  } catch (err: any) {
    return {
      data: localData ?? defaultValue,
      source: localData ? 'local' : 'default',
      error: err.message,
    };
  }
}
