// Progresso do jogador: missões da noite, nível do canil (XP), sequência de dias e ranking semanal.
// Por enquanto fica salvo no navegador; no Passo 4 passa para o Firestore.
import { PLAYERS } from '../data/constants.js';
import { S, log, save } from './state.js';
import { mulberry32, seedFromString } from '../race/rng.js';
import { toast } from '../ui/feedback.js';

export const MISSOES=[
  {id:"treino",nome:"Treinar um galgo",meta:1,cr:60,xp:30,ic:"canil"},
  {id:"corrida",nome:"Correr uma prova",meta:1,cr:90,xp:50,ic:"programa"},
  {id:"palpite",nome:"Dar um palpite",meta:1,cr:40,xp:20,ic:"live"},
];
export const PONTOS={1:10,2:6,3:4,palpiteVencedor:8,palpitePodio:3};

const dataLocal=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
// semana começa na segunda-feira
export function semanaId(d=new Date()){const x=new Date(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return dataLocal(x)}

export function ensureProgress(){
  S.xp??=0;S.kennel??="Meu canil";S.streak??={last:null,count:0};S.rank??={sem:null,pts:0,hist:[]};
  if(!S.miss||S.miss.dia!==S.dia)S.miss={dia:S.dia,prog:{},pago:{}};
  const sem=semanaId();
  if(S.rank.sem!==sem){
    if(S.rank.sem)S.rank.hist.unshift({sem:S.rank.sem,pts:S.rank.pts,pos:posicao()});
    S.rank={sem,pts:0,hist:(S.rank.hist||[]).slice(0,8)};
  }
}

export function nivel(xp=S.xp||0){let n=1,rest=xp,need=100;while(rest>=need){rest-=need;n++;need=100+(n-1)*60}return{n,rest,need}}

export function ganhaXp(q){const antes=nivel().n;S.xp=(S.xp||0)+q;const depois=nivel().n;if(depois>antes)toast(`Seu canil subiu para o nível ${depois}`)}

// chamada uma vez por visita: conta dias seguidos de calendário
export function checkStreak(){
  ensureProgress();const hoje=dataLocal(),s=S.streak;if(s.last===hoje)return null;
  const ontem=dataLocal(new Date(Date.now()-864e5));s.count=s.last===ontem?s.count+1:1;s.last=hoje;
  const cr=Math.min(s.count,7)*25;log("Sequência",`${s.count} ${s.count>1?"dias seguidos":"dia"}`,cr);ganhaXp(10);save();
  return{count:s.count,cr};
}

export function missao(id,q=1){
  ensureProgress();const m=MISSOES.find(x=>x.id===id);if(!m)return;const p=S.miss.prog;
  if((p[id]||0)>=m.meta)return;p[id]=(p[id]||0)+q;
  if(p[id]>=m.meta)toast(`Missão concluída: ${m.nome}. Resgate no Início.`);
}

export function resgatar(id){
  ensureProgress();const m=MISSOES.find(x=>x.id===id);if(!m)return false;
  if((S.miss.prog[id]||0)<m.meta||S.miss.pago[id])return false;
  S.miss.pago[id]=true;log("Missão",m.nome,m.cr);ganhaXp(m.xp);toast(`+${m.cr} CR e +${m.xp} XP`);return true;
}

export function pontua(q){ensureProgress();S.rank.pts+=q}

// Rivais simulados até o modo comunidade: pontuação fixa por semana, cresce com os dias da semana.
export function ranking(){
  ensureProgress();const g=mulberry32(seedFromString(S.rank.sem)),frac=((new Date().getDay()+6)%7+1)/7;
  const lista=PLAYERS.map(n=>({nome:n,pts:Math.round((g()*230+40)*frac)}));
  lista.push({nome:S.kennel,pts:S.rank.pts,voce:true});
  return lista.sort((a,b)=>b.pts-a.pts||(a.voce?-1:b.voce?1:0));
}
export function posicao(){return ranking().findIndex(x=>x.voce)+1}
