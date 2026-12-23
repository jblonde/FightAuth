// ==========================================
// CONFIGURACIÓN DE SUPABASE
// ==========================================

const SUPABASE_URL = "https://svzhgagatvqovyvlcyze.supabase.co";

const SUPABASE_KEY = "sb_publishable_ebMMVDUSBok61EUdl12wuQ_M1Gxmaw0";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);