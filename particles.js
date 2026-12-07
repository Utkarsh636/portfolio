// The same points form three sculptures. Positions only change during interaction.
(() => {
  const canvas = document.querySelector('#particles');
  const stage = canvas.closest('figure');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const count = matchMedia('(max-width: 600px)').matches ? 1600 : 2900;
  const tau = Math.PI * 2;
  let seed = 636;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const sphere = () => {
    const y = 2 * random() - 1, a = tau * random(), r = Math.sqrt(1 - y*y);
    return [r*Math.cos(a), y, r*Math.sin(a)];
  };
  const nodes = [[-.8,.16,.12],[.1,.83,-.12],[.83,.05,.05],[.28,-.64,.57],[-.52,-.48,-.44],[.16,.02,-.75]];
  const edges = [[0,1],[0,4],[0,3],[1,2],[1,5],[2,3],[2,5],[3,4],[4,5]];
  function network(i) {
    if (i%5<3) {
      const center=nodes[i%nodes.length], v=sphere();
      return center.map((c,k)=>c+v[k]*(i%nodes.length===1?.245:.165));
    }
    const [a,b]=edges[i%edges.length], t=random(), noise=sphere();
    return nodes[a].map((v,k)=>v+(nodes[b][k]-v)*t+noise[k]*.025);
  }
  function knot() {
    const t=random()*tau, phi=random()*tau;
    const curve=t=>[(2+Math.cos(3*t))*Math.cos(2*t),(2+Math.cos(3*t))*Math.sin(2*t),Math.sin(3*t)];
    const v=curve(t),w=curve(t+.001),d=w.map((x,i)=>x-v[i]),length=Math.hypot(...d);
    const [x,y,z]=d.map(n=>n/length),h=Math.hypot(x,y);
    const u=[-y/h,x/h,0],b=[-z*x/h,-z*y/h,h];
    return v.map((c,i)=>(c+.39*(u[i]*Math.cos(phi)+b[i]*Math.sin(phi)))/3.3);
  }
  function shield(i) {
    const rim=[[0,1],[.84,.68],[.80,-.05],[.61,-.54],[0,-1],[-.61,-.54],[-.8,-.05],[-.84,.68]];
    const j=i%rim.length,t=random(),a=rim[j],b=rim[(j+1)%rim.length];
    let r=i%3===0?1:Math.sqrt(random());
    const x=(a[0]+(b[0]-a[0])*t)*r,y=(a[1]+(b[1]-a[1])*t)*r;
    return [x,y,(i%6===0?-.12:.07)+.31*(1-Math.abs(x))*(1-.3*Math.abs(y))];
  }
  const samples = make => Float32Array.from(Array.from({length:count},(_,i)=>make(i)).flat());
  const shapes={knot:samples(knot),network:samples(network),shield:samples(shield)};
  const scatter=samples(()=>sphere().map(v=>1.5*v));
  const brightness=Array.from({length:count},()=>random());
  let from=scatter,to=shapes.knot,points=new Float32Array(from),angle=-.26,target=angle;
  let start=0,frame=0,width=0,height=0,drag=null,visible=false,onScreen=true,current='',project='network';
  function render(now) {
    frame=0;
    if(!visible || !onScreen || document.hidden || !width || !ctx)return;
    const t=reduced.matches?1:Math.min(1,(now-start)/850);
    const eased=t*t*(3-2*t), plume=Math.sin(t*Math.PI)*.12;
    angle+=reduced.matches?target-angle:(target-angle)*.23;
    ctx.clearRect(0,0,width,height);
    const scale=Math.min(width*.405,height*.41), c=Math.cos(angle),s=Math.sin(angle);
    const colors=['#6d8788','#96a5a2','#c1cfc6','#dbe6db','#f1f5e3','#fff8da'];
    const groups=colors.map(()=>new Path2D());
    for(let i=0;i<count;i++){
      const j=i*3;
      for(let k=j;k<j+3;k++)points[k]=from[k]+(to[k]-from[k])*eased+scatter[k]*plume;
      const x=points[j],y=points[j+1],z=points[j+2],depth=z*c-x*s;
      const perspective=1/(1-depth*.13);
      const px=width*.5+(x*c+z*s)*scale*perspective,py=height*.5-(y*.97+depth*.16)*scale*perspective;
      const light=Math.max(0,Math.min(5,Math.floor((depth*.7+brightness[i]*.9+.65)*2.65)));
      const size=(.55+brightness[i]*.8+light*.10)*Math.min(1,width/340);
      groups[light].rect(px,py,size,size);
    }
    groups.forEach((path,i)=>{ctx.fillStyle=colors[i];ctx.fill(path);});
    if(t<1 || Math.abs(target-angle)>.002)wake();
  }
  function wake(){if(!frame && visible && onScreen && !document.hidden)frame=requestAnimationFrame(render);}
  function resize(){
    const r=canvas.getBoundingClientRect();width=r.width;height=r.height;
    const d=Math.min(devicePixelRatio||1,1.6);
    canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);ctx?.setTransform(d,0,0,d,0,0);wake();
  }
  function morph(name){
    from=new Float32Array(points);to=shapes[name];start=performance.now();
    target=name==='shield'?-.23:name==='network'?.24:-.42;
    canvas.setAttribute('aria-label',({knot:'Luminous knotted loop',shield:'Particle shield for BrandShield',network:'Connected particle nodes for TCP Chat Server'})[name]+'. Drag or use arrow keys to rotate.');
    wake();
  }
  function select(name){
    project=name;
    document.querySelectorAll('[data-sculpture]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sculpture===name)));
    document.querySelectorAll('[data-project]').forEach(p=>p.hidden=p.dataset.project!==name);
    if(current==='work')morph(name);
  }
  document.querySelectorAll('[data-sculpture]').forEach(b=>b.addEventListener('click',()=>{if(project!==b.dataset.sculpture)select(b.dataset.sculpture);}));
  window.exhibitScene=name=>{
    current=name;visible=name==='home'||name==='work';
    if(!visible){cancelAnimationFrame(frame);frame=0;return;}
    document.querySelector('[data-particles="'+name+'"]').append(stage);
    onScreen=true;resize();morph(name==='home'?'knot':project);
  };
  canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,target];canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(drag){target=drag[1]+(e.clientX-drag[0])*.012;wake();}});
  canvas.addEventListener('lostpointercapture',()=>drag=null);
  canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();target+=e.key==='ArrowLeft'?-.25:.25;wake();}});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;if(onScreen)wake();}).observe(canvas);
  document.addEventListener('visibilitychange',wake);
  select(project);
})();
