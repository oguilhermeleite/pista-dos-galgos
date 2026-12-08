import { RKC, SITE, TRAPS } from '../data/constants.js';
import { rank } from '../game/dogs.js';
import { S } from '../game/state.js';
import { $, esc, fmt } from '../util.js';

export const TOASTS=[];

export function toast(m){const box=$("#toasts");if(!box)return;const el=document.createElement("div");el.className="tst in";el.innerHTML=`<span class="dot"></span><span>${esc(m)}</span>`;box.appendChild(el);TOASTS.unshift(el);layoutToasts();
  let x0=null,dx=0;el.addEventListener("pointerdown",e=>{x0=e.clientX;dx=0;try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener("pointermove",e=>{if(x0===null)return;dx=e.clientX-x0;el.style.translate=dx+"px 0"});
  el.addEventListener("pointerup",()=>{if(x0===null)return;x0=null;if(Math.abs(dx)>70)killToast(el,dx);else if(Math.abs(dx)<6)killToast(el);else el.style.translate=""});
  el._t=setTimeout(()=>killToast(el),3600)}

export function killToast(el,dx){const i=TOASTS.indexOf(el);if(i<0)return;TOASTS.splice(i,1);clearTimeout(el._t);el.style.opacity=0;el.style.translate=(dx?Math.sign(dx)*320:0)+"px "+(dx?0:12)+"px";setTimeout(()=>el.remove(),340);layoutToasts()}

export function layoutToasts(){TOASTS.forEach((el,i)=>{el.style.transform=`translateY(${-i*11}px) scale(${1-i*.05})`;el.style.opacity=i>2?0:1;el.style.zIndex=10-i});while(TOASTS.length>5)killToast(TOASTS[TOASTS.length-1])}

export let balShown=null;

export function setBal(){const el=$("#hBal");if(!el)return;const to=S.cr,from=balShown==null?to:balShown;balShown=to;if(from===to){el.textContent=fmt(to)+" CR";return}
  el.classList.remove("up","down");void el.offsetWidth;el.classList.add(to>from?"up":"down");const t0=performance.now(),D=750;
  const step=t=>{if(balShown!==to)return;const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);el.textContent=fmt(from+(to-from)*e)+" CR";if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}

export const IC={inicio:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
canil:'<circle cx="6.5" cy="10" r="1.9"/><circle cx="10" cy="5.8" r="1.9"/><circle cx="14" cy="5.8" r="1.9"/><circle cx="17.5" cy="10" r="1.9"/><path d="M8 17.5c0-3 1.9-5.5 4-5.5s4 2.5 4 5.5c0 1.8-1.8 2.5-4 2.5s-4-.7-4-2.5z"/>',
programa:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h3M13.5 14h3M7.5 17.5h3"/>',
live:'<circle cx="12" cy="12" r="2"/><path d="M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
leilao:'<path d="M13.5 3.5l7 7-3 3-7-7z"/><path d="M10.5 9.5L4 16l2 2 6.5-6.5"/><path d="M12 21h9"/>',
pacotes:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
instalacoes:'<path d="M3 21V10l5-3 5 3v11M13 21V6l8-3v18M2 21h20M6 13h4M6 17h4M16 9h2M16 13h2M16 17h2"/>',
fluxo:'<ellipse cx="9" cy="6.5" rx="6" ry="2.8"/><path d="M3 6.5v5c0 1.6 2.7 2.8 6 2.8s6-1.2 6-2.8v-5M15 10c3.3 0 6 1.2 6 2.8v5c0 1.6-2.7 2.8-6 2.8s-6-1.2-6-2.8v-3"/>',
kennel:'<path d="M4 21v-7l8-6 8 6v7z"/><path d="M9 21v-4a3 3 0 0 1 6 0v4"/><path d="M12 3v5"/><path d="M12 3l4 2-4 2"/>',
mais:'<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>'};

export const ico=(k,sz=18)=>`<svg class="ico" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||""}</svg>`;

export function trapBg(i){const t=TRAPS[i];return t.bg==="stripe"?"repeating-linear-gradient(0deg,#111 0 4px,#f2f2f2 4px 8px)":t.bg}

export function trapEl(i){const t=TRAPS[i];return `<span class="trap" style="background:${trapBg(i)};color:${t.fg};${i===3?"box-shadow:inset 0 0 0 1px #555":""}">${i+1}</span>`}

export function island(html,ms){const el=$("#island");if(!el)return;if(!html){el.hidden=true;return}const h=document.querySelector("header");el.style.top=(Math.max(0,h.getBoundingClientRect().bottom)+8)+"px";el.innerHTML=html;el.hidden=false;clearTimeout(el._t);if(ms)el._t=setTimeout(()=>{el.hidden=true},ms)}

export function rkv(v){const L=rank(v);return`<span class="v"><b class="rk" style="--rk:${RKC[L]}">${L}</b>${v}</span>`}

export const SHARE_IC='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13"/></svg>';

export function xShare(text,label){const u="https://x.com/intent/post?text="+encodeURIComponent(text)+"&url="+encodeURIComponent(SITE);return`<a class="btn xbtn" href="${u}" target="_blank" rel="noopener">${SHARE_IC}${label||"Postar no X"}</a>`}
