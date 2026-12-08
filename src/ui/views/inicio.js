import { COATS, TRAPS } from '../../data/constants.js';
import { greyhoundFrames } from '../../race/greyhound.js';
import { capacidade, grade, nota, tier } from '../../game/dogs.js';
import { S } from '../../game/state.js';
import { trapEl } from '../feedback.js';
import { dogMeters } from './canil.js';
import { $, esc, fmt } from '../../util.js';
import { MISSOES, nivel, ranking } from '../../game/progress.js';
import { ico } from '../feedback.js';

export function vInicio(){
  const OF=S.races.filter(r=>!r.amistoso);const next=OF.find(r=>r.status!=="fim");const best=[...S.dogs].sort((a,b)=>nota(b)-nota(a))[0];const vit=S.dogs.reduce((a,d)=>a+(d.vit||0),0);
  const items=OF.map(r=>`<span class="mq-i"><b>${r.hora}</b>${esc(r.pista)} · ${r.grade} · ${r.dist} m${r.res?` · <em>vence o box ${r.res.order[0]+1}</em>`:` · piso ${r.piso.toLowerCase()}`}</span>`).join("");
  const steps=[["pacotes","Abra um pacote","Cada pacote sorteia galgos com raridade e seis atributos.","pacotes"],["canil","Treine e cuide","Ração, treino por atributo e descanso entre as noites.","canil"],["programa","Inscreva na prova","Escolha a grade, o tratador e as instruções de largada.","programa"],["live","Assista em 3D","Câmera de TV, narração e resultado com tempos.","programa"]];
  return`<section class="hero"><canvas id="heroRun" aria-hidden="true"></canvas><div class="hero-in"><div class="hero-copy"><div class="eyebrow">Noite ${S.dia} · ${OF.length} provas no programa</div><h1 class="hero-h">Pista dos Galgos</h1><p class="lead">Corridas de galgos virtuais em 3D. Monte seu canil, treine cada galgo e dispute as provas da noite. Demo com créditos fictícios, sem dinheiro real.</p><div class="row" style="margin-top:18px"><button class="btn gold" data-nav="programa">Ver programa da noite</button><button class="btn ghost" data-nav="pacotes">Abrir um pacote</button></div></div>
  ${next?`<aside class="hero-next"><div class="eyebrow">Próxima prova</div><div class="hn-time">${next.hora}</div><div class="h-serif h-m">${esc(next.pista)}</div><p class="lead" style="margin:2px 0 10px">Grade ${next.grade} · ${next.dist} m · piso ${next.piso.toLowerCase()}</p><div class="hn-traps">${[0,1,2,3,4,5].map(trapEl).join("")}</div><div class="row" style="margin-top:12px"><button class="btn gold sm" data-live="${next.id}">Assistir e palpitar</button><button class="btn sm" data-nav="programa">Inscrever galgo</button></div></aside>`:`<aside class="hero-next"><div class="eyebrow">Noite encerrada</div><p class="lead">Todas as provas já correram.</p><button class="btn gold sm" data-act="novodia" style="margin-top:10px">Começar a próxima noite</button></aside>`}</div></section>
  <section class="home-sec"><div class="sect" style="margin-bottom:12px"><div><h2 class="h-serif h-l">Programa da noite</h2><p class="lead">${OF.filter(r=>r.status!=="fim").length} provas abertas · primeira largada às ${OF[0].hora}</p></div><div class="push"><button class="btn" data-nav="programa">Programa completo</button></div></div>
  <div class="board">${OF.map(r=>`<button class="b-row" data-live="${r.id}"><span class="b-h">${r.hora}</span><span class="b-p">${esc(r.pista)}<small>piso ${r.piso.toLowerCase()}</small></span><span class="b-g">${r.grade}</span><span class="b-d">${r.dist} m</span><span class="b-s">${r.res?`${trapEl(r.res.order[0])}<em>venceu</em>`:r.mine.length?'<em class="b-me">seu galgo corre</em>':'<em>aberta</em>'}</span></button>`).join("")}</div></section>
  <section class="home-sec trio">${missoesCard()}${rankingCard()}
  ${best?`<div class="card dogcard" data-open="${best.id}" tabindex="0"><h3>Seu melhor galgo</h3><div class="dc-top" data-tier="${tier(best)}"><canvas data-thumb="${best.coat}" width="100" height="64"></canvas><div style="min-width:0"><div class="dc-name">${esc(best.nome)}</div><div class="dc-sub"><span class="r-${best.rar}">${best.rar}</span> · grade ${grade(best).g}</div></div><div class="dc-n"><b>${nota(best)}</b><span>nota</span></div></div>${dogMeters(best)}</div>`:`<div class="card"><h3>Seu melhor galgo</h3><p class="lead">Você ainda não tem galgos. Abra um pacote para começar.</p></div>`}</section>`;
}

export let HERO=0;

export function stopHero(){cancelAnimationFrame(HERO);HERO=0}

export function heroDog(x,px,py,coat,ph,sc,lane){
  x.save();x.translate(px,py);x.scale(sc,sc);x.lineCap="round";
  x.fillStyle="rgba(40,22,5,.28)";x.beginPath();x.ellipse(0,13,19,3,0,0,7);x.fill();
  x.strokeStyle=coat.c;x.fillStyle=coat.c;const s=Math.sin(ph),by=-Math.abs(Math.cos(ph))*1.6;
  x.lineWidth=2.5;
  [[9,s],[12,-s]].forEach(([lx,k])=>{x.beginPath();x.moveTo(lx,1+by);x.lineTo(lx+k*8,7);x.lineTo(lx+k*10+3,12);x.stroke()});
  [[-11,-s],[-8,s]].forEach(([lx,k])=>{x.beginPath();x.moveTo(lx,1+by);x.lineTo(lx+k*7,7);x.lineTo(lx+k*5-3,12);x.stroke()});
  x.beginPath();x.moveTo(-15,-1+by);x.quadraticCurveTo(-24,2,-29,s*2.5);x.stroke();
  x.beginPath();x.ellipse(0,-1+by,15.5,5.4,0,0,7);x.fill();x.beginPath();x.ellipse(7,by,8,6.2,.2,0,7);x.fill();
  if(coat.s){x.fillStyle=coat.s;for(let i=-12;i<12;i+=4)x.fillRect(i,-5+by,1.5,8);x.fillStyle=coat.c}
  x.lineWidth=4.2;x.beginPath();x.moveTo(11,-3+by);x.lineTo(17,-9+by);x.stroke();
  x.beginPath();x.ellipse(20.5,-10+by,5.2,3.2,.1,0,7);x.fill();x.lineWidth=2.7;x.beginPath();x.moveTo(23,-10+by);x.lineTo(29.5,-8.6+by);x.stroke();
  x.lineWidth=2;x.beginPath();x.moveTo(17.5,-12+by);x.lineTo(14,-14.5+by);x.stroke();
  const t=TRAPS[lane];if(t.bg==="stripe"){for(let i=0;i<4;i++){x.fillStyle=i%2?"#f2f2f2":"#111";x.fillRect(-8,-6.6+by+i*2.4,15,2.4)}}else{x.fillStyle=t.bg;x.fillRect(-8,-6.6+by,15,9.6)}
  x.fillStyle=t.fg;x.font="bold 7.5px JetBrains Mono, monospace";x.textAlign="center";x.textBaseline="middle";x.fillText(lane+1,-.5,-1.8+by);
  x.restore();
}

let FRAMES=null;
function heroFrames(R){if(FRAMES!==null)return;FRAMES=false;try{const f=R.map(r=>greyhoundFrames(COATS.indexOf(r.coat),r.lane,12,{w:220,h:140}));FRAMES=f.every(Boolean)?f:false}catch(e){FRAMES=false}}
export function startHero(){
  cancelAnimationFrame(HERO);const c=$("#heroRun");if(!c)return;const dpr=Math.min(2,devicePixelRatio||1);
  const red=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R=[0,1,2,3,4,5].map(i=>({lane:i,b:.48+((i*37)%6)/6*.36,f:.25+((i*13)%5)*.07,o:i*1.7,ph:i,coat:COATS[(i*2+S.dia)%COATS.length]}));
  heroFrames(R);
  let last=performance.now(),off=0;
  const frame=t=>{
    if(!c.isConnected){HERO=0;return}
    const w=c.clientWidth,h=c.clientHeight;if(!w||!h){HERO=requestAnimationFrame(frame);return}
    if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}
    const x=c.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;off+=dt*(red?0:260);
    let g=x.createLinearGradient(0,0,0,h*.6);g.addColorStop(0,"#0b0d10");g.addColorStop(1,"#1e2530");x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let i=0;i<5;i++){const fx=((i+.5)*w/5-off*.15)%(w+200);const X=fx<-100?fx+w+200:fx;const rg=x.createRadialGradient(X,h*.05,0,X,h*.05,h*.55);rg.addColorStop(0,"rgba(255,236,190,.42)");rg.addColorStop(1,"rgba(255,236,190,0)");x.fillStyle=rg;x.fillRect(0,0,w,h);x.fillStyle="#fff6dc";x.fillRect(X-14,h*.04,28,6)}
    const sy=h*.27,sh=h*.25;x.fillStyle="#121417";x.fillRect(0,sy,w,sh);
    const co=(off*.35)%6;for(let r=0;r<5;r++)for(let i=-1;i<w/6+1;i++){const k=i+Math.floor(off*.35/6);const q=Math.sin(k*12.9898+r*78.233)*43758.5453;const f=q-Math.floor(q);x.fillStyle=`hsla(${(f*360)|0},55%,${35+f*35}%,.6)`;x.fillRect(i*6-co+(r%2)*3,sy+6+r*sh/5.6,3.2,3.6)}
    x.fillStyle="#22262c";x.fillRect(0,sy+sh,w,h*.03);
    const ty=h*.55;let sg=x.createLinearGradient(0,ty,0,h);sg.addColorStop(0,"#b98f5c");sg.addColorStop(1,"#d4ab76");x.fillStyle=sg;x.fillRect(0,ty,w,h-ty);
    x.strokeStyle="rgba(110,75,35,.25)";x.lineWidth=1;for(let i=1;i<6;i++){x.beginPath();x.moveTo(0,ty+i*(h-ty)/6);x.lineTo(w,ty+i*(h-ty)/6);x.stroke()}
    x.fillStyle="#f4f6fa";x.fillRect(0,ty-14,w,2.5);x.fillRect(0,ty-6,w,2);const po=off%46;for(let px=-po;px<w;px+=46)x.fillRect(px,ty-15,2.5,16);
    R.forEach(r=>{const y=ty+12+r.lane*(h-ty-24)/6;const sc=Math.max(.9,h/230)*(.82+r.lane*.05);const px=(r.b+Math.sin(t/1000*r.f+r.o)*.09)*w;r.ph+=dt*(red?0:17);
      const fr=FRAMES&&FRAMES[r.lane];if(fr){const n=fr.length,k=((Math.floor((r.ph/(Math.PI*2))*n)%n)+n)%n,W=118*sc,H=W*fr[0].height/fr[0].width;x.drawImage(fr[k],px-W*.5,y-H*.78,W,H)}else heroDog(x,px,y,r.coat,r.ph,sc,r.lane)});
    if(!red)HERO=requestAnimationFrame(frame)};
  HERO=requestAnimationFrame(frame);
}

function missoesCard(){
  const lv=nivel();
  return`<div class="card"><div class="rc-head"><h3 style="margin:0">Missões da noite</h3><span class="chip gold" title="Dias seguidos jogando">${S.streak.count} ${S.streak.count===1?"dia":"dias"} seguidos</span></div>
  ${MISSOES.map(m=>{const p=Math.min(m.meta,S.miss.prog[m.id]||0),feita=p>=m.meta,pago=S.miss.pago[m.id];
    return`<div class="ms-row${pago?" pago":""}"><span class="ms-i">${ico(m.ic,20)}</span><div style="min-width:0"><b>${m.nome}</b><span>+${m.cr} CR · +${m.xp} XP</span></div>${pago?'<span class="chip ok">Resgatada</span>':feita?`<button class="btn gold sm" data-act="resgatar" data-m="${m.id}">Resgatar</button>`:`<span class="chip">${p}/${m.meta}</span>`}</div>`}).join("")}
  <div class="lvl"><span>Nível ${lv.n}</span><div class="track"><i style="width:${Math.round(lv.rest/lv.need*100)}%"></i></div><small>${lv.rest}/${lv.need} XP</small></div></div>`;
}
function rankingCard(){
  const L=ranking(),me=L.findIndex(x=>x.voce);
  const row=(x,i)=>`<div class="rk-row${x.voce?" me":""}"><span class="rk-p">${i+1}</span><span class="rk-n">${esc(x.nome)}</span><b>${x.pts}</b></div>`;
  return`<div class="card"><div class="rc-head"><h3 style="margin:0">Ranking da semana</h3><button class="btn ghost sm" data-nav="kennel">Seu perfil</button></div>
  ${L.slice(0,10).map(row).join("")}${me>=10?`<div class="rk-gap">…</div>${row(L[me],me)}`:""}
  <p class="rc-note" style="margin-top:10px">Pontos por chegada (10/6/4) e palpites certos. Zera toda segunda. Rivais simulados até abrir o modo comunidade.</p></div>`;
}
