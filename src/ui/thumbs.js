import { COATS } from '../data/constants.js';

export function draw2D(ctx,x,y,coat,sc){
  ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);const c=COATS[coat];
  ctx.strokeStyle=c.c;ctx.fillStyle=c.c;ctx.lineCap="round";
  ctx.lineWidth=2.6;[[-11,3],[-8,-2],[9,-3],[12,2]].forEach(([lx,s])=>{ctx.beginPath();ctx.moveTo(lx,1);ctx.lineTo(lx+s,12);ctx.stroke()});
  ctx.beginPath();ctx.moveTo(-15,-1);ctx.quadraticCurveTo(-24,3,-28,-1);ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,-1,15.5,5.6,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(7,0,8,6.4,.2,0,Math.PI*2);ctx.fill();
  if(c.s){ctx.fillStyle=c.s;for(let i=-12;i<12;i+=4){ctx.fillRect(i,-5,1.6,8)}ctx.fillStyle=c.c}
  ctx.lineWidth=4.4;ctx.beginPath();ctx.moveTo(11,-3);ctx.lineTo(17,-10);ctx.stroke();
  ctx.beginPath();ctx.ellipse(20,-11,5.2,3.3,.15,0,Math.PI*2);ctx.fill();
  ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(23,-11);ctx.lineTo(29,-9.5);ctx.stroke();
  ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(17,-13);ctx.lineTo(14,-16);ctx.stroke();
  ctx.restore();
}

export function thumbs(){document.querySelectorAll("canvas[data-thumb]:not([data-done])").forEach(c=>{c.dataset.done=1;const coat=+c.dataset.thumb,w=+c.width,h=+c.height,dpr=devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;c.style.width=w+"px";c.style.height=h+"px";const x=c.getContext("2d");x.scale(dpr,dpr);draw2D(x,w/2-2,h/2+5,coat,w/64)})}
