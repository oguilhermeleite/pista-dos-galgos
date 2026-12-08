// Modelo 3D do galgo de corrida, feito no código (sem arquivos externos).
// Anatomia: peito fundo, cintura recolhida, posteriores musculosos, pernas longas articuladas,
// cabeça fina com orelhas dobradas para trás, cauda longa. Galope rotativo com flexão da coluna.
// API: buildGreyhound(coatIdx, trap) -> THREE.Group ; animGreyhound(g, fase, amp, passo)
import * as T3 from 'three';
import { COATS, TRAPS } from '../data/constants.js';

const TAU=Math.PI*2;
const smooth=t=>t*t*(3-2*t);

// ---------- texturas ----------
// gerador local com semente para a textura de cada pelagem sair sempre igual
function rand(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;t.anisotropy=8;return t}
const shade=(hex,k)=>{const c=new T3.Color(hex);c.offsetHSL(0,0,k);return"#"+c.getHexString()};

// u = ao longo do corpo (0 garupa -> 1 peito), v = em volta (0/1 = barriga, .5 = lombo)
const TEX=new Map();
function coatTexture(coatIdx,kind){
  const k="c"+coatIdx+kind;if(TEX.has(k))return TEX.get(k);const t=coatTextureRaw(coatIdx,kind);TEX.set(k,t);return t;
}
function coatTextureRaw(coatIdx,kind){
  const coat=COATS[coatIdx],R=rand(1000+coatIdx*7+(kind==="leg"?3:0));
  return canvasTex(512,256,(x,w,h)=>{
    const piebald=coat.n==="Branco e preto";
    // contra-sombreamento: lombo mais escuro, barriga mais clara
    const base=coat.c;
    if(kind==="body"){const g=x.createLinearGradient(0,0,0,h),top=shade(base,-.035),belly=shade(base,piebald?0:.05);
      g.addColorStop(0,belly);g.addColorStop(.32,base);g.addColorStop(.5,top);g.addColorStop(.68,base);g.addColorStop(1,belly);x.fillStyle=g}else x.fillStyle=base;
    x.fillRect(0,0,w,h);
    if(coat.n==="Tigrado"&&kind==="body"){ // listras tigradas atravessando o corpo
      x.strokeStyle=coat.s;
      for(let i=0;i<46;i++){x.globalAlpha=.12+R()*.2;x.lineWidth=1.5+R()*4.5;const sx=R()*w;x.beginPath();x.moveTo(sx,0);
        for(let yy=0;yy<=h;yy+=16)x.lineTo(sx+Math.sin(yy*.05+i)*6+(R()-.5)*7,yy);x.stroke()}
      x.globalAlpha=1;
    }
    if(piebald&&kind==="body"){ // manchas pretas grandes
      x.fillStyle=coat.s;
      for(let i=0;i<4;i++){const cx=R()*w,cy=h*(.3+R()*.4),rx=40+R()*90,ry=30+R()*50;x.beginPath();
        for(let a=0;a<=TAU+.01;a+=.3){const rr=1+(R()-.5)*.35;x.lineTo(cx+Math.cos(a)*rx*rr,cy+Math.sin(a)*ry*rr)}x.fill()}
    }
    if(piebald&&kind==="head"){x.fillStyle=coat.s;x.fillRect(0,h*.15,w*.62,h*.7)} // máscara escura
    // pelo curto: riscos finos no sentido do corpo
    if(kind==="body")for(let i=0;i<1800;i++){const px=R()*w,py=R()*h,l=4+R()*10;x.strokeStyle=R()<.5?"rgba(255,255,255,.025)":"rgba(0,0,0,.03)";x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px+l,py+(R()-.5)*1.5);x.stroke()}
  });
}

function jacketTexture(trap){const k="j"+trap;if(TEX.has(k))return TEX.get(k);const t=jacketTextureRaw(trap);TEX.set(k,t);return t}
function jacketTextureRaw(trap){
  const t=TRAPS[trap];
  return canvasTex(512,256,(x,w,h)=>{
    if(t.bg==="stripe"){for(let y=0;y<h;y+=22){x.fillStyle=(y/22)%2?"#f2f2f2":"#151515";x.fillRect(0,y,w,22)}}
    else{x.fillStyle=t.bg;x.fillRect(0,0,w,h)}
    // vinco do tecido e costura na borda
    const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(0,0,0,.25)");g.addColorStop(.5,"rgba(255,255,255,.08)");g.addColorStop(1,"rgba(0,0,0,.25)");x.fillStyle=g;x.fillRect(0,0,w,h);
    x.strokeStyle="rgba(255,255,255,.55)";x.setLineDash([8,6]);x.lineWidth=3;x.strokeRect(6,6,w-12,h-12);x.setLineDash([]);
    // número nos dois flancos (v ~ .2 e ~ .8)
    // flanco direito (v~.88, alto do canvas) e esquerdo (v~.12): orientação para ler de fora
    [[h*.12,1,-1],[h*.88,-1,1]].forEach(([cy,sx,sy])=>{x.save();x.translate(w*.5,cy);x.scale(sx,sy);
      if(t.bg==="stripe"){x.fillStyle="#f2f2f2";x.beginPath();x.arc(0,0,44,0,TAU);x.fill()}
      x.fillStyle=t.fg;x.font="900 92px 'Arial Black', Arial, sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(String(trap+1),0,6);x.restore()});
  });
}

// ---------- geometria ----------
function cr(p0,p1,p2,p3,t){const t2=t*t,t3=t2*t;return.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)}
function sampleSections(S,t){
  const n=S.length-1,f=t*n,i=Math.min(n-1,Math.floor(f)),u=f-i,g=k=>S[Math.max(0,Math.min(n,k))];
  const o={};for(const key of["x","cy","w","h","keel"])o[key]=cr(g(i-1)[key],g(i)[key],g(i+1)[key],g(i+2)[key],u);return o;
}
// corpo contínuo por seções transversais (superelipse com quilha no peito)
function loft(S,rings,seg,{scale=1,a0=-Math.PI,a1=Math.PI,closed=true}={}){
  const pos=[],uv=[],idx=[],ux=[];
  for(let i=0;i<=rings;i++){
    const t=i/rings,s=sampleSections(S,t);
    for(let j=0;j<=seg;j++){
      const a=a0+(a1-a0)*j/seg,ca=Math.cos(a),sa=Math.sin(a),e=.82;
      const cy=Math.sign(ca)*Math.pow(Math.abs(ca),e),sz=Math.sign(sa)*Math.pow(Math.abs(sa),e);
      const y=s.cy+s.h*scale*cy*(ca<0?s.keel:1),z=s.w*scale*sz;
      pos.push(s.x,y,z);uv.push(t,(a-a0)/(a1-a0));ux.push(s.x);
    }
  }
  for(let i=0;i<rings;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T3.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  g.userData.base=Float32Array.from(pos);g.userData.seg=seg;return g;
}
function lathe(profile,len,seg=14){ // profile: [[t(0..1), raio]] do topo ao fim, pendurado em -y
  const pts=profile.map(([t,r])=>new T3.Vector2(Math.max(.001,r),-t*len));
  const g=new T3.LatheGeometry(pts,seg);g.computeVertexNormals();return g;
}

// seções do tronco: x (frente +), centro y, meia-largura w, meia-altura h, quilha (peito mais fundo embaixo)
// proporções de galgo: pernas longas, peito fundo, cintura bem fina e alta, lombo arqueado
const LIFT=.16;
const TORSO=[
  {x:-.62,cy:.66,w:.03,h:.03,keel:1},
  {x:-.56,cy:.655,w:.095,h:.1,keel:1},
  {x:-.46,cy:.665,w:.128,h:.132,keel:1},     // garupa
  {x:-.34,cy:.69,w:.112,h:.112,keel:.95},
  {x:-.22,cy:.725,w:.076,h:.078,keel:.85},   // cintura fina e alta
  {x:-.09,cy:.7,w:.096,h:.128,keel:1.25},
  {x:.05,cy:.645,w:.116,h:.19,keel:1.35},    // peito fundo
  {x:.18,cy:.64,w:.122,h:.195,keel:1.3},
  {x:.29,cy:.68,w:.108,h:.155,keel:1.1},
  {x:.37,cy:.76,w:.078,h:.1,keel:1},
  {x:.42,cy:.82,w:.058,h:.064,keel:1},
].map(s=>({...s,cy:s.cy+LIFT}));
const XMIN=-.62,XMAX=.42;

// flexão da coluna: f>0 arqueia (fase recolhida), f<0 estica
function spine(x,f){const u=Math.max(0,Math.min(1,(x-XMIN)/(XMAX-XMIN))),b=Math.sin(Math.PI*u);return{dy:f*.065*b,dx:-f*.07*(u-.5),ang:f*.25*Math.cos(Math.PI*u)}}

const LEGS={
  front:{root:[.22,.69+LIFT],z:.068,seg:[
    {len:.28,prof:[[0,.044],[.22,.062],[.8,.042],[1,.033]]},    // braço
    {len:.36,prof:[[0,.033],[.25,.03],[.8,.021],[1,.019]]},  // antebraço
    {len:.13,prof:[[0,.018],[.5,.016],[1,.017]]}],             // metacarpo
    stand:[-.32,.42,.12]},
  rear:{root:[-.45,.67+LIFT],z:.07,seg:[
    {len:.31,prof:[[0,.055],[.22,.098],[.55,.078],[1,.042]]},     // coxa
    {len:.36,prof:[[0,.045],[.3,.04],[.75,.023],[1,.02]]},  // perna
    {len:.19,prof:[[0,.02],[.5,.017],[1,.018]]}],             // jarrete/metatarso
    stand:[.36,-.82,.52]},
};


function seamFix(G){const sg=G.userData.seg;if(!sg)return;const N=G.attributes.normal.array,rings=G.attributes.position.count/(sg+1);for(let i=0;i<rings;i++){const f=i*(sg+1)*3,l=f+sg*3;for(let c=0;c<3;c++){const m=(N[f+c]+N[l+c])/2;N[f+c]=N[l+c]=m}}G.attributes.normal.needsUpdate=true}

// ---------- perna contínua ----------
const LEG_RINGS=7,LEG_RAD=12;           // anéis por segmento, lados do tubo
function legTubeGeometry(){
  const n=LEG_RINGS*3+1,pos=new Float32Array(n*(LEG_RAD+1)*3),uv=[],idx=[];
  for(let i=0;i<n;i++)for(let j=0;j<=LEG_RAD;j++)uv.push(i/(n-1),j/LEG_RAD);
  for(let i=0;i<n-1;i++)for(let j=0;j<LEG_RAD;j++){const a=i*(LEG_RAD+1)+j,b=a+LEG_RAD+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T3.BufferGeometry();g.setAttribute("position",new T3.BufferAttribute(pos,3));g.setAttribute("uv",new T3.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;
}
const profR=(prof,t)=>{for(let k=1;k<prof.length;k++)if(t<=prof[k][0]){const[a,ra]=prof[k-1],[b,rb]=prof[k],f=(t-a)/(b-a||1);return ra+(rb-ra)*smooth(f)}return prof.at(-1)[1]};
function updateLegTube(L,side){
  const def=LEGS[L.kind],segs=def.seg,P=[[L.hip.position.x,L.hip.position.y]];let a=0;
  L.joints.forEach((j,k)=>{a+=j.rotation.z;const l=segs[k].len,q=P[k];P.push([q[0]+l*Math.sin(a),q[1]-l*Math.cos(a)])});
  const z=L.hip.position.z,pts=[],rad=[];
  for(let k=0;k<3;k++)for(let i=0;i<LEG_RINGS;i++){const t=i/LEG_RINGS;pts.push([P[k][0]+(P[k+1][0]-P[k][0])*t,P[k][1]+(P[k+1][1]-P[k][1])*t]);rad.push(profR(segs[k].prof,t))}
  pts.push(P[3]);rad.push(segs[2].prof.at(-1)[1]);
  // suaviza a dobra nas articulações (média com os vizinhos)
  const sm=pts.map((p,i)=>i%LEG_RINGS===0&&i>0&&i<pts.length-1?[(pts[i-1][0]+2*p[0]+pts[i+1][0])/4,(pts[i-1][1]+2*p[1]+pts[i+1][1])/4]:p);
  const arr=L.tube.geometry.attributes.position.array;let o=0;
  for(let i=0;i<sm.length;i++){
    const pa=sm[Math.max(0,i-1)],pb=sm[Math.min(sm.length-1,i+1)];let tx=pb[0]-pa[0],ty=pb[1]-pa[1];const tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
    const nx=-ty,ny=tx,r=rad[i];
    for(let j=0;j<=LEG_RAD;j++){const th=j/LEG_RAD*TAU,c=Math.cos(th)*r,sn=Math.sin(th)*r*.85;arr[o++]=sm[i][0]+nx*c;arr[o++]=sm[i][1]+ny*c;arr[o++]=z+sn}
  }
  const G=L.tube.geometry;G.attributes.position.needsUpdate=true;G.computeVertexNormals();
  // costura do tubo: primeiro e último vértice de cada anel recebem a mesma normal
  const N=G.attributes.normal.array;for(let i=0;i<sm.length;i++){const f=i*(LEG_RAD+1)*3,l=f+LEG_RAD*3;for(let c=0;c<3;c++){const m=(N[f+c]+N[l+c])/2;N[f+c]=N[l+c]=m}}G.attributes.normal.needsUpdate=true;
}

export function buildGreyhound(coatIdx,trap=-1){
  const g=new T3.Group(),u=g.userData;
  const coat=COATS[coatIdx];
  const furProps={roughness:.62,metalness:0,sheen:.8,sheenRoughness:.55,sheenColor:new T3.Color(shade(coat.c,.25))};
  const bodyMat=new T3.MeshPhysicalMaterial({map:coatTexture(coatIdx,"body"),...furProps});
  const legMat=new T3.MeshPhysicalMaterial({map:coatTexture(coatIdx,"leg"),...furProps});
  const headMat=new T3.MeshPhysicalMaterial({map:coatTexture(coatIdx,"head"),...furProps});
  const dark=new T3.MeshPhysicalMaterial({color:0x0c0908,roughness:.25,clearcoat:.6});
  const eyeMat=new T3.MeshPhysicalMaterial({color:0x1a0f08,roughness:.05,clearcoat:1,clearcoatRoughness:.05});
  const mesh=(geo,mat,parent=g)=>{const m=new T3.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};

  const root=new T3.Group();g.add(root);u.root=root;
  // tronco
  const torso=mesh(loft(TORSO,44,28),bodyMat,root);u.torso=torso;
  // colete de corrida moldado no tronco
  if(trap>=0){
    const J=TORSO.filter(s=>s.x>=-.36&&s.x<=.3);
    const jacket=mesh(loft(J,26,26,{scale:1.06,a0:-2.05,a1:2.05}),new T3.MeshPhysicalMaterial({map:jacketTexture(trap),roughness:.7,sheen:.4,side:T3.DoubleSide}),root);
    u.jacket=jacket;
  }
  // pescoço + cabeça
  const neck=new T3.Group();neck.position.set(.36,.8+LIFT,0);root.add(neck);u.neck=neck;
  const ng=lathe([[0,.1],[.3,.078],[.7,.06],[1,.054]],.25,18);const nm=mesh(ng,bodyMat,neck);nm.rotation.z=2.32;nm.scale.set(1,1,.8);
  const head=new T3.Group();head.position.set(.19,.155,0);head.scale.setScalar(.88);neck.add(head);u.head=head;
  const hg=lathe([[0,.058],[.15,.068],[.35,.06],[.5,.045],[.75,.033],[1,.02]],.3,18);const hm=mesh(hg,headMat,head);hm.rotation.z=Math.PI/2-.12;hm.scale.set(1,.85,.9);hm.position.set(-.05,.005,0);
  const nose=mesh(new T3.SphereGeometry(.022,12,10),dark,head);nose.position.set(.235,-.045,0);nose.scale.set(1,.85,1.1);
  [-1,1].forEach(sd=>{const e=mesh(new T3.SphereGeometry(.013,10,8),eyeMat,head);e.position.set(.025,.022,sd*.041);
    const ear=mesh(new T3.SphereGeometry(.045,12,8),headMat,head);ear.scale.set(1,.16,.42);ear.position.set(-.085,.035,sd*.032);ear.rotation.set(sd*.25,sd*.15,.3);});
  // focinheira de corrida (aramada)
  if(trap>=0){
    const wire=new T3.MeshStandardMaterial({color:0xd9c79e,roughness:.4,metalness:.3});const cage=new T3.Group();cage.position.set(.12,-.03,0);head.add(cage);
    [.0,.055,.11].forEach(x0=>{const r=new T3.Mesh(new T3.TorusGeometry(.045-x0*.15,.0035,6,20),wire);r.rotation.y=Math.PI/2;r.position.x=x0;r.scale.set(1,.85,1);cage.add(r)});
    for(let k=0;k<6;k++){const a=k/6*TAU,b=new T3.Mesh(new T3.CylinderGeometry(.003,.003,.12,4),wire);b.rotation.z=Math.PI/2;b.position.set(.055,Math.cos(a)*.036,Math.sin(a)*.04);cage.add(b)}
    const strap=new T3.Mesh(new T3.TorusGeometry(.07,.006,6,24),new T3.MeshStandardMaterial({color:0x2a2420,roughness:.8}));strap.rotation.y=Math.PI/2;strap.position.set(-.02,0,0);strap.scale.set(1,1.05,.85);head.add(strap);
  }
  // cauda longa e afinando
  const tail=new T3.Group();tail.position.set(-.6,.67+LIFT,0);root.add(tail);u.tail=tail;
  const tc=new T3.CatmullRomCurve3([new T3.Vector3(0,0,0),new T3.Vector3(-.1,-.1,0),new T3.Vector3(-.16,-.28,0),new T3.Vector3(-.17,-.46,0),new T3.Vector3(-.11,-.57,0),new T3.Vector3(-.04,-.6,0)]);
  const tg=new T3.TubeGeometry(tc,24,.02,8,false);{const p=tg.attributes.position,rad=9;for(let i=0;i<=24;i++){const c=tc.getPointAt(i/24),k=1-i/24*.72;for(let j=0;j<rad;j++){const vi=i*rad+j;p.setXYZ(vi,c.x+(p.getX(vi)-c.x)*k,c.y+(p.getY(vi)-c.y)*k,c.z+(p.getZ(vi)-c.z)*k)}}tg.computeVertexNormals()}
  mesh(tg,bodyMat,tail);
  // pernas articuladas
  u.legs=[];
  for(const kind of["front","rear"]){const L=LEGS[kind];for(const sd of[1,-1]){
    const hip=new T3.Group();hip.position.set(L.root[0],L.root[1],sd*L.z);root.add(hip);
    // os grupos das articulações guiam a pose; a perna visível é um tubo contínuo reconstruído a cada quadro
    let parent=hip;const joints=[];
    L.seg.forEach((sg,k)=>{const jg=new T3.Group();if(k>0)jg.position.y=-L.seg[k-1].len;parent.add(jg);joints.push(jg);parent=jg});
    const paw=new T3.Group();paw.position.y=-L.seg[2].len;parent.add(paw);
    const pm=mesh(new T3.SphereGeometry(.03,12,8),legMat,paw);pm.scale.set(1.45,.62,1);pm.position.set(.018,-.012,0);
    for(let c=0;c<3;c++){const cl=mesh(new T3.SphereGeometry(.004,6,4),dark,paw);cl.position.set(.06,-.02,(c-1)*.011)}
    const tube=mesh(legTubeGeometry(),legMat,root);tube.frustumCulled=false;
    u.legs.push({kind,side:sd,hip,joints,tube,base:L.root.slice()});
  }}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  animGreyhound(g,0,0,true);
  return g;
}

// fase de cada perna no galope rotativo e no trote
const GALOPE={front:{1:.5,"-1":.59},rear:{1:0,"-1":.09}};
const TROTE={front:{1:0,"-1":.5},rear:{1:.5,"-1":0}};

function legAngles(kind,p,amp,walk){
  const st=LEGS[kind].stand,c=Math.cos(TAU*p),s=Math.sin(TAU*p);
  if(walk){ // trote leve
    const sw=Math.max(0,Math.sin(TAU*p));
    if(kind==="front")return[st[0]+.32*amp*c,st[1]+.55*amp*sw,st[2]-.25*amp*sw];
    return[st[0]+.3*amp*c,st[1]-.45*amp*sw,st[2]+.35*amp*sw];
  }
  // galope: perna da frente alcança muito à frente; traseira empurra bem para trás
  const swing=Math.max(0,Math.sin(TAU*(p-.08)));
  if(kind==="front")return[st[0]+amp*(.25+.95*c),st[1]+amp*(.1+1.35*swing),st[2]-amp*(.15+.6*swing)];
  return[st[0]+amp*(-.1+.95*c),st[1]-amp*(.1+1.05*swing),st[2]+amp*(.25+.7*swing)];
}

// p: fase em radianos (cresce com o tempo) ; amp 0..1 ; walk=true usa trote
export function animGreyhound(g,ph,amp,walk){
  const u=g.userData,p=((ph/TAU)%1+1)%1;
  // coluna: arqueia quando as traseiras vêm para frente (recolhido), estica na extensão
  const f=walk?.15*Math.sin(TAU*p*2)*amp:amp*Math.cos(TAU*(p-.05));
  const bob=walk?.012*Math.abs(Math.sin(TAU*p))*amp:amp*.07*Math.max(0,Math.sin(TAU*(p+.15)))-amp*.02;
  u.root.position.y=bob;u.root.rotation.z=walk?0:-amp*.06*Math.sin(TAU*p);
  // deforma tronco e colete com a mesma flexão
  if(Math.abs((u.lastF??9)-f)>.004){u.lastF=f;
    for(const m of[u.torso,u.jacket]){if(!m)continue;const P=m.geometry.attributes.position,B=m.geometry.userData.base;
      for(let i=0;i<P.count;i++){const x=B[i*3],sp=spine(x,f);P.setXYZ(i,x+sp.dx,B[i*3+1]+sp.dy,B[i*3+2])}P.needsUpdate=true;m.geometry.computeVertexNormals();seamFix(m.geometry)}}
  const fr=spine(.38,f),rr=spine(-.62,f);
  u.neck.position.set(.36+fr.dx,.8+LIFT+fr.dy,0);u.neck.rotation.z=(walk?.03*Math.sin(TAU*p*2):-.12*amp+.1*amp*Math.sin(TAU*(p+.3)))+fr.ang*.4;
  u.head.rotation.z=walk?-.04+.03*Math.sin(TAU*p*2):.18*amp-.08*amp*Math.sin(TAU*(p+.3));
  u.tail.position.set(-.6+rr.dx,.67+LIFT+rr.dy,0);u.tail.rotation.z=walk?.05*Math.sin(TAU*p):-.55*amp+.18*amp*Math.sin(TAU*p);u.tail.rotation.y=walk?.12*Math.sin(TAU*p):.05*Math.sin(TAU*p*2);
  const PH=walk?TROTE:GALOPE;
  u.legs.forEach(L=>{const sp=spine(L.base[0],f);L.hip.position.x=L.base[0]+sp.dx;L.hip.position.y=L.base[1]+sp.dy;
    const a=legAngles(L.kind,(p+PH[L.kind][L.side])%1,amp,walk);L.joints[0].rotation.z=a[0];L.joints[1].rotation.z=a[1];L.joints[2].rotation.z=a[2];updateLegTube(L)});
}

// ---------- retratos e quadros de animação para cards e para o Início ----------
let SNAP=null;const SNAP_CACHE=new Map();
function snapRig(){
  if(SNAP)return SNAP;
  try{
    const r=new T3.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputEncoding=T3.sRGBEncoding;r.toneMapping=T3.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.setPixelRatio(1);
    const scene=new T3.Scene();
    scene.add(new T3.HemisphereLight(0xe8e4dc,0x2a2622,.85));
    const key=new T3.DirectionalLight(0xffffff,1.6);key.position.set(1.5,3,3);scene.add(key);
    const rim=new T3.DirectionalLight(0xffd29a,1.1);rim.position.set(-3,2,-2.5);scene.add(rim);
    const cam=new T3.PerspectiveCamera(22,1.5,.1,50);
    SNAP={r,scene,cam};
  }catch(e){SNAP=false}
  return SNAP;
}
// devolve um canvas com o galgo renderizado (ou null se não houver WebGL)
export function greyhoundImage(coatIdx,{w=240,h=160,trap=-1,phase=0,amp=0,walk=true,view="34"}={}){
  const key=[coatIdx,w,h,trap,phase.toFixed(3),amp,walk,view].join("|");if(SNAP_CACHE.has(key))return SNAP_CACHE.get(key);
  const rig=snapRig();if(!rig)return null;
  const d=buildGreyhound(coatIdx,trap);animGreyhound(d,phase,amp,walk);rig.scene.add(d);
  rig.r.setSize(w,h,false);rig.cam.aspect=w/h;
  if(view==="lado"){rig.cam.fov=20;rig.cam.position.set(0,.68,4.8);rig.cam.lookAt(-.05,.6,0)}
  else{rig.cam.fov=22;rig.cam.position.set(1.6,.95,2.85);rig.cam.lookAt(-.06,.58,0)}
  rig.cam.updateProjectionMatrix();rig.r.render(rig.scene,rig.cam);
  const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(rig.r.domElement,0,0);
  rig.scene.remove(d);d.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose())}});
  SNAP_CACHE.set(key,c);return c;
}

// quadros do galope de perfil (para o Início): monta o galgo uma vez e renderiza n poses
export function greyhoundFrames(coatIdx,trap,n=12,{w=200,h=130}={}){
  const rig=snapRig();if(!rig)return null;
  const d=buildGreyhound(coatIdx,trap);rig.scene.add(d);rig.r.setSize(w,h,false);rig.cam.aspect=w/h;rig.cam.fov=20;rig.cam.position.set(0,.7,4.6);rig.cam.lookAt(-.02,.62,0);rig.cam.updateProjectionMatrix();
  const out=[];
  for(let i=0;i<n;i++){animGreyhound(d,i/n*TAU,1,false);rig.r.render(rig.scene,rig.cam);const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(rig.r.domElement,0,0);out.push(c)}
  rig.scene.remove(d);d.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});
  return out;
}
