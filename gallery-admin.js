import {API, KEY, BACKEND_READY} from './config.js';
import {galleryBucket, galleryTable, galleryPhoto} from './gallery-data.js';

const status = document.getElementById('galleryStatus');
const panel = document.getElementById('galleryPanel');
const list = document.getElementById('galleryList');
const form = document.getElementById('galleryForm');
const photoTypes = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'};
const describe = error => error?.message || 'Operasi galeri gagal.';

if (BACKEND_READY) {
  const client = window.supabase.createClient(API, KEY, {
    auth: {storageKey: 'kua-purwadadi-auth-v1', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false}
  });
  const photos = client.storage.from(galleryBucket);
  const entries = client.from(galleryTable);
  let busy = false;
  let loadRequest = 0;

  async function checkAccess() {
    const {data, error} = await client.auth.getUser();
    if (error || !data.user) throw new Error('Silakan login petugas terlebih dahulu.');
    const {data: admin, error: denied} = await client.from('sand_admins')
      .select('user_id').eq('user_id', data.user.id).maybeSingle();
    if (denied || !admin) throw new Error('Akun ini belum memiliki akses admin KUA.');
  }

  async function fetchList() {
    const run = ++loadRequest;
    const {data, error} = await entries.select('id,judul,foto_path').order('created_at', {ascending:false}).order('id', {ascending:false});
    if (error) throw error;
    if (run !== loadRequest) return;
    list.replaceChildren();
    for (const item of data) {
      const card = document.createElement('article');
      const image = new Image();
      image.src = galleryPhoto(item.foto_path);
      image.alt = item.judul;
      image.loading = 'lazy';
      const title = document.createElement('h3');
      title.textContent = item.judul;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button outline';
      remove.textContent = 'Hapus foto';
      remove.addEventListener('click', () => {
        if (busy || !confirm('Hapus foto ini dari galeri beranda?')) return;
        change(async () => {
          const {error: rejected} = await entries.delete().eq('id', item.id).select('id').single();
          if (rejected) throw rejected;
          const {error: storageError} = await photos.remove([item.foto_path]);
          return storageError ? 'Foto dilepas dari beranda. Berkas belum terhapus dari penyimpanan.' : 'Foto berhasil dihapus.';
        });
      });
      card.append(image, title, remove);
      list.append(card);
    }
    if (!data.length) list.textContent = 'Belum ada foto kegiatan.';
  }

  async function change(action) {
    busy = true;
    form.querySelector('button').disabled = true;
    status.textContent = 'Memproses perubahan…';
    try {
      await checkAccess();
      const message = await action();
      status.textContent = message;
      await fetchList().catch(() => { status.textContent += ' Muat ulang halaman untuk menyegarkan daftar.'; });
    } catch (error) {
      status.textContent = describe(error);
    } finally {
      busy = false;
      form.querySelector('button').disabled = false;
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(form);
    const title = String(data.get('judul')).trim();
    const file = data.get('foto');
    if (!title || !file?.size || !Object.hasOwn(photoTypes, file.type) || file.size > 5 * 1024 * 1024) {
      status.textContent = 'Isi judul dan pilih foto JPG, PNG, atau WebP maksimal 5 MB.';
      return;
    }
    change(async () => {
      const path = crypto.randomUUID() + '.' + photoTypes[file.type];
      const {error: uploadError} = await photos.upload(path, file, {upsert:false, contentType:file.type});
      if (uploadError) throw uploadError;
      const {error: insertError} = await entries.insert({judul:title, foto_path:path});
      if (insertError) {
        // A network error may follow a successful insert. Verify before removing the photo.
        const {data: saved, error: lookupError} = await entries.select('id').eq('foto_path', path).maybeSingle();
        if (lookupError) throw new Error('Status unggahan belum diketahui. Muat ulang galeri sebelum mengunggah kembali.');
        if (!saved) {
          await photos.remove([path]);
          throw insertError;
        }
      }
      form.reset();
      return 'Foto berhasil ditambahkan ke slideshow.';
    });
  });

  checkAccess().then(fetchList).then(() => {
    panel.hidden = false;
    status.textContent = 'Unggah satu foto untuk setiap slide.';
  }).catch(error => { status.textContent = describe(error); });
} else {
  status.textContent = 'Konfigurasi Supabase belum tersedia.';
}
