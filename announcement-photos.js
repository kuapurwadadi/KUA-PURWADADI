import {API, KEY} from './config.js';

let publicClient;
async function getPublicClient() {
  if (!publicClient) {
    publicClient = (async () => {
      if (!window.supabase) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'assets/supabase-sdk.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.append(script);
        });
      }
      return window.supabase.createClient(API, KEY, {
        auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false}
      });
    })().catch(error => {
      publicClient = undefined;
      throw error;
    });
  }
  return publicClient;
}

export async function signAnnouncementPhoto(path, staffClient) {
  if (!path) return '';
  const client = staffClient || await getPublicClient();
  const {data, error} = await client.storage.from('pengumuman-nikah').createSignedUrl(path, 300);
  if (error) throw error;
  return data.signedUrl;
}
