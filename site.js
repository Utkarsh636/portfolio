const dialog=document.querySelector('#certificate'),pane=document.querySelector('.image-pan'),zoom=document.querySelector('#zoom');
let active='',entrance=null;
const names=['home','work','skills','achievements'],titles={skills:'Skills — Utkarsh Sharma',home:'Utkarsh Sharma — Backend Engineer',work:'Selected work — Utkarsh Sharma',achievements:'Achievements — Utkarsh Sharma'};
const skillKeys=[...document.querySelectorAll('.skill-key')];
function selectSkill(slug){
 const selected=skillKeys.find(key=>key.dataset.key===slug)||skillKeys[0];
 for(const key of skillKeys)key.setAttribute('aria-pressed',String(key===selected));
 for(const note of document.querySelectorAll('.skill-note')){
  note.hidden=note.dataset.note!==selected.dataset.key;
  if(!note.hidden&&note.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   note.animate([{opacity:.65,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:160});
  }
 }
}
for(const key of skillKeys)key.addEventListener('click',()=>{
 selectSkill(key.dataset.key);
 history.replaceState(null,'','#skills/'+key.dataset.key);
});
let medalScript;
function showMedal(){
 if(window.portfolioScene){window.portfolioScene('achievements');return;}
 if(medalScript)return;
 medalScript=document.createElement('script');
 medalScript.src='./assembly.js';
 medalScript.onload=()=>{if(active==='achievements')window.portfolioScene?.('achievements');};
 medalScript.onerror=()=>{medalScript.remove();medalScript=null;};
 document.head.append(medalScript);
}
function route(){
 const [key,skill]=location.hash.slice(1).split('/'),next=names.includes(key)?key:'home';
 if(next==='skills')selectSkill(skill);
 if(active===next)return;
 const changed=!!active;
 entrance?.cancel();if(dialog.open)dialog.close();
 document.body.classList.add('js');document.body.dataset.scene=next;
 for(const section of document.querySelectorAll('[data-view]'))section.hidden=section.dataset.view!==next;
 for(const link of document.querySelectorAll('nav a')){if(link.getAttribute('href')==='#'+next)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
 const el=document.querySelector('[data-view="'+next+'"]');
 document.title=titles[next];active=next;
 if(next==='achievements')showMedal();
 window.exhibitScene(next);
 window.scrollTo({top:0,behavior:'instant'});
 if(changed){const heading=el.querySelector('h1,h2');heading.tabIndex=-1;heading.focus({preventScroll:true});}
 if(el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  entrance=el.animate([{opacity:.25,transform:'perspective(1100px) translate3d(0,16px,-65px) rotateX(3deg)'},{opacity:1,transform:'perspective(1100px) translate3d(0,0,0) rotateX(0)'}],{duration:460,easing:'cubic-bezier(.16,.78,.26,1)'});
 }
}
window.addEventListener('hashchange',route);route();
function setZoom(on){pane.classList.toggle('zoom',on);zoom.textContent=on?'Fit page':'Zoom in';zoom.setAttribute('aria-pressed',String(on));pane.scrollTo(0,0);}
zoom.addEventListener('click',()=>setZoom(!pane.classList.contains('zoom')));
for(const row of document.querySelectorAll('.record'))row.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||typeof dialog.showModal!=='function')return;
 event.preventDefault();const title=row.querySelector('h3').textContent;
 document.querySelector('#certTitle').textContent=title;document.querySelector('#certDetail').textContent=row.dataset.detail;
 const img=document.querySelector('#certImage'),url=new URL(row.href),name=url.pathname.split('/').pop().split('.')[0];
 img.src=row.href;img.alt=title+' certificate for Utkarsh Sharma, full page';
 document.querySelector('#original').href=row.href.replace(/\.webp$/,['codezen','ibm','flowzint'].includes(name)?'.pdf':'.jpeg');
 dialog.setAttribute('aria-labelledby','certTitle');setZoom(false);dialog.showModal();
 if(dialog.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)dialog.animate([{opacity:0,transform:'perspective(800px) rotateX(8deg) scale(.97)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
});
document.querySelector('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
