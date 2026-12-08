import { CFG, GRADES, HANDLERS, LANEZ, PLAYERS, STATS, TRAPS } from '../data/constants.js';
import { distIdeal, gi, makeDog, nota, pisoPref, rollRar } from '../game/dogs.js';
import { FLUXO, mulberry32, novaSemente } from './rng.js';
import { S, log, save } from '../game/state.js';
import { animDog, attach3D, buildRaceScene, camTo } from './scene3d.js';
import { lenStr, mkSt, sampleTimeline, simulateRace } from './sim.js';
import { render } from '../ui/app.js';
import { island, setBal, toast, trapBg, trapEl, xShare } from '../ui/feedback.js';
import { PONTOS, ganhaXp, missao, pontua } from '../game/progress.js';
import { ALUGUEL, registrarCorrida } from '../game/career.js';
import { vPrograma } from '../ui/views/programa.js';
import { $, clamp, esc, fmt, pick, ri, rnd } from '../util.js';

export let LIVE=null;

export function clearLive(){LIVE=null}

// Monta o grid da prova a partir da semente: rivais, tratadores, instruções e sorteio dos boxes.
export function prepareRace(r){
  if(r.seed==null)r.seed=novaSemente();
  const g=mulberry32((r.seed^FLUXO.grid)>>>0);
  if(!r.npc){
    const G=GRADES[gi(r.grade)];const band=G.min?G.min+ri(0,7,g):ri(36,44,g);
    r.npc=[];const free=6-r.mine.length;
    for(let i=0;i<free;i++){const d=makeDog(rollRar({Comum:40,Raro:40,"Épico":16,"Lendário":4},g),pick(PLAYERS,g),band+ri(-4,4,g),g);r.npc.push({dog:d,handler:pick(HANDLERS,g)[0],ins:{lar:pick(["Explosiva","Normal","Normal","Segurar"],g),esf:pick(["Normal","Normal","Forçar","Poupar"],g),pos:pick(["Livre","Colar na cerca","Por fora"],g)}})}
    // sorteio dos boxes (Fisher-Yates com a semente)
    const lanes=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=Math.floor(g()*(i+1));[lanes[i],lanes[j]]=[lanes[j],lanes[i]]}
    let k=0;r.mine.forEach(m=>m.lane=lanes[k++]);r.npc.forEach(n=>n.lane=lanes[k++]);
  }
  if(!r.crowd){const L=lanesOf(r);r.crowd=Array(6).fill(0);L.forEach(l=>r.crowd[l.lane]=Math.round(rnd(60,200,g)*(nota(l.dog)/55)**3.2))}
}

// Converte as raias da prova nas entradas puras que a simulação aceita.
export function buildEntries(lanes){
  return lanes.map(l=>({lane:l.lane,s:{...l.dog.s},cond:l.dog.cond,afi:l.dog.afi,fat:l.dog.fat,ins:{...l.ins},handlerBonus:l.handlerBonus,pisoPref:pisoPref(l.dog),distIdeal:distIdeal(l.dog),traits:[...(l.dog.traits||[])]}));
}

// Roda a simulação uma vez e guarda o resultado; a cena só reproduz.
function computeResult(Lv){
  if(Lv.res)return Lv.res;
  if(Lv.lanes.some(l=>l.handlerBonus==null))setBonus(Lv.r,Lv.lanes);
  const res=simulateRace(Lv.r.seed,buildEntries(Lv.lanes),{dist:Lv.r.dist,piso:Lv.r.piso});
  res.raw.forEach((t,i)=>{Lv.st[i].t=t;Lv.st[i].r50=res.r50[i];Lv.st[i].r75=res.r75[i]});
  Lv.res=res;return res;
}

// Pula direto para o fim (corrida sem tela ou saída da transmissão).
function finishFromResult(Lv){
  const res=computeResult(Lv);
  Lv.order=[...res.finishOrder];Lv.st.forEach(s=>s.done=true);res.bumps.forEach(b=>Lv.said["b"+b.i]=1);
}

// Avança a reprodução da timeline em dt segundos.
function applyReplay(Lv,dt){
  const res=Lv.res;Lv.raceT+=dt;
  const smp=sampleTimeline(res.timeline,Lv.raceT);
  Lv.st.forEach((s,i)=>{s.pos=smp.pos[i];s.v=smp.v[i];s.ph+=dt*s.v*.85});
  while(Lv.order.length<res.finishOrder.length){const i=res.finishOrder[Lv.order.length];if(Lv.raceT>=res.raw[i]){Lv.st[i].done=true;Lv.order.push(i)}else break}
  res.bumps.forEach(b=>{if(Lv.raceT>=b.t&&!Lv.said["b"+b.i]){Lv.said["b"+b.i]=1;say(`Esbarrão na cerca! Box ${Lv.lanes[b.i].lane+1} perde terreno.`)}});
}

export function lanesOf(r){const out=[];r.mine.forEach(m=>{const d=S.dogs.find(x=>x.id===m.dogId);if(d)out.push({lane:m.lane,dog:d,mine:true,owner:"você",handler:m.handler,ins:m.ins})});r.npc.forEach(n=>out.push({lane:n.lane,dog:n.dog,mine:false,owner:n.dog.owner,handler:n.handler,ins:n.ins}));return out.sort((a,b)=>a.lane-b.lane)}

export function openLive(raceId){
  const r=S.races.find(x=>x.id===raceId);if(!r)return;
  prepareRace(r);S.open=r.id;S.view="live";render();
}

export function initLive(){
  const r=S.races.find(x=>x.id===S.open);if(!r)return;
  const lanes=lanesOf(r);
  LIVE={r,lanes,phase:r.status==="fim"?"fim":"apresentacao",t:0,speed:1,cam:"tv",focus:0,parade:0,st:mkSt(lanes),order:[],said:{},raceT:0};
  let o=null;
  const ok=attach3D($("#stage"),()=>{o=buildRaceScene(r,lanes);LIVE.o=o;return{scene:o.scene,camera:o.cam,tick:liveTick}});
  if(!ok){LIVE.o=null;const loop=t=>{if(!LIVE||LIVE.o)return;liveTick(1/60);requestAnimationFrame(loop)};requestAnimationFrame(loop)}
  if(LIVE.phase==="fim"&&o){o.dogs.forEach((g,i)=>{g.position.x=r.dist+20+i*1.5})}
  updateOverlay();renderCard();renderAfter();
}

export function setBonus(r,lanes){lanes.forEach(l=>{const m=r.mine.find(x=>x.dogId===l.dog.id);l.handlerBonus=m?m.hb:1.01})}

export function runHeadless(r){prepareRace(r);const lanes=lanesOf(r);setBonus(r,lanes);const keep=LIVE;LIVE={r,lanes,phase:"correndo",st:mkSt(lanes),order:[],said:{},raceT:0,o:null};finishFromResult(LIVE);finishRace();LIVE=keep}

export function finishInBackground(){const Lv=LIVE;if(!Lv||!(Lv.phase==="boxes"||Lv.phase==="correndo"))return;Lv.phase="correndo";Lv.o=null;finishFromResult(Lv);finishRace();const w=Lv.lanes[Lv.order[0]];toast(`Prova das ${Lv.r.hora} encerrada: ${w.dog.nome} venceu`)}

export function headline(txt){const h=$("#headline");if(!h)return;if(!txt){h.classList.add("off");return}h.textContent=txt;h.classList.remove("off")}

export function lowerThird(l,extra){const el=$("#lt");if(!el)return;if(!l){el.classList.add("off");return}
  el.querySelector(".num").textContent=l.lane+1;el.querySelector(".num").style.background=trapBg(l.lane);el.querySelector(".num").style.color=TRAPS[l.lane].fg;
  el.querySelector("small").textContent=extra||("Box "+(l.lane+1)+" · na apresentação");el.querySelector("b").textContent=l.dog.nome;
  el.querySelector("span").textContent=`${l.mine?"Seu galgo":"Dono: "+l.owner} · Tratador: ${l.handler} · ${l.mine?"Nota "+nota(l.dog):"Forma "+l.dog.forma}`;el.classList.remove("off")}

export function say(t){const p=$("#tick");if(p)p.textContent=t}

export function updateOverlay(){
  if(!LIVE)return;const{phase,r}=LIVE;
  if(phase==="apresentacao"){headline("Apresentação");say("Os galgos desfilam antes da largada. Confira o programa e dê seu palpite.")}
  if(phase==="fim"){headline("Resultado");lowerThird(null);say(r.res?r.res.comment:"")}
}

export function liveTick(dt){
  const Lv=LIVE;if(!Lv)return;const o=Lv.o,r=Lv.r,L=r.dist;
  dt*=Lv.speed;Lv.t+=dt;
  if(Lv.phase==="apresentacao"){
    Lv.parade+=dt;const idx=Math.floor(Lv.parade/3.2)%6;
    if(idx!==Lv.focus||!Lv.ltShown){Lv.focus=idx;Lv.ltShown=true;lowerThird(Lv.lanes[idx])}
    if(o){o.dogs.forEach((g,i)=>{const s=Lv.st[i];s.ph+=dt*4;g.position.set(6+i*3.4+Math.sin(Lv.t*.45+i)*.7,0,2.4);g.rotation.y=Math.cos(Lv.t*.45+i)>=0?0:Math.PI;animDog(g,s.ph,.8,true)});
      const g=o.dogs[idx];if(g){const tx=g.position.x,tz=g.position.z;camTo(o.cam,tx+2.3,1.15,tz+3,tx-.1,.65,tz,dt,2.2)}}
    return;
  }
  if(Lv.phase==="boxes"){
    Lv.boxT+=dt;
    if(o){o.dogs.forEach((g,i)=>{g.position.set(-1.1,0,LANEZ(Lv.lanes[i].lane));g.rotation.y=0;animDog(g,Lv.st[i].ph+=dt*2,.2,true)});camTo(o.cam,8,2.4,9,-1,.7,0,dt,3);o.lure.position.x=-40+Lv.boxT*30}
    if(Lv.boxT>1.6&&!Lv.said.go){Lv.said.go=1;headline("Largaram!");say("Os boxes abrem e a lebre passa. Largaram!")}
    if(o&&Lv.boxT>1.6)o.doors.forEach(d=>d.rotation.z=Math.max(-1.45,d.rotation.z-dt*6));
    if(Lv.boxT>1.75){Lv.phase="correndo";Lv.raceT=0;computeResult(Lv)}
    return;
  }
  if(Lv.phase==="correndo"||Lv.phase==="desacelera"){
    computeResult(Lv);applyReplay(Lv,dt);
    const lead=Math.max(...Lv.st.map(s=>s.pos));
    if(o){
      o.dogs.forEach((g,i)=>{const s=Lv.st[i];g.position.x=s.pos-1.1;const amp=clamp(s.v/22,.15,1);animDog(g,s.ph,amp,s.v<8)});
      if(o.doors)o.doors.forEach(d=>d.rotation.z=Math.max(-1.45,d.rotation.z-dt*6));
      o.lure.position.x=Math.max(o.lure.position.x+dt*12,lead+7);
      const top=[...Lv.st].sort((a,b)=>b.pos-a.pos).slice(0,3);const fx=top.reduce((a,s)=>a+s.pos,0)/3;
      o.sun.position.set(fx+20,40,25);o.sun.target.position.set(fx,0,0);
      if(Lv.cam==="tv"){if(lead>L-28&&Lv.phase==="correndo")camTo(o.cam,L+2.5,2.1,8.5,L-3,.6,0,dt,3);else camTo(o.cam,fx-4,3.6,14.5,fx+1.5,.5,-.6,dt,4)}
      else if(Lv.cam==="aerea")camTo(o.cam,fx-13,9.5,7,fx+5,0,0,dt,3);
      else camTo(o.cam,fx-6.5,1.15,-5.3,fx+4,.55,.8,dt,4);
    }
    commentary(lead);
    if(Lv.phase==="correndo"&&Lv.order.length===6){Lv.phase="desacelera";Lv.endT=0;finishRace()}
    if(Lv.phase==="desacelera"){Lv.endT+=dt;if(Lv.endT>3.5){Lv.phase="fim";updateOverlay()}}
    if(Math.floor(Lv.t*5)!==Lv.lastCard){Lv.lastCard=Math.floor(Lv.t*5);renderPositions(lead)}
    return;
  }
  if(Lv.phase==="fim"&&o){o.dogs.forEach((g,i)=>{animDog(g,Lv.st[i].ph+=dt*1.5,.12,true)});const fx=L+24;camTo(o.cam,fx-4,2.6,11,fx+4,.6,0,dt,1.5)}
}

export function commentary(lead){
  const Lv=LIVE,L=Lv.r.dist;const ord=[...Lv.st.keys()].sort((a,b)=>Lv.st[b].pos-Lv.st[a].pos);const n=i=>`${Lv.lanes[i].dog.nome} (box ${Lv.lanes[i].lane+1})`;
  if(lead>45&&!Lv.said.s){Lv.said.s=1;headline(null);say(`${n(ord[0])} sai melhor dos boxes, ${n(ord[1])} logo atrás.`)}
  if(lead>L*.5&&!Lv.said.m){Lv.said.m=1;say(`Metade da prova: ${n(ord[0])} na frente, ${n(ord[1])} em segundo e ${n(ord[2])} vem em terceiro.`)}
  if(lead>L*.78&&!Lv.said.f){Lv.said.f=1;headline("Reta final");say(`Entrando na reta final! ${n(ord[0])} segura, ${n(ord[1])} vem forte!`)}
  if(Lv.order.length&&!Lv.said.w){Lv.said.w=1;say(`${n(Lv.order[0])} vence!`)}
}

export function finishRace(){
  const Lv=LIVE,r=Lv.r,lanes=Lv.lanes,ord=Lv.order;
  const times=ord.map(i=>Lv.st[i].t*1.47);
  const am=!!r.amistoso;const pot=am?0:r.fee*6,rake=pot*CFG.rakeCorrida,liq=pot-rake;S.plat.corrida+=rake;S.premios+=liq;
  // prêmio de galgo alugado: parte vai para o dono
  const pagar=(d,v,txt)=>{if(d.aluguel){const dono=Math.round(v*d.aluguel.parte);log("Prêmio",`${txt} (alugado de ${d.aluguel.dono}, ${Math.round(d.aluguel.parte*100)}% para o dono)`,v-dono);return v-dono}log("Prêmio",txt,v);return v};
  const msgs=[];const w=lanes[ord[0]],s2=lanes[ord[1]];
  lanes.forEach((l,i)=>{const p=ord.indexOf(i)+1;const st=Lv.st[i];
    let c=st.r50<=2?"Largou bem":st.r50>=5?"Largada lenta":"Largada regular";
    c+=st.r75>p?", cresceu no final":st.r75<p?", cansou no fim":", manteve a posição";
    if(Lv.said["b"+i])c+=", esbarrou na cerca";
    l.dog.corr=(l.dog.corr||0)+1;if(p===1)l.dog.vit=(l.dog.vit||0)+1;
    l.dog.forma=(p+"-"+(l.dog.forma||"")).split("-").slice(0,3).join("-");
    if(l.mine&&am){const d=l.dog;d.fat=clamp(d.fat+6,0,100);d.hist.unshift({dia:S.dia,pista:r.pista,dist:r.dist,grade:"Amistoso",piso:r.piso,pos:p,tempo:times[p-1].toFixed(2),coment:c});d.hist=d.hist.slice(0,30);msgs.push(`${d.nome} chegou em ${p}º no amistoso.`);msgs.push(...registrarCorrida(d,{oficial:false,pos:p,grade:r.grade,piso:r.piso,dist:r.dist,r50:st.r50,r75:st.r75}));return}
    if(l.mine){const d=l.dog;d.hoje++;d.fat=clamp(d.fat+ri(22,32)*(l.ins.esf==="Forçar"?1.25:l.ins.esf==="Poupar"?.75:1),0,100);d.afi=clamp(d.afi+(p<=3?4:2),0,100);d.cond=clamp(d.cond-ri(3,7),40,100);
      d.hist.unshift({dia:S.dia,pista:r.pista,dist:r.dist,grade:r.grade,piso:r.piso,pos:p,tempo:times[p-1].toFixed(2),coment:c});d.hist=d.hist.slice(0,30);
      if(p===1){const v=pagar(d,liq*CFG.premio1,`1º lugar · ${r.grade} ${r.dist}m · ${d.nome}`);msgs.push(`${d.nome} venceu! Prêmio de <b>${fmt(v)} CR</b>${d.aluguel?" (sua parte do aluguel)":""}.`)}
      else if(p===2){const v=pagar(d,liq*CFG.premio2,`2º lugar · ${r.grade} ${r.dist}m · ${d.nome}`);msgs.push(`${d.nome} chegou em 2º. Prêmio de <b>${fmt(v)} CR</b>${d.aluguel?" (sua parte do aluguel)":""}.`)}
      else msgs.push(`${d.nome} chegou em ${p}º lugar.`);
      msgs.push(...registrarCorrida(d,{oficial:true,pos:p,grade:r.grade,piso:r.piso,dist:r.dist,r50:st.r50,r75:st.r75}));
      if(d.aluguel){d.aluguel.restam--;if(d.aluguel.restam<=0){d._devolver=true;msgs.push(`${d.nome} completou o aluguel e volta para ${d.aluguel.dono}.`)}else msgs.push(`Restam ${d.aluguel.restam} corridas do aluguel de ${d.nome}.`)}}});
  // seus galgos: missão, XP e pontos do ranking da semana
  lanes.forEach((l,i)=>{if(!l.mine||am)return;const p=ord.indexOf(i)+1;missao("corrida");ganhaXp(15+(p===1?20:p<=3?8:0));const pts=PONTOS[p]||0;if(pts){pontua(pts);msgs.push(`${l.dog.nome} somou <b>+${pts} pontos</b> no ranking da semana.`)}});
  // palpite grátis: só vale pontos de ranking
  if(r.palpite!=null&&!am){const pp=ord.map(i=>lanes[i].lane).indexOf(r.palpite)+1;
    if(pp===1){pontua(PONTOS.palpiteVencedor);ganhaXp(10);msgs.push(`Palpite certo no box ${r.palpite+1}: <b>+${PONTOS.palpiteVencedor} pontos</b> no ranking.`)}
    else if(pp<=3){pontua(PONTOS.palpitePodio);msgs.push(`Seu palpite (box ${r.palpite+1}) chegou em ${pp}º, no pódio: <b>+${PONTOS.palpitePodio} pontos</b>.`)}
    else msgs.push(`Seu palpite no box ${r.palpite+1} chegou em ${pp}º.`)}
  r.res={seed:r.seed,order:ord.map(i=>lanes[i].lane),times:times.map(t=>t.toFixed(2)),margins:ord.map((i,k)=>k?lenStr((Lv.st[i].t-Lv.st[ord[k-1]].t)*(r.dist/Lv.st[i].t)):""),comment:`${w.dog.nome} vence em ${times[0].toFixed(2)}s, ${lenStr((Lv.st[ord[1]].t-Lv.st[ord[0]].t)*(r.dist/Lv.st[ord[1]].t))} à frente de ${s2.dog.nome}.`,msgs,dogs:lanes.map(l=>({lane:l.lane,dog:JSON.parse(JSON.stringify(l.dog)),mine:l.mine,owner:l.owner}))};
  r.status="fim";S.dogs=S.dogs.filter(d=>!d._devolver);save();
  setBal();
  renderCard();renderAfter();headline(`Box ${w.lane+1} vence`);if(S.view==="live")island(`<b>Box ${w.lane+1} vence</b><small>${esc(w.dog.nome)} · ${times[0].toFixed(2)}s</small>${trapEl(w.lane)}`,6000);
}

export function vLive(){
  const r=S.races.find(x=>x.id===S.open);if(!r){S.view="programa";return vPrograma()}
  const prize=r.fee*6*(1-CFG.rakeCorrida)*CFG.premio1;
  return`<div class="racebar"><div><div class="eyebrow">${r.status==="fim"?"Encerrada":"Ao vivo"} · Noite ${S.dia} · ${r.hora}</div><h1 class="h-serif h-l">${r.pista} · ${r.amistoso?"Amistoso":"Prova "+r.grade}</h1></div>
  <div class="tiles"><div class="tile"><span>Distância</span><b>${r.dist} m</b></div><div class="tile"><span>Piso</span><b>${r.piso}</b></div><div class="tile"><span>Prêmio 1º</span><b>${r.amistoso?"Sem prêmio":fmt(prize)}</b></div><div class="tile"><span>Corredores</span><b>6 de 6</b></div></div></div>
  <div class="livegrid"><div style="min-width:0"><div class="stage" id="stage"><div class="ovl"><div class="headline off" id="headline"></div><div class="posStrip" id="posStrip" hidden></div><div class="distLeft" id="distLeft" hidden></div>
    <div class="lt off" id="lt"><div class="num"></div><div class="body"><small></small><b></b><span></span></div></div></div></div>
    <div class="ticker"><span class="eyebrow">Narração</span><p id="tick"></p></div>
    <div class="ctrls" id="ctrls">${r.status==="fim"?"":`<button class="btn gold" data-act="largar">Levar aos boxes e largar</button>`}
      <span class="seg" role="group" aria-label="Câmera"><button data-cam="tv" aria-pressed="true">TV</button><button data-cam="aerea" aria-pressed="false">Aérea</button><button data-cam="lado" aria-pressed="false">Pista</button></span>
      <span class="seg" role="group" aria-label="Velocidade"><button data-spd="1" aria-pressed="true">1x</button><button data-spd="2" aria-pressed="false">2x</button><button data-spd="4" aria-pressed="false">4x</button></span>
      <button class="btn ghost sm" data-nav="programa" style="margin-left:auto">Voltar ao programa</button></div>
    <div id="after" style="margin-top:14px"></div></div>
  <aside class="card" id="racecard"></aside></div>`;
}

export function renderCard(){
  const el=$("#racecard");if(!el||!LIVE)return;const r=LIVE.r;const pre=LIVE.phase==="apresentacao";const fim=r.status==="fim";
  const tot=(r.crowd||[]).reduce((a,b)=>a+b,0)||1;
  const rows=LIVE.lanes.map(l=>{const meu=r.palpite===l.lane;
    const right=fim?`${meu?'<span class="chip gold">Palpite</span>':""}<span class="pos">${r.res.order.indexOf(l.lane)+1}º</span>`
      :`<span class="odd" title="Palpites da torcida">${Math.round((r.crowd?r.crowd[l.lane]:0)/tot*100)}%</span>${pre?`<button class="btn sm${meu?" on":""}" data-palpite="${l.lane}" aria-pressed="${meu}">${meu?"Seu palpite":"Palpitar"}</button>`:meu?'<span class="chip gold">Palpite</span>':""}`;
    return`<div class="rc-row ${l.mine?"me":""}">${trapEl(l.lane)}<div style="min-width:0"><div class="rc-name">${esc(l.dog.nome)}</div><div class="rc-sub">${l.mine?"Seu galgo":esc(l.owner)} · ${esc(l.handler)}</div></div><div class="rc-r">${right}</div></div>`}).join("");
  el.innerHTML=`<div class="rc-head"><h3 style="margin:0">Programa da prova</h3><span class="chip ${fim?"":pre?"ok":"bad"}">${fim?"Resultado":pre?"Palpites abertos":"Palpites fechados"}</span></div>
  ${fim?"":'<p class="rc-note">Percentual = palpites da torcida em cada box.</p>'}${rows}
  ${pre?`<div class="betbox"><div class="eyebrow">Palpite grátis</div><p class="lead" style="margin:0">${r.palpite!=null?`Seu palpite: box ${r.palpite+1}. Toque em outro box para trocar.`:"Escolha quem vence. Não custa nada."}</p>
  <p class="lead" style="margin:0;font-size:12.5px">Acertou o vencedor: +${PONTOS.palpiteVencedor} pontos no ranking da semana. Acertou o pódio: +${PONTOS.palpitePodio}.</p></div>`:""}`;
}

export function renderPositions(lead){
  if(!LIVE)return;const ps=$("#posStrip"),dl=$("#distLeft");const ord=[...LIVE.st.keys()].sort((a,b)=>LIVE.st[b].pos-LIVE.st[a].pos);
  if(ps){ps.hidden=false;ps.innerHTML=ord.map(i=>trapEl(LIVE.lanes[i].lane)).join("")}
  if(dl){dl.hidden=false;dl.textContent=lead<LIVE.r.dist?`Faltam ${Math.max(0,Math.ceil(LIVE.r.dist-lead))} m`:"Chegada"}
  if(LIVE.phase==="correndo")island(`<span class="lv"></span><b>AO VIVO</b><small>${LIVE.r.hora} · ${lead<LIVE.r.dist?"faltam "+Math.max(0,Math.ceil(LIVE.r.dist-lead))+" m":"chegada"}</small><span class="isl-traps">${ord.slice(0,3).map(i=>trapEl(LIVE.lanes[i].lane)).join("")}</span>`);
  const lt=$("#lt");if(lt&&!lt.classList.contains("off"))lowerThird(null);
}

export function renderAfter(){
  const el=$("#after");if(!el||!LIVE)return;const r=LIVE.r;if(!r.res){el.innerHTML="";return}
  const byLane={};r.res.dogs.forEach(x=>byLane[x.lane]=x);
  el.innerHTML=`<div class="card"><div class="eyebrow">Resultado oficial</div><h2 class="h-serif h-m" style="margin:4px 0 12px">${esc(r.res.comment)}</h2><div class="share-row">${(()=>{const wl=r.res.order[0],w=byLane[wl];const mine=r.res.dogs.find(x=>x.mine);const t=w&&w.mine?`Meu galgo ${w.dog.nome} venceu a prova ${r.grade} de ${r.dist} m na Pista dos Galgos em ${r.res.times[0]}s`:mine?`${mine.dog.nome} chegou em ${r.res.order.indexOf(mine.lane)+1}º na prova ${r.grade} da Pista dos Galgos. A revanche vem na próxima noite.`:`Assisti ${w?w.dog.nome:"o box "+(wl+1)} vencer em ${r.res.times[0]}s na Pista dos Galgos, corrida de galgos em 3D no navegador.`;return xShare(t)})()}</div>
  <div class="res" style="margin-bottom:14px">${r.res.msgs.map(m=>`<div class="callout">${m}</div>`).join("")}</div>
  <div class="tw"><table class="t"><thead><tr><th>Ch.</th><th>Box</th><th>Galgo</th><th>Dono</th><th>Tempo</th><th>Dif.</th>${STATS.map(([,f])=>`<th>${f.slice(0,3)}</th>`).join("")}<th>Nota</th><th></th></tr></thead><tbody>
  ${r.res.order.map((ln,k)=>{const x=byLane[ln];return`<tr><td class="n"><b>${k+1}º</b></td><td>${trapEl(ln)}</td><td class="h-serif" style="font-size:15px">${esc(x.dog.nome)}</td><td>${x.mine?"você":esc(x.owner)}</td><td class="n">${r.res.times[k]}s</td><td>${r.res.margins[k]}</td>${STATS.map(([s])=>`<td class="n">${x.dog.s[s]}</td>`).join("")}<td class="n"><b>${nota(x.dog)}</b></td><td>${!x.mine&&x.owner!=="você"?`<button class="btn sm" data-oferta="${ln}">Fazer oferta</button>`:""}</td></tr>`}).join("")}</tbody></table></div>
  <p class="lead" style="font-size:12px">Os atributos dos rivais só aparecem depois da chegada.</p></div>`;
  const c=$("#ctrls .btn.gold");if(c)c.remove();
}
