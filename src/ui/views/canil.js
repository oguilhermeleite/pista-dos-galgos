import { CFG, COATS, STATS } from '../../data/constants.js';
import { capacidade, distIdeal, entryOf, estilo, grade, lv, nota, pisoPref, status, tier, valor } from '../../game/dogs.js';
import { S } from '../../game/state.js';
import { rkv } from '../feedback.js';
import { ALUGUEL, ENERGIA, PONTO_ATRIB, TRAITS, TROFEUS, ensureDog, nivelGalgo, tituloGalgo } from '../../game/career.js';
import { ocupadas } from '../../game/dogs.js';
import { esc, fmt } from '../../util.js';

export function dogMeters(d){ensureDog(d);const en=Math.round(d.en);return`<div class="meters three"><div class="meter"><span>Energia<b>${en}/100</b></span><div class="track en"><i style="width:${en}%"></i></div></div><div class="meter"><span>Condição<b>${d.cond}%</b></span><div class="track"><i style="width:${d.cond}%"></i></div></div><div class="meter"><span>Fadiga<b>${Math.round(d.fat)}/100</b></span><div class="track"><i style="width:${d.fat}%;background:${d.fat>CFG.fadigaMax?"var(--red)":d.fat>40?"var(--warn)":"var(--good)"}"></i></div></div></div>`}

export function statusChip(d){const[c,t]=status(d);return`<span class="chip ${c}">${t}</span>`}

export function vCanil(){
  return`<div class="sect"><div><div class="eyebrow">Noite ${S.dia} · ${ocupadas()} de ${capacidade()} vagas</div><h1 class="h-serif h-l">Meu canil</h1><p class="lead">Seus galgos, a condição de cada um e quem está pronto para correr hoje. Toque em um galgo para abrir a ficha.</p></div>
  <div class="push"><button class="btn" data-act="novodia">Encerrar a noite</button><button class="btn gold" data-nav="programa">Ver programa</button></div></div>
  ${S.dogs.length?`<div class="grid g-dogs">${S.dogs.map(d=>`<article class="card dogcard" data-open="${d.id}" tabindex="0">
    <div class="dc-top" data-tier="${tier(d)}"><canvas data-thumb="${d.coat}" width="100" height="64"></canvas><div style="min-width:0"><div class="dc-name">${esc(d.nome)}</div><div class="dc-sub"><span class="r-${d.rar}">${d.rar}</span> · nível ${nivelGalgo(d.xp).n}${d.pts?` · <b class="pts">+${d.pts}</b>`:""}</div>${tituloGalgo(d)?`<div class="dc-title">${tituloGalgo(d)}</div>`:""}</div><div class="dc-n"><b>${nota(d)}</b><span>Grade ${grade(d).g}</span></div></div>
    ${dogMeters(d)}
    ${d.traits.length?`<div class="traits">${d.traits.map(t=>`<span class="trait">${TRAITS.find(x=>x.id===t).nome}</span>`).join("")}</div>`:""}
    <div class="row" style="justify-content:space-between">${d.aluguel?`<span class="chip gold">Alugado · ${d.aluguel.restam} corridas</span>`:statusChip(d)}<span class="dc-sub">${d.vit||0} vitórias em ${d.corr||0} corridas</span></div></article>`).join("")}</div>`:`<div class="empty">Seu canil está vazio. Abra um pacote ou arremate um galgo no leilão.</div>`}`;
}

export function vPerfil(){
  const d=S.dogs.find(x=>x.id===S.sel);if(!d){S.view="canil";return vCanil()}
  const e=entryOf(d);ensureDog(d);const tabs=[["geral","Visão geral"],["treino","Treino"],["hist","Histórico"]];if(d.aluguel&&S.ptab==="treino")S.ptab="geral";const tabsOk=d.aluguel?tabs.filter(t=>t[0]!=="treino"):tabs;
  let body="";
  if(S.ptab==="geral")body=`<div class="pgrid"><div class="stage" id="stage"><span class="portrait-tag">Retrato · ${COATS[d.coat].n}</span></div>
    <div class="card"><div class="eyebrow">Retrato</div><h2 class="h-serif h-m" style="margin:4px 0 12px">${esc(d.nome)}</h2>
    <dl class="kv"><dt>Pelagem</dt><dd>${COATS[d.coat].n}</dd><dt>Sexo</dt><dd>${d.sexo}</dd><dt>Idade</dt><dd>${d.idade} anos</dd><dt>Estilo</dt><dd>${estilo(d)}</dd><dt>Distância</dt><dd>${distIdeal(d)} m</dd><dt>Piso</dt><dd>${pisoPref(d)}</dd><dt>Forma</dt><dd>${d.hist.length?d.hist.slice(0,5).map(h=>h.pos).join("-"):"Estreante"}</dd></dl></div></div>
    <div class="two" style="margin-top:14px"><div class="card"><h3>Condição física</h3><div class="cond">
      <div class="tile"><span>Condição</span><b>${d.cond}%</b><small>sobe com descanso</small></div>
      <div class="tile"><span>Fadiga</span><b style="color:${d.fat>CFG.fadigaMax?"var(--red)":"inherit"}">${Math.round(d.fat)}/100</b><small>menor é melhor</small></div>
      <div class="tile"><span>Afiação</span><b>${d.afi}%</b><small>sobe correndo</small></div>
      <div class="tile"><span>Energia</span><b>${Math.round(d.en)}/100</b><small>oficial ${ENERGIA.oficial} · amistoso ${ENERGIA.amistoso}</small></div></div>
      <div class="row" style="margin-top:12px">${statusChip(d)}</div></div>
    <div class="card"><h3>Próxima corrida</h3>${e?`<div class="h-serif h-m">${e.hora} · ${e.pista}</div><p class="lead">Grade ${e.grade} · ${e.dist} m · piso ${e.piso}</p><div class="row" style="margin-top:12px"><button class="btn gold" data-live="${e.id}">Ir para a corrida</button></div>`:`<div class="h-serif h-m">Nenhuma corrida marcada</div><p class="lead">Este galgo pode correr provas da grade ${grade(d).g} e vizinhas.</p><div class="row" style="margin-top:12px"><button class="btn gold" data-nav="programa">Procurar corrida</button></div>`}</div></div>
    <div class="two" style="margin-top:14px"><div class="card"><h3>Atributos</h3><div class="stats">${STATS.map(([k,f])=>`<div class="st"><span>${f}</span><div class="bar"><i style="width:${d.s[k]}%"></i></div>${rkv(d.s[k])}</div>`).join("")}</div></div>
    <div class="card"><h3>Cuidados e negócios</h3><p class="lead" style="margin-bottom:12px">Ração dá pontos em um atributo aleatório. Leiloar coloca o galgo no pregão para outros jogadores.</p>${d.aluguel?`<p class="lead">Galgo alugado de <b>${esc(d.aluguel.dono)}</b>. Restam ${d.aluguel.restam} provas oficiais; ${Math.round(d.aluguel.parte*100)}% dos prêmios vão para o dono. Não dá para treinar, alimentar ou vender.</p>`:`<div class="row"><button class="btn" data-act="racao" data-id="${d.id}">Dar ração · ${CFG.racao} CR</button><button class="btn" data-act="leiloar" data-id="${d.id}" ${e||d.emprestado?"disabled":""}>Leiloar galgo</button><button class="btn${d.emprestado?" on":""}" data-act="emprestar" data-id="${d.id}" ${e?"disabled":""}>${d.emprestado?"Cancelar empréstimo":"Emprestar esta noite"}</button></div>
    <p class="lead" style="margin-top:10px;font-size:13px">Emprestado, ele corre 2 provas para outro canil ao virar a noite. Você recebe ${Math.round(ALUGUEL.parteEmprestimo*100)}% dos prêmios e ele ganha metade do XP.</p><p class="lead" style="margin-top:6px">Valor estimado: <b>${fmt(valor(d))} CR</b></p>`}</div></div>
    ${carreira(d)}`;
  if(S.ptab==="treino"){const bonus=(lv("pista")-1)*8;body=`<div class="card"><div class="eyebrow">Programa de treino · ${d.trein}/${CFG.treinosDia} sessões hoje</div><h2 class="h-serif h-m" style="margin:4px 0 6px">Escolha o foco do treino</h2><p class="lead">Cada sessão custa ${CFG.treino} CR, soma 10 de fadiga e avança o programa. Ao chegar em 100%, o atributo ganha +3 pontos. Sua pista de treino dá +${bonus}% por sessão.</p>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:14px">${STATS.map(([k,f])=>{const p=d.prog[k]||0;return`<div class="card flat"><div class="row" style="justify-content:space-between;align-items:center"><b class="h-serif h-m">${f}</b><span class="chip">${d.s[k]}</span></div><div class="meter" style="margin:10px 0"><span>Progresso<b>${p}%</b></span><div class="track"><i style="width:${p}%;background:var(--gold)"></i></div></div><button class="btn sm" data-act="treino" data-id="${d.id}" data-k="${k}" ${d.trein>=CFG.treinosDia||d.fat>CFG.fadigaMax?"disabled":""}>Treinar ${f.toLowerCase()}</button></div>`}).join("")}</div></div>`}
  if(S.ptab==="hist")body=d.hist.length?`<div class="card tw"><table class="t"><thead><tr><th>Noite</th><th>Pista</th><th>Prova</th><th>Piso</th><th>Chegada</th><th>Tempo</th><th>Comentário</th></tr></thead><tbody>${d.hist.map(h=>`<tr><td class="n">${h.dia}</td><td>${h.pista}</td><td>${h.grade} · ${h.dist} m</td><td>${h.piso}</td><td class="n"><b>${h.pos}º</b>/6</td><td class="n">${h.tempo}s</td><td class="wrap">${h.coment}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">Este galgo ainda não correu. O histórico aparece aqui depois da primeira prova.</div>`;
  return`<button class="btn ghost sm" data-nav="canil">← Meu canil</button>
  <div class="prof-head" style="margin-top:12px"><div><div class="eyebrow">${d.aluguel?"Galgo alugado":"Meu galgo"} · <span class="r-${d.rar}">${d.rar}</span> · nível ${nivelGalgo(d.xp).n}${tituloGalgo(d)?" · "+tituloGalgo(d):""}</div><h1 class="h-serif h-xl">${esc(d.nome)}</h1><p class="lead">${d.sexo} · ${d.idade} anos · ${COATS[d.coat].n} · ${d.vit||0} vitórias em ${d.corr||0} corridas</p></div>
  <div class="tiles"><div class="tile"><span>Nota oficial</span><b>${nota(d)}</b></div><div class="tile"><span>Grade</span><b>${grade(d).g}</b></div><div class="tile"><span>Valor</span><b>${fmt(valor(d))}</b></div></div></div>
  <div class="subtabs">${tabsOk.map(([k,l])=>`<button class="tab" data-ptab="${k}" aria-current="${S.ptab===k}">${l}</button>`).join("")}</div>${body}`;
}

// carreira: nível, pontos de atributo, características conquistadas e troféus
function carreira(d){
  const lv=nivelGalgo(d.xp);
  return`<div class="two" style="margin-top:14px"><div class="card"><div class="rc-head"><h3 style="margin:0">Carreira</h3><span class="chip gold">Nível ${lv.n}</span></div>
    <div class="lvl" style="margin:4px 0 12px"><span>XP</span><div class="track"><i style="width:${lv.need?Math.round(lv.rest/lv.need*100):100}%"></i></div><small>${lv.need?`${lv.rest}/${lv.need}`:"nível máximo"}</small></div>
    <p class="lead" style="margin:0 0 10px">Ganha XP correndo: provas oficiais valem mais, vitórias e grades altas valem mais ainda. Cada nível dá 1 ponto (+${PONTO_ATRIB} no atributo que você escolher).</p>
    ${d.pts&&!d.aluguel?`<div class="eyebrow" style="margin-bottom:8px">${d.pts} ponto${d.pts>1?"s":""} para distribuir</div><div class="pt-grid">${STATS.map(([k,f])=>`<button class="btn sm" data-ponto="${k}" data-id="${d.id}" ${d.s[k]>=100?"disabled":""}>${f} ${d.s[k]} → ${Math.min(100,d.s[k]+PONTO_ATRIB)}</button>`).join("")}</div>`:`<p class="lead" style="margin:0;font-size:13px">Nenhum ponto para distribuir agora.</p>`}
    <h3 style="margin:18px 0 8px">Troféus</h3><div class="trofs">${TROFEUS.map(t=>`<span class="trof${d.trof.includes(t.id)?" on":""}">${t.nome}</span>`).join("")}</div></div>
  <div class="card"><h3>Características</h3><p class="lead" style="margin:0 0 8px">Conquistadas na pista, não compradas. Cada uma muda como o galgo corre.</p>
    ${TRAITS.map(t=>{const ok=d.traits.includes(t.id),p=Math.min(t.meta,d.feitos[t.id]||0);return`<div class="tr-row${ok?" on":""}"><div style="min-width:0"><b>${t.nome}</b><span>${ok?t.desc:t.feito}</span></div>${ok?'<span class="chip ok">Conquistada</span>':`<span class="tr-prog"><i style="width:${p/t.meta*100}%"></i></span><small>${p}/${t.meta}</small>`}</div>`}).join("")}</div></div>`;
}
