import {API, KEY, BACKEND_READY} from './config.js';

export const galleryBucket = 'galeri-kegiatan';
export const galleryTable = 'kua_galeri';

export function galleryPhoto(path) {
  return API + '/storage/v1/object/public/' + galleryBucket + '/' +
    path.split('/').map(encodeURIComponent).join('/');
}

export async function getGallery(signal) {
  if (!BACKEND_READY) return [];
  const url = API + '/rest/v1/' + galleryTable +
    '?select=id,judul,foto_path&order=created_at.desc,id.desc&limit=30';
  const response = await fetch(url, {headers: {apikey: KEY}, signal});
  if (!response.ok) throw new Error('Galeri belum dapat dimuat.');
  return response.json();
}
