import { createClient } from '@supabase/supabase-js';

// 1. Read the secret credentials from your .env.local file
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// 2. Initialize and export a single reusable connection object
export const supabase = createClient(supabaseUrl, supabaseAnonKey);