import { S, save } from '../game/state.js';
import { LIVE, clearLive, finishInBackground, initLive, vLive } from '../race/live.js';
import { attach3D, buildPortrait, stop3D } from '../race/scene3d.js';
import { ico, island, setBal } from './feedback.js';
import { thumbs } from './thumbs.js';
import { vCanil, vPerfil } from './views/canil.js';
import { PUB, clearPub, vKennel, vPublico } from './views/kennel.js';
import { ensureProgress } from '../game/progress.js';
import { startHero, stopHero, vInicio } from './views/inicio.js';
import { vInst } from './views/instalacoes.js';
import { renderRing, vLeilao } from './views/leilao.js';
import { vPacotes } from './views/pacotes.js';
import { vPrograma } from './views/programa.js';
import { $, fmt } from '../util.js';

export const VIEWS={inicio:vInicio,canil:vCanil,perfil:vPerfil,programa:vPrograma,live:vLive,leilao:vLeilao,pacotes:vPacotes,instalacoes:vInst,kennel:vKennel};

export const NAV=[["inicio","Início"],["canil","Meu canil"],["programa","Programa"],["live","Ao vivo"],["leilao","Mercado"],["pacotes","Pacotes"],["instalacoes","Instalações"],["kennel","Perfil do canil"]];

export function render(){
  if(S.view!=="live"){finishInBackground();clearLive()}
  ensureProgress();save();stop3D();
  setBal();$("#hDay").textContent=S.dia;
  $("#nav").innerHTML=NAV.filter(([k])=>k!=="live"||S.open).map(([k,l])=>`<button class="tab" data-nav="${k}" aria-current="${S.view===k||(k==="canil"&&S.view==="perfil")}">${k==="live"?'<span class="live-dot"></span>':ico(k,15)}${l}</button>`).join("");
  if(PUB){$("#main").innerHTML=vPublico(PUB);thumbs();renderTabbar();island(null);stopHero();return}
  $("#main").innerHTML=(VIEWS[S.view]||vInicio)();$("#main").classList.toggle("enter",ENTER);ENTER=false;thumbs();
  renderTabbar();const fd=$("#fDay");if(fd)fd.textContent=S.dia;if(S.view!=="live")island(null);
  if(S.view==="inicio")startHero();else stopHero()
  if(S.view==="perfil"&&S.ptab==="geral"){const d=S.dogs.find(x=>x.id===S.sel);if(d)attach3D($("#stage"),()=>{const o=buildPortrait(d);return o})}
  if(S.view==="live")initLive();
  if(S.view==="leilao")renderRing();
}

export let ENTER=false;

export function goView(v){if(PUB)clearPub();if(v==="mais"){openSheet();return}if(v==="live"&&!S.open)return;closeSheet();S.view=v;ENTER=true;const go=()=>{render();window.scrollTo(0,0)};
  if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!LIVE){try{document.startViewTransition(go)}catch(e){go()}}else go()}

export function renderTabbar(){const tb=$("#tabbar");if(!tb)return;const items=[["inicio","Início"],["canil","Canil"],["programa","Programa"],S.open?["live","Ao vivo"]:["leilao","Mercado"],["mais","Mais"]];const cur=S.view==="perfil"?"canil":S.view;const inMore=!items.some(([k])=>k===cur);
  tb.innerHTML=items.map(([k,l])=>`<button data-nav="${k}" aria-current="${k===cur||(k==="mais"&&inMore)}">${ico(k,22)}${k==="live"?'<span class="tb-live"></span>':""}${l}</button>`).join("")}

export function openSheet(){const items=NAV.filter(([k])=>k!=="live"||S.open);$("#sheetWrap").innerHTML=`<div id="sheetBg" data-act="sheetclose"></div><div id="sheet" role="dialog" aria-label="Todas as seções"><div class="grab"></div><div class="sheet-items">${items.map(([k,l])=>`<button data-nav="${k}" aria-current="${S.view===k}">${ico(k,24)}<span>${l}</span></button>`).join("")}</div><div class="sheet-foot"><span>Saldo <b style="color:var(--ink)">${fmt(S.cr)} CR</b> · noite ${S.dia}</span><button class="btn sm" data-nav="kennel">Perfil do canil</button></div></div>`;
  const el=$("#sheet");let y0=null,dy=0;el.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;y0=e.clientY;dy=0;el.style.transition="none";try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener("pointermove",e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);el.style.transform=`translateY(${dy}px)`});
  el.addEventListener("pointerup",()=>{if(y0==null)return;y0=null;el.style.transition="";if(dy>80)closeSheet();else el.style.transform=""})}

export function closeSheet(){const w=$("#sheetWrap");if(w)w.innerHTML=""}
