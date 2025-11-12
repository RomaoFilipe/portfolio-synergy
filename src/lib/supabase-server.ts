import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSupabaseServer() {
  const cookieStore = await cookies(); // Next 16: async

  // READ-ONLY em Server Components: não escrever cookies aqui
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        // impedir writes fora de Server Actions/Route Handlers
        set() {},
        remove() {},
      },
    }
  );
}

// Alias para compatibilidade com os imports do dashboard
export async function supabaseServer() {
  return createSupabaseServer();
}
