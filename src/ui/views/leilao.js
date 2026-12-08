import { CFG, COATS, PLAYERS, STATS } from '../../data/constants.js';
import { capacidade, estilo, grade, nota, ocupadas, tier, valor } from '../../game/dogs.js';
import { ALUGUEL, TRAITS, nivelGalgo, tituloGalgo } from '../../game/career.js';
import { S, log, save } from '../../game/state.js';
import { render } from '../app.js';
import { rkv, setBal, toast } from '../feedback.js';
import { $, esc, fmt, pick, ri, rnd } from '../../util.js';

export function vLeilao(){
  const a=S.auction;
  return`<div class="sect"><div><div class="eyebrow">Pregão aberto · Noite ${S.dia}</div><h1 class="h-serif h-l">Mercado</h1><p class="lead">Lotes do criador oficial e de outros jogadores. Cada lance novo estende o relógio. Toda venda paga ${CFG.taxaVenda*100}% de taxa do pregão, descontada de quem vende.</p></div><div class="push"><button class="btn" data-act="novoslotes" ${a&&!a.done?"disabled":""}>Novos lotes</button></div></div>
  <div class="lgrid"><div class="grid">${S.lots.length?S.lots.map(l=>`<button class="lot" data-lot="${l.id}" aria-pressed="${a&&a.lotId===l.id}"><canvas data-thumb="${l.dog.coat}" width="64" height="44"></canvas><div style="min-width:0"><b>${esc(l.dog.nome)}</b><small><span class="r-${l.dog.rar}">${l.dog.rar}</span> · ${l.dog.sexo} · ${l.dog.idade} anos · nota ${nota(l.dog)}</small><br><small>Vendedor: ${l.seller==="voce"?"você":esc(l.seller)}</small></div><div style="text-align:right"><small>Lance inicial</small><div class="price" style="font-size:16px">${fmt(l.base)}</div></div></button>`).join(""):`<div class="empty">Sem lotes agora. Peça novos lotes.</div>`}</div>
  <div class="card" id="ring"></div></div>${vAluguel()}`;
}

export function renderRing(){
  const el=$("#ring");if(!el)return;const a=S.auction;
  if(!a){el.innerHTML=`<div class="ring"><div class="eyebrow">Anel de leilão</div><h2 class="h-serif h-m">Escolha um lote</h2><p class="lead" style="margin:0 auto">Toque em um lote à esquerda para abrir o pregão.</p></div>`;return}
  const lot=a.lot,d=lot.dog,left=Math.max(0,a.ends-Date.now()),mineSell=lot.seller==="voce";const inc=[.05,.1,.2].map(f=>Math.max(10,Math.round(a.bid*f/10)*10));
  el.innerHTML=`<div class="ring"><div><div class="eyebrow">${a.done?"Martelo batido":"Lances abertos"}</div><h2 class="h-serif h-l">${esc(d.nome)}</h2><p class="lead" style="margin:4px auto 0"><span class="r-${d.rar}">${d.rar}</span> · ${COATS[d.coat].n} · ${d.idade} anos · ${estilo(d)}</p></div>
  <div class="stats" style="text-align:left">${STATS.map(([k,f])=>`<div class="st"><span>${f}</span><div class="bar"><i style="width:${d.s[k]}%"></i></div>${rkv(d.s[k])}</div>`).join("")}</div>
  <div class="bidbox"><div class="eyebrow">Lance atual</div><div class="cur">${fmt(a.bid)} CR</div><p class="lead">${a.leader?`Maior lance: <b style="color:var(--ink)">${a.leader==="voce"?"você":esc(a.leader)}</b>`:"Nenhum lance ainda"}</p></div>
  <div class="timer"><i style="width:${a.done?0:Math.min(100,left/80)}%"></i></div>
  ${a.done?`<div class="callout" style="text-align:left">${a.msg}</div><div><button class="btn" data-act="fecharring">Fechar pregão</button></div>`:mineSell?`<p class="lead" style="margin:0 auto">Você está vendendo este galgo. Acompanhe os lances.</p>`:`<div class="bids">${inc.map(v=>`<button class="btn gold" data-bid="${v}" ${a.leader==="voce"||a.out?"disabled":""}>+${fmt(v)} (${fmt(a.bid+v)})</button>`).join("")}<button class="btn red" data-act="desistir" ${a.out?"disabled":""}>${a.out?"Você saiu":"Desistir"}</button></div>`}
  <div class="blog">${a.log.slice(0,8).map(x=>`<div>${x}</div>`).join("")}</div></div>`;
}

export function startAuction(lot){
  if(S.auction&&!S.auction.done){toast("Termine o pregão atual primeiro");return}
  const v=valor(lot.dog);const n=ri(2,4);
  S.auction={lotId:lot.id,lot,bid:lot.base,leader:null,ends:Date.now()+8000,done:false,log:[`Pregão aberto em ${fmt(lot.base)} CR`],bidders:Array.from({length:n},()=>({n:pick(PLAYERS),max:Math.round(v*rnd(.75,1.35))})).filter(b=>b.n!==lot.seller)};
  render();
}

setInterval(()=>{
  const a=S&&S.auction;if(!a||a.done)return;
  const now=Date.now();
  if(now>=a.ends){endAuction();return}
  if(Math.random()<.22){const cand=a.bidders.filter(b=>b.n!==a.leader&&b.max>=a.bid+Math.max(10,Math.round(a.bid*.05/10)*10));if(cand.length){const b=pick(cand);const inc=Math.max(10,Math.round(a.bid*pick([.05,.08,.1])/10)*10);a.bid=Math.min(b.max,a.bid+inc);a.leader=b.n;a.log.unshift(`${b.n} deu ${fmt(a.bid)} CR`);a.ends=Math.max(a.ends,now+4500)}}
  if(S.view==="leilao")renderRing();
},450);

export function endAuction(){
  const a=S.auction;a.done=true;const lot=a.lot;
  if(!a.leader){a.msg="Sem lances acima do inicial. O lote volta para a lista.";}
  else if(a.leader==="voce"){
    if(S.cr<a.bid){a.msg="Saldo insuficiente para pagar o lance. Lote cancelado."}
    else if(ocupadas()>=capacidade()){a.msg="Seu canil está cheio. Amplie em Instalações. Lote cancelado."}
    else{log("Arremate no leilão",`${lot.dog.nome} de ${lot.seller}`,-a.bid,lot.seller==="Criador oficial"?"loja":"mercado",lot.seller==="Criador oficial"?a.bid:Math.round(a.bid*CFG.taxaVenda));
      if(lot.seller!=="Criador oficial")S.ledger[0].plat=Math.round(a.bid*CFG.taxaVenda);
      lot.dog.owner="voce";lot.dog.id=++S.uid;S.dogs.push(lot.dog);S.lots=S.lots.filter(l=>l.id!==lot.id);a.msg=`Arrematado! ${lot.dog.nome} é seu por ${fmt(a.bid)} CR.`}
  }else{
    if(lot.seller==="voce"){const fee=Math.round(a.bid*CFG.taxaVenda);log("Venda no leilão",`${lot.dog.nome} para ${a.leader}`,a.bid-fee,"mercado",fee);S.lots=S.lots.filter(l=>l.id!==lot.id);a.msg=`Vendido para ${a.leader} por ${fmt(a.bid)} CR. Você recebe ${fmt(a.bid-fee)} CR (taxa de ${fmt(fee)}).`}
    else{S.lots=S.lots.filter(l=>l.id!==lot.id);a.msg=`${a.leader} arrematou por ${fmt(a.bid)} CR.`}
  }
  if(!a.leader&&lot.seller==="voce"){S.lots=S.lots.filter(l=>l.id!==lot.id);lot.dog.owner="voce";S.dogs.push(lot.dog);a.msg="Ninguém deu lance. Seu galgo voltou para o canil."}
  save();setBal();if(S.view==="leilao")render();
}

// aluguel: galgo de outro canil corre ${ALUGUEL.corridas} provas oficiais por você; parte do prêmio vai para o dono
export function vAluguel(){
  const al=S.dogs.filter(d=>d.aluguel).length;
  return`<div class="sect" style="margin:32px 0 14px"><div><h2 class="h-serif h-l">Aluguel de galgos</h2><p class="lead">Corra com o galgo de outro canil por ${ALUGUEL.corridas} provas oficiais, sem pagar nada antes. O dono fica com ${Math.round(ALUGUEL.parteDono*100)}% dos prêmios e você com o resto, além dos pontos de ranking. Alugados agora: ${al}/${ALUGUEL.maxAlugados}.</p></div><div class="push"><button class="btn" data-act="novasofertas">Novas ofertas</button></div></div>
  <div class="grid g-dogs">${(S.rentOffers||[]).map(o=>{const d=o.dog;return`<article class="card"><div class="dc-top" data-tier="${tier(d)}"><canvas data-thumb="${d.coat}" width="100" height="64"></canvas><div style="min-width:0"><div class="dc-name">${esc(d.nome)}</div><div class="dc-sub"><span class="r-${d.rar}">${d.rar}</span> · nível ${nivelGalgo(d.xp).n}</div>${tituloGalgo(d)?`<div class="dc-title">${tituloGalgo(d)}</div>`:""}</div><div class="dc-n"><b>${nota(d)}</b><span>Grade ${grade(d).g}</span></div></div>
    <div class="traits" style="margin-top:10px">${d.traits.map(t=>`<span class="trait">${TRAITS.find(x=>x.id===t).nome}</span>`).join("")}</div>
    <p class="dc-sub" style="margin:10px 0">Dono: <b>${esc(o.dono)}</b> · ${d.vit} vitórias em ${d.corr} corridas</p>
    <button class="btn gold sm" data-alugar="${o.id}" ${al>=ALUGUEL.maxAlugados?"disabled":""}>Alugar por ${ALUGUEL.corridas} provas</button></article>`}).join("")||'<div class="empty">Sem ofertas agora.</div>'}</div>`;
}
