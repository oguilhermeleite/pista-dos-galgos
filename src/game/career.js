// Carreira do galgo: energia diária, XP e nível, características conquistadas por feitos,
// troféus, provas amistosas e aluguel (alugar galgo de outro canil e emprestar o seu).
import { GRADES, PLAYERS, STATS } from '../data/constants.js';
import { grade, makeDog, nota, rollRar } from './dogs.js';
import { S, log } from './state.js';
import { clamp, pick, ri, rnd } from '../util.js';

// ---------- energia ----------
export const ENERGIA={max:100,oficial:50,amistoso:20};  // 2 provas oficiais por noite
export const podeOficial=d=>(d.en??100)>=ENERGIA.oficial;
export const podeAmistoso=d=>(d.en??100)>=ENERGIA.amistoso;

// ---------- XP e nível do galgo ----------
export const NIVEL_MAX=20;
export function nivelGalgo(xp=0){let n=1,rest=xp,need=60;while(rest>=need&&n<NIVEL_MAX){rest-=need;n++;need=60+(n-1)*40}return{n,rest,need:n>=NIVEL_MAX?0:need}}
export function xpCorrida(p,gr,amistoso){if(amistoso)return 8+(p===1?4:0);const gb=6-GRADES.findIndex(g=>g.g===gr);return 20+gb*3+({1:25,2:15,3:10}[p]||0)}
// devolve quantos níveis o galgo subiu
export function darXpGalgo(d,q){ensureDog(d);const a=nivelGalgo(d.xp).n;d.xp+=q;const b=nivelGalgo(d.xp).n;if(b>a)d.pts+=b-a;return b-a}
export const PONTO_ATRIB=2; // cada ponto de nível vale +2 no atributo escolhido

// ---------- características (conquistadas por feitos) ----------
// efeito: lido pela simulação da corrida (race/sim.js)
export const TRAITS=[
  {id:"chegada",nome:"Chegada forte",desc:"Mais força nos últimos metros",feito:"Vencer 3 provas vindo de 3º ou pior na reta",meta:3,conta:c=>c.oficial&&c.pos===1&&c.r75>=3},
  {id:"puxador",nome:"Puxador nato",desc:"Largada mais rápida",feito:"Vencer 3 provas liderando desde a largada",meta:3,conta:c=>c.oficial&&c.pos===1&&c.r50===1},
  {id:"lama",nome:"Rei da lama",desc:"Rende mais em piso pesado",feito:"Vencer 3 provas em piso pesado",meta:3,conta:c=>c.oficial&&c.pos===1&&c.piso==="Pesado"},
  {id:"folego",nome:"Fôlego de ferro",desc:"Cansa menos em provas longas",feito:"Completar 5 provas de 525 m",meta:5,conta:c=>c.dist===525},
  {id:"frio",nome:"Cabeça fria",desc:"Corre mais regular, com menos oscilação",feito:"Completar 12 provas oficiais",meta:12,conta:c=>c.oficial},
  {id:"podio",nome:"Faro de pódio",desc:"Leve ganho de ritmo em provas oficiais",feito:"Terminar 6 provas oficiais no pódio",meta:6,conta:c=>c.oficial&&c.pos<=3},
];

// ---------- troféus ----------
export const TROFEUS=[
  {id:"v1",nome:"Primeira vitória",ok:d=>d.vit>=1},
  {id:"v5",nome:"5 vitórias",ok:d=>d.vit>=5},
  {id:"v15",nome:"15 vitórias",ok:d=>d.vit>=15},
  {id:"a3",nome:"Vencedor A3",ok:d=>d.melhor<=2},
  {id:"a2",nome:"Vencedor A2",ok:d=>d.melhor<=1},
  {id:"a1",nome:"Campeão A1",ok:d=>d.melhor<=0},
  {id:"n10",nome:"Nível 10",ok:d=>nivelGalgo(d.xp).n>=10},
  {id:"c25",nome:"25 corridas",ok:d=>d.corr>=25},
];
export function tituloGalgo(d){ensureDog(d);for(const id of["a1","a2","a3","v15","v5","v1"])if(d.trof.includes(id))return TROFEUS.find(t=>t.id===id).nome;return null}

export function ensureDog(d){d.en??=ENERGIA.max;d.xp??=0;d.pts??=0;d.feitos??={};d.traits??=[];d.trof??=[];d.melhor??=99;d.vit??=0;d.corr??=0;return d}

// chamado depois de cada corrida de um galgo seu; devolve mensagens para o resultado
export function registrarCorrida(d,c){
  ensureDog(d);const msgs=[];
  if(c.oficial&&c.pos===1){const gi=GRADES.findIndex(g=>g.g===c.grade);if(gi<d.melhor)d.melhor=gi}
  const up=darXpGalgo(d,xpCorrida(c.pos,c.grade,!c.oficial));
  msgs.push(`${d.nome} ganhou <b>+${xpCorrida(c.pos,c.grade,!c.oficial)} XP</b>${up?` e subiu para o <b>nível ${nivelGalgo(d.xp).n}</b> (+${up} ponto${up>1?"s":""} de atributo)`:""}.`);
  for(const t of TRAITS){if(d.traits.includes(t.id))continue;if(t.conta(c)){d.feitos[t.id]=(d.feitos[t.id]||0)+1;if(d.feitos[t.id]>=t.meta){d.traits.push(t.id);msgs.push(`Nova característica: <b>${t.nome}</b>. ${t.desc}.`)}}}
  for(const t of TROFEUS){if(!d.trof.includes(t.id)&&t.ok(d)){d.trof.push(t.id);msgs.push(`Troféu conquistado: <b>${t.nome}</b>.`)}}
  return msgs;
}

// ---------- aluguel ----------
export const ALUGUEL={corridas:3,parteDono:.4,maxAlugados:2,parteEmprestimo:.4};
export function genOfertasAluguel(){
  S.rentOffers=Array.from({length:4},()=>{const band=56+ri(0,20);const d=makeDog(rollRar({Raro:45,"Épico":40,"Lendário":15}),pick(PLAYERS),band);ensureDog(d);
    d.xp=ri(300,1600);d.pts=0;d.vit=ri(3,14);d.corr=d.vit+ri(6,20);d.melhor=GRADES.findIndex(g=>g.g===grade(d).g);
    const t=[...TRAITS].sort(()=>Math.random()-.5).slice(0,ri(1,2));d.traits=t.map(x=>x.id);d.trof=TROFEUS.filter(x=>x.ok(d)).map(x=>x.id);
    return{id:++S.uid,dog:d,dono:d.owner}});
}
export const alugados=()=>S.dogs.filter(d=>d.aluguel);
export function alugar(id){
  const o=(S.rentOffers||[]).find(x=>x.id===id);if(!o)return"Oferta não encontrada";
  if(alugados().length>=ALUGUEL.maxAlugados)return`Você pode ter no máximo ${ALUGUEL.maxAlugados} galgos alugados`;
  const d=o.dog;d.id=++S.uid;d.aluguel={dono:o.dono,restam:ALUGUEL.corridas,parte:ALUGUEL.parteDono};d.en=ENERGIA.max;d.fat=0;d.hist=[];d.prog={};d.trein=0;d.hoje=0;
  S.dogs.push(d);S.rentOffers=S.rentOffers.filter(x=>x!==o);return null;
}
// emprestar o seu galgo por uma noite: ele corre para outro canil e você recebe parte do prêmio
export function emprestimoNoite(d){
  ensureDog(d);const tenant=pick(PLAYERS),n=2,G=GRADES.find(g=>g.g===grade(d).g),liq=G.fee*6*.9;let cr=0;const pos=[];
  for(let i=0;i<n;i++){const p=clamp(Math.round(rnd(1,6.4)-(nota(d)-50)/12),1,6);pos.push(p);cr+=(p===1?liq*.7:p===2?liq*.3:0)*ALUGUEL.parteEmprestimo;d.corr++;if(p===1)d.vit++;darXpGalgo(d,Math.round(xpCorrida(p,G.g,false)*.5))}
  d.fat=clamp(d.fat+30,0,100);d.emprestado=false;cr=Math.round(cr);
  log("Empréstimo",`${d.nome} correu ${n} provas para ${tenant} (${pos.map(p=>p+"º").join(", ")})`,cr);
  return`${d.nome} correu para ${tenant}: ${pos.map(p=>p+"º").join(" e ")}. Você recebeu ${cr} CR.`;
}
