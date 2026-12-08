// Simulação da corrida: função pura, sem DOM, sem estado global e sem Math.random.
// simulateRace(semente, entradas, opções) devolve sempre o mesmo resultado para a mesma entrada.
// A cena 3D só reproduz a timeline que sai daqui; o servidor (Passo 5) vai rodar esta mesma função.
import { mulberry32, FLUXO } from './rng.js';

export const SIM_DT=1/60;          // passo fixo da física
export const TIMELINE_HZ=20;       // amostras por segundo guardadas na timeline
const AMOSTRA_A_CADA=Math.round(1/SIM_DT/TIMELINE_HZ); // 3 passos
const DESACELERACAO_S=4;           // segundos gravados depois do último galgo cruzar
const LIMITE_S=300;                // trava de segurança

// (480/L)^0.35 pré-calculado: evita Math.pow dentro do laço (pode variar entre motores JS)
const FATOR_DIST={380:1.0852009724599705,480:1,525:0.969122500534509};

export function instrMods(ins){const m={start:0,drain:1,speed:1,rail:false};if(ins.lar==="Explosiva"){m.start=.06;m.drain*=1.12}if(ins.lar==="Segurar"){m.start=-.04;m.drain*=.9}if(ins.esf==="Forçar"){m.speed*=1.035;m.drain*=1.25}if(ins.esf==="Poupar"){m.speed*=.975;m.drain*=.78}if(ins.pos==="Colar na cerca"){m.speed*=1.012;m.rail=true}if(ins.pos==="Por fora"){m.speed*=.995}return m}

// Estado visual de cada raia na cena (fase da passada etc.). Sem aleatoriedade.
export function mkSt(lanes){return lanes.map((l,i)=>({pos:0,v:0,ph:i*1.3,done:false,t:0,r50:0,r75:0}))}

export function lenStr(m){if(m<.12)return"focinho";if(m<.3)return"cabeça";if(m<.55)return"½ corpo";const q=Math.round(m/1.1*4)/4,w=Math.floor(q),f=q-w;return(w?w:"")+({0:"",.25:"¼",.5:"½",.75:"¾"}[f]||"")+(q>1?" corpos":" corpo")}

const r3=x=>Math.round(x*1000)/1000;

/**
 * @param {number} seed  semente de 32 bits da prova
 * @param {Array} entries  uma por raia, em ordem de raia:
 *   { lane, s:{vel,est,for,res,lar,foc}, cond, afi, fat, ins:{lar,esf,pos}, handlerBonus, pisoPref, distIdeal }
 * @param {{dist:number, piso:string}} opts
 * @returns {{seed, dist, lanes, finishOrder, times, raw, r50, r75, bumps, timeline}}
 *   finishOrder: índices de `entries` na ordem de chegada
 *   times: tempo oficial (s) de cada um, na ordem de chegada
 *   raw: tempo de simulação de cada entrada (s), pelo índice
 *   timeline: { hz, frames, pos:[[...]], v:[[...]] } posição e velocidade por amostra
 */
export function simulateRace(seed,entries,opts){
  const L=opts.dist,piso=opts.piso,fd=FATOR_DIST[L]??Math.pow(480/L,.35);
  const rng=mulberry32((seed^FLUXO.corrida)>>>0);
  const N=entries.length,h=SIM_DT;
  const st=entries.map(e=>{const m=instrMods(e.ins),T=new Set(e.traits||[]);if(T.has("puxador"))m.start+=.03;if(T.has("folego"))m.drain*=.93;return{pos:0,v:0,e:100,n:0,bump:0,done:false,t:0,r50:0,r75:0,m,T}});
  const order=[],bumps=[],pos=[],vel=[];
  let t=0,step=0,fimEm=null;
  const grava=()=>{pos.push(st.map(s=>r3(s.pos)));vel.push(st.map(s=>r3(s.v)))};
  grava();
  while(t<LIMITE_S){
    t+=h;step++;
    for(let i=0;i<N;i++){
      const s=st[i],e=entries[i],d=e.s,m=s.m;
      if(s.done){s.v=Math.max(0,s.v-h*7);s.pos+=s.v*h;continue}
      let v=17.5+d.vel*.12;
      if(s.pos<60){const f=s.pos/60;v*=.5+f*.5+(d.lar/380+m.start)*(1-f)}
      s.e-=Math.max(.05,(1.32-d.est/95-d.res/240)*m.drain)*.21*s.v*h*fd;
      if(s.e<45)v*=.79+Math.max(0,s.e)/215;
      v*=.86+.14*(e.cond??95)/100;v*=.955+.045*(e.afi??70)/100;v*=1-(e.fat??0)/460;v*=m.speed;
      if(piso==="Pesado")v*=.985+d.for/4000;
      if(piso===e.pisoPref)v*=1.012;
      if(e.distIdeal===L)v*=1.012;
      if(e.handlerBonus)v*=e.handlerBonus;
      if(s.pos>L*.78)v*=1+d.for/2200;
      // características conquistadas
      if(s.T.size){if(s.T.has("chegada")&&s.pos>L*.78)v*=1.018;if(s.T.has("lama")&&piso==="Pesado")v*=1.015;if(s.T.has("podio"))v*=1.004}
      // os dois sorteios por passo acontecem sempre, na mesma ordem, para a sequência não desalinhar
      const ruido=rng(),esbarra=rng();
      s.n+=(ruido-.5)*h*2.2;s.n*=.992;v*=1+s.n*(.075-(d.foc+(s.T.has("frio")?12:0))/1800);
      if(m.rail&&s.bump<=0&&esbarra<.0012){s.bump=.9;bumps.push({t:r3(t),i})}
      if(s.bump>0){s.bump-=h;v*=.83}
      s.v+=(v-s.v)*Math.min(1,h*3.2);s.pos+=s.v*h;
      if(!s.r50&&s.pos>=50)s.r50=st.filter(x=>x.pos>=50&&x!==s).length+1;
      if(!s.r75&&s.pos>=L*.75)s.r75=st.filter(x=>x.pos>=L*.75&&x!==s).length+1;
      if(s.pos>=L){s.done=true;s.t=t-(s.pos-L)/Math.max(1,s.v);order.push(i)}
    }
    if(step%AMOSTRA_A_CADA===0)grava();
    if(order.length===N&&fimEm===null)fimEm=t;
    if(fimEm!==null&&t-fimEm>=DESACELERACAO_S)break;
  }
  // empate no mesmo passo: decide pelo tempo exato e, se igual, pela raia mais baixa
  order.sort((x,y)=>st[x].t-st[y].t||x-y);
  return{
    seed:seed>>>0,dist:L,lanes:entries.map(e=>e.lane),
    finishOrder:order,
    times:order.map(i=>Math.round(st[i].t*1.47*100)/100),
    raw:st.map(s=>s.t),
    r50:st.map(s=>s.r50),r75:st.map(s=>s.r75),
    bumps,
    timeline:{hz:TIMELINE_HZ,frames:pos.length,pos,v:vel},
  };
}

// Posição e velocidade de cada raia num instante t (interpolando a timeline).
export function sampleTimeline(tl,t){
  const f=Math.max(0,t*tl.hz),i0=Math.min(tl.frames-1,Math.floor(f)),i1=Math.min(tl.frames-1,i0+1),a=Math.min(1,f-i0);
  const P0=tl.pos[i0],P1=tl.pos[i1],V0=tl.v[i0],V1=tl.v[i1];
  return{pos:P0.map((p,k)=>p+(P1[k]-p)*a),v:V0.map((v,k)=>v+(V1[k]-v)*a)};
}
