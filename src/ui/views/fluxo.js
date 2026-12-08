import { CFG, GRADES } from '../../data/constants.js';
import { S } from '../../game/state.js';
import { esc, fmt } from '../../util.js';

export function vFluxo(){
  const P=S.plat,tot=P.loja+P.servicos+P.corrida+P.aposta+P.mercado;
  return`<div class="sect"><div><div class="eyebrow">Para a análise jurídica</div><h1 class="h-serif h-l">Fluxo do dinheiro</h1><p class="lead">Para onde vai cada crédito nesta demo. Os percentuais abaixo são os parâmetros do modelo que precisam ser avaliados.</p></div></div>
  <div class="kpis"><div class="tile"><span>Plataforma · total</span><b>${fmt(tot)}</b></div><div class="tile"><span>Loja (pacotes, ração, leilão oficial)</span><b>${fmt(P.loja)}</b></div><div class="tile"><span>Serviços (treino, tratador, obras)</span><b>${fmt(P.servicos)}</b></div><div class="tile"><span>Taxa de corridas</span><b>${fmt(P.corrida)}</b></div><div class="tile"><span>Taxa de apostas</span><b>${fmt(P.aposta)}</b></div><div class="tile"><span>Taxa de vendas</span><b>${fmt(P.mercado)}</b></div><div class="tile"><span>Prêmios de corrida pagos</span><b>${fmt(S.premios)}</b></div></div>
  <div class="rules"><div class="card"><h4>Loja e serviços</h4><ul><li>Pacotes, ração, treino, tratador e obras: <b>100% para a plataforma</b></li><li>Leilões do criador oficial: <b>100% para a plataforma</b></li><li>Raridade dos pacotes é sorteada, com chances publicadas</li></ul></div>
  <div class="card"><h4>Inscrições de corrida</h4><ul><li>Inscrição por grade: <b>A6 ${GRADES[5].fee} até A1 ${GRADES[0].fee} CR</b></li><li>Plataforma: <b>${CFG.rakeCorrida*100}%</b> do total</li><li>1º lugar: <b>${CFG.premio1*100}%</b> do restante · 2º: <b>${CFG.premio2*100}%</b></li><li>Máximo de ${CFG.corridasDia} corridas por galgo por noite</li></ul></div>
  <div class="card"><h4>Apostas de espectadores</h4><ul><li>Modelo de pote (apostas mútuas)</li><li>Plataforma: <b>${CFG.rakeAposta*100}%</b> · dono do vencedor: <b>${CFG.donoVencedor*100}%</b></li><li>Restante dividido entre quem acertou, proporcional ao valor</li></ul></div>
  <div class="card"><h4>Vendas entre jogadores</h4><ul><li>Leilão com lances e oferta direta após a corrida</li><li>Plataforma: <b>${CFG.taxaVenda*100}%</b> de cada venda, paga por quem vende</li></ul></div></div>
  <div class="callout" style="margin-bottom:18px">Não existe carteira real nesta demo: nada de depósito ou saque em USDT ou Pix. Os créditos são fictícios e não podem ser sacados. Essa integração só entra depois da análise jurídica.</div>
  <div class="eyebrow" style="margin-bottom:8px">Extrato da sessão</div>
  ${S.ledger.length?`<div class="card tw" style="padding:6px 8px"><table class="t"><thead><tr><th>Noite</th><th>Tipo</th><th>Descrição</th><th style="text-align:right">Você</th><th style="text-align:right">Plataforma</th></tr></thead><tbody>${S.ledger.slice(0,120).map(e=>`<tr><td class="n">${e.dia}</td><td>${e.tipo}</td><td>${esc(e.desc)}</td><td class="n ${e.v>=0?"pos-c":"neg-c"}" style="text-align:right">${e.v>=0?"+":""}${fmt(e.v)}</td><td class="n" style="text-align:right">${e.plat?"+"+fmt(e.plat):"—"}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">Nenhuma movimentação ainda.</div>`}`;
}
