import { novaSemente } from '../race/rng.js';
import { GRADES, KEY, PISOS, PLAYERS, TRACKS } from '../data/constants.js';
import { lv, makeDog, rollRar, valor } from './dogs.js';
import { runHeadless } from '../race/live.js';
import { ENERGIA, emprestimoNoite, ensureDog, genOfertasAluguel } from './career.js';
import { toast } from '../ui/feedback.js';
import { ENTRY } from '../ui/views/programa.js';
import { clamp, pick, ri, rnd } from '../util.js';

export let S;

export function fresh(){
  S={v:2,uid:1,cr:2500,dia:1,dogs:[],ledger:[],plat:{loja:0,servicos:0,corrida:0,aposta:0,mercado:0},premios:0,races:[],lots:[],auction:null,fac:{canil:{lvl:1,ate:0},pista:{lvl:1,ate:0},clinica:{lvl:1,ate:0},cozinha:{lvl:1,ate:0}},view:"inicio",sel:null,ptab:"geral",lastPack:[],open:null};
  const d=makeDog("Raro","voce");d.nome="Faísca Real";S.dogs.push(d);
  genDay();genLots();genOfertasAluguel();
}

export function load(){try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.v===2){S=j;return true}}catch(e){}return false}

export function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

export function genDay(){
  S.races=Array.from({length:8},(_,i)=>{const G=GRADES[[5,4,4,3,3,2,1,0][i]];const m=30+i*15;
    return{id:++S.uid,hora:`${18+Math.floor(m/60)}:${String(m%60).padStart(2,"0")}`,pista:pick(TRACKS),dist:pick([380,480,480,525]),grade:G.g,fee:G.fee,piso:pick(PISOS),seed:novaSemente(),mine:[],npc:null,crowd:null,bet:null,status:"aberta",res:null}});
}

export function genLots(){S.lots=Array.from({length:4},()=>{const seller=Math.random()<.5?"Criador oficial":pick(PLAYERS);const d=makeDog(rollRar({Comum:30,Raro:42,"Épico":22,"Lendário":6}),seller);return{id:++S.uid,dog:d,seller,base:Math.round(valor(d)*rnd(.55,.75)/10)*10}})}

export function log(tipo,desc,v,key,pv){S.cr+=v;if(key)S.plat[key]+=pv;S.ledger.unshift({dia:S.dia,tipo,desc,v,plat:key?pv:0});if(S.ledger.length>300)S.ledger.length=300}

export function spend(v,tipo,desc,key){if(S.cr<v){toast("Saldo insuficiente. Ganhe CR correndo, nas missões e voltando todo dia.");return false}log(tipo,desc,-v,key,key?v:0);return true}

export function novaNoite(){
  const pend=S.races.filter(r=>r.status!=="fim"&&!r.amistoso&&(r.mine.length||r.palpite!=null));pend.forEach(runHeadless);
  // galgos emprestados correm para outro canil e voltam
  const emp=S.dogs.filter(d=>d.emprestado).map(emprestimoNoite);
  S.dia++;
  S.dogs.forEach(d=>{ensureDog(d);d.en=ENERGIA.max;d.hoje=0;d.trein=0;d.cond=clamp(d.cond+ri(4,9),0,100);d.afi=clamp(d.afi-ri(0,3),40,100)});
  Object.values(S.fac).forEach(f=>{if(f.ate&&f.ate<=S.dia){f.ate=0}});const rec=15+lv("clinica")*10;S.dogs.forEach(d=>d.fat=clamp(d.fat-rec,0,100));
  genDay();if(Math.random()<.6)genLots();genOfertasAluguel();emp.forEach((m,i)=>setTimeout(()=>toast(m),1200+i*900));S.open=null;ENTRY.race=null;toast(`Noite ${S.dia}: galgos descansaram ${rec} de fadiga`);
}
