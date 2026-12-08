
export const $=s=>document.querySelector(s);

export const rnd=(a,b)=>a+Math.random()*(b-a);

export const ri=(a,b)=>Math.floor(rnd(a,b+1));

export const pick=a=>a[Math.floor(Math.random()*a.length)];

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export const fmt=n=>Math.round(n).toLocaleString("pt-BR");

export const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
