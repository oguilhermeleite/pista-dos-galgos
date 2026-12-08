import { CFG, COATS, GRADES, N1, N2, RAR, STATS } from '../data/constants.js';
import { S } from './state.js';
import { clamp, pick, ri, rnd } from '../util.js';

export function rollRar(odds,g=Math.random){let r=g()*100;for(const[k,v]of Object.entries(odds)){if((r-=v)<=0)return k}return"Comum"}

// g: gerador opcional. Com a semente da prova, o grid sai igual em todo aparelho.
export function makeDog(rar,owner,band,g){
  const r=RAR[rar],s={};STATS.forEach(([k])=>s[k]=ri(r.min,r.max,g));
  if(band){const n=nota({s});const shift=band-n;STATS.forEach(([k])=>s[k]=clamp(Math.round(s[k]+shift+rnd(-3,3,g)),20,96))}
  return{id:S?++S.uid:1,nome:pick(N1,g)+" "+pick(N2,g),rar,owner,s,sexo:pick(["Macho","Fêmea"],g),idade:ri(2,4,g),coat:ri(0,COATS.length-1,g),fat:0,cond:ri(88,100,g),afi:ri(60,80,g),hoje:0,trein:0,prog:{},hist:[],vit:0,corr:0,forma:Array.from({length:3},()=>ri(1,6,g)).join("-")};
}

export function nota(d){const s=d.s;return Math.round(s.vel*.3+s.est*.18+s.for*.1+s.res*.14+s.lar*.14+s.foc*.14)}

export function valor(d){return Math.round(nota(d)**2/7)}

export function grade(d){const n=nota(d);return GRADES.find(g=>n>=g.min)}

export function gi(g){return GRADES.findIndex(x=>x.g===g)}

export function estilo(d){return d.s.lar>d.s.est+8?"Puxador, gosta de liderar":d.s.est>d.s.lar+8?"Vem de trás no final":"Versátil"}

export function distIdeal(d){return d.s.est>d.s.vel+4?525:d.s.lar>d.s.est+6?380:480}

export function pisoPref(d){return d.s.for>62?"Pesado":d.s.vel>60?"Rápido":"Normal"}

export function lv(k){const f=S.fac[k];return f.ate>S.dia?f.lvl-1:f.lvl}

export function capacidade(){return 2+lv("canil")*2}

// galgos próprios ocupam vaga; alugados não
export function ocupadas(){return S.dogs.filter(d=>!d.aluguel).length}

export function status(d){if(d.fat>CFG.fadigaMax)return["bad","Precisa descansar"];if(d.emprestado)return["gold","Emprestado esta noite"];if((d.en??100)<50)return["warn","Sem energia para prova oficial"];if(entryOf(d))return["gold","Inscrito"];return["ok","Pronto para correr"]}

export function entryOf(d){return S.races.find(r=>r.status!=="fim"&&r.mine.some(m=>m.dogId===d.id))}

export function rank(v){return v>=90?"S":v>=80?"A":v>=70?"B":v>=60?"C":v>=50?"D":v>=40?"E":v>=30?"F":"G"}

export function tier(d){const n=nota(d);return n>=72?"especial":n>=60?"ouro":n>=46?"prata":"bronze"}
