import { createClient } from "@supabase/supabase-js";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const rawRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    rawUrl &&
      rawRoleKey &&
      !rawUrl.includes("placeholder.supabase.co") &&
      !rawRoleKey.endsWith(".dummy")
  );
}

const supabaseUrl = rawUrl || "https://placeholder.supabase.co";
const supabaseRoleKey = rawRoleKey || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy";

if (!isSupabaseAdminConfigured()) {
  console.warn("[Psypher] Missing Supabase service role environment variables. Server persistence disabled.");
}

export const supabaseAdmin = createClient(supabaseUrl, supabaseRoleKey);
