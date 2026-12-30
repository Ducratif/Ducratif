(()=>{
const current=document.currentScript;
const local={}, get=n=>{try{return Number(localStorage.getItem('dd:'+n))||0}catch{return local[n]||0}};
let totals=null;
const controls=[];
function refresh(){
 for(const {n,out} of controls){
 const shared=totals&&Object.hasOwn(totals,n);
 const k=shared?totals[n]:get(n);
 out.textContent='↓ '+k.toLocaleString('fr-FR')+(shared?' téléchargement'+(k===1?'':'s'):' clic'+(k===1?'':'s')+' sur cet appareil');
 out.title=shared?'Demandes de fichier enregistrées sur ce serveur':'Compteur local dans ce navigateur';
 }
}
async function sync(){
 if(location.protocol==='file:')return;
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
 controls.push({n,out});
 a.addEventListener('click',()=>{
 local[n]=get(n)+1;try{localStorage.setItem('dd:'+n,local[n])}catch{}
 refresh();if(totals)setTimeout(sync,900)
 });
 }
 refresh()
}
setup();window.addEventListener('downloads-ready',setup);window.addEventListener('storage',refresh);
if(controls.length||document.querySelector('#maps'))sync();
})();
