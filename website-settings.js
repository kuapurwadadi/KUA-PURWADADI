import {API,KEY,BACKEND_READY} from './config.js';
import {serviceDetails} from './service-details.js';
export const defaultWebsite={contact:{street:'Alamat kantor belum dipublikasikan',region:'Kabupaten Subang',phoneDisplay:'__phone_label__',phone:'__phone__',whatsappDisplay:'__wa_label__',whatsapp:'__wa__',email:'__email__',instagram:'__instagram__',maps:'https://www.google.com/maps/search/?api=1&query=Kantor+Urusan+Agama+Purwadadi+Subang',monThu:'Jam Senin–Kamis belum diumumkan',friday:'Jam Jumat belum diumumkan'},profile:{heading:'Dekat dengan masyarakat.\nHadir untuk melayani.',intro:['Kantor Urusan Agama Kecamatan Purwadadi melayani kebutuhan keagamaan masyarakat di wilayah Kecamatan Purwadadi, Kabupaten Subang.','Melalui portal ini, masyarakat dapat menemukan persyaratan layanan nikah dan rujuk, bimbingan keluarga, kemasjidan, konsultasi syariah, serta layanan keagamaan lainnya.'],history:[]},services:{},notices:[]};
const baseDetails=structuredClone(serviceDetails);
const cleanText=(v,max=6000)=>{if(typeof v!=='string'||v.length>max||v.includes('\u0000'))throw Error('Teks tidak valid atau terlalu panjang.');return v.trim();};
export function validateWebsite(input){if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Format pengaturan tidak valid.');const out={};if(input.contact){out.contact={};for(const k of Object.keys(defaultWebsite.contact)){const v=cleanText(input.contact[k],k==='maps'?1500:300);out.contact[k]=v;}if((out.contact.phone&&!/^\d{6,16}$/.test(out.contact.phone))||(out.contact.whatsapp&&!/^62\d{7,13}$/.test(out.contact.whatsapp)))throw Error('Telepon hanya angka. WhatsApp diawali 62, tanpa tanda +.');if(out.contact.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.contact.email))throw Error('Alamat email tidak valid.');if(out.contact.instagram&&!/^[A-Za-z0-9._]+$/.test(out.contact.instagram))throw Error('Nama Instagram tanpa @ dan tanpa tautan.');if(out.contact.maps&&new URL(out.contact.maps).protocol!=='https:')throw Error('Tautan peta harus HTTPS.');}if(input.profile){const p=input.profile;if(!Array.isArray(p.intro)||p.intro.length<1||p.intro.length>10||!Array.isArray(p.history)||p.history.length>30)throw Error('Profil harus memiliki pengantar dan maksimal 30 riwayat sejarah.');out.profile={heading:cleanText(p.heading,300),intro:p.intro.map(x=>cleanText(x,4000)),history:p.history.map(row=>{if(!Array.isArray(row)||row.length!==3)throw Error('Sejarah: Tahun | Judul | Uraian.');return row.map(x=>cleanText(x,4000));})};if(!out.profile.heading||out.profile.intro.some(x=>!x)||out.profile.history.some(row=>row.some(x=>!x)))throw Error('Judul, pengantar, dan sejarah tidak boleh kosong.');}if(input.services){if(typeof input.services!=='object'||Array.isArray(input.services))throw Error('Data layanan tidak valid.');out.services={};for(const [id,v]of Object.entries(input.services)){if(!baseDetails[id])throw Error('Layanan tidak dikenali.');const item={desc:cleanText(v.desc,1000),visitOffice:v.visitOffice===true};for(const k of ['requirements','procedure','duration','fee','output']){if(!Array.isArray(v[k])||v[k].length>100)throw Error('Isi layanan harus berupa daftar maksimal 100 butir.');item[k]=v[k].map(x=>cleanText(x)).filter(Boolean);if(!item.visitOffice&&!item[k].length)throw Error('Lengkapi lima komponen layanan atau pilih Datang ke kantor.');}if(!item.desc)throw Error('Deskripsi layanan wajib diisi.');out.services[id]=item;}}if(input.notices!==undefined){if(!Array.isArray(input.notices)||input.notices.length>20)throw Error('Maksimal 20 pengumuman layanan.');out.notices=input.notices.map(x=>{const title=cleanText(x.title,180),body=cleanText(x.body,2000);if(!title||!body)throw Error('Judul dan isi pengumuman wajib diisi.');return {title,body};});}return out;}
export function mergedWebsite(value={}){const valid=validateWebsite(value);return {contact:{...defaultWebsite.contact,...valid.contact},profile:valid.profile||structuredClone(defaultWebsite.profile),services:valid.services||{},notices:valid.notices||[]};}
let current=mergedWebsite();export const websiteContent=()=>current;export const serviceOverride=id=>current.services[id];
export async function loadWebsiteSettings(){if(!BACKEND_READY)return false;const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6000);try{const r=await fetch(API+'/rest/v1/kua_website_settings?id=eq.main&select=data',{headers:{apikey:KEY},cache:'no-store',signal:ctrl.signal});if(!r.ok)return false;const rows=await r.json();current=mergedWebsite(rows[0]?.data||{});for(const [id,v]of Object.entries(current.services)){Object.assign(serviceDetails[id],baseDetails[id],v,{needsConfirmation:false,sourceNote:'Informasi layanan dikelola oleh petugas KUA Purwadadi. Dokumen keputusan tetap tersedia sebagai rujukan.'});}return true;}catch{return false;}finally{clearTimeout(timer);}}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function applyWebsiteContent(root=document){const c=current.contact,b=defaultWebsite.contact;const replacements=[[b.street,c.street||b.street],[b.region,c.region||b.region],[b.region.toUpperCase(),(c.region||b.region).toUpperCase()],[b.phoneDisplay,c.phoneDisplay||c.phone],[b.whatsappDisplay,c.whatsappDisplay||c.whatsapp],[b.email,c.email===b.email?'':c.email],['@'+b.instagram,c.instagram&&c.instagram!==b.instagram?'@'+c.instagram:''],[b.monThu,c.monThu||b.monThu],[b.friday,c.friday||b.friday]];
const channels=[
 ['https://wa.me/'+b.whatsapp, c.whatsapp===b.whatsapp?'':'https://wa.me/'+c.whatsapp, c.whatsapp],
 ['tel:'+b.phone,'tel:'+c.phone,c.phone],
 ['mailto:'+b.email,'mailto:'+c.email,c.email],
 ['https://www.instagram.com/'+b.instagram+'/','https://www.instagram.com/'+c.instagram+'/',c.instagram]
];
root.querySelectorAll('a[href]').forEach(a=>{
 const raw=a.getAttribute('href');
 for(const [before,after,value] of channels){
  if(raw!==before&&!raw.startsWith(before+'?'))continue;
  if(!value||value.startsWith('__')){a.hidden=true;return;}
  a.href=after+raw.slice(before.length);a.hidden=false;
 }
 if(raw===b.maps)a.href=c.maps||b.maps;
});
for(const el of root.querySelectorAll('[data-hours]')){const key=el.dataset.hours;el.textContent=c[key]||b[key];}
const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
let node;
while(node=walker.nextNode()){
 if(node.parentElement?.closest('script, style, textarea, [hidden]'))continue;
 let value=node.nodeValue;
 for(const [before,after]of replacements)if(before!==after && !String(after).startsWith('__'))value=value.split(before).join(after);
 if(value!==node.nodeValue)node.nodeValue=value;
}
const list=root.querySelector('.contact-list');
if(list&&[...list.querySelectorAll('a')].every(a=>a.hidden))list.textContent='Nomor telepon, WhatsApp, dan email layanan belum dipublikasikan.';
const intro=root.querySelector('#profileAbout>div');if(intro){intro.querySelector('h2').innerHTML=current.profile.heading.split('\n').map(esc).join('<br>');intro.querySelectorAll(':scope>p').forEach(p=>p.remove());const anchor=intro.querySelector('.profile-actions');for(const text of current.profile.intro){const p=document.createElement('p');p.textContent=text;intro.insertBefore(p,anchor);}}
const history=root.querySelector('.timeline');if(history)history.innerHTML=current.profile.history.map(([year,title,text])=>`<article><span class="year">${esc(year)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`).join('')||'<p>Riwayat kantor belum dipublikasikan.</p>';}
