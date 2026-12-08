
export const $=s=>document.querySelector(s);

// g: gerador opcional (ex.: mulberry32). Sem g, usa Math.random.
export const rnd=(a,b,g=Math.random)=>a+g()*(b-a);

export const ri=(a,b,g)=>Math.floor(rnd(a,b+1,g));

export const pick=(a,g=Math.random)=>a[Math.floor(g()*a.length)];

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export const fmt=n=>Math.round(n).toLocaleString("pt-BR");

export const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
