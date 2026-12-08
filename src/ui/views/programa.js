import { CFG, HANDLERS } from '../../data/constants.js';
import { distIdeal, entryOf, gi, grade, nota, pisoPref } from '../../game/dogs.js';
import { S } from '../../game/state.js';
import { ENERGIA, podeAmistoso } from '../../game/career.js';
import { esc, fmt } from '../../util.js';

export let ENTRY={race:null,dog:null,handler:0,ins:{lar:"Normal",esf:"Normal",pos:"Livre"}};

export function handlersFor(r){const seed=r.id;const hs=[0,1,2].map(k=>HANDLERS[(seed+k*2)%HANDLERS.length]);return[{n:"Você conduz",d:"Sem custo, sem bônus",fee:0,b:1},{n:hs[0][0],d:hs[0][1],fee:Math.round(r.fee*.5/5)*5,b:1.012},{n:hs[1][0],d:hs[1][1],fee:Math.round(r.fee*.9/5)*5,b:1.022}]}

export function vPrograma(){
  const proxId=(S.races.find(x=>x.status!=="fim"&&!x.amistoso)||{}).id;
  return`<div class="sect"><div><div class="eyebrow">Noite ${S.dia} · ${S.races.length} provas</div><h1 class="h-serif h-l">Programa de corridas</h1><p class="lead">Cada prova tem seis boxes. A inscrição forma o prêmio: a pista retém ${CFG.rakeCorrida*100}% de taxa e o restante vai para o 1º (${CFG.premio1*100}%) e o 2º (${CFG.premio2*100}%).</p></div><div class="push"><button class="btn" data-act="novodia">Encerrar a noite</button></div></div>
  ${amistosos()}<h2 class="h-serif h-m" style="margin:22px 0 10px">Provas oficiais</h2><div class="card" style="padding:0">${S.races.filter(r=>!r.amistoso).map(r=>{const prize=r.fee*6*(1-CFG.rakeCorrida)*CFG.premio1;const mine=r.mine.length;const open=ENTRY.race===r.id;
    return`<div class="raceRow"><div class="hr">${r.hora}</div><div style="min-width:0"><div class="nm">Prova ${r.grade} · ${r.dist} m</div><div class="ds">${r.pista} · piso ${r.piso}${mine?` · <span style="color:var(--gold)">${mine} galgo seu inscrito</span>`:""}</div>${!mine&&!r.npc&&r.status!=="fim"&&eligFor(r).length?`<span class="chip ok" style="margin-top:5px">Seu galgo pode correr</span>`:""}</div>
    <div class="k"><span>Inscrição</span><b>${r.fee}</b></div><div class="k"><span>Prêmio 1º</span><b>${fmt(prize)}</b></div><div class="k"><span>Status</span><b style="font-size:12px">${r.status==="fim"?"Encerrada":"Aberta"}</b></div>
    <div class="acts">${r.status==="fim"?`<button class="btn sm" data-live="${r.id}">Ver resultado</button>`:`<button class="btn sm" data-entry="${r.id}">${open?"Fechar":"Inscrever"}</button><button class="btn sm${r.id===proxId?" gold":""}" data-live="${r.id}">Assistir e palpitar</button>`}</div></div>${open?entryPanel(r):""}`}).join("")}</div>`;
}

export function eligFor(r){const gIdx=gi(r.grade);return S.dogs.filter(d=>Math.abs(gi(grade(d).g)-gIdx)<=1&&d.fat<=CFG.fadigaMax&&(d.en??100)>=50&&!d.emprestado&&!entryOf(d))}

export function entryPanel(r){
  const elig=eligFor(r);
  if(r.npc)return`<div class="entry"><p class="lead">Os boxes desta prova já foram sorteados. Escolha outra prova para inscrever.</p></div>`;
  if(r.mine.length>=2)return`<div class="entry"><p class="lead">Máximo de 2 galgos seus por prova.</p></div>`;
  if(!elig.length)return`<div class="entry"><p class="lead">Nenhum galgo seu pode correr esta prova agora. Ele precisa estar na grade ${r.grade} ou vizinha, com fadiga até ${CFG.fadigaMax} e pelo menos 50 de energia. Sem energia, ele ainda pode correr amistosos.</p></div>`;
  if(!elig.some(d=>d.id===ENTRY.dog))ENTRY.dog=elig[0].id;
  const hs=handlersFor(r);const h=hs[ENTRY.handler];const tot=r.fee+h.fee;
  const sel=(k,opts,lab)=>`<label class="f" for="ins-${k}">${lab}<select id="ins-${k}" data-ins="${k}">${opts.map(o=>`<option ${ENTRY.ins[k]===o?"selected":""}>${o}</option>`).join("")}</select></label>`;
  return`<div class="entry"><div><div class="eyebrow">1 · Galgo</div><div class="picks" style="margin-top:8px">${elig.map(d=>`<button class="pick" data-pdog="${d.id}" aria-pressed="${ENTRY.dog===d.id}"><b>${esc(d.nome)}</b><small>Nota ${nota(d)} · grade ${grade(d).g} · fadiga ${Math.round(d.fat)}</small><small>Gosta de ${distIdeal(d)} m e piso ${pisoPref(d).toLowerCase()}</small></button>`).join("")}</div></div>
  <div><div class="eyebrow">2 · Tratador</div><div class="picks" style="margin-top:8px">${hs.map((x,i)=>`<button class="pick" data-phand="${i}" aria-pressed="${ENTRY.handler===i}"><b>${x.n}</b><small>${x.d}</small><span class="fee">${x.fee?x.fee+" CR":"Grátis"}</span></button>`).join("")}</div></div>
  <div><div class="eyebrow">3 · Instruções de prova</div><div class="row" style="margin-top:8px">${sel("lar",["Explosiva","Normal","Segurar"],"Largada")}${sel("esf",["Forçar","Normal","Poupar"],"Esforço")}${sel("pos",["Colar na cerca","Livre","Por fora"],"Posição")}</div></div>
  <div class="row" style="justify-content:space-between;align-items:center"><span class="lead" style="margin:0">Inscrição ${r.fee} CR${h.fee?` + tratador ${h.fee} CR`:""} = <b style="color:var(--ink)">${tot} CR</b></span><button class="btn gold" data-act="inscrever" data-id="${r.id}">Confirmar inscrição</button></div></div>`;
}

// amistosos: provas de treino sem prêmio e sem ranking, gastam pouca energia e dão um pouco de XP
function amistosos(){
  const dogs=S.dogs.filter(d=>!d.emprestado&&!entryOf(d));
  return`<div class="card am-box"><div class="rc-head"><h3 style="margin:0">Provas amistosas</h3><span class="chip">Sem prêmio · sem ranking</span></div>
  <p class="lead" style="margin:0 0 10px">Para quando a energia acabou ou para testar instruções. Gasta ${ENERGIA.amistoso} de energia e dá um pouco de XP ao galgo.</p>
  ${dogs.length?`<div class="am-list">${dogs.map(d=>`<div class="am-row"><canvas data-thumb="${d.coat}" width="60" height="40"></canvas><div style="min-width:0"><b>${esc(d.nome)}</b><span>Energia ${Math.round(d.en??100)}/100 · grade ${grade(d).g}</span></div><button class="btn sm" data-amistoso="${d.id}" ${podeAmistoso(d)?"":"disabled"}>${podeAmistoso(d)?"Correr amistoso":"Sem energia"}</button></div>`).join("")}</div>`:`<p class="lead" style="margin:0">Nenhum galgo livre agora.</p>`}</div>`;
}
