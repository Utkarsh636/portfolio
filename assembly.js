// One retained mesh per page. All positions and normals are uploaded on the first visit.
(()=>{
const canvas=document.querySelector('#assembly'),button=document.querySelector('#assemblySwitch'),fig=canvas.closest('figure');
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
const fallback=gl?null:canvas.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const lilac='#b1bc8f',mint='#b2e5b5',ink='#485751',steel='#939f8e',silver='#d0d2c4',dark='#23322d';
const meshCache=new Map();
function color(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);}
function build(scene){
 const vertices=[];
 let lift=0,packet=0;
 function face(points,rgb,n){
  const c=color(rgb);
  for(let i=1;i<points.length-1;i++)for(const p of [points[0],points[i],points[i+1]])vertices.push(...p,...n,...c,lift,packet);
 }
 function block(x,y,z,w,h,d,tone,bevel=1){
  const hw=w/2,hd=d/2,b=Math.min(bevel,hw/2,hd/2);
  const outline=[[-hw+b,-hd],[hw-b,-hd],[hw,-hd+b],[hw,hd-b],[hw-b,hd],[-hw+b,hd],[-hw,hd-b],[-hw,-hd+b]].map(([a,b])=>[a+x,b+z]);
  for(let i=0;i<8;i++){const a=outline[i],b=outline[(i+1)%8],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
   face([[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]]],tone,[dz/l,0,-dx/l]);}
  face(outline.map(p=>[p[0],y+h,p[1]]),tone,[0,1,0]);face(outline.map(p=>[p[0],y,p[1]]),tone,[0,-1,0]);
 }
 function disk(x,y,z,r,h,tone,axis='y',segments=36){
  const point=(a,level)=>axis==='y'?[x+r*Math.cos(a),y+level,z+r*Math.sin(a)]:[x+r*Math.cos(a),y+r*Math.sin(a),z+level];
  const ring=[];
  for(let i=0;i<segments;i++){const a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments,m=(a+b)/2;ring.push(point(a,h));
   face([point(a,0),point(b,0),point(b,h),point(a,h)],tone,axis==='y'?[Math.cos(m),0,Math.sin(m)]:[Math.cos(m),Math.sin(m),0]);}
  face(ring,tone,axis==='y'?[0,1,0]:[0,0,1]);face(ring.map(p=>axis==='y'?[p[0],p[1]-h,p[2]]:[p[0],p[1],p[2]-h]),tone,axis==='y'?[0,-1,0]:[0,0,-1]);
 }
 function sled(x,y,z,w,d,h,tone){
  block(x,y,z,w,h,d,tone,4);
  block(x,y+h,z,w-2,1.2,d-2,tone,3);
  for(let k=0;k<16;k++)block(x+w/2+.1,y+2,z-d*.35+k*d*.046,.4,h-4,1,dark,.1);
  for(const dx of [-1,1])for(const dz of [-1,1])disk(x+dx*(w/2-7),y+h+1.25,z+dz*(d/2-7),1.15,.4,ink,'y',8);
 }
 if(scene==='home'){
  const w=152,d=97;
  block(0,-39,0,143,3,90,dark,5);sled(0,-36,0,w,d,13,ink);
  for(let i=0;i<6;i++){block(-54+i*14,-33,48.7,10,6,1,dark);block(-54+i*14,-32,49.3,7,1,1,steel);}
  for(let i=0;i<3;i++)block(47+i*5,-30,49,2.4,1.7,1,mint);
  lift=1; sled(0,-22,0,w,d,10,silver); for(let k=0;k<12;k++)block(-39,-10.6,-26+4*k,42,2,1.6,steel);
  block(28,-10,0,28,4,23,dark);for(let i=0;i<8;i++)block(15+i*3.7,-7,-12,1,1,3,mint);
  lift=2;sled(0,-10,0,w,d,12,lilac);
  for(let i=0;i<12;i++)for(let j=0;j<5;j++)block(14+i*3.8,3.24,-29+j*4.1,2.1,.2,1.8,ink,.4);
  // Inlaid U/S monogram on the top enclosure.
  for(const [x,z,w,d] of [[-55,-3,3,16],[-44,-3,3,16],[-49.5,4,13,3],[-29,-10,13,3],[-35,-6,3,9],[-29,-2,13,3],[-23,2,3,8],[-29,5,13,3]])block(x,3.27,z,w,.3,d,'#e7e2ff',.35);
  for(let k=0;k<22;k++)block(-55+1.7*k,3.27,26,k%4===0?1.2:.65,.2,4,ink,.1);
  for(let j=0;j<3;j++)block(49+5*j,-6,48.65,2.5,2,1,mint);
 }else if(scene==='tcp-chat-server'){
  for(const [x,z] of [[-64,24],[0,-28],[67,24]]){
   sled(x,-33,z,46,38,7,ink);sled(x,-21,z,44,36,7,x===0?lilac:silver);
   for(let i=0;i<4;i++)block(x-13+i*8,-19,z+18.2,5,2,1,dark);
   block(x,-13,z,23,1.5,16,x===0?mint:steel);for(let i=0;i<5;i++)block(x-8+i*4,-11.4,z,1,.8,10,ink);
   for(let i=0;i<3;i++)block(x+8+i*4,-31,z+19,1.8,2,1,mint);
  }
  for(const [x0,z0,x1,z1] of [[-64,24,-64,-28],[-64,-28,0,-28],[0,-28,68,-28],[68,-28,68,24]]){
   block((x0+x1)/2,-35,(z0+z1)/2,Math.abs(x1-x0)+2.5,1.8,Math.abs(z1-z0)+2.5,'#84baae');
  }
  packet=1;block(0,-8,0,8,6,8,'#d6ff85');packet=0;
 }else if(scene==='brandshield'){
  // Three physical layers represent the guidelines, draft, and review.
  for(let layer=0;layer<3;layer++){
   lift=layer;
   const y=-29+layer*5;
   block(0,y,0,112,4,70,['#8b775c','#c9ba9a','#e5d8b9'][layer],4);
   block(-36,y+4,-21,19,.8,4,'#6f7960');
   for(let row=0;row<6;row++){
    const length=[78,62,71,49,66,37][row];
    block(-43+length/2,y+4.15,-10+6*row,length,.5,1.8,row===3?'#a46a46':'#819080',.3);
   }
   block(42,y+4,-22,8,.8,6,['#a8b394','#bc9970','#b77856'][layer]);
  }
  packet=1;block(0,-14,0,92,1.4,1.7,'#ecaa65');packet=0;lift=0;
 }else{
  // Mint-finished medallion, fluted rim, inset star and folded ribbon.
  for(const sign of [-1,1]){
   const x=sign*12;
   face([[x-10,24,-5],[x+10,24,-5],[x+sign*17+10,57,-8],[x+sign*17-10,57,-8]],sign===1?lilac:'#7867bd',[0,0,1]);
   face([[x+3,24,-4.8],[x+5,24,-4.8],[x+sign*17+5,57,-7.8],[x+sign*17+3,57,-7.8]],'#e1d3ff',[0,0,1]);
  }
  disk(0,-5,-6,43,10,'#639b96','z',72);disk(0,-5,4,41.5,2,mint,'z',72);disk(0,-5,6.1,36.5,1.2,'#639d98','z',72);disk(0,-5,7.3,33.5,1.4,'#9ae1c4','z',72);
  for(let i=0;i<42;i++){const a=i*2*Math.PI/42,x=39.5*Math.cos(a),y=-5+39.5*Math.sin(a);disk(x,y,6.05,.6,.6,silver,'z',5);}
  for(let i=0;i<10;i++){const point=j=>{const a=Math.PI*.5+Math.PI*j/5,r=j%2?11.5:23;return [r*Math.cos(a),-5+r*Math.sin(a),9.2]};
   const a=point(i),b=point(i+1);face([[0,-5,15],a,b],i%2?'#e1ffe8':'#8ab8a6',[Math.cos(i*.628)*.35,Math.sin(i*.628)*.35,.88]);}
 }
 if(scene==="tcp-chat-server")for(let i=1;i<vertices.length;i+=11)vertices[i]+=23;
 return new Float32Array(vertices);
}
const vert='attribute vec3 pos,norm,tint;attribute float level,moving;uniform vec2 scl,rotation,pulse;uniform float tilt,gap,zoom;varying vec3 col;void main(){vec3 p=pos+vec3(pulse.x*moving,level*gap,pulse.y*moving);float cs=rotation.x,sn=rotation.y;float x=p.x*cs+p.z*sn;float d=-p.x*sn+p.z*cs;float ct=cos(tilt),st=sin(tilt);float y=p.y*ct-d*st;float depth=d*ct+p.y*st;float w=1.0-depth/475.0;gl_Position=vec4(vec2(x,y)*scl*zoom,-depth/400.0,w);vec3 n=normalize(vec3(norm.x*cs+norm.z*sn,norm.y,-norm.x*sn+norm.z*cs));float key=max(dot(n,normalize(vec3(-.55,.92,.67))),0.0);float spec=pow(max(dot(n,normalize(vec3(-.65,1.0,1.0))),0.0),14.0);col=tint*(.54+.50*key)+vec3(.17,.15,.24)*spec;}';
let buffer,program,attr={},uni={},gpuMeshes=new Map();
if(gl){
 function shader(kind,src){const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
 program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 col;void main(){gl_FragColor=vec4(col,1.0);}'));gl.linkProgram(program);gl.useProgram(program);
 for(const k of ['pos','norm','tint','level','moving'])attr[k]=gl.getAttribLocation(program,k);
 for(const k of ['scl','rotation','pulse','tilt','gap','zoom'])uni[k]=gl.getUniformLocation(program,k);
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
}
let scene='home',yaw=-.60,wantYaw=yaw,pitch=.52,wantPitch=pitch,gap=23,wantGap=23,travel=1,fly=1,raf=0,last=0,w=0,h=0,drag=null,seen=false;
let displayed=false, paused=false, phase=0, pendingDemo=false, status=null;
const orbit=document.querySelector('#orbit');
const labels={home:'An exploded three-layer server', 'tcp-chat-server':'A sender, a chat server and a receiving client', brandshield:'A layered document model with a scanning bar',achievements:'A fluted medal with folded ribbons'};
const actions={home:'Assemble','tcp-chat-server':'Send message',brandshield:'Review draft',achievements:'Turn medal'};
const defaults={home:[-.60,.52],'tcp-chat-server':[-.24,.67],brandshield:[-.42,.65],achievements:[-.32,.14]};
const captions={
 'tcp-chat-server':['Ready to send a message within the room.','The sender writes to its WebSocket connection.','The server looks up the sender’s room.','The message reaches another member of that room.'],
 brandshield:['The stack holds the guidelines, draft and review.','Load the draft and its active rules.','Check passages against the brand guidelines.','A finding links the flagged passage to a rule and a suggested edit.']
};
function updateStatus(step){
 if(status && captions[scene] && status.textContent!==captions[scene][step])status.textContent=captions[scene][step];
}
function syncOrbit(){
 orbit.hidden=motion.matches || !gl;
 orbit.textContent=paused?'Resume rotation':'Pause rotation';
}
orbit.addEventListener('click',()=>{paused=!paused;syncOrbit();wake();});
motion.addEventListener('change',()=>{syncOrbit();wake();});
function packetAt(t){const path=[[-64,24],[-64,-28],[0,-28],[68,-28],[68,24]];const v=Math.min(t,1)*4,k=Math.min(Math.floor(v),3),f=v-k;return path[k].map((x,i)=>x+(path[k+1][i]-x)*f);}
function draw(){
 const data=meshCache.get(scene);if(!w||!h||!data)return;
 const heading=yaw+.24*Math.sin(phase);
 const c=Math.cos(heading),s=Math.sin(heading),u=Math.min(w/(scene==='achievements'?150:218),h/(scene==='home'?148:scene==='tcp-chat-server'?116:126)),z=.88+.12*fly,pk=scene==='brandshield'?[0,-22+48*travel]:packetAt(travel),ct=Math.cos(pitch),st=Math.sin(pitch);
 if(gl){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,gpuMeshes.get(scene));
  let off=0;for(const [name,size] of [['pos',3],['norm',3],['tint',3],['level',1],['moving',1]]){gl.enableVertexAttribArray(attr[name]);gl.vertexAttribPointer(attr[name],size,gl.FLOAT,false,44,off*4);off+=size;}
  gl.uniform2f(uni.scl,2*u/w,2*u/h);gl.uniform2f(uni.rotation,c,s);gl.uniform2f(uni.pulse,...pk);gl.uniform1f(uni.gap,gap);gl.uniform1f(uni.tilt,pitch);gl.uniform1f(uni.zoom,z);gl.drawArrays(gl.TRIANGLES,0,data.length/11);
 }else if(fallback){
  const ctx=fallback;ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);ctx.clearRect(0,0,w,h);let faces=[];
  for(let i=0;i<data.length;i+=33){let points=[],depth=0;
   for(let j=i;j<i+33;j+=11){const x=data[j]+pk[0]*data[j+10],y=data[j+1]+gap*data[j+9],zz=data[j+2]+pk[1]*data[j+10],d=-x*s+zz*c,dd=d*ct+y*st,scale=u*z/(1-dd/475);points.push([w/2+(x*c+zz*s)*scale,h/2-(y*ct-d*st)*scale]);depth+=dd;}
   const nx=data[i+3]*c+data[i+5]*s,nz=-data[i+3]*s+data[i+5]*c,k=.56+.44*Math.max(0,(-.55*nx+.92*data[i+4]+.67*nz)/1.27);
   const color='rgb('+[6,7,8].map(j=>Math.round(255*data[i+j]*k)).join(',')+')';faces.push({points,depth,color});
  }faces.sort((a,b)=>a.depth-b.depth);for(const f of faces){ctx.beginPath();f.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();}
 }
}
function loop(now){raf=0;if(!displayed||!seen||document.hidden)return;
 const drifting=!!gl && !motion.matches && !paused && !drag;
 if(drifting && last && now-last<32){wake();return;}
 const dt=Math.min(45,now-(last||now-16));last=now;const a=motion.matches?1:1-Math.exp(-dt/100);
 if(drifting)phase+=dt*.00034;
 yaw+=(wantYaw-yaw)*a;pitch+=(wantPitch-pitch)*a;gap+=(wantGap-gap)*a;fly=Math.min(1,fly+(motion.matches?1:dt/650));if(pendingDemo)travel=Math.min(1,travel+(motion.matches?1:dt/2100));
 if(pendingDemo){
  updateStatus(travel>=1?3:travel>=.48?2:1);
  if(travel>=1)pendingDemo=false;
 }
 const unsettled=Math.abs(yaw-wantYaw)+Math.abs(pitch-wantPitch)+Math.abs(gap-wantGap)>.002||fly<1||pendingDemo;
 if(!unsettled){yaw=wantYaw;pitch=wantPitch;gap=wantGap;if(!drifting)last=0;}draw();if(unsettled||drifting)wake();
}
function wake(){if(!raf&&displayed&&seen&&!document.hidden)raf=requestAnimationFrame(loop);}
function size(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;w=r.width;h=r.height;const ratio=Math.min(devicePixelRatio||1,gl?1.65:1.2);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);wake();}
new ResizeObserver(size).observe(canvas);
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake();else{cancelAnimationFrame(raf);raf=0;last=0;}}).observe(canvas);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;}else wake();});
function change(name){
 displayed=Object.hasOwn(defaults,name);
 if(!displayed){cancelAnimationFrame(raf);raf=0;last=0;return;}
 scene=name;document.querySelector('[data-slot="'+name+'"]').append(fig);
 if(!meshCache.has(name)){const data=build(name);meshCache.set(name,data);if(gl){buffer=gl.createBuffer();gpuMeshes.set(name,buffer);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);}}
 [wantYaw,wantPitch]=defaults[name];yaw=wantYaw-(motion.matches?0:.95);pitch=wantPitch+(motion.matches?0:.22);fly=motion.matches?1:0;
 travel=scene==='tcp-chat-server'||scene==='brandshield'?0:1;
 pendingDemo=false;status=fig.closest('.case-studio')?.querySelector('.model-status');updateStatus(0);
 wantGap=scene==='brandshield'?4:23;gap=motion.matches?wantGap:8;drag=null;phase=0;last=0;
 button.textContent=actions[scene];button.removeAttribute('aria-pressed');syncOrbit();
 canvas.setAttribute('aria-label',labels[name]+'. Drag or use arrow keys to rotate.');seen=true;size();wake();
}
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:wantYaw,b:wantPitch};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag)return;wantYaw=drag.a+(e.clientX-drag.x)*.011;wantPitch=Math.max(-.6,Math.min(1.15,drag.b+(e.clientY-drag.y)*.006));wake();});
for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,()=>{drag=null;wake();});
canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home')[wantYaw,wantPitch]=defaults[scene];else if(e.key==='ArrowLeft')wantYaw-=.22;else if(e.key==='ArrowRight')wantYaw+=.22;else wantPitch=Math.max(-.6,Math.min(1.15,wantPitch+(e.key==='ArrowUp'?.14:-.14)));wake();});
button.addEventListener('click',()=>{if(scene==='home'){wantGap=wantGap?0:23;button.textContent=wantGap?'Assemble':'Explode view';button.setAttribute('aria-pressed',String(!wantGap));}else if(captions[scene]){
  travel=0;pendingDemo=true;
  if(scene==='brandshield'){gap=4;wantGap=17;}
  updateStatus(1);
 }else{wantYaw+=motion.matches?Math.PI:Math.PI*1.1;}wake();});
window.portfolioScene=change;
})();
