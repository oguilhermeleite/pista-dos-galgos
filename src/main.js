import './style.css';
import { CFG, FAC, PACKS, STATS } from './data/constants.js';
import { capacidade, lv, makeDog, ocupadas, rollRar, valor } from './game/dogs.js';
import { S, fresh, genLots, load, log, novaNoite, save, spend } from './game/state.js';
import { LIVE, headline, lowerThird, openLive, renderAfter, renderCard, say, setBonus } from './race/live.js';
import { closeSheet, goView, render } from './ui/app.js';
import { setBal, toast } from './ui/feedback.js';
import { renderRing, startAuction } from './ui/views/leilao.js';
import { closePack, flipCard, openPack } from './ui/views/pacotes.js';
import { ENTRY, handlersFor } from './ui/views/programa.js';
import { $, clamp, fmt, pick, ri, rnd } from './util.js';
import { checkStreak, ensureProgress, missao, resgatar } from './game/progress.js';
import { ENERGIA, PONTO_ATRIB, alugar, ensureDog, genOfertasAluguel, podeAmistoso } from './game/career.js';
import { novaSemente } from './race/rng.js';
import { grade } from './game/dogs.js';
import { GRADES } from './data/constants.js';
import { clearPub, decodeKennel, setPub } from './ui/views/kennel.js';

document.addEventListener("click",e=>{
  const t=e.target.closest("button,[data-open],[data-act]");if(!t)return;const ds=t.dataset;
  if(ds.flip!=null){flipCard(t);return}
  if(ds.nav){goView(ds.nav);return}
  if(ds.open){S.sel=+ds.open;S.view="perfil";S.ptab="geral";render();window.scrollTo(0,0);return}
  if(ds.ptab){S.ptab=ds.ptab;render();return}
  if(ds.live){openLive(+ds.live);window.scrollTo(0,0);return}
  if(ds.entry){ENTRY.race=ENTRY.race===+ds.entry?null:+ds.entry;ENTRY.handler=0;render();return}
  if(ds.pdog){ENTRY.dog=+ds.pdog;render();return}
  if(ds.phand){ENTRY.handler=+ds.phand;render();return}
  if(ds.cam&&LIVE){LIVE.cam=ds.cam;t.parentElement.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b===t));return}
  if(ds.spd&&LIVE){LIVE.speed=+ds.spd;t.parentElement.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b===t));return}
  if(ds.palpite!=null&&LIVE&&LIVE.phase==="apresentacao"){const r=LIVE.r,lane=+ds.palpite;r.palpite=lane;missao("palpite");save();renderCard();toast(`Palpite no box ${lane+1}`);return}
  if(ds.oferta&&LIVE){const r=LIVE.r,x=r.res.dogs.find(d=>d.lane===+ds.oferta);if(!x)return;if(ocupadas()>=capacidade()){toast("Canil cheio. Amplie em Instalações.");return}
    const preco=Math.round(valor(x.dog)*rnd(1.05,1.3)/10)*10;if(Math.random()<.35){toast(`${x.owner} recusou a oferta de ${fmt(preco)} CR`);t.disabled=true;return}
    if(!spend(preco,"Compra por oferta",`${x.dog.nome} de ${x.owner}`,null))return;const fee=Math.round(preco*CFG.taxaVenda);S.plat.mercado+=fee;S.ledger[0].plat=fee;
    const nd=JSON.parse(JSON.stringify(x.dog));nd.id=++S.uid;nd.owner="voce";nd.hoje=CFG.corridasDia;nd.hist=nd.hist||[];nd.prog=nd.prog||{};nd.trein=0;S.dogs.push(nd);x.owner="você";save();setBal();renderAfter();toast(`Oferta aceita: ${nd.nome} é seu por ${fmt(preco)} CR`);return}
  if(ds.lot){const l=S.lots.find(x=>x.id===+ds.lot);if(l){if(S.auction&&!S.auction.done&&S.auction.lotId!==l.id){toast("Termine o pregão atual primeiro");return}if(!S.auction||S.auction.done||S.auction.lotId!==l.id)startAuction(l)}return}
  if(ds.bid){const a=S.auction;if(!a||a.done||a.out)return;const v=+ds.bid;if(S.cr<a.bid+v){toast("Saldo insuficiente para esse lance");return}a.bid+=v;a.leader="voce";a.log.unshift(`Você deu ${fmt(a.bid)} CR`);a.ends=Math.max(a.ends,Date.now()+4500);renderRing();return}
  if(ds.pack){const p=PACKS.find(x=>x.id===ds.pack);if(ocupadas()+p.qtd>capacidade()){toast("Sem vagas no canil. Amplie em Instalações.");return}if(!spend(p.preco,"Pacote",p.nome,"loja"))return;
    const ds2=Array.from({length:p.qtd},()=>makeDog(rollRar(p.odds),"voce"));S.dogs.push(...ds2);S.lastPack=ds2.map(d=>d.id);render();openPack(ds2,p);return}
  if(ds.amistoso){const dog=S.dogs.find(x=>x.id===+ds.amistoso);if(!dog||!podeAmistoso(dog))return;ensureDog(dog);dog.en-=ENERGIA.amistoso;const G=GRADES.find(g=>g.g===grade(dog).g);
    const r={id:++S.uid,amistoso:true,hora:"Amistoso",pista:"Pista de treino",dist:[380,480,525][S.uid%3],grade:G.g,fee:0,piso:["Rápido","Normal","Pesado"][S.uid%3],seed:novaSemente(),mine:[{dogId:dog.id,handler:"Você conduz",hb:1,ins:{lar:"Normal",esf:"Normal",pos:"Livre"}}],npc:null,crowd:null,status:"aberta",res:null};
    S.races.push(r);openLive(r.id);window.scrollTo(0,0);return}
  if(ds.alugar){const err=alugar(+ds.alugar);if(err){toast(err);return}toast("Galgo alugado. Ele já está no seu canil.");render();return}
  if(ds.ponto){const d=S.dogs.find(x=>x.id===+ds.id);if(!d||!d.pts)return;d.s[ds.ponto]=Math.min(100,d.s[ds.ponto]+PONTO_ATRIB);d.pts--;toast(`+${PONTO_ATRIB} em ${STATS.find(s=>s[0]===ds.ponto)[1]}`);render();return}
  if(ds.up){const k=ds.up,f=S.fac[k],c=FAC[k];if(!spend(c.cost[f.lvl],"Obra",`${c.n} nível ${f.lvl+1}`,"servicos"))return;f.lvl++;f.ate=S.dia+c.dias[f.lvl-1];toast(`Obra iniciada: ${c.n}`);render();return}
  const a=ds.act;if(!a)return;
  const d=S.dogs.find(x=>x.id===+ds.id);
  if(a==="sheetclose"){closeSheet();return}
  if(a==="pkall"){document.querySelectorAll(".pcard").forEach((c,i)=>setTimeout(()=>flipCard(c),i*220));t.remove();return}
  if(a==="pkclose"){closePack();if(ds.go)goView(ds.go);return}
  if(a==="resgatar"){if(resgatar(ds.m))render();return}
  if(a==="kname"){const v=($("#kname").value||"").trim().slice(0,40);if(!v){toast("Dê um nome ao canil");return}S.kennel=v;toast("Nome salvo");render();return}
  if(a==="kcopy"){const inp=$("#klink");navigator.clipboard.writeText(inp.value).then(()=>toast("Link copiado")).catch(()=>{inp.select();toast("Selecione e copie o link")});return}
  if(a==="pubjogar"){clearPub();goView("inicio");return}
  if(a==="novodia"){novaNoite();render()}
  if(a==="racao"&&d){if(!spend(CFG.racao,"Ração",d.nome,"loja"))return;const k=pick(STATS);const g=ri(1,1+lv("cozinha"));d.s[k[0]]=Math.min(100,d.s[k[0]]+g);d.cond=clamp(d.cond+3,0,100);toast(`${d.nome}: +${g} ${k[1]}`);render()}
  if(a==="treino"&&d){const k=ds.k;if(!spend(CFG.treino,"Treino",`${d.nome} · ${STATS.find(s=>s[0]===k)[1]}`,"servicos"))return;d.trein++;d.fat=clamp(d.fat+10,0,100);const gain=Math.round(ri(22,34)*(1+(lv("pista")-1)*.08));d.prog[k]=(d.prog[k]||0)+gain;missao("treino");let msg=`Progresso +${gain}%`;if(d.prog[k]>=100){d.prog[k]-=100;d.s[k]=Math.min(100,d.s[k]+3);msg=`${STATS.find(s=>s[0]===k)[1]} subiu +3!`}toast(msg);render()}
  if(a==="emprestar"&&d){if(d.aluguel)return;d.emprestado=!d.emprestado;toast(d.emprestado?`${d.nome} vai correr para outro canil esta noite`:"Empréstimo cancelado");render();return}
  if(a==="novasofertas"){genOfertasAluguel();render();return}
  if(a==="leiloar"&&d){if(S.auction&&!S.auction.done){toast("Termine o pregão atual primeiro");return}const lot={id:++S.uid,dog:d,seller:"voce",base:Math.round(valor(d)*.7/10)*10};S.dogs=S.dogs.filter(x=>x!==d);S.lots.unshift(lot);S.view="leilao";startAuction(lot)}
  if(a==="inscrever"){const r=S.races.find(x=>x.id===+ds.id);const dog=S.dogs.find(x=>x.id===ENTRY.dog);if(!r||!dog)return;const h=handlersFor(r)[ENTRY.handler];
    if(S.cr<r.fee+h.fee){toast("Saldo insuficiente");return}
    log("Inscrição",`${dog.nome} · ${r.grade} ${r.hora}`,-r.fee,null,0);if(h.fee)log("Tratador",`${h.n} · ${dog.nome}`,-h.fee,"servicos",h.fee);
    ensureDog(dog);dog.en=Math.max(0,dog.en-ENERGIA.oficial);
    r.mine.push({dogId:dog.id,handler:h.n,hb:h.b,ins:{...ENTRY.ins}});ENTRY.race=null;toast(`${dog.nome} inscrito na prova das ${r.hora}`);render()}
  if(a==="largar"&&LIVE&&LIVE.phase==="apresentacao"){LIVE.phase="boxes";LIVE.boxT=0;lowerThird(null);headline("Nos boxes");say("Galgos entrando nos boxes. A lebre começa a correr...");setBonus(LIVE.r,LIVE.lanes);renderCard();t.disabled=true}
  if(a==="desistir"){const au=S.auction;if(au&&!au.done){if(au.leader==="voce"){toast("Você é o maior lance agora");return}au.out=true;au.log.unshift("Você saiu do pregão");renderRing()}}
  if(a==="fecharring"){S.auction=null;render()}
  if(a==="novoslotes"){genLots();S.auction=null;render()}
});

document.addEventListener("change",e=>{const k=e.target.dataset.ins;if(k){ENTRY.ins[k]=e.target.value}});

document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeSheet();if(!$("#packOv").hidden)closePack()}if(e.key==="Enter"&&e.target.dataset&&e.target.dataset.open){e.target.click()}});

if(!load())fresh();
ensureProgress();
S.dogs.forEach(ensureDog);if(!S.rentOffers)genOfertasAluguel();
{const sq=checkStreak();if(sq)setTimeout(()=>toast(sq.count>1?`${sq.count} dias seguidos: +${sq.cr} CR`:`Bem-vindo de volta: +${sq.cr} CR`),900)}
{const q=new URLSearchParams(location.search).get("canil");if(q){const p=decodeKennel(q);if(p)setPub(p)}}

if(S.view==="live"&&!S.races.some(r=>r.id===S.open))S.view="programa";

if(S.auction&&!S.auction.done)S.auction.ends=Date.now()+6000;

export const hideBoot=()=>{const b=$("#boot");if(b)b.classList.add("done")};

window.addEventListener("load",()=>setTimeout(hideBoot,350));

setTimeout(hideBoot,2500);

$("#island").addEventListener("click",()=>{if(S.view!=="live"&&S.open){goView("live");return}const st=$("#stage");if(st)st.scrollIntoView({behavior:"smooth",block:"center"})});

render();

if(document.fonts)document.fonts.ready.then(()=>{if(S.view!=="live"&&S.view!=="perfil")render()});
