const dialog=document.querySelector('#certificate'),pane=document.querySelector('.image-pan'),zoom=document.querySelector('#zoom');
let active='',entrance=null,routeVersion=0;
const names=['home','work','skills','experience','achievements','java-log-analyzer','tcp-chat-server','brandshield','log-analyser','contact'],titles={'java-log-analyzer':'Java Log Analyzer — Utkarsh Sharma','log-analyser':'Markdown Reporter — Utkarsh Sharma',contact:'Contact — Utkarsh Sharma',experience:'Experience Center — Utkarsh Sharma','tcp-chat-server':'WebSocket Chat Server — Utkarsh Sharma',brandshield:'BrandShield — Utkarsh Sharma',skills:'Skills — Utkarsh Sharma',home:'Utkarsh Sharma — Systems-leaning backend engineer',work:'Selected work — Utkarsh Sharma',achievements:'Achievements — Utkarsh Sharma'};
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
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const compactModel = matchMedia('(max-width: 740px), (pointer: coarse)');
const homeSlot = document.querySelector('[data-slot="home"]');
const rackFigure = document.querySelector('#compact-server');
const rack = rackFigure.querySelector('.rack');
const rackStage = rackFigure.querySelector('.rack-stage');
const assemble = rackFigure.querySelector('.assemble');
const rotate = rackFigure.querySelector('.rotate');
let yaw = -27, pitch = -16, drag = null, orbitPaused = false, rackVisible = false;
function syncRack() {
  rack.style.transform = 'rotateX('+pitch+'deg) rotateY('+yaw+'deg)';
  rotate.hidden = reducedMotion.matches;
  rackFigure.classList.toggle('drifting', !orbitPaused && !reducedMotion.matches && rackVisible && !document.hidden && active==='home' && !drag);
}
new IntersectionObserver(([entry]) => {rackVisible = entry.isIntersecting; syncRack();}).observe(rackFigure);
document.addEventListener('visibilitychange', syncRack);
reducedMotion.addEventListener('change', syncRack);
assemble.addEventListener('click', () => {
  const closed = rackFigure.classList.toggle('assembled');
  assemble.setAttribute('aria-pressed', String(closed));
  assemble.textContent = closed ? 'Explode view' : 'Assemble';
});
rotate.addEventListener('click', () => {
  orbitPaused = !orbitPaused;
  rotate.textContent = orbitPaused ? 'Resume rotation' : 'Pause rotation';
  syncRack();
});
rackStage.addEventListener('pointerdown', e => {
  drag = {x:e.clientX, y:e.clientY, yaw, pitch};
  rackStage.setPointerCapture(e.pointerId); syncRack();
});
rackStage.addEventListener('pointermove', e => {
  if (!drag) return;
  yaw = drag.yaw + (e.clientX - drag.x) * .5;
  pitch = Math.max(-65, Math.min(65, drag.pitch - (e.clientY - drag.y) * .45)); syncRack();
});
rackStage.addEventListener('lostpointercapture', () => {drag=null; syncRack();});
rackStage.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)) return;
  e.preventDefault();
  if(e.key==='Home'){yaw=-27;pitch=-16;}
  else if(e.key==='ArrowLeft') yaw-=12;
  else if(e.key==='ArrowRight') yaw+=12;
  else pitch=Math.max(-65, Math.min(65, pitch+(e.key==='ArrowUp'?10:-10)));
  syncRack();
});
function updateScenes(page) {
  window.storyScene(page);
  const compactHome = page==='home' && compactModel.matches;
  rackFigure.hidden = !compactHome;
  homeSlot.classList.toggle('compact-home', compactHome);
  syncRack();
  const modelPage = !compactHome && ['home','achievements'].includes(page) ? page : '';
  if (window.portfolioScene) window.portfolioScene(modelPage);
  else if (modelPage) import('./assembly.js?v=studio').then(() => {
    if (active===page && !(page==='home' && compactModel.matches)) window.portfolioScene(page);
  });
}
compactModel.addEventListener('change', () => updateScenes(active));
document.addEventListener('projectviewchange',()=>updateScenes(active));
async function route(){
 const version=++routeVersion;
 const [key,skill]=location.hash.slice(1).split('/'),next=names.includes(key)?key:'home';
 if(next==='skills')selectSkill(skill);
 entrance?.cancel();
 if(active===next)return;
 const changed=!!active;
 if(dialog.open)dialog.close();
 if(changed && !reducedMotion.matches){
  const outgoing=document.querySelector('[data-view="'+active+'"]');
  if(outgoing.animate){
   entrance=outgoing.animate([{opacity:1,transform:'none'},{opacity:.12,transform:'translateY(-7px)'}],{duration:135,easing:'ease-in',fill:'forwards'});
   await entrance.finished.catch(()=>{});
   if(version!==routeVersion)return;
   entrance.cancel();
  }
 }
 document.body.classList.add('js');document.body.dataset.scene=next;
 for(const section of document.querySelectorAll('[data-view]'))section.hidden=section.dataset.view!==next;
 for(const link of document.querySelectorAll('nav a')){if(link.hash==='#'+next)link.setAttribute('aria-current','page');else if(link.hash==='#work' && ['java-log-analyzer','tcp-chat-server','brandshield','log-analyser'].includes(next))link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}
 const el=document.querySelector('[data-view="'+next+'"]');
 document.title=titles[next];active=next;
 updateScenes(next);
 window.scrollTo({top:0,behavior:'instant'});
 if(changed){const heading=el.querySelector('h1,h2');heading.tabIndex=-1;heading.focus({preventScroll:true});}
 if(el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  entrance=el.animate([{opacity:.15,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.16,.78,.26,1)'});
 }
}
window.addEventListener('hashchange',route);route();
function setZoom(on){pane.classList.toggle('zoom',on);zoom.textContent=on?'Fit page':'Zoom in';zoom.setAttribute('aria-pressed',String(on));pane.scrollTo(0,0);}
zoom.addEventListener('click',()=>setZoom(!pane.classList.contains('zoom')));
for(const row of document.querySelectorAll('.record, [data-certificate-title]'))row.addEventListener('click',event=>{
 if(event.ctrlKey||event.metaKey||typeof dialog.showModal!=='function')return;
 event.preventDefault();const title=row.dataset.certificateTitle||row.querySelector('h3').textContent;
 document.querySelector('#certTitle').textContent=title;document.querySelector('#certDetail').textContent=row.dataset.detail;
 const img=document.querySelector('#certImage'),url=new URL(row.href),name=url.pathname.split('/').pop().split('.')[0];
 img.src=row.href;img.alt=title+' certificate for Utkarsh Sharma, full page';
 const original=document.querySelector('#original'),publicCopy=row.hasAttribute('data-public-copy');
 original.textContent=publicCopy?'Open covered copy':'Open original';
 original.href=publicCopy?row.href:row.href.replace(/\.webp$/,['codezen','ibm','flowzint'].includes(name)?'.pdf':'.jpeg');
 dialog.setAttribute('aria-labelledby','certTitle');setZoom(false);dialog.showModal();
 if(dialog.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)dialog.animate([{opacity:0,transform:'perspective(800px) rotateX(8deg) scale(.97)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
});
document.querySelector('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const {isIntersecting, target} of entries) {
      if (!isIntersecting) continue;
      target.classList.add(target.matches('.architecture') ? 'lines-in' : 'reveal-in');
      reveal.unobserve(target);
    }
  });
  document.querySelectorAll('.log-card,.study-notes section,.architecture').forEach(el=>reveal.observe(el));
}
