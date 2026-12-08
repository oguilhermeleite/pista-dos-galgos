import { CFG, COATS, STATS } from '../../data/constants.js';
import { capacidade, distIdeal, entryOf, estilo, grade, lv, nota, pisoPref, status, tier, valor } from '../../game/dogs.js';
import { S } from '../../game/state.js';
import { rkv } from '../feedback.js';
import { esc, fmt } from '../../util.js';

export function dogMeters(d){return`<div class="meters"><div class="meter"><span>Condição<b>${d.cond}%</b></span><div class="track"><i style="width:${d.cond}%"></i></div></div><div class="meter"><span>Fadiga<b>${Math.round(d.fat)}/100</b></span><div class="track"><i style="width:${d.fat}%;background:${d.fat>CFG.fadigaMax?"var(--red)":d.fat>40?"var(--warn)":"var(--good)"}"></i></div></div></div>`}

export function statusChip(d){const[c,t]=status(d);return`<span class="chip ${c}">${t}</span>`}

export function vCanil(){
  return`<div class="sect"><div><div class="eyebrow">Noite ${S.dia} · ${S.dogs.length} de ${capacidade()} vagas</div><h1 class="h-serif h-l">Meu canil</h1><p class="lead">Seus galgos, a condição de cada um e quem está pronto para correr hoje. Toque em um galgo para abrir a ficha.</p></div>
  <div class="push"><button class="btn" data-act="novodia">Encerrar a noite</button><button class="btn gold" data-nav="programa">Ver programa</button></div></div>
  ${S.dogs.length?`<div class="grid g-dogs">${S.dogs.map(d=>`<article class="card dogcard" data-open="${d.id}" tabindex="0">
    <div class="dc-top" data-tier="${tier(d)}"><canvas data-thumb="${d.coat}" width="100" height="64"></canvas><div style="min-width:0"><div class="dc-name">${esc(d.nome)}</div><div class="dc-sub"><span class="r-${d.rar}">${d.rar}</span> · ${d.sexo} · ${d.idade} anos</div></div><div class="dc-n"><b>${nota(d)}</b><span>Grade ${grade(d).g}</span></div></div>
    ${dogMeters(d)}
    <div class="row" style="justify-content:space-between">${statusChip(d)}<span class="dc-sub">${d.vit||0} vitórias em ${d.corr||0} corridas</span></div></article>`).join("")}</div>`:`<div class="empty">Seu canil está vazio. Abra um pacote ou arremate um galgo no leilão.</div>`}`;
}

export function vPerfil(){
  const d=S.dogs.find(x=>x.id===S.sel);if(!d){S.view="canil";return vCanil()}
  const e=entryOf(d);const tabs=[["geral","Visão geral"],["treino","Treino"],["hist","Histórico"]];
  let body="";
  if(S.ptab==="geral")body=`<div class="pgrid"><div class="stage" id="stage"><span class="portrait-tag">Retrato · ${COATS[d.coat].n}</span></div>
    <div class="card"><div class="eyebrow">Retrato</div><h2 class="h-serif h-m" style="margin:4px 0 12px">${esc(d.nome)}</h2>
    <dl class="kv"><dt>Pelagem</dt><dd>${COATS[d.coat].n}</dd><dt>Sexo</dt><dd>${d.sexo}</dd><dt>Idade</dt><dd>${d.idade} anos</dd><dt>Estilo</dt><dd>${estilo(d)}</dd><dt>Distância</dt><dd>${distIdeal(d)} m</dd><dt>Piso</dt><dd>${pisoPref(d)}</dd><dt>Forma</dt><dd>${d.hist.length?d.hist.slice(0,5).map(h=>h.pos).join("-"):"Estreante"}</dd></dl></div></div>
    <div class="two" style="margin-top:14px"><div class="card"><h3>Condição física</h3><div class="cond">
      <div class="tile"><span>Condição</span><b>${d.cond}%</b><small>sobe com descanso</small></div>
      <div class="tile"><span>Fadiga</span><b style="color:${d.fat>CFG.fadigaMax?"var(--red)":"inherit"}">${Math.round(d.fat)}/100</b><small>menor é melhor</small></div>
      <div class="tile"><span>Afiação</span><b>${d.afi}%</b><small>sobe correndo</small></div>
      <div class="tile"><span>Corridas hoje</span><b>${d.hoje}/${CFG.corridasDia}</b><small>limite diário</small></div></div>
      <div class="row" style="margin-top:12px">${statusChip(d)}</div></div>
    <div class="card"><h3>Próxima corrida</h3>${e?`<div class="h-serif h-m">${e.hora} · ${e.pista}</div><p class="lead">Grade ${e.grade} · ${e.dist} m · piso ${e.piso}</p><div class="row" style="margin-top:12px"><button class="btn gold" data-live="${e.id}">Ir para a corrida</button></div>`:`<div class="h-serif h-m">Nenhuma corrida marcada</div><p class="lead">Este galgo pode correr provas da grade ${grade(d).g} e vizinhas.</p><div class="row" style="margin-top:12px"><button class="btn gold" data-nav="programa">Procurar corrida</button></div>`}</div></div>
    <div class="two" style="margin-top:14px"><div class="card"><h3>Atributos</h3><div class="stats">${STATS.map(([k,f])=>`<div class="st"><span>${f}</span><div class="bar"><i style="width:${d.s[k]}%"></i></div>${rkv(d.s[k])}</div>`).join("")}</div></div>
    <div class="card"><h3>Cuidados e negócios</h3><p class="lead" style="margin-bottom:12px">Ração dá pontos em um atributo aleatório. Leiloar coloca o galgo no pregão para outros jogadores.</p><div class="row"><button class="btn" data-act="racao" data-id="${d.id}">Dar ração · ${CFG.racao} CR</button><button class="btn" data-act="leiloar" data-id="${d.id}" ${e?"disabled":""}>Leiloar galgo</button></div><p class="lead" style="margin-top:10px">Valor estimado: <b>${fmt(valor(d))} CR</b></p></div></div>`;
  if(S.ptab==="treino"){const bonus=(lv("pista")-1)*8;body=`<div class="card"><div class="eyebrow">Programa de treino · ${d.trein}/${CFG.treinosDia} sessões hoje</div><h2 class="h-serif h-m" style="margin:4px 0 6px">Escolha o foco do treino</h2><p class="lead">Cada sessão custa ${CFG.treino} CR, soma 10 de fadiga e avança o programa. Ao chegar em 100%, o atributo ganha +3 pontos. Sua pista de treino dá +${bonus}% por sessão.</p>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:14px">${STATS.map(([k,f])=>{const p=d.prog[k]||0;return`<div class="card flat"><div class="row" style="justify-content:space-between;align-items:center"><b class="h-serif h-m">${f}</b><span class="chip">${d.s[k]}</span></div><div class="meter" style="margin:10px 0"><span>Progresso<b>${p}%</b></span><div class="track"><i style="width:${p}%;background:var(--gold)"></i></div></div><button class="btn sm" data-act="treino" data-id="${d.id}" data-k="${k}" ${d.trein>=CFG.treinosDia||d.fat>CFG.fadigaMax?"disabled":""}>Treinar ${f.toLowerCase()}</button></div>`}).join("")}</div></div>`}
  if(S.ptab==="hist")body=d.hist.length?`<div class="card tw"><table class="t"><thead><tr><th>Noite</th><th>Pista</th><th>Prova</th><th>Piso</th><th>Chegada</th><th>Tempo</th><th>Comentário</th></tr></thead><tbody>${d.hist.map(h=>`<tr><td class="n">${h.dia}</td><td>${h.pista}</td><td>${h.grade} · ${h.dist} m</td><td>${h.piso}</td><td class="n"><b>${h.pos}º</b>/6</td><td class="n">${h.tempo}s</td><td class="wrap">${h.coment}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">Este galgo ainda não correu. O histórico aparece aqui depois da primeira prova.</div>`;
  return`<button class="btn ghost sm" data-nav="canil">← Meu canil</button>
  <div class="prof-head" style="margin-top:12px"><div><div class="eyebrow">Meu galgo · <span class="r-${d.rar}">${d.rar}</span></div><h1 class="h-serif h-xl">${esc(d.nome)}</h1><p class="lead">${d.sexo} · ${d.idade} anos · ${COATS[d.coat].n} · ${d.vit||0} vitórias em ${d.corr||0} corridas</p></div>
  <div class="tiles"><div class="tile"><span>Nota oficial</span><b>${nota(d)}</b></div><div class="tile"><span>Grade</span><b>${grade(d).g}</b></div><div class="tile"><span>Valor</span><b>${fmt(valor(d))}</b></div></div></div>
  <div class="subtabs">${tabs.map(([k,l])=>`<button class="tab" data-ptab="${k}" aria-current="${S.ptab===k}">${l}</button>`).join("")}</div>${body}`;
}
