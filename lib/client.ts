import { createBrowserClient as createSupabaseBrowserClient } from "@supabase/ssr";

let client: ReturnType<typeof createSupabaseBrowserClient> | null = null;

function createClient() {
  if (client) return client;
  
  client = createSupabaseBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      }
    }
  );
  
  return client;
}

export { createClient, createClient as createBrowserClient };
