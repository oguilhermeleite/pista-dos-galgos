import * as T3 from 'three';
import { COATS, LANEZ, TRAPS } from '../data/constants.js';
import { pick, rnd } from '../util.js';

export let REN=null,SCN=null,CAM=null,TICK=null,RAF=0,RO=null,NOGL=false;

export function renderer(){
  if(REN||NOGL)return REN;
  try{REN=new T3.WebGLRenderer({antialias:true,powerPreference:"high-performance"});REN.setPixelRatio(Math.min(2,devicePixelRatio||1));REN.shadowMap.enabled=true;REN.shadowMap.type=T3.PCFSoftShadowMap;REN.outputEncoding=T3.sRGBEncoding;REN.toneMapping=T3.ACESFilmicToneMapping;REN.toneMappingExposure=1.05}
  catch(e){NOGL=true;REN=null}
  return REN;
}

export function attach3D(host,build){
  stop3D();
  if(!T3||!renderer()){host.innerHTML='<div class="nogl">O 3D não está disponível neste aparelho. A simulação continua funcionando normalmente.</div>';return false}
  host.prepend(REN.domElement);
  const o=build();SCN=o.scene;CAM=o.camera;TICK=o.tick;
  const fit=()=>{const w=host.clientWidth||640,h=host.clientHeight||360;REN.setSize(w,h,false);REN.domElement.style.width="100%";REN.domElement.style.height="100%";CAM.aspect=w/h;CAM.updateProjectionMatrix()};
  fit();RO=new ResizeObserver(fit);RO.observe(host);
  let last=performance.now();
  const loop=t=>{RAF=requestAnimationFrame(loop);const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;if(TICK)TICK(dt);REN.render(SCN,CAM)};
  RAF=requestAnimationFrame(loop);return true;
}

export function stop3D(){cancelAnimationFrame(RAF);RAF=0;if(RO){RO.disconnect();RO=null}if(SCN){SCN.traverse(o=>{if(o.geometry)o.geometry.dispose();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(mm=>{if(mm.map)mm.map.dispose();mm.dispose()})});if(SCN.background&&SCN.background.dispose)SCN.background.dispose()}SCN=null;TICK=null}

export function cvTex(w,h,draw,rep){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}

export function skyTex(){return cvTex(4,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#050c26");g.addColorStop(.42,"#14306e");g.addColorStop(.62,"#3d4f8f");g.addColorStop(.74,"#d98250");g.addColorStop(.8,"#f2b46a");g.addColorStop(1,"#2a3c2a");x.fillStyle=g;x.fillRect(0,0,w,h)})}

export function coatTex(coat){const c=COATS[coat];return cvTex(256,128,(x,w,h)=>{x.fillStyle=c.c;x.fillRect(0,0,w,h);if(c.n==="Tigrado"){x.strokeStyle=c.s;x.globalAlpha=.32;for(let i=0;i<30;i++){x.lineWidth=rnd(1.5,4);x.beginPath();const sx=rnd(0,w);x.moveTo(sx,0);x.bezierCurveTo(sx+rnd(-14,14),h*.3,sx+rnd(-14,14),h*.7,sx+rnd(-10,10),h);x.stroke()}}if(c.n==="Branco e preto"){x.fillStyle=c.s;for(let i=0;i<5;i++){x.beginPath();x.ellipse(rnd(0,w),rnd(0,h),rnd(20,46),rnd(16,34),rnd(0,3),0,Math.PI*2);x.fill()}}const n=x.getImageData(0,0,w,h);for(let i=0;i<n.data.length;i+=4){const k=rnd(-8,8);n.data[i]+=k;n.data[i+1]+=k;n.data[i+2]+=k}x.putImageData(n,0,0)})}

export function jacketTex(i,withNum){const t=TRAPS[i];return cvTex(256,160,(x,w,h)=>{if(t.bg==="stripe"){for(let y=0;y<h;y+=20){x.fillStyle=(y/20)%2?"#f2f2f2":"#111";x.fillRect(0,y,w,20)}}else{x.fillStyle=t.bg;x.fillRect(0,0,w,h)}if(withNum){if(t.bg==="stripe"){x.fillStyle="#f2f2f2";x.beginPath();x.arc(w/2,h/2,52,0,Math.PI*2);x.fill()}x.fillStyle=t.fg;x.font="900 104px Arial Black, Arial, sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(i+1,w/2,h/2+6)}x.strokeStyle="rgba(255,255,255,.45)";x.lineWidth=6;x.strokeRect(3,3,w-6,h-6)})}

export function buildDog(dog,trap){
  const g=new T3.Group(),u=g.userData;
  const tex=coatTex(dog.coat);const mat=new T3.MeshStandardMaterial({map:tex,roughness:.55,metalness:.05});
  const dark=new T3.MeshStandardMaterial({color:0x111111,roughness:.4});
  const add=(geo,m,px,py,pz,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,parent=g)=>{const me=new T3.Mesh(geo,m);me.position.set(px,py,pz);me.rotation.set(rx,ry,rz);me.scale.set(sx,sy,sz);me.castShadow=true;parent.add(me);return me};
  const torso=new T3.Group();g.add(torso);u.torso=torso;
  add(new T3.CapsuleGeometry(.2,.62,8,16),mat,-.05,.66,0,0,0,Math.PI/2+.06,1,1,.82,torso);
  add(new T3.SphereGeometry(.27,18,14),mat,.28,.6,0,0,0,0,1.05,1.15,.78,torso);
  add(new T3.SphereGeometry(.21,16,12),mat,-.36,.68,0,0,0,0,1.1,1,.85,torso);
  add(new T3.CylinderGeometry(.085,.13,.42,12),mat,.5,.86,0,0,0,-.82,1,1,1,torso);
  const head=new T3.Group();head.position.set(.7,1.02,0);torso.add(head);u.head=head;
  add(new T3.SphereGeometry(.12,16,12),mat,0,0,0,0,0,0,1.35,.95,.9,head);
  add(new T3.ConeGeometry(.075,.3,12),mat,.24,-.03,0,0,0,-Math.PI/2,1,1,.85,head);
  add(new T3.SphereGeometry(.025,8,6),dark,.39,-.025,0,0,0,0,1,1,1,head);
  [-.06,.06].forEach(z=>{add(new T3.ConeGeometry(.045,.12,8),mat,-.08,.1,z,0,0,1.9,1,1,.6,head);add(new T3.SphereGeometry(.018,8,6),dark,.07,.03,z*1.25,0,0,0,1,1,1,head)});
  if(trap>=0){const mz=new T3.Mesh(new T3.BoxGeometry(.22,.13,.14),new T3.MeshStandardMaterial({color:0x6b5a3a,wireframe:true,transparent:true,opacity:.6}));mz.position.set(.25,-.03,0);head.add(mz)}
  const curve=new T3.CatmullRomCurve3([new T3.Vector3(-.55,.72,0),new T3.Vector3(-.82,.55,0),new T3.Vector3(-1.02,.42,0),new T3.Vector3(-1.2,.44,0)]);
  add(new T3.TubeGeometry(curve,14,.028,6,false),mat,0,0,0,0,0,0,1,1,1,torso);
  if(trap>=0){
    const side=new T3.MeshStandardMaterial({map:jacketTex(trap,true),roughness:.7});const plain=new T3.MeshStandardMaterial({map:jacketTex(trap,false),roughness:.7});
    const j=new T3.Mesh(new T3.BoxGeometry(.6,.4,.46),[plain,plain,plain,plain,side,side]);j.position.set(.0,.68,0);j.castShadow=true;torso.add(j);
  }
  u.legs=[];
  [[.3,.12,0],[.3,-.12,0],[-.38,.12,1],[-.38,-.12,1]].forEach(([x,z,back])=>{
    const hip=new T3.Group();hip.position.set(x,.64,z);g.add(hip);
    add(new T3.CylinderGeometry(back?.095:.065,.045,.34,10),mat,0,-.17,0,0,0,0,1,1,1,hip);
    const knee=new T3.Group();knee.position.y=-.34;hip.add(knee);
    add(new T3.CylinderGeometry(.04,.03,.3,8),mat,0,-.15,0,0,0,0,1,1,1,knee);
    add(new T3.SphereGeometry(.045,8,6),mat,.03,-.3,0,0,0,0,1.5,.7,1,knee);
    u.legs.push({hip,knee,back:!!back,side:z>0?0:.35});
  });
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  return g;
}

export function animDog(g,p,amp,walk){
  const u=g.userData;
  u.legs.forEach(L=>{const a=p+(L.back?Math.PI:0)+L.side;
    const sw=walk?.45:.85;L.hip.rotation.z=Math.sin(a)*sw*amp;
    L.knee.rotation.z=(L.back?1:-1)*Math.max(0,Math.cos(a))*(walk?.5:1.05)*amp});
  u.torso.position.y=Math.abs(Math.sin(p))*(walk?.015:.06)*amp;
  u.torso.rotation.z=Math.sin(p*2)*.03*amp;
  u.head.rotation.z=Math.sin(p+1)*.06*amp;
}

export function buildPortrait(dog){
  const scene=new T3.Scene();
  scene.background=cvTex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#121418");g.addColorStop(.6,"#3a3f47");g.addColorStop(1,"#14171b");x.fillStyle=g;x.fillRect(0,0,w,h)});
  const cam=new T3.PerspectiveCamera(32,1.6,.1,100);cam.position.set(2.1,1.15,3.7);cam.lookAt(0,.55,0);
  scene.add(new T3.HemisphereLight(0xcfe0ff,0x2b3a6a,.75));
  const key=new T3.DirectionalLight(0xffffff,1.05);key.position.set(3,6,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
  const rim=new T3.DirectionalLight(0xffc06a,.8);rim.position.set(-4,3,-3);scene.add(rim);
  const pod=new T3.Mesh(new T3.CylinderGeometry(2,2.1,.12,64),new T3.MeshStandardMaterial({color:0x121316,roughness:.95}));pod.position.y=-.06;pod.receiveShadow=true;scene.add(pod);
  const ring=new T3.Mesh(new T3.TorusGeometry(2.05,.025,8,80),new T3.MeshStandardMaterial({color:0xff4655,emissive:0x5a0a12}));ring.rotation.x=Math.PI/2;scene.add(ring);
  const d=buildDog(dog,-1);scene.add(d);
  let p=0,ang=0;
  return{scene,camera:cam,tick:dt=>{p+=dt*4.2;ang+=dt*.22;animDog(d,p,1,true);d.position.set(Math.cos(ang*2.2)*.15,0,0);d.rotation.y=Math.sin(ang)*.9-.25}};
}

export function buildRaceScene(r,lanes){
  const L=r.dist,scene=new T3.Scene();
  scene.background=skyTex();scene.fog=new T3.Fog(0x31407a,70,330);
  scene.add(new T3.HemisphereLight(0xaec4ff,0x26401f,.55));
  const sun=new T3.DirectionalLight(0xfff0d8,1.25);sun.position.set(20,40,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:16,bottom:-16,near:1,far:120});sun.shadow.bias=-.0004;scene.add(sun);scene.add(sun.target);
  const warm=new T3.DirectionalLight(0xff9a50,.35);warm.position.set(-60,8,-40);scene.add(warm);
  // grama com faixas de corte
  const grass=new T3.Mesh(new T3.PlaneGeometry(L+600,500),new T3.MeshStandardMaterial({map:cvTex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?"#2f6a2a":"#367832";x.fillRect(i*w/8,0,w/8,h)}const n=x.getImageData(0,0,w,h);for(let k=0;k<n.data.length;k+=4){const v=rnd(-10,10);n.data[k]+=v;n.data[k+1]+=v;n.data[k+2]+=v}x.putImageData(n,0,0)},[(L+600)/24,500/24]),roughness:1}));
  grass.rotation.x=-Math.PI/2;grass.position.set(L/2,0,0);grass.receiveShadow=true;scene.add(grass);
  // pista de areia
  const sand=new T3.Mesh(new T3.PlaneGeometry(L+120,11.6),new T3.MeshStandardMaterial({map:cvTex(256,256,(x,w,h)=>{x.fillStyle="#c79d6b";x.fillRect(0,0,w,h);const n=x.getImageData(0,0,w,h);for(let k=0;k<n.data.length;k+=4){const v=rnd(-22,22);n.data[k]+=v;n.data[k+1]+=v*.9;n.data[k+2]+=v*.7}x.putImageData(n,0,0);x.strokeStyle="rgba(120,85,45,.25)";for(let i=0;i<14;i++){x.beginPath();const y=rnd(0,h);x.moveTo(0,y);x.lineTo(w,y+rnd(-4,4));x.stroke()}},[(L+120)/8,1.5]),roughness:.98}));
  sand.rotation.x=-Math.PI/2;sand.position.set(L/2+20,.012,0);sand.receiveShadow=true;scene.add(sand);
  // linha de chegada
  const fl=new T3.Mesh(new T3.PlaneGeometry(.35,11.6),new T3.MeshStandardMaterial({color:0xffffff}));fl.rotation.x=-Math.PI/2;fl.position.set(L,.02,0);scene.add(fl);
  // cercas
  const railMat=new T3.MeshStandardMaterial({color:0xf4f6fa,roughness:.4});
  [-5.95,5.95].forEach(z=>{const rail=new T3.Mesh(new T3.BoxGeometry(L+140,.07,.07),railMat);rail.position.set(L/2+10,.95,z);rail.castShadow=true;scene.add(rail);
    const rail2=rail.clone();rail2.position.y=.5;scene.add(rail2);
    const n=Math.ceil((L+140)/3.2);const posts=new T3.InstancedMesh(new T3.BoxGeometry(.07,.98,.07),railMat,n);const m=new T3.Matrix4();for(let i=0;i<n;i++){m.makeTranslation(-60+i*3.2,.49,z);posts.setMatrixAt(i,m)}posts.castShadow=true;scene.add(posts)});
  // trilho da lebre
  const lrail=new T3.Mesh(new T3.BoxGeometry(L+140,.12,.18),new T3.MeshStandardMaterial({color:0x6a6f7a,metalness:.6,roughness:.4}));lrail.position.set(L/2+10,.32,-6.5);scene.add(lrail);
  const lure=new T3.Group();const fur=new T3.MeshStandardMaterial({color:0xe9e2d4,roughness:1});
  const lb=new T3.Mesh(new T3.SphereGeometry(.2,12,10),fur);lb.scale.set(1.5,1,1);lb.position.set(0,.55,.35);lure.add(lb);
  const le=new T3.Mesh(new T3.ConeGeometry(.05,.28,8),fur);le.position.set(.25,.78,.35);le.rotation.z=-.4;lure.add(le);
  const arm=new T3.Mesh(new T3.BoxGeometry(.08,.08,.5),new T3.MeshStandardMaterial({color:0x444a55}));arm.position.set(0,.4,.12);lure.add(arm);
  lure.position.set(-10,0,-6.5);lure.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(lure);
  // boxes de largada
  const boxes=new T3.Group(),doors=[];const metal=new T3.MeshStandardMaterial({color:0x3a4252,metalness:.5,roughness:.5});
  for(let i=0;i<6;i++){const z=LANEZ(i);
    const roof=new T3.Mesh(new T3.BoxGeometry(2.3,.1,1.32),metal);roof.position.set(-1.15,1.18,z);boxes.add(roof);
    const wall=new T3.Mesh(new T3.BoxGeometry(2.3,1.18,.06),metal);wall.position.set(-1.15,.59,z-.66);boxes.add(wall);
    const panel=new T3.Mesh(new T3.PlaneGeometry(.9,.45),new T3.MeshStandardMaterial({map:jacketTex(i,true)}));panel.position.set(.01,1.42,z);panel.rotation.y=Math.PI/2;boxes.add(panel);
    const hinge=new T3.Group();hinge.position.set(.02,1.15,z);const door=new T3.Mesh(new T3.BoxGeometry(.04,1.08,1.22),new T3.MeshStandardMaterial({color:0xc9ced8,metalness:.4,roughness:.5,transparent:true,opacity:.92}));door.position.y=-.54;hinge.add(door);boxes.add(hinge);doors.push(hinge)}
  const lastWall=new T3.Mesh(new T3.BoxGeometry(2.3,1.18,.06),metal);lastWall.position.set(-1.15,.59,LANEZ(5)+.66);boxes.add(lastWall);
  const header=new T3.Mesh(new T3.BoxGeometry(.25,.5,8.6),metal);header.position.set(.0,1.42,0);boxes.add(header);
  boxes.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(boxes);
  // poste e placa de chegada
  const post=new T3.Mesh(new T3.CylinderGeometry(.08,.08,4.2,10),railMat);post.position.set(L,2.1,-6.3);scene.add(post);
  const chk=new T3.Mesh(new T3.CircleGeometry(.6,32),new T3.MeshStandardMaterial({map:cvTex(128,128,(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?"#111":"#fff";x.fillRect(i*16,j*16,16,16)}}),side:T3.DoubleSide}));chk.position.set(L,4.4,-6.3);chk.rotation.y=Math.PI/2;scene.add(chk);
  // placas de distância e anúncios
  const adText=["PISTA DOS GALGOS","CORRIDA NOTURNA","LEBRE DE OURO","GRADE "+r.grade,"DEMO · SEM VALOR REAL"];
  for(let x=-30,k=0;x<L+60;x+=34,k++){const t=adText[k%adText.length];const b=new T3.Mesh(new T3.PlaneGeometry(9,1),new T3.MeshStandardMaterial({map:cvTex(512,56,(c,w,h)=>{c.fillStyle=k%2?"#1b1e23":"#14171b";c.fillRect(0,0,w,h);c.fillStyle=k%2?"#ff4655":"#ffffff";c.font="800 34px Arial Narrow, Arial, sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(t,w/2,h/2+2)}),emissive:0x0a1a40,emissiveIntensity:.6}));b.position.set(x,.6,-7.9);scene.add(b)}
  for(let m=100;m<L;m+=100){const b=new T3.Mesh(new T3.PlaneGeometry(1.2,.8),new T3.MeshStandardMaterial({map:cvTex(128,86,(c,w,h)=>{c.fillStyle="#fff";c.fillRect(0,0,w,h);c.fillStyle="#d7263d";c.font="900 54px Arial Black, Arial";c.textAlign="center";c.textBaseline="middle";c.fillText(L-m,w/2,h/2+3)})}));b.position.set(m,1.6,-6.1);scene.add(b);const pp=new T3.Mesh(new T3.CylinderGeometry(.04,.04,1.6,6),railMat);pp.position.set(m,.8,-6.12);scene.add(pp)}
  // arquibancada e torcida
  const stand=new T3.Group();const conc=new T3.MeshStandardMaterial({color:0x5b6170,roughness:.9});
  for(let s=0;s<7;s++){const st=new T3.Mesh(new T3.BoxGeometry(L+120,.6,1.4),conc);st.position.set(L/2+10,.3+s*.6,-15-s*1.4);st.receiveShadow=true;stand.add(st);const fill=new T3.Mesh(new T3.BoxGeometry(L+120,s*.6+.01,1.4),conc);fill.position.set(L/2+10,(s*.6)/2,-15-s*1.4);stand.add(fill)}
  const roof=new T3.Mesh(new T3.BoxGeometry(L+130,.25,12),new T3.MeshStandardMaterial({color:0x1d2a4a}));roof.position.set(L/2+10,9.3,-19.5);stand.add(roof);
  scene.add(stand);
  const per=Math.floor((L+110)/.85),rows=7,N=per*rows;const crowd=new T3.InstancedMesh(new T3.BoxGeometry(.34,.5,.28),new T3.MeshStandardMaterial({roughness:.9}),N);
  const m4=new T3.Matrix4(),col=new T3.Color(),pal=[0xd7263d,0x1f6fd1,0xf2f2f2,0x222222,0xf28c28,0xffc83a,0x6a7fb0,0x8e5b3c,0x3fa060];let k=0;
  for(let s=0;s<rows;s++)for(let i=0;i<per;i++){m4.makeTranslation(-45+i*.85+rnd(-.15,.15),.6+s*.6+.31,-15-s*1.4+rnd(-.2,.2));crowd.setMatrixAt(k,m4);col.setHex(pick(pal)).multiplyScalar(rnd(.28,.62));crowd.setColorAt(k,col);k++}
  scene.add(crowd);
  // refletores
  for(let x=-40;x<L+80;x+=110){[[-11.5],[13]].forEach(([z])=>{const pole=new T3.Mesh(new T3.CylinderGeometry(.18,.28,24,8),new T3.MeshStandardMaterial({color:0x8a919e,metalness:.6}));pole.position.set(x,12,z);scene.add(pole);const lamp=new T3.Mesh(new T3.BoxGeometry(2.8,1.4,.4),new T3.MeshStandardMaterial({color:0xffffff,emissive:0xfff3c8,emissiveIntensity:2.2}));lamp.position.set(x,24,z+(z<0?.5:-.5));lamp.rotation.x=z<0?.35:-.35;scene.add(lamp)})}
  // árvores ao fundo
  const tN=Math.floor((L+300)/7);const trees=new T3.InstancedMesh(new T3.ConeGeometry(2.2,7,8),new T3.MeshStandardMaterial({color:0x1d3b22,roughness:1}),tN);
  for(let i=0;i<tN;i++){const s=rnd(.8,1.5);m4.makeScale(s,s,s);m4.setPosition(-120+i*7+rnd(-2,2),3.5*s,-48+rnd(-6,4));trees.setMatrixAt(i,m4)}scene.add(trees);
  // galgos
  const dogs=lanes.map(l=>{const g=buildDog(l.dog,l.lane);g.position.set(6+l.lane*.0,0,LANEZ(l.lane));scene.add(g);return g});
  const cam=new T3.PerspectiveCamera(38,16/9,.1,700);cam.position.set(4,2,10);
  return{scene,cam,dogs,doors,lure,sun};
}

export function camTo(cam,px,py,pz,lx,ly,lz,dt,k){
  const a=1-Math.exp(-dt*k);cam.position.x+=(px-cam.position.x)*a;cam.position.y+=(py-cam.position.y)*a;cam.position.z+=(pz-cam.position.z)*a;
  cam.userData.l=cam.userData.l||new T3.Vector3(lx,ly,lz);const l=cam.userData.l;l.x+=(lx-l.x)*a;l.y+=(ly-l.y)*a;l.z+=(lz-l.z)*a;cam.lookAt(l);
}
