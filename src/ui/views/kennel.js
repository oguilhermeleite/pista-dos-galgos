// Perfil do canil: nome, nível, sequência, ranking, recordes, melhores galgos e extrato.
// O link de compartilhar leva um resumo do canil no endereço (?canil=...), então abre sem servidor.
import { COATS, RAR, STATS } from '../../data/constants.js';
import { grade, nota, tier } from '../../game/dogs.js';
import { S } from '../../game/state.js';
import { nivel, posicao } from '../../game/progress.js';
import { ico, rkv, xShare } from '../feedback.js';
import { esc, fmt } from '../../util.js';

export let PUB=null;
export function setPub(d){PUB=d}
export function clearPub(){PUB=null;try{history.replaceState(null,"",location.pathname)}catch(e){}}

function resumo(){
  const top=[...S.dogs].sort((a,b)=>nota(b)-nota(a)).slice(0,3);
  return{k:S.kennel,n:nivel().n,w:S.dogs.reduce((a,d)=>a+(d.vit||0),0),c:S.dogs.reduce((a,d)=>a+(d.corr||0),0),s:S.streak.count,
    d:top.map(d=>({n:d.nome,c:d.coat,r:d.rar,s:STATS.map(([k])=>d.s[k]),w:d.vit||0,x:d.corr||0}))};
}
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64u=s=>decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/"))));
export function linkCanil(){return location.origin+location.pathname+"?canil="+b64u(JSON.stringify(resumo()))}

// O conteúdo vem do endereço: tudo é validado e tratado como texto.
export function decodeKennel(str){
  try{
    const j=JSON.parse(unb64u(String(str).slice(0,4000)));const num=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v||0)));
    return{k:String(j.k||"Canil").slice(0,40),n:num(j.n,1,999),w:num(j.w,0,1e6),c:num(j.c,0,1e6),s:num(j.s,0,9999),
      d:(Array.isArray(j.d)?j.d:[]).slice(0,3).map(x=>({nome:String(x.n||"Galgo").slice(0,40),coat:num(x.c,0,COATS.length-1),rar:RAR[x.r]?x.r:"Comum",
        s:Object.fromEntries(STATS.map(([k],i)=>[k,num((x.s||[])[i],1,100)])),vit:num(x.w,0,1e6),corr:num(x.x,0,1e6)}))};
  }catch(e){return null}
}

function cartas(dogs){
  return`<div class="grid g-dogs">${dogs.map(d=>`<article class="card"><div class="dc-top" data-tier="${tier(d)}"><canvas data-thumb="${d.coat}" width="100" height="64"></canvas><div style="min-width:0"><div class="dc-name">${esc(d.nome)}</div><div class="dc-sub"><span class="r-${d.rar}">${d.rar}</span> · grade ${grade(d).g}</div></div><div class="dc-n"><b>${nota(d)}</b><span>nota</span></div></div>
  <div class="stats" style="margin-top:12px">${STATS.map(([k,f])=>`<div class="st"><span>${f}</span><div class="bar"><i style="width:${d.s[k]}%"></i></div>${rkv(d.s[k])}</div>`).join("")}</div>
  <p class="dc-sub" style="margin:10px 0 0">${d.vit||0} vitórias em ${d.corr||0} corridas</p></article>`).join("")}</div>`;
}

export function vKennel(){
  const lv=nivel(),r=resumo(),pos=posicao(),top=[...S.dogs].sort((a,b)=>nota(b)-nota(a)).slice(0,3);
  const txt=`Meu canil na Pista dos Galgos: ${S.kennel}, nível ${lv.n}, ${r.w} vitórias.`;
  return`<div class="kn-head"><div class="kn-badge">${ico("kennel",34)}</div><div style="min-width:0"><div class="eyebrow">Perfil do canil · nível ${lv.n}</div><h1 class="h-serif h-xl">${esc(S.kennel)}</h1>
    <div class="track kn-xp"><i style="width:${Math.round(lv.rest/lv.need*100)}%"></i></div><p class="lead" style="margin:6px 0 0">${lv.rest} de ${lv.need} XP para o nível ${lv.n+1}</p></div></div>
  <div class="kpis" style="margin-top:18px"><div class="tile"><span>Vitórias</span><b>${r.w}</b></div><div class="tile"><span>Corridas</span><b>${r.c}</b></div><div class="tile"><span>Sequência</span><b>${S.streak.count} ${S.streak.count===1?"dia":"dias"}</b></div><div class="tile"><span>Ranking da semana</span><b>${pos}º · ${S.rank.pts} pts</b></div></div>
  <div class="two" style="margin-top:14px"><div class="card"><h3>Nome do canil</h3><div class="row"><label class="f" for="kname" style="flex:1">Como os outros veem você<input id="kname" maxlength="40" value="${esc(S.kennel)}"></label><button class="btn" data-act="kname">Salvar nome</button></div></div>
  <div class="card"><h3>Compartilhar</h3><p class="lead" style="margin:0 0 10px">O link abre um resumo do seu canil, só para ver. Ele mostra o canil como está agora; gere de novo depois de evoluir.</p>
    <div class="row"><input id="klink" readonly value="${esc(linkCanil())}" aria-label="Link do perfil" style="flex:1"><button class="btn" data-act="kcopy">Copiar link</button>${xShare(txt+" "+linkCanil(),"Postar no X")}</div></div></div>
  <h2 class="h-serif h-l" style="margin:26px 0 12px">Melhores galgos</h2>${top.length?cartas(top):'<div class="empty">Seu canil ainda não tem galgos.</div>'}
  <h2 class="h-serif h-l" style="margin:26px 0 12px">Extrato de créditos</h2>
  ${S.ledger.length?`<div class="card tw" style="padding:6px 8px"><table class="t"><thead><tr><th>Noite</th><th>Tipo</th><th>Descrição</th><th style="text-align:right">CR</th></tr></thead><tbody>${S.ledger.slice(0,60).map(e=>`<tr><td class="n">${e.dia}</td><td>${esc(e.tipo)}</td><td>${esc(e.desc)}</td><td class="n ${e.v>=0?"pos-c":"neg-c"}" style="text-align:right">${e.v>=0?"+":""}${fmt(e.v)}</td></tr>`).join("")}</tbody></table></div>`:'<div class="empty">Nenhuma movimentação ainda.</div>'}`;
}

export function vPublico(p){
  return`<div class="pub-band"><span>Perfil compartilhado · só para ver</span><button class="btn gold sm" data-act="pubjogar">Jogar também</button></div>
  <div class="kn-head"><div class="kn-badge">${ico("kennel",34)}</div><div style="min-width:0"><div class="eyebrow">Canil · nível ${p.n}</div><h1 class="h-serif h-xl">${esc(p.k)}</h1></div></div>
  <div class="kpis" style="margin-top:18px"><div class="tile"><span>Vitórias</span><b>${p.w}</b></div><div class="tile"><span>Corridas</span><b>${p.c}</b></div><div class="tile"><span>Sequência</span><b>${p.s} ${p.s===1?"dia":"dias"}</b></div></div>
  <h2 class="h-serif h-l" style="margin:26px 0 12px">Melhores galgos</h2>${p.d.length?cartas(p.d):'<div class="empty">Este canil ainda não tem galgos.</div>'}`;
}
