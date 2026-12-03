# KUA Kecamatan Purwadadi

Portal layanan publik KUA Purwadadi, Kabupaten Subang. Frontend berupa HTML, CSS, dan JavaScript yang dapat diterbitkan dengan GitHub Pages. Supabase menyediakan autentikasi petugas, data publik, arsip nikah, biodata calon pengantin, dan penyimpanan foto.

## 1. Siapkan Supabase

1. Buat proyek Supabase baru khusus Purwadadi. Buka **SQL Editor**, salin isi **supabase/01_setup.sql**, lalu jalankan sekali. Skrip membuat tabel, aturan akses (RLS), fungsi basis data, bucket foto, dan menu awal layanan digital. Arsip, biodata, pegawai, serta pengumuman dimulai dari tabel kosong.
2. Buka **Authentication → Users**. Buat akun seorang petugas dengan email dan kata sandi yang dikelola oleh petugas. Salin UUID dari kolom **User UID**.
3. Buka **SQL Editor** dan masukkan UUID petugas tersebut ke daftar admin. Ganti UUID contoh sebelum menjalankan perintah ini.

   ```sql
   insert into public.sand_admins (user_id)
   values ('00000000-0000-0000-0000-000000000000')
   on conflict (user_id) do nothing;
   ```

4. Di **Authentication → URL Configuration**, isi Site URL dengan `https://kuapurwadadi.my.id`. Batasi pendaftaran akun di pengaturan Auth agar akun publik tidak dapat mendaftar sendiri.
5. Ubah **config.js** dengan Project URL dan **publishable key** (`sb_publishable_…`) dari proyek Purwadadi. Kunci anon lama juga didukung. Simpan service_role key, secret key, kata sandi, dan data pribadi di luar repositori.

   ```js
   export const API = 'https://id-proyek-anda.supabase.co';
   export const KEY = 'sb_publishable_isi_dengan_kunci_proyek_anda';
   ```

   Edit dua baris tersebut dan pertahankan baris `BACKEND_READY` di bawahnya.

## 2. Terbitkan di GitHub Pages

1. Ekstrak ZIP. Unggah seluruh **isi** folder paket ke root repositori GitHub baru. Pastikan `index.html`, `.nojekyll`, `CNAME`, dan folder `assets` berada di lokasi yang tepat. Tidak perlu npm atau build.
2. Buka **Settings → Pages → Build and deployment**. Pilih **Deploy from a branch**, lalu **main → / (root)** dan simpan.
3. Verifikasi kepemilikan domain di GitHub Pages, lalu isi **Custom domain** dengan `kuapurwadadi.my.id`. File `CNAME` di paket sudah berisi domain ini.
4. Di panel penyedia domain, arahkan apex `@` ke GitHub Pages sesuai dokumentasi GitHub. Bila memakai A record, tambahkan empat nilai berikut.

   | Tipe | Nama | Nilai |
   | --- | --- | --- |
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |

   Pertahankan record email dan verifikasi lain yang masih dipakai. Tunggu DNS diverifikasi oleh GitHub, lalu aktifkan **Enforce HTTPS**.

   [Panduan domain GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

## 3. Isi identitas kantor

- Login dari beranda dan pilih **Pengaturan Website → Kontak & Jam**. Lengkapi alamat, pin Google Maps yang sudah diverifikasi, telepon, WhatsApp, email, jam pelayanan, dan Instagram sesuai kanal yang tersedia.
- Isi **Profil & Sejarah**, menu **Pegawai**, dan menu **Kepala KUA** dengan informasi resmi.
- Di **Kelola Layanan Digital**, tambahkan URL buku tamu dan materi Bimwin jika tersedia. Jika mencetak QR, gunakan alamat tetap `https://kuapurwadadi.my.id/layanan-digital.html`.
- Konfirmasi bahwa wilayahnya Purwadadi, Kabupaten Subang. Tinjau kop surat, format undangan BP4, standar layanan, dan kebijakan privasi bersama petugas sebelum mulai menerima biodata.

## 4. Uji alur dan buka formulir

1. Coba pencarian layanan, panduan nikah, halaman kontak, dan navigasi dari ponsel.
2. Uji login dan akses petugas. Pastikan akun tanpa izin admin tidak dapat membaca atau mengubah arsip dan biodata. Akun publik hanya akan melihat data yang disediakan pada halaman publik.
3. Uji dengan data fiktif. Periksa impor dan ekspor Excel, koreksi arsip, cetak N8 dan Bimwin, serta foto pengumuman. Foto pengumuman memakai tautan sementara yang dibuat selama pengumuman berada dalam periode publikasi. Gunakan URL poster yang dibagikan untuk membuka kembali pengumuman pada masa tayang.
4. Formulir biodata dalam keadaan tertutup pada pemasangan awal. Saat petugas siap menguji penerimaan, jalankan perintah berikut di SQL Editor.

   ```sql
   update public.kua_catin_intake set enabled = true where id;
   ```

   Ubah `true` menjadi `false` untuk menutup penerimaan. Selesaikan uji dengan data fiktif sebelum menerima NIK atau foto warga.

## Pratinjau lokal

Jalankan `python -m http.server 8000` dari root paket lalu buka `http://localhost:8000`. Dalam konfigurasi awal, katalog, panduan, informasi kantor, dan halaman layanan digital bisa dilihat. Login, arsip, statistik, dan biodata terhubung setelah proyek Supabase dikonfigurasi.

[Dokumentasi kunci API Supabase](https://supabase.com/docs/guides/api/api-keys)
