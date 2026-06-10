/* ============================================================
   supabase.js — Supabase client configuration
   ============================================================ */

const SUPABASE_URL = 'https://pkcofifaysscsxcrjbzw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_NTJlOQib9WBJ27ote5PIbA_HdBVdfuI';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

Object.assign(window, { supabase });
