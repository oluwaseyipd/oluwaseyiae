import 'server-only';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = () => {
  return !!supabaseUrl && !!supabaseKey;
};

export async function fetchFromSupabase<T>(
  path: string,
  options: RequestInit = {}
): Promise<T[]> {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase is not configured in environment variables.");
  }

  const url = `${supabaseUrl}/rest/v1/${path}`;
  const headers = {
    "apikey": supabaseKey!,
    "Authorization": `Bearer ${supabaseKey}`,
    "Content-Type": "application/json",
    "Prefer": "return=representation",
    ...options.headers,
  } as HeadersInit;

  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Supabase API error: ${response.status} ${response.statusText} - ${errorText}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : [];
}
