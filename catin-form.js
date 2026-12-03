import {API,KEY,BACKEND_READY} from './config.js';import {personForm,akadForm,collectCatin,readPhoto,esc,attachPhotoPreviews} from './catin-core.js';
const status = document.getElementById('intakeStatus');
let open = false;
if (BACKEND_READY) {
  try {
    const response = await fetch(API + '/rest/v1/rpc/kua_catin_open', {
      method: 'POST',
      headers: {apikey: KEY, 'Content-Type': 'application/json'},
      body: '{}',
      signal: AbortSignal.timeout(6000)
    });
    open = response.ok && await response.json() === true;
  } catch {}
}
if (!open) {
  status.textContent = 'Pengisian biodata online belum dibuka. Lihat halaman kontak untuk informasi pelayanan.';
} else {
status.hidden = true;
document.querySelector('.catin-section-nav').hidden = false;
document.getElementById('catinForm').hidden = false;
const form=document.getElementById('catinForm'),msg=document.getElementById('catinMessage'),button=document.getElementById('sendCatin');document.getElementById('catinFields').innerHTML=personForm('suami')+personForm('istri')+akadForm({});const sections=form.querySelectorAll('fieldset');['catinSuami','catinIstri','catinAkad'].forEach((id,i)=>sections[i].id=id);const releasePreviews=attachPhotoPreviews(form);let pending=false,ticket=crypto.randomUUID();
form.addEventListener('submit',async e=>{e.preventDefault();if(pending||!form.reportValidity())return;pending=true;button.disabled=true;msg.textContent='Memeriksa data dan menyiapkan foto…';try{if(form.elements.website.value)throw Error('Pengiriman tidak dapat diproses.');const photos={};for(const role of ['suami','istri'])photos[role]=await readPhoto(form.elements[role+'_foto'].files[0]);const data=collectCatin(form,photos);const payload={p_ticket:ticket,p_data:data,p_consent:true};msg.textContent='Mengirim biodata…';const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);let response;try{response=await fetch(API+'/rest/v1/rpc/kua_catin_submit',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});}finally{clearTimeout(timer)}const result=await response.json();if(!response.ok)throw Error(result.message||'Pengiriman belum berhasil.');if(result!==ticket)throw Error('Tanda terima belum terkonfirmasi.');form.hidden=true;const box=document.getElementById('catinReceipt');box.hidden=false;box.innerHTML=`<h2>Biodata berhasil dikirim</h2><p>Simpan nomor tanda terima berikut:</p><strong>${esc(ticket)}</strong><p>Petugas akan memeriksa isian. Nomor ini bukan nomor pendaftaran nikah atau tanda persetujuan akad. Untuk koreksi atau tindak lanjut, hubungi petugas melalui <a href="./#kontak">kontak resmi KUA</a>.</p>`;box.scrollIntoView({behavior:'smooth'});releasePreviews();form.reset();}catch(e){msg.textContent=e.name==='AbortError'?'Koneksi terputus. Coba kirim kembali dari halaman ini; nomor pengiriman tetap sama agar tidak tercatat dua kali.':'Belum terkirim: '+e.message;}finally{pending=false;button.disabled=false;}});

}
