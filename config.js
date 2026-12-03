// Isi dengan konfigurasi proyek Supabase baru milik KUA Purwadadi.
export const API = '';
export const KEY = '';
export const BACKEND_READY = /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(API) && Boolean(KEY);
