(()=>{
const current=document.currentScript;
const local={}, get=n=>{try{return Number(localStorage.getItem('dd:'+n))||0}catch{return local[n]||0}};
let totals=null;
const github=location.hostname==='ducratif.github.io' && location.pathname.startsWith('/Ducratif/');
const release='https://github.com/Ducratif/Ducratif/releases/download/downloads/';
const api='https://api.github.com/repos/Ducratif/Ducratif/releases/tags/downloads';
const cacheKey='ducradev:releases:downloads';
let timer;
async function syncGithub(){
 let cache;
 try{cache=JSON.parse(localStorage.getItem(cacheKey))}catch{}
 if(cache && Date.now()-cache.time<300000 && cache.time<=Date.now()){
  totals=cache.counts;
  refresh();
  return;
 }
 try{
  const response=await fetch(api,{cache:'no-store',signal:AbortSignal.timeout(6000)});
  if(!response.ok)return;
  const {assets}=await response.json();
  const counts=Object.create(null);
  for(const file of assets){
   if(file.state==='uploaded' && Number.isSafeInteger(file.download_count) && file.download_count>=0 &&
      file.browser_download_url===release+encodeURIComponent(file.name)){
    counts[file.name]=file.download_count;
   }
  }
  totals=counts;
  localStorage.setItem(cacheKey,JSON.stringify({time:Date.now(),counts}));
 }catch{}finally{refresh()}
}
const controls=[];
function refresh(){
 for(const {n,out,a,original} of controls){
 if(github){
  const count=totals?.[n];
  const ready=Number.isSafeInteger(count)&&count>=0;
  a.href=ready?release+encodeURIComponent(n):original;
  out.hidden=!ready;
  out.textContent=ready?'↓ '+counted(count,'téléchargement|téléchargements','download|downloads','скачивание|скачивания|скачиваний'):'';
  out.title=dd('Téléchargements enregistrés par GitHub Releases','Downloads recorded by GitHub Releases','Скачивания по данным GitHub Releases');
  continue;
 }
 const shared=totals&&Object.hasOwn(totals,n);
 const k=shared?totals[n]:get(n);
 out.textContent='↓ '+(shared?counted(k,'téléchargement|téléchargements','download|downloads','скачивание|скачивания|скачиваний'):counted(k,'clic|clics','click|clicks','нажатие|нажатия|нажатий')+dd(' sur cet appareil',' on this device',' на этом устройстве'));
 out.title=shared?dd('Demandes de fichier enregistrées sur ce serveur','File requests recorded on this server','Запросы файла на этом сервере'):dd('Compteur local dans ce navigateur','Local count in this browser','Локальный счётчик этого браузера');
 }
}
async function sync(){
 if(location.protocol==='file:')return;
 if(github)return syncGithub();
 try{const r=await fetch(new URL('totals.json',current.src),{cache:'no-store'});if(r.ok)totals=await r.json()}catch{}
 refresh()
}
function setup(){
 for(const a of document.querySelectorAll('a[download]:not([data-tracked])')){
 a.dataset.tracked='true';
 const n=decodeURIComponent(new URL(a.href).pathname.split('/').pop());
 const out=document.createElement('small');out.className='dd-count';
 const wrapper=document.createElement('div');wrapper.className='dd-download';
 a.before(wrapper);wrapper.append(a,out);
 controls.push({n,out,a,original:a.href});
 a.addEventListener('click',()=>{
 if(github){
  if(a.href.startsWith(release)){
   try{localStorage.removeItem(cacheKey)}catch{}
   clearTimeout(timer);
   timer=setTimeout(syncGithub,5000);
  }
  return;
 }
 local[n]=get(n)+1;try{localStorage.setItem('dd:'+n,local[n])}catch{}
 refresh();if(totals)setTimeout(sync,900)
 });
 }
 refresh()
}
setup();window.addEventListener('downloads-ready',setup);window.addEventListener('storage',refresh);
if(controls.length||document.querySelector('#maps'))sync();
})();
