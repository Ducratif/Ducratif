// Ajouter une entrée par décor. Les fichiers sont dans downloads/.
const maps=[
 {title:'Face à face',author:'Ducratif',place:'X −2924,4 · Y −6499,31 · Z 4,01',count:2,
 text:'Exercice de rotation. Deux chaises en bois pour apprendre à orienter les objets. Exemple à ajuster sur place, non validé sur le terrain.',
 json:'face-a-face.ducra.json',luau:'Map_Face_a_face.luau',image:'assets/studio.svg'}
];
const list=document.querySelector('#maps'),find=document.querySelector('#mapfind'),format=document.querySelector('#format');
for(const m of maps){
 const row=document.createElement('article');row.className='mp-map';
 row.innerHTML='<img alt=""><div><small></small><h2></h2><p></p><p></p><div class="actions"></div></div>';
 row.querySelector('img').src=m.image;
 row.querySelector('small').textContent=m.author+' · '+m.count+' objets';
 row.querySelector('h2').textContent=m.title;
 row.querySelector('p').textContent=m.text;row.querySelectorAll('p')[1].textContent=m.place;
 for(const type of ['json','luau'])if(m[type]){
 const a=document.createElement('a');a.className='button button--secondary';a.href='downloads/'+m[type];a.download='';a.dataset.type=type;a.textContent=type==='json'?'Projet JSON ↓':'Mapping Luau ↓';row.querySelector('.actions').append(a)}
 list.append(row)
}
const none=document.createElement('p');none.textContent='Aucun décor trouvé. Essaie un autre nom ou format.';list.after(none);
function filterMaps(){
 let n=0;
 for(const row of list.children){
 row.hidden=!row.textContent.toLowerCase().includes(find.value.toLowerCase().trim())||!!format.value&&!row.querySelector('[data-type="'+format.value+'"]');
 if(!row.hidden)n++;
 }
 none.hidden=n>0;
}
find.oninput=format.onchange=filterMaps;filterMaps();window.dispatchEvent(new Event('downloads-ready'));
