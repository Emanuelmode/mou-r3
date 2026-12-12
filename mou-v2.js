/* MOU/R³ · Gráficos didácticos locales. No usan registros experimentales. */
'use strict';
const $ = id => document.getElementById(id);
const nav = $('mainNav'), menu = $('menuButton');
function menuState(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
  menu.textContent=open?'×':'☰';
}
menu.onclick=()=>menuState(!nav.classList.contains('open'));
nav.onclick=()=>menuState(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape') menuState(false)});
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const noise=i=>{const r=Math.sin(i*12.9898+78.233)*43758.5453;return 2*(r-Math.floor(r))-1};
const signal=seq(520,i=>Math.sin(i*.065)+.36*Math.sin(i*.161)+.12*Math.sin(i*.337));
function chart(id,control,paint,rotate=false) {
  const box=$(id), canvas=document.createElement('canvas');
  const title=box.parentNode.querySelector('.graph-note').textContent;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',title);
  box.appendChild(canvas);
  let yaw=-.66, tilt=.52, start;
  function update(){
    const w=box.clientWidth,h=box.clientHeight;
    if(!w||!h)return;
    const ctx=canvas.getContext('2d'),d=Math.min(devicePixelRatio,2);
    canvas.width=w*d;canvas.height=h*d;
    ctx.scale(d,d);
    ctx.font='12px system-ui';
    ctx.lineJoin='round';
    if(control) $(control==='lambdaSlider'?'lambdaValue':control+'Value').textContent=$(control).value;
    const project=(x,y,z)=>{
      const m=Math.min(w*.285,h*.34), depth=x*Math.sin(yaw)+y*Math.cos(yaw);
      return [w/2+m*(x*Math.cos(yaw)-y*Math.sin(yaw)),h*.52+m*(depth*Math.sin(tilt)-z*Math.cos(tilt)),depth];
    };
    function line(points,color,width=1.4,fill=null){
      ctx.beginPath();
      points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    function label(text,x,y,color='#b5c7dc',align='left'){
      ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(text,x,y);
    }
    function axes(xmin,xmax,ymin,ymax,xtitle,ytitle){
      const xy=(a,b)=>[46+(w-61)*(a-xmin)/(xmax-xmin),h-47-(h-89)*(b-ymin)/(ymax-ymin)];
      for(let i=0;i<=4;i++){
        const xx=xmin+(xmax-xmin)*i/4,yy=ymin+(ymax-ymin)*i/4;
        line([xy(xx,ymin),xy(xx,ymax)],'#233046',1);
        line([xy(xmin,yy),xy(xmax,yy)],'#233046',1);
        label(String(+xx.toFixed(2)),xy(xx,0)[0],h-26,'#97aeca','center');
        label(String(+yy.toFixed(2)),36,xy(0,yy)[1]+4,'#97aeca','right');
      }
      label(xtitle,w/2,h-5,'#c1cee5','center');label(ytitle,10,17);
      return xy;
    }
    paint({project,line,label,axes,w,h,v:control?Number($(control).value):0});
  }
  if(rotate){
    canvas.style.cursor='grab';canvas.style.touchAction='none';canvas.tabIndex=0;
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY,yaw,tilt]};
    canvas.onpointermove=e=>{
      if(!start)return;
      yaw=start[2]+.008*(e.clientX-start[0]);
      tilt=Math.max(.08,Math.min(1.44,start[3]+.008*(e.clientY-start[1])));update()
    };
    canvas.onlostpointercapture=()=>{start=null};
    canvas.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();
      yaw+=e.key==='ArrowLeft'?-.13:e.key==='ArrowRight'?.13:0;
      tilt=Math.max(.08,Math.min(1.44,tilt+(e.key==='ArrowUp'?.09:e.key==='ArrowDown'?-.09:0)));
      update();
    };
  }
  if(control) $(control).oninput=update;
  new ResizeObserver(update).observe(box);update();
}

chart('mouSurface',null,({project,line,label,w,h})=>{
  const mesh=[],n=36;
  function point(i,j){
    const x=i*2/n-1,y=j*2/n-1;
    const u=Math.exp(-3.7*(x-.35*y)**2-1.65*y*y);
    return [...project(x,y,1.22*u-.46),u];
  }
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const points=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];
    mesh.push({points,d:points.reduce((a,p)=>a+p[2],0),u:points.reduce((a,p)=>a+p[3]/4,0)});
  }
  mesh.sort((a,b)=>a.d-b.d).forEach(({points,u})=>{
    line(points,'rgba(185,226,255,.35)',.6,'hsl('+(254-95*u)+',74%,'+(31+32*u)+'%)');
  });
  label('Utilidad conceptual',9,18,'#79eddd');label('ε  ×  τ',w/2,h-9,'#a6baf0','center');
},true);
chart('embeddingChart','embeddingTau',({v,project,line,label})=>{
  const points=seq(signal.length-2*v,i=>project(signal[i+2*v]*.71,signal[i+v]*.71,signal[i]*.71));
  for(let i=1;i<points.length;i++)line([points[i-1],points[i]],'hsl('+(260-97*i/points.length)+',93%,72%)',1.9);
  label('x(t)  ·  x(t−τ)  ·  x(t−2τ)',8,17);
},true);
function corr(k){
  const a=signal.slice(k),b=signal.slice(0,a.length);
  const center=s=>{const avg=s.reduce((x,y)=>x+y)/s.length;return s.map(x=>x-avg)};
  const x=center(a),y=center(b),dot=(u,v)=>u.reduce((a,t,i)=>a+t*v[i],0);
  return dot(x,y)/Math.sqrt(dot(x,x)*dot(y,y));
}
const correlations=seq(65,corr);
chart('delayChart','delayTau',({v,axes,line,label,w})=>{
  const xy=axes(0,64,-1,1,'Retardo en muestras','Correlación');
  line(correlations.map((r,i)=>xy(i,r)),'#38dfff',2.4);
  line([xy(v,-1),xy(v,1)],'#b097ff',1.6);
  label('r = '+correlations[v].toFixed(3),w-10,17,'#a78bfa','right');
});
chart('lyapunovChart','lambdaSlider',({v,axes,line})=>{
  const xy=axes(0,16,-6,14,'Tiempo simulado','ln [δ(t) / δ(0)]');
  line([xy(0,0),xy(16,0)],'#596489');
  line([xy(0,0),xy(16,v*16)],'#6ee7b7',2.6);
});
chart('d2Chart','d2Noise',({v,axes,line})=>{
  const xy=axes(-2,1,-5,0,'log₁₀ del radio','log₁₀ C(r)');
  const pts=seq(180,i=>[Math.sin(.16*i)+v*noise(2*i), Math.cos(.16*i)+v*noise(2*i+1)]);
  const dist=[];
  pts.forEach(([x,y],i)=>{for(let j=0;j<i;j++)dist.push(Math.hypot(x-pts[j][0],y-pts[j][1]))});
  dist.sort((x,y)=>x-y);
  let n=0;
  const points=[];
  for(let i=0;i<=96;i++){
    const x=3*i/96-2;
    while(n<dist.length && dist[n]<10**x)n++;
    if(n)points.push(xy(x,Math.log10(n/dist.length)));
  }
  line(points,'#fbbf24',2.25);
});
