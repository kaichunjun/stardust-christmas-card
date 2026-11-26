// Project a tapered helix and its stardust into the card's viewing plane.
const sky=document.querySelector('#sky'), ctx=sky.getContext('2d');
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let rotating=!motion.matches, angle=.22, hue=331, width,height,unit,topY,treeH;
let seed=751019;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const tau=Math.PI*2, dust=[],heart=[],stars=[];
for(let i=0;i<7300;i++){
  const level=rand(), ribbon=i<4650, scatter=(rand()+rand()+rand()-1.5);
  const phi=ribbon?level*tau*7.4+scatter*.40:rand()*tau;
  const radius=Math.pow(level,.87)*(ribbon?1+scatter*.055:Math.sqrt(rand())*.99);
  dust.push({x:radius*Math.cos(phi),z:radius*Math.sin(phi),y:level+scatter*(ribbon?.013:.03),size:.28+rand()**3*.98,light:rand(),ribbon});
}
for(let i=0;i<1060;i++){
  const t=rand()*tau, r=i<310?.92+.08*rand():Math.sqrt(rand());
  heart.push({x:r*Math.sin(t)**3,y:-r*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16,a:.22+.77*rand(),s:.34+rand()*.67});
}
for(let i=0;i<230;i++)stars.push({x:rand(),y:rand(),r:.25+rand()**4*1.75,p:rand()*tau});
function resize(){width=sky.clientWidth;height=sky.clientHeight;const d=Math.min(devicePixelRatio||1,2);sky.width=Math.round(width*d);sky.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0);unit=Math.min(width*.325,height*.222);treeH=Math.min(height*.386,unit*2.65);topY=height*.60-treeH*.50;}
const palette=[];
function setHue(value){hue=value;palette.length=0;for(let i=0;i<48;i++)palette.push('hsl('+hue+' 55% '+(49+i*.99)+'%)')}
setHue(hue);resize();new ResizeObserver(resize).observe(sky);
let last=0, phase=0, drag=null;
function render(time){
 requestAnimationFrame(render);if(time-last<32)return;
 const dt=Math.min(65,time-last);last=time;if(rotating&&drag===null)angle+=dt*.00017;if(!motion.matches)phase+=dt*.00052;
 ctx.clearRect(0,0,width,height);const cx=width*.5;
 for(const s of stars){if(width<600&&s.r<.49)continue;const x=s.x*width,y=s.y*height;
 ctx.globalAlpha=.25+.42*(1+Math.sin(phase+s.p))/2;ctx.fillStyle='#e8dce8';ctx.beginPath();ctx.arc(x,y,s.r*.57,0,tau);ctx.fill();
 if(s.r>1.63){const k=s.r*2.3;ctx.globalAlpha*=.4;ctx.fillRect(x-k,y,k*2,.55);ctx.fillRect(x,y-k,.55,k*2);}}
 const c=Math.cos(angle),s=Math.sin(angle),scale=Math.max(.68,Math.min(unit/133,1.65));
 for(const p of dust){const z=p.x*s+p.z*c,depth=(1+z)/2;
 const x=cx+(p.x*c-p.z*s)*unit, y=topY+p.y*treeH+z*unit*.21;
 ctx.globalAlpha=(p.ribbon?.28:.12)+p.light*(p.ribbon?.52:.39)+z*.09;
 ctx.fillStyle=palette[Math.max(0,Math.min(47,Math.floor(6+depth*18+p.light*20+(1-p.y)*6)))];
 const size=p.size*scale;ctx.fillRect(x,y,size,size);
 if(p.light>.997&&p.ribbon){ctx.globalAlpha=.36;ctx.fillRect(x-2*size,y,5*size,.55);ctx.fillRect(x,y-2*size,.55,5*size);}
 }
 const hr=unit*.192,hy=topY-hr*1.23;
 ctx.fillStyle=palette[33];for(const p of heart){ctx.globalAlpha=p.a;const size=p.s*scale;ctx.fillRect(cx+p.x*hr,hy+p.y*hr,size,size)}
 ctx.globalAlpha=1;
}
requestAnimationFrame(render);
sky.onpointerdown=e=>{drag=e.clientX;sky.setPointerCapture(e.pointerId)};
sky.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.012;drag=e.clientX}};
sky.onlostpointercapture=()=>drag=null;
