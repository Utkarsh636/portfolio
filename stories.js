// Project pages and the gallery use this same automatically playing scene.
(() => {
  const figure = document.querySelector('#story-template').content.firstElementChild.cloneNode(true);
  const viewport = figure.querySelector('.model-viewport');
  const choices = [...document.querySelectorAll('[data-sculpture]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scripts = {
    logs: [
      [1550,'Read the log','LogReader reads one line at a time and ignores blank lines.'],
      [1600,'Validate the fields','LogParser checks the timestamp and severity.'],
      [1800,'Recover from a bad line','A warning identifies the line. Reading continues.'],
      [5650,'Count by severity','Valid entries are grouped by level to calculate the error rate.']
    ],
    network: [
      [1000,'Room open','The server is waiting in #general.'],
      [1900,'First connection','Mira joins the room.'],
      [1900,'Second connection','Noah joins Mira in #general.'],
      [1500,'Message sent','Mira sends “Hey Noah, are you connected?”'],
      [1400,'Routing','The server forwards the message to Noah.'],
      [2900,'Message delivered','Noah receives Mira’s message.']
    ],
    shield: [
      [2200,'Unsupported allegation','“Other providers fake their results.”'],
      [1400,'Claim intercepted','The accusation has no supporting evidence.'],
      [2700,'Suggested rewrite','“See how our reporting works.”'],
      [2200,'Misleading guarantee','“Guaranteed to double your sales.”'],
      [1400,'Claim intercepted','The promised outcome is unsupported.'],
      [2700,'Suggested rewrite','“Explore the sales tools in a demo.”']
    ]
  };
  let project='', selection='logs', page='', elapsed=0, lastTime=0, frame=0, step=-1;
  let model, video, loading, visible=false, needsDraw=true;
  function draw(now) {
    frame=0;
    if(!project || !visible || document.hidden) return;
    // Route and motion changes can land in the same frame. Choose the source
    // from the current preference when the scene actually becomes visible.
    if(video) syncVideo();
    if(lastTime) elapsed+=(now-lastTime);
    lastTime=now;
    const sequence=scripts[project], total=sequence.reduce((sum,row)=>sum+row[0],0);
    if(video && !reduced.matches && video.readyState>=2) elapsed=video.currentTime*1000;
    elapsed = reduced.matches ? total-1 : elapsed%total;
    let offset=elapsed,i=0;
    while(i<sequence.length-1 && offset>=sequence[i][0]) offset-=sequence[i++][0];
    const changed=step!==i;
    if(changed){
      step=i;
      figure.dataset.step=String(i);
      figure.querySelector('.model-caption strong').textContent=sequence[i][1];
      figure.querySelector('.model-caption span').textContent=sequence[i][2];
      viewport.setAttribute('aria-label',sequence[i][1]+'. '+sequence[i][2]);
      if(video && reduced.matches && video.readyState>=2) video.currentTime=(elapsed-offset+sequence[i][0]*.85)/1000;
    }
    if(model && (changed || needsDraw || !reduced.matches)){
      model.render(project,i,reduced.matches?1:offset/sequence[i][0],elapsed,reduced.matches);
      needsDraw=false;
    }
    if(reduced.matches)return;
    frame=setTimeout(()=>{frame=0;wake();}, reduced.matches||!model?Math.max(30,sequence[i][0]-offset):32);
  }
  let raf=0;
  function wake(){
    if(!raf && project && visible && !document.hidden) raf=requestAnimationFrame(t=>{raf=0;draw(t);});
  }
  function stop(){
    clearTimeout(frame);frame=0;cancelAnimationFrame(raf);raf=0;lastTime=0;
  }
  function refresh(){
    stop();needsDraw=true;
    if(video && (!project || !visible || document.hidden || reduced.matches)) video.pause();
    wake();
  }
  function syncVideo(){
    if(project==='logs' && reduced.matches) {
      if(!video.hasAttribute('poster')) {
        video.removeAttribute('src');
        video.poster='./assets/logs-still.webp';
        video.load();
      }
      return;
    }
    const src='./assets/'+project+'-space.webm';
    if(video.getAttribute('src')!==src) {
      video.removeAttribute('poster');
      video.src=src;
      video.load();
    }
    if(!reduced.matches && video.paused) video.play().catch(()=>{});
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',()=>{
    step=-1;
    elapsed=0;
    refresh();
  });
  new ResizeObserver(refresh).observe(viewport);
  function loadModel(){
    if(loading || video)return;
    function useVideo(){
      video=document.createElement('video');
      video.muted=true;video.loop=true;video.playsInline=true;
      video.addEventListener('loadeddata',()=>{step=-1;refresh();});
      viewport.replaceChildren(video);refresh();
    }
    if(matchMedia('(max-width: 740px), (pointer: coarse)').matches){useVideo();return;}
    loading=import('./project-models.js?v=logs').then(module=>{
      model=module.createModel(viewport);
      refresh();
    }).catch(useVideo);
  }

  function select(name){
    selection=name;
    choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sculpture===name)));
    document.querySelectorAll('article[data-project]').forEach(p=>p.hidden=p.dataset.project!==name);
  }
  choices.forEach(b=>b.addEventListener('click',()=>{
    select(b.dataset.sculpture);
    document.dispatchEvent(new Event('projectviewchange'));
  }));
  select(selection);
  window.storyScene=name=>{
    const mount=document.querySelector('[data-mount="'+name+'"]');
    if(!mount){stop();video?.pause();observer.disconnect();project='';page=name;return;}
    const projectByPage = {'java-log-analyzer':'logs', 'tcp-chat-server':'network', brandshield:'shield'};
    const next = name==='work' ? selection : projectByPage[name];
    if(name!=='work') select(next);
    if(next===project && name===page)return;
    stop();project=next;page=name;elapsed=0;step=-1;needsDraw=true;
    figure.dataset.project=project;
    if(figure.parentElement!==mount){observer.disconnect();visible=false;mount.append(figure);observer.observe(figure);}
    if(video && video.readyState>=1 && video.getAttribute('src')==='./assets/'+project+'-space.webm') video.currentTime=0;
    loadModel();refresh();
  };
})();
