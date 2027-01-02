const ddLang=document.documentElement.lang;
const dd=(fr,en,ru)=>ddLang==='ru'?ru:ddLang==='en'?en:fr;
const ddPlural=new Intl.PluralRules(ddLang);
function counted(n,fr,en,ru){
 const options=dd(fr,en,ru).split('|'),kind=ddPlural.select(n);
 const index=kind==='one'?0:kind==='few'?1:options.length-1;
 return n.toLocaleString(ddLang)+' '+options[index]
}
const sharedPath=ddLang==='fr'?'':'../';
(()=>{
 const current=document.documentElement.lang;
 const menu=document.querySelector('.languages');
 const trigger=menu.querySelector('summary');
 const links=[...menu.querySelectorAll('a')];
 function update(){
  for(const a of links){
   const url=new URL(a.dataset.page,location.href);
   url.search=location.search;url.hash=location.hash;a.href=url.href;
  }
 }
 for(const a of links){
  a.dataset.page=a.getAttribute('href');
  a.addEventListener('click',()=>{
   try{localStorage.setItem('ducradev.language',a.hreflang)}catch{}
   menu.open=false;
  });
 }
 menu.addEventListener('toggle',()=>{if(menu.open){
  update();
  const b=document.querySelector('.nav-toggle');
  if(b.getAttribute('aria-expanded')==='true')b.click();
 }});
 document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
 menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
 menu.addEventListener('keydown',e=>{
  if(e.key==='Escape'){menu.open=false;trigger.focus()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();menu.open=true;
   const i=links.indexOf(document.activeElement);
   links[(i<0?(e.key==='ArrowDown'?0:2):(i+(e.key==='ArrowDown'?1:2))%3)].focus()
  }
 });
 update();
})();
