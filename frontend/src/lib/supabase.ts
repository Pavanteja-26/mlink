import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ?? "https://pfghimnssljxrjbljdhj.supabase.co";

const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

if (!supabaseAnonKey) {
  console.warn(
    "[MLink] VITE_SUPABASE_ANON_KEY is not set. Auth features will not work."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey || "placeholder-key");
