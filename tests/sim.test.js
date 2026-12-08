// Testa que a corrida é determinística: mesma semente + mesmas entradas = mesma corrida, quadro a quadro.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulateRace, sampleTimeline } from '../src/race/sim.js';
import { mulberry32 } from '../src/race/rng.js';

const ins=[{lar:'Explosiva',esf:'Normal',pos:'Colar na cerca'},{lar:'Normal',esf:'Forçar',pos:'Livre'},{lar:'Segurar',esf:'Poupar',pos:'Por fora'},{lar:'Normal',esf:'Normal',pos:'Colar na cerca'},{lar:'Explosiva',esf:'Forçar',pos:'Livre'},{lar:'Normal',esf:'Poupar',pos:'Colar na cerca'}];
const entradas=ins.map((x,lane)=>({lane,s:{vel:52+lane*3,est:48+(lane*7)%20,for:50+lane,res:55-lane,lar:45+(lane*11)%25,foc:50+lane*2},cond:92,afi:70,fat:lane*4,ins:x,handlerBonus:lane%2?1.012:1.01,pisoPref:lane%3?'Normal':'Pesado',distIdeal:lane%2?480:525}));
const opts={dist:480,piso:'Normal'};
const clone=o=>JSON.parse(JSON.stringify(o));

test('mesma semente e mesmas entradas dão resultado idêntico (3 execuções)',()=>{
  const a=simulateRace(123456789,clone(entradas),opts);
  const b=simulateRace(123456789,clone(entradas),opts);
  const c=simulateRace(123456789,clone(entradas),opts);
  assert.deepEqual(a,b);assert.deepEqual(b,c);
});

test('semente diferente muda a corrida',()=>{
  const a=simulateRace(1,clone(entradas),opts),b=simulateRace(2,clone(entradas),opts);
  assert.notDeepEqual(a.timeline.pos,b.timeline.pos);
});

test('resultado é coerente',()=>{
  const r=simulateRace(42,clone(entradas),opts);
  assert.equal(r.finishOrder.length,6);
  assert.deepEqual([...r.finishOrder].sort(),[0,1,2,3,4,5]);
  for(let k=1;k<r.times.length;k++)assert.ok(r.times[k]>=r.times[k-1],'tempos em ordem');
  const fim=sampleTimeline(r.timeline,r.timeline.frames/r.timeline.hz);
  fim.pos.forEach(p=>assert.ok(p>=480,'todos cruzam a linha'));
  assert.equal(r.timeline.pos[0].every(p=>p===0),true);
});

test('entradas não são alteradas pela simulação',()=>{
  const e=clone(entradas);simulateRace(7,e,opts);assert.deepEqual(e,entradas);
});

test('mulberry32 é reprodutível',()=>{
  const g1=mulberry32(99),g2=mulberry32(99);
  for(let i=0;i<1000;i++)assert.equal(g1(),g2());
});
