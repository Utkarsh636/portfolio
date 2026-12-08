import * as T from './vendor/three-0.160.1.js';

const vec=(x,y,z)=>new T.Vector3(x,y,z);
const ease=t=>{t=T.MathUtils.clamp(t,0,1);return t*t*(3-2*t);};
const metal=(color,metalness=.38,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness});
const lit=color=>new T.MeshBasicMaterial({color});
const shell=metal('#687c75'), edge=metal('#aec3ac'), dark=metal('#202d2c'), teal=metal('#28816d');
const brass=metal('#d7ae70'), amber=metal('#f28351'), ice=metal('#8bbcc1');
const mint=lit('#a4ffd7'), hot=lit('#ffb275');
function group(parent,x=0,y=0,z=0){
  const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node;
}
function mesh(parent,geometry,material,x=0,y=0,z=0){
  const item=new T.Mesh(geometry,material);item.position.set(x,y,z);parent.add(item);return item;
}
function box(parent,w,h,d,material,x,y,z){
  return mesh(parent,new T.BoxGeometry(w,h,d),material,x,y,z);
}
function cylinder(parent,top,bottom,height,material,x,y,z){
  return mesh(parent,new T.CylinderGeometry(top,bottom,height,48),material,x,y,z);
}
function orb(parent,r,material,x,y,z){
  return mesh(parent,new T.SphereGeometry(r,24,16),material,x,y,z);
}
function segment(parent,a,b,width,material){
  const delta=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  const item=mesh(parent,new T.CylinderGeometry(width,width,delta.length(),10),material,...mid.toArray());
  item.quaternion.setFromUnitVectors(vec(0,1,0),delta.normalize());return item;
}
function extrusion(parent,points,depth,bevel,material){
  const outline=new T.Shape();points.forEach(([x,y],i)=>i?outline.lineTo(x,y):outline.moveTo(x,y));outline.closePath();
  return mesh(parent,new T.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2}),material);
}
// Typeset onto a plane mounted just in front of a physical pane of tinted glass.
function glassTag(parent,title,lines,width){
  const tag=group(parent), canvas=document.createElement('canvas');canvas.width=lines.length?640:260;canvas.height=lines.length?212:85;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#c4f4da';
  ctx.font=lines.length?'bold 40px system-ui':'bold 53px system-ui';
  ctx.fillText(title,lines.length?28:16,lines.length?55:62,canvas.width-32);
  ctx.fillStyle='#ffffff';ctx.font='48px system-ui';
  lines.forEach((line,i)=>ctx.fillText(line,28,121+56*i));
  const height=width*canvas.height/canvas.width;
  const glass=new T.MeshPhysicalMaterial({color:0x22443e,metalness:.18,roughness:.17,transparent:true,opacity:.77,depthWrite:false,clearcoat:1});
  box(tag,width,height,.055,glass,0,0,0);
  for(const side of [-1,1])box(tag,width,.012,.062,edge,0,side*height/2,0);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const type=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
  const face=mesh(tag,new T.PlaneGeometry(width,height),type,0,0,.034);face.renderOrder=4;
  return tag;
}
function avatar(parent,x,z,color,name){

  const actor=group(parent,x,.29,z);
  const profile=[[.34,0],[.46,.07],[.47,.28],[.41,.42],[.24,.49],[.14,.55]].map(([a,b])=>new T.Vector2(a,b));
  mesh(actor,new T.LatheGeometry(profile,36),color);
  cylinder(actor,.14,.14,.18,dark,0,.55,0);
  const head=orb(actor,.33,edge,0,.85,0);head.scale.set(1,1.06,.93);
  const visor=orb(actor,.29,dark,0,.86,.085);visor.scale.set(1,.47,.92);
  for(const side of [-1,1]) box(actor,.085,.025,.025,mint,side*.1,.87,.34);
  const tag=glassTag(actor,name,[],1.02);tag.position.set(0,1.48,0);
  return {actor,tag};
}
function networkScene(scene){
  const root=group(scene);
  const a=avatar(root,-2.54,.92,teal,'Mira'),b=avatar(root,2.48,.44,ice,'Noah');
  const hub=group(root,0,.27,-1.12);
  for(let i=0;i<3;i++){
    const y=.20+i*.34;
    box(hub,1.16,.30,.92,i===2?edge:shell,0,y,0);
    box(hub,1.02,.18,.03,dark,0,y,.473);
    for(let k=0;k<7;k++)box(hub,.045,.077,.018,k<2?mint:shell,-.41+k*.123,y,.496);
    box(hub,1.1,.027,.87,dark,0,y-.163,0);
  }
  const glass=glassTag(hub,'#general',[],1.42);glass.position.set(0,1.54,0);
  const paths=[new T.CatmullRomCurve3([vec(-2.54,.42,.9),vec(-1.65,.52,.97),vec(-1.04,.70,-.82),vec(0,.83,-1.12)]),
    new T.CatmullRomCurve3([vec(0,.83,-1.12),vec(.91,.60,-1.0),vec(1.61,.48,.39),vec(2.48,.42,.45)])];
  const cables=paths.map(p=>{
    const shape=new T.TubeGeometry(p,48,.058,8,false);
    mesh(root,shape,dark);
    const visibleShape=new T.TubeGeometry(p,48,.038,8,false);
    const conduit=mesh(root,visibleShape,mint);conduit.position.y=.048;
    return visibleShape;
  });
  const packet=group(root);
  box(packet,.40,.245,.095,brass,0,0,0);
  for(const side of [-1,1])segment(packet,vec(side*.18,.102,.053),vec(0,-.017,.058),.014,dark);
  const delivered=glassTag(root,'Mira → Noah',['Hey Noah, are','you connected?'],3);

  return {root,update(i,t,sec,camera){
    for(const [j,user] of [a,b].entries()){
      const enters=j+1, fraction=i<enters?0:i===enters?ease(t*1.8):1;
      user.actor.visible=fraction>.001;user.actor.scale.setScalar(Math.max(.001,fraction));
      user.actor.position.y=.36+(1-fraction)*1.1+.085*Math.sin(sec*1.8+j);
      user.actor.rotation.y=(j?-.4:.35)+.05*Math.sin(sec);
      user.tag.rotation.y=-user.actor.rotation.y;

      const geometry=cables[j],count=geometry.index.count;
      geometry.setDrawRange(0,Math.floor(count*fraction/3)*3);
    }
    packet.visible=i===3||i===4;
    if(packet.visible){
      packet.position.copy(paths[i-3].getPointAt(ease(t)));
      packet.position.y+=.36+.38*Math.sin(Math.PI*t);packet.quaternion.copy(camera.quaternion);
      packet.scale.setScalar(1.4);
    }
    glass.quaternion.copy(camera.quaternion);glass.visible=i!==5;
    delivered.visible=i===5;
    if(i===5){
      delivered.position.set(1.28,2.47+.18*ease(t*4),.68);
      delivered.quaternion.copy(camera.quaternion);delivered.scale.setScalar(.65+.35*ease(t*4));

    }
  }};
}
function arrow(parent,shaft,glow){
  const g=group(parent);
  segment(g,vec(-.60,0,0),vec(.19,0,0),.047,shaft);
  const tip=mesh(g,new T.ConeGeometry(.145,.40,6),glow,.33,0,0);tip.rotation.z=-Math.PI/2;
  for(let i=0;i<3;i++){
    const tail=group(g,-.42,0,0);tail.rotation.x=i*2*Math.PI/3;
    const fin=box(tail,.24,.13,.027,shaft,0,.07,0);fin.rotation.z=-.3;
  }
  return g;
}
function brandScene(scene){
  const root=group(scene);


  const shield=group(root,0,1.62,0);shield.rotation.y=-.40;
  const contour=[[-.98,.70],[-.61,.82],[0,1.04],[.61,.82],[.98,.70],[.91,-.06],[.70,-.55],[.38,-.86],[0,-1.08],[-.38,-.86],[-.70,-.55],[-.91,-.06]];
  extrusion(shield,contour,.19,.06,brass);
  const enamel=extrusion(shield,contour,.10,.04,teal);enamel.scale.set(.89,.89,1);enamel.position.z=.225;
  segment(shield,vec(-.40,.02,.39),vec(-.11,-.24,.39),.074,mint);
  segment(shield,vec(-.11,-.24,.39),vec(.45,.35,.39),.074,mint);
  const shot=arrow(root,amber,hot),revision=arrow(root,teal,mint);
  const contact=vec(-.30,1.62,.59),incoming=[vec(-3.17,2.15,1.38),vec(-3.07,1.37,1.74)];
  const end=vec(2.85,2.22,-.56),burst=group(root,...contact.toArray());
  for(let i=0;i<12;i++)mesh(burst,new T.OctahedronGeometry(.065),i%3===0?mint:hot);
  const incomingTags=[glassTag(root,'Allegation',['“Other providers','fake their results.”'],2.35),glassTag(root,'Guarantee',['“Guaranteed to','double your sales.”'],2.35)];
  const edits=[glassTag(root,'Suggested rewrite',['See how our','reporting works.'],2.45),glassTag(root,'Suggested rewrite',['Explore the sales','tools in a demo.'],2.45)];
  const axis=vec(1,0,0);
  return {root,update(i,t,sec,camera){
    const version=Math.floor(i/3),stage=i%3;
    const direction=contact.clone().sub(incoming[version]).normalize();
    const hit=stage===1?Math.sin(Math.PI*Math.min(1,t*1.8))*(1-t):0;
    shield.rotation.set(.07*hit,-.4+.15*hit,.03*hit);
    shot.visible=stage!==2;revision.visible=stage===2;burst.visible=stage===1;
    const f=stage===0?ease(t):1;
    shot.position.copy(incoming[version]).lerp(contact,f).addScaledVector(direction,-.47);
    shot.quaternion.setFromUnitVectors(axis,direction);shot.scale.setScalar(stage===1?1-ease(t):1);
    revision.position.copy(contact).lerp(end,ease(t*1.7));revision.position.y+=.33*Math.sin(Math.PI*Math.min(1,t*1.7));
    revision.quaternion.setFromUnitVectors(axis,end.clone().sub(contact).normalize());
    burst.children.forEach((shard,j)=>{
      const a=j*2.4,spread=ease(t)*.85;
      shard.position.set(Math.cos(a)*spread,Math.sin(a)*spread-.24*t*t,.25+Math.sin(j)*spread);
      shard.scale.setScalar(1-ease(t));shard.rotation.y=t*4+j;
    });
    for(const [j,label] of incomingTags.entries()){
      label.visible=j===version && stage!==2;
      label.position.set(-2.0+.43*f,2.91,.43);label.quaternion.copy(camera.quaternion);
    }
    for(const [j,label] of edits.entries()){
      label.visible=j===version && stage===2;
      label.position.set(.22+1.26*ease(t*1.7),3.0+.15*ease(t),.12);label.quaternion.copy(camera.quaternion);
    }
  }};
}
export function createModel(viewport){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0,0);
  viewport.append(renderer.domElement);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,3,-3,.1,60);
  scene.add(new T.HemisphereLight(0xfff6d8,0x76938a,1.9));
  for(const [x,y,z,color,power] of [[-3,7,5,0xffe6b3,3.0],[4,3,-3,0xaef1df,3],[2,1,5,0xbedfff,1]]){
    const key=new T.DirectionalLight(color,power);key.position.set(x,y,z);scene.add(key);
  }
  const stars=group(scene);
  let seed=9271;
  const random=()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296;};
  // The camera sees through three separate depths of stars as it moves.
  const sprite=document.createElement('canvas');sprite.width=sprite.height=64;
  const ctx=sprite.getContext('2d'), glow=ctx.createRadialGradient(32,32,0,32,32,32);
  glow.addColorStop(0,'white');glow.addColorStop(.22,'#ffffffee');glow.addColorStop(.54,'#dfedff65');glow.addColorStop(1,'#c5e0ff00');
  ctx.fillStyle=glow;ctx.fillRect(0,0,64,64);
  const starTexture=new T.CanvasTexture(sprite);
  for(let layer=0;layer<3;layer++){
    const vertices=[],colors=[];
    for(let i=0;i<330;i++){
      vertices.push((random()-.5)*29,(random()-.5)*18,-3-random()*4-layer*4);
      const glow=.44+random()*.55;
      colors.push(glow*(.76+random()*.23),glow*(.83+random()*.16),glow);
    }
    const field=new T.BufferGeometry();
    field.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    field.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const material=new T.PointsMaterial({map:starTexture,size:[2.0,3.0,4.8][layer],vertexColors:true,transparent:true,opacity:.88,depthWrite:false});
    stars.add(new T.Points(field,material));
  }
  const models={network:networkScene(scene),shield:brandScene(scene)};
  let width=0,height=0;
  return {render(name,index,t,elapsed,reduced){
    const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
    if(w!==width||h!==height){width=w;height=h;renderer.setSize(w,h,false);
      const halfWidth=Math.max(4.05,2.50*w/h);camera.left=-halfWidth;camera.right=halfWidth;
      camera.top=halfWidth*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix();}
    const sec=reduced?0:elapsed/1000, phase=sec*Math.PI*2/(name==='network'?10.6:12.6), angle=.16+.46*Math.sin(phase);
    const elevation=.26+(reduced?0:.099*Math.cos(phase));
    camera.position.set(10*Math.sin(angle)*Math.cos(elevation),1.05+10*Math.sin(elevation),10*Math.cos(angle)*Math.cos(elevation));
    camera.lookAt(0,1.05,0);camera.updateMatrixWorld();
    models.network.root.visible=name==='network';models.shield.root.visible=name==='shield';
    models[name].update(index,t,sec,camera);renderer.render(scene,camera);
  }};
}
