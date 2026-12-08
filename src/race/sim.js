
export function instrMods(ins){const m={start:0,drain:1,speed:1,rail:false};if(ins.lar==="Explosiva"){m.start=.06;m.drain*=1.12}if(ins.lar==="Segurar"){m.start=-.04;m.drain*=.9}if(ins.esf==="Forçar"){m.speed*=1.035;m.drain*=1.25}if(ins.esf==="Poupar"){m.speed*=.975;m.drain*=.78}if(ins.pos==="Colar na cerca"){m.speed*=1.012;m.rail=true}if(ins.pos==="Por fora"){m.speed*=.995}return m}

export function mkSt(lanes){return lanes.map(l=>({pos:0,v:0,e:100,ph:Math.random()*6,n:0,bump:0,done:false,t:0,mods:instrMods(l.ins),r50:0,r75:0}))}

export function lenStr(m){if(m<.12)return"focinho";if(m<.3)return"cabeça";if(m<.55)return"½ corpo";const q=Math.round(m/1.1*4)/4,w=Math.floor(q),f=q-w;return(w?w:"")+({0:"",.25:"¼",.5:"½",.75:"¾"}[f]||"")+(q>1?" corpos":" corpo")}
