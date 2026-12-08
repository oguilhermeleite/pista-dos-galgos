import { COATS, PACKS, RARK, STATS } from '../../data/constants.js';
import { capacidade, grade, lv, nota, tier, ocupadas } from '../../game/dogs.js';
import { S } from '../../game/state.js';
import { ico, rkv, toast, xShare } from '../feedback.js';
import { thumbs } from '../thumbs.js';
import { $, esc, fmt } from '../../util.js';

export function openPack(dogs,p){const ov=$("#packOv");
  ov.innerHTML=`<div class="pk-wrap"><div class="eyebrow">${esc(p.nome)}</div><h2 class="h-serif h-l">Toque nas cartas para revelar</h2><div class="pk-cards">${dogs.map((d,i)=>`<button class="pcard r${RARK[d.rar]}" data-flip="${i}" style="--d:${i*.14}s" aria-label="Revelar galgo ${i+1}"><span class="face back">${ico("pacotes",44)}<b>?</b><small>Pista dos Galgos</small></span><span class="face front"><canvas data-thumb="${d.coat}" width="132" height="84"></canvas><span class="rar r-${d.rar}" style="font:700 11px var(--cond);letter-spacing:.16em;text-transform:uppercase">${d.rar}</span><b class="h-serif">${esc(d.nome)}</b><span class="pk-n">${nota(d)}<small>nota · grade ${grade(d).g}</small></span><span class="pk-stats">${STATS.map(([k])=>`<i><em style="width:${d.s[k]}%"></em></i>`).join("")}</span></span></button>`).join("")}</div>
  <div class="row" style="justify-content:center"><button class="btn ghost sm" data-act="pkall">Revelar todas</button></div><div class="pk-act" hidden>${(()=>{const b=dogs.reduce((m,d)=>RARK[d.rar]>RARK[m.rar]?d:m,dogs[0]);return RARK[b.rar]>=2?xShare(`Tirei um galgo ${b.rar} na Pista dos Galgos: ${b.nome}, nota ${nota(b)}`,"Mostrar no X"):""})()}<button class="btn gold" data-act="pkclose" data-go="canil">Ver no canil</button><button class="btn" data-act="pkclose" data-go="pacotes">Abrir outro</button></div></div>`;
  ov.hidden=false;thumbs()}

export function flipCard(card){if(card.classList.contains("flipped"))return;card.classList.add("flipped");setTimeout(()=>sparks(card),260);const all=[...document.querySelectorAll(".pcard")];if(all.every(c=>c.classList.contains("flipped"))){const a=$(".pk-act");if(a)setTimeout(()=>{a.hidden=false},500);const top=all.reduce((m,c)=>Math.max(m,+(c.className.match(/r(\d)/)||[0,0])[1]),0);if(top>=2)setTimeout(()=>toast(top===3?"Lendário! Que sorte.":"Épico no pacote!"),600)}}

export function sparks(card){const r=card.getBoundingClientRect(),ov=$("#packOv");const m=card.className.match(/r(\d)/);const lv=m?+m[1]:0;const col=["#b7b2a8","#7fb2e8","#c69bff","#e6b94a"][lv];const n=[12,20,30,46][lv];
  for(let i=0;i<n;i++){const sp=document.createElement("i");sp.className="spark";const a=Math.random()*Math.PI*2,d=70+Math.random()*(110+lv*50);sp.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--c:${col};--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d}px;--r:${(Math.random()*540)|0}deg`;ov.appendChild(sp);setTimeout(()=>sp.remove(),1000)}}

export function closePack(){const ov=$("#packOv");ov.hidden=true;ov.innerHTML=""}

export function vPacotes(){
  return`<div class="sect"><div><div class="eyebrow">Loja oficial</div><h1 class="h-serif h-l">Pacotes de filhotes</h1><p class="lead">Cada pacote sorteia galgos com raridade e atributos aleatórios. As chances estão abertas em cada pacote. Seu canil tem ${ocupadas()} de ${capacidade()} vagas.</p></div></div>
  <div class="packs">${PACKS.map(p=>`<div class="pack ${p.id==="campeao"?"prem":""}"><div class="eyebrow">${p.qtd} galgo${p.qtd>1?"s":""} por pacote</div><div class="ph">${p.nome}</div><div class="odds">${Object.entries(p.odds).map(([k,v])=>`<span class="r-${k}">${k}</span><span>${v}%</span>`).join("")}</div><div class="row" style="justify-content:space-between;align-items:center;margin-top:auto"><span class="price">${fmt(p.preco)} CR</span><button class="btn gold" data-pack="${p.id}">Abrir pacote</button></div></div>`).join("")}</div>
  ${S.lastPack.length?`<div class="eyebrow" style="margin-bottom:10px">Último pacote</div><div class="grid g-dogs">${S.lastPack.map((id,k)=>{const d=S.dogs.find(x=>x.id===id);return d?`<article class="card dogcard reveal" style="animation-delay:${k*.15}s" data-open="${d.id}"><div class="dc-top" data-tier="${tier(d)}"><canvas data-thumb="${d.coat}" width="100" height="64"></canvas><div><div class="dc-name">${esc(d.nome)}</div><div class="dc-sub"><span class="r-${d.rar}">${d.rar}</span> · ${COATS[d.coat].n}</div></div><div class="dc-n"><b>${nota(d)}</b><span>nota</span></div></div><div class="stats">${STATS.map(([k,f])=>`<div class="st"><span>${f}</span><div class="bar"><i style="width:${d.s[k]}%"></i></div>${rkv(d.s[k])}</div>`).join("")}</div></article>`:""}).join("")}</div>`:""}`;
}
