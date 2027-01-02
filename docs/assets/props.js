(()=>{
const $=id=>document.getElementById(id),q=$('query'),fam=$('family'),sub=$('sub'),tech=$('technical'),sort=$('sort'),grid=$('grid'),pager=$('pager'),modal=$('detail');
const fmt=n=>n.toLocaleString(ddLang),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[_-]/g,' ');
const category=s=>window.ddGroups?.[s]?.[ddLang==='en'?0:1]&&ddLang!=='fr'?window.ddGroups[s][ddLang==='en'?0:1]:s;
const dict={chair:'chaise',wood:'bois',wooden:'bois',tree:'arbre',palm:'palmier',bench:'banc',streetlight:'lampadaire',light:'lumiere',lamp:'lampe',fence:'cloture',gate:'portail',door:'porte',wall:'mur',sign:'panneau',bag:'sac',barrel:'tonneau',box:'boite',trash:'dechets',bin:'poubelle',beach:'plage',beer:'biere',bottle:'bouteille',glass:'verre',plant:'plante',rock:'rocher',road:'route',seat:'siege',couch:'canape',sofa:'canape',bed:'lit',desk:'bureau',shelf:'etagere',car:'voiture',boat:'bateau',pool:'piscine',umbrella:'parasol',food:'nourriture',crate:'caisse',small:'petit',large:'grand',red:'rouge',white:'blanc',black:'noir',plastic:'plastique',blue:'bleu',green:'vert',cone:'plot',cardboard:'carton',flower:'fleur',bush:'buisson',window:'fenetre',stairs:'escaliers',computer:'ordinateur',phone:'telephone'};
const groups=window.DucraProps.map(([c,s,n])=>({c,s,n:n.split(' '),text:norm([c,s,category(c),category(s)].join(' '))}));
const all=groups.flatMap(g=>g.n.map(n=>({g,n}))),lookup=new Map(all.map(p=>[p.n,p]));
const feature=['chair_wood_01a','surfboard_01a','streetlight_01a','fence_bamboo_01a','bench_01a','table_01a','sofa_01a_1s','palm_frond_01a','bike_lift_01a','barrel_biohazard_01a','phone_desk_01a','pool_ball_01a'].map(v=>lookup.get('prop_am_'+v)).filter(Boolean);
for(const g of groups){
 if(feature.length>=24)break;
 if(g.c==='Technique'||feature.some(o=>o.g===g))continue;
 const n=g.n.find(v=>v.startsWith('prop_am_')&&v.length<30);
 if(n)feature.push(lookup.get(n));
}
const featured=new Set(feature),discovery=feature.concat(all.filter(o=>!featured.has(o)));
Object.assign(dict,{surfboard:'planche de surf',frond:'feuille',bamboo:'bambou',bike:'velo',lift:'elevateur',biohazard:'risque biologique',ball:'balle',calendar:'calendrier'});
const links=new Map();
if(window.ggIndex?.length===all.length)all.forEach(({n},i)=>{
 const tag=window.ggKinds[window.ggIndex[i]];
 if(tag)links.set(n,{page:'https://gta6.gg/models/'+tag[0]+'/'+n+'/',base:'https://models.gta6.gg/renders/'+tag[1]+'/'+n+'/'});
});
const mode=document.createElement('label');
mode.innerHTML='<input type="checkbox" id="with3d"> '+dd('Vue 3D disponible','3D view available','Есть 3D-просмотр')+' · '+fmt(links.size);
$('technical').parentElement.after(mode);
function photo(container,name){
 const own=Object.hasOwn(window.DucraPhotos||{},name),gg=links.get(name),large=container.id==='info';
 if(!own&&!gg)return;
 const link=document.createElement(gg?'a':'div');
 link.className='model-view';
 if(gg){
  link.href=gg.page;link.target='_blank';link.rel='noopener noreferrer';
  link.setAttribute('aria-label',dd('Voir '+name+' en 3D sur gta6.gg (nouvel onglet)','View '+name+' in 3D on gta6.gg (new tab)','Посмотреть '+name+' в 3D на gta6.gg (новая вкладка)'));
  link.innerHTML='<span>'+dd('Voir en 3D ↗','View in 3D ↗','Смотреть в 3D ↗')+'</span><small>gta6.gg</small>';
 }
 const img=new Image();img.loading='lazy';img.decoding='async';img.alt=name;img.referrerPolicy='no-referrer';
 img.onerror=()=>{img.remove();if(!gg)link.remove();else link.classList.add('offline')};
 img.src=own?sharedPath+'assets/props/'+window.DucraPhotos[name]:gg.base+(large?'model.webp':'model.thumb.webp');
 link.prepend(img);container.prepend(link)
}
const icons={'Mobilier':'🪑','Nature':'🌴','Architecture':'🏛️','Accessoires':'🎒','Décoration':'🪴','Alimentation':'🥤','Industrie':'🏭','Informatique & médias':'💻','Déchets':'🗑️','Commerces':'🛒','Éclairage':'💡','Transport':'🚘','Intérieurs':'🚪','Maison':'🏠','Stockage':'📦','Loisirs':'🏀','Technique':'⚙️','Voirie':'🚧','À identifier':'◇'};
Object.assign(dict,{light:'lumière',fence:'clôture',trash:'déchets',beer:'bière',seat:'siège',couch:'canapé',sofa:'canapé',shelf:'étagère',window:'fenêtre',phone:'téléphone',bike:'vélo',lift:'élévateur'});
const ru={chair:'стул',wood:'дерево',wooden:'дерево',tree:'дерево',palm:'пальма',bench:'скамейка',streetlight:'фонарь',light:'свет',lamp:'лампа',fence:'забор',gate:'ворота',door:'дверь',wall:'стена',sign:'знак',bag:'сумка',barrel:'бочка',box:'коробка',trash:'мусор',bin:'бак',beach:'пляж',beer:'пиво',bottle:'бутылка',glass:'стекло',plant:'растение',rock:'камень',road:'дорога',seat:'сиденье',couch:'диван',sofa:'диван',bed:'кровать',desk:'письменный стол',shelf:'полка',car:'автомобиль',boat:'лодка',pool:'бассейн',umbrella:'зонт',food:'еда',crate:'ящик',small:'малый размер',large:'большой размер',red:'красный',white:'белый',black:'чёрный',plastic:'пластик',blue:'синий',green:'зелёный',cone:'конус',cardboard:'картон',flower:'цветок',bush:'куст',window:'окно',stairs:'лестница',computer:'компьютер',phone:'телефон',surfboard:'доска для сёрфинга',frond:'лист',bamboo:'бамбук',bike:'велосипед',lift:'подъёмник',biohazard:'биологическая опасность',ball:'мяч',calendar:'календарь',table:'стол',metal:'металл',animal:'животное',fire:'пожар',alarm:'сигнализация',ceiling:'потолок',stone:'камень',police:'полиция',water:'вода',sand:'песок',trashcan:'урна',pallet:'поддон',container:'контейнер',traffic:'транспорт',barrier:'барьер',park:'парк',neon:'неон',pizza:'пицца',tv:'телевизор',basket:'корзина',book:'книга',flag:'флаг',bus:'автобус',street:'улица',binbag:'мусорный мешок',bagage:'багаж'};
function title(n,lang=ddLang){
 let s=n.replace(/^(prop_am_|prop_|mint_|prefab_am_|veg_)/,'');
 if(lang==='en')s=s.replace(/^chair_wood_/,'wooden_chair_');
 if(lang==='ru')s=s.replace(/^chair_wood_/,'деревянный стул_').replace(/^fence_bamboo_/,'бамбуковый забор_').replace(/^palm_frond_/,'пальмовый лист_');
 const words=lang==='fr'?dict:lang==='ru'?ru:{};
 s=s.split('_').filter(Boolean).map(t=>Object.hasOwn(words,t)?words[t]:t).join(lang==='ru'?' · ':' ');
 return s?s[0].toUpperCase()+s.slice(1):n
}
const opts=new URLSearchParams(location.search);
let stars=new Set(),only=false,page=1,results=[],size=24,timer,toast;
try{stars=new Set(JSON.parse(localStorage.getItem('ducra-stars')||'[]').filter(x=>lookup.has(x)))}catch{}
function notice(t){$('notice').textContent=t;clearTimeout(toast);toast=setTimeout(()=>$('notice').textContent='',2400)}
function choices(el,items,label){el.replaceChildren(new Option(label,''));for(const [v,k] of [...items].sort(([a],[b])=>category(a).localeCompare(category(b),ddLang)))el.add(new Option(category(v)+' · '+fmt(k),v))}
const counts=new Map;
for(const g of groups)counts.set(g.c,(counts.get(g.c)||0)+g.n.length);
choices(fam,counts,dd('Toutes les familles','All families','Все группы'));
function categories(){choices(sub,groups.filter(g=>fam.value?g.c===fam.value:tech.checked||g.c!=='Technique').map(g=>[g.s,g.n.length]),dd('Toutes les catégories','All categories','Все категории'))}
function reset(){fam.value='';tech.checked=false;$('with3d').checked=false;q.value='';sort.value='';only=false;categories()}
function filter(p=1){
 const words=norm(q.value).trim().split(/\s+/).filter(Boolean),with3d=$('with3d').checked;
 results=(sort.value||words.length||fam.value||sub.value?all:discovery).filter(o=>{
 const {g,n}=o;
 if(with3d&&!links.has(n))return false;
 if(only&&!stars.has(n)||fam.value&&fam.value!==g.c||sub.value&&g.s!==sub.value||!tech.checked&&g.c==='Technique')return false;
 if(!words.length)return true;
 if(!o.search)o.search=norm([n,title(n),ddLang==='fr'?'':title(n,'fr'),n.includes('wood')?'wooden деревянный':''].join(' '))+' '+g.text;
 return words.every(w=>o.search.includes(w))
 });
 if(['az','za'].includes(sort.value)){
  const cmp=new Intl.Collator(ddLang,{numeric:true}).compare;
  for(const a of results)a.label??=title(a.n);
  results.sort((a,b)=>cmp(a.label,b.label)*(sort.value==='az'?1:-1))
 }
 page=Math.max(1,Math.min(p,Math.ceil(results.length/size)));draw();
}
function draw(){
 $('num').textContent=counted(results.length,'modèle|modèles','model|models','модель|модели|моделей');
 $('stars').textContent=(only?'★ ':'☆ ')+dd('Favoris','Favourites','Избранное')+' · '+stars.size;
 $('stars').setAttribute('aria-pressed',String(only));$('save').disabled=!stars.size;
 grid.innerHTML=results.slice((page-1)*size,page*size).map(({n,g})=>'<article data-name="'+n+'"><div><span aria-hidden="true">'+icons[g.c]+'</span><small>'+category(g.s)+'</small><button data-act="star" aria-label="'+dd('Favori ','Favourite ','В избранное ')+''+n+'" aria-pressed="'+stars.has(n)+'">'+(stars.has(n)?'★':'☆')+'</button></div><button data-act="open">'+title(n)+'</button><code>'+n+'</code><div><button data-act="copy">'+dd('Copier le nom','Copy name','Копировать имя')+'</button><button data-act="open">'+dd('Détails ↗','Details ↗','Подробнее ↗')+'</button></div></article>').join('')||'<p>'+dd('Aucun modèle trouvé.','No models found.','Модели не найдены.')+' <button data-act="reset">'+dd('Effacer les filtres','Clear filters','Сбросить фильтры')+'</button></p>';
 for(const card of grid.querySelectorAll('article'))photo(card,card.dataset.name);
 const max=Math.ceil(results.length/size);
 pager.innerHTML=max<2?'':'<button id="prev" '+(page===1?'disabled':'')+'>'+dd('← Précédent','← Previous','← Назад')+'</button><label>'+dd('Page ','Page ','Страница ')+'<input type="number" min="1" max="'+max+'" id="page" value="'+page+'"> / '+fmt(max)+'</label><button id="next" '+(page>=max?'disabled':'')+'>'+dd('Suivant →','Next →','Далее →')+'</button>';
 if(max>1){
 const jump=v=>{page=Math.max(1,Math.min(max,Math.floor(v)||1));draw();$('num').scrollIntoView()};
 $('prev').onclick=()=>jump(page-1);$('next').onclick=()=>jump(page+1);$('page').onchange=e=>jump(+e.target.value)
 }
}
async function copy(t){try{await navigator.clipboard.writeText(t);notice(dd('Copié dans le presse-papiers','Copied to clipboard','Скопировано в буфер обмена'))}catch{prompt(dd('Copie ce texte','Copy this text','Скопируйте текст'),t)}}
function details(n){
 const {g}=lookup.get(n);
 const similar=g.n.filter(v=>v!==n).sort((a,b)=>score(b)-score(a)).slice(0,4);
 function score(v){let i=0;while(i<v.length&&v[i]===n[i])i++;return i}
 $('info').dataset.name=n;
 $('info').innerHTML='<small>'+category(g.c)+' / '+category(g.s)+'</small><h2>'+title(n)+'</h2><code>'+n+'</code><div class="mp-flex"><button data-act="copy">'+dd('Copier le nom','Copy name','Копировать имя')+'</button><button data-act="link">'+dd('Lien direct','Direct link','Ссылка')+'</button><button data-act="star">'+(stars.has(n)?dd('★ Retirer','★ Remove','★ Удалить'):dd('☆ Favori','☆ Favourite','☆ В избранное'))+'</button></div><p>'+dd('Dans DucraMapper, ouvre F6 → Catalogue et colle le nom exact. Active Aperçu 3D pour examiner le modèle.','In DucraMapper, press F6, open Catalogue and paste the exact name. Enable Aperçu 3D to inspect the model.','В DucraMapper нажмите F6, откройте Catalogue и вставьте точное имя. Включите Aperçu 3D для просмотра модели.')+'</p><a class="text-link" href="mapping.html">'+dd('Découvrir DucraMapper →','Explore DucraMapper →','О DucraMapper →')+'</a><h3>'+dd('Dans la même catégorie','In the same category','В той же категории')+'</h3>'+similar.map(v=>'<button data-act="open" data-name="'+v+'">'+v+'</button>').join('');
 photo($('info'),n);if(!modal.open)modal.showModal();modal.scrollTop=0
}
$('catalog').addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const name=b.closest('[data-name]')?.dataset.name;
 switch(b.dataset.act){
 case 'reset':reset();filter();break;
 case 'copy':copy(name);break;
 case 'open':details(name);break;
 case 'link':copy(location.href.split(/[?#]/)[0]+'?prop='+encodeURIComponent(name));break;
 case 'star':
 if(stars.has(name))stars.delete(name);else stars.add(name);
 try{localStorage.setItem('ducra-stars',JSON.stringify([...stars]))}catch{notice(dd('Favoris disponibles pour cette session','Favourites available for this session','Избранное доступно только до конца сеанса'))}
 if(only)filter(page);else draw();if(modal.open)details(name);break;
 }
});
$('dismiss').onclick=()=>modal.close();
modal.onclose=()=>{if(opts.has('prop')&&location.protocol!=='file:')history.replaceState(null,'',location.pathname)};
$('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[...stars].join('\n')],{type:'text/plain'}));a.download=dd('DucraMapper-favoris.txt','DucraMapper-favourites.txt','DucraMapper-izbrannoe.txt');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
q.oninput=()=>{clearTimeout(timer);timer=setTimeout(filter,140)};
fam.onchange=()=>{if(fam.value==='Technique')tech.checked=true;categories();filter()};
tech.onchange=()=>{if(!tech.checked&&fam.value==='Technique')fam.value='';categories();filter()};
sub.onchange=sort.onchange=$('with3d').onchange=()=>filter();
$('clear').onclick=()=>{reset();filter();q.focus()};
$('stars').onclick=()=>{let on=!only;reset();only=on;tech.checked=on;categories();filter()};
$('random').onclick=()=>results.length?details(results[Math.floor(Math.random()*results.length)].n):notice(dd('Aucun modèle dans cette sélection','No models in this selection','В выборке нет моделей'));
document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{reset();const g=groups.find(g=>g.s===b.dataset.theme);fam.value=g.c;categories();sub.value=g.s;filter()});
reset();filter();if(lookup.has(opts.get('prop')))details(opts.get('prop'))
})();
