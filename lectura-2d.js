// MOU/R³ · La lectura de los datos funciona también sin aceleración gráfica.
export function rendererFor(THREE,options) {
  const canvas=options.canvas || document.createElement('canvas');
  try {
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,stencil:false,
      powerPreference:options.powerPreference||'default'});
    if(context)return new THREE.WebGLRenderer({...options,canvas,context});
  } catch (err) { console.warn('Vista 2D disponible',err.message) }
  document.body.classList.add('flat');
  // Un contexto perdido no se puede reutilizar como lienzo 2D.
  if(canvas.parentNode && !canvas.getContext('2d'))canvas.replaceWith(canvas.cloneNode(false));
  return null;
}
const cyan='#68e3fc',purple='#c59bff',amber='#ffc467',ink='#ebf6ff',muted='#acc2d4',grid='#24405b';
function painter(canvas){
  const c=canvas.getContext('2d');
  function begin() {
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    c.setTransform(d,0,0,d,0,0);
    c.clearRect(0,0,w,h);c.lineJoin='round';
    return [w,h];
  }
  function label(x,y,s,color=muted,size=12,align='center',width=1000){
    c.font='600 '+size+'px system-ui';c.textAlign=align;c.textBaseline='middle';
    c.fillStyle=color;c.fillText(s,x,y,width);
  }
  function line(points,col,width=1){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  }
  function circle(x,y,r,col,edge){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=1.4;c.stroke()}
  }
  return {c,begin,label,line,circle};
}
function plotter(p,left,top,right,bottom,low,high,count,step,fontSize=12){
  const x=i=>left+(right-left)*i/(count-1),y=v=>top+(bottom-top)*(high-v)/(high-low);
  for(let v=low;v<=high+1e-7;v+=step){
    p.line([[left,y(v)],[right,y(v)]],v===0?'#6e869d':grid,1.2);
    p.label(left-9,y(v),String(+v.toFixed(2)),muted,fontSize,'right');
  }
  return {x,y};
}
// Eje con signo. Una ventana con Ω negativo se conserva en todas las vistas.
export function windowGraph(canvas,rows,caseName='',cursor=null){
  const full=Boolean(caseName),p=painter(canvas);
  let w=canvas.width,h=canvas.height;
  if(full)[w,h]=p.begin();else p.c.clearRect(0,0,w,h);
  if(!rows.length||w<1||h<1)return;
  const lo=Math.min(0,Math.floor(Math.min(...rows.map(r=>r.omega))));
  const top=full?(w>630?Math.max(192,h*.37):h*.38):51,bot=h-(full?75:57);
  const start=full?50:66,end=w-(full?25:26);
  const {x,y}=plotter(p,start,top,end,bot,lo,1,rows.length,lo<0?1:.25,full?12:21);
  const size=full?(w<500?12:15):21;
  const title=(full?caseName+'   ·   ':'')+'Ω por ventana';
  p.label(start,top-(full?34:30),title,ink,size+1,'left',end-start);
  p.line(rows.map((r,i)=>[x(i),y(r.omega)]),cyan,full?1.8:3);
  rows.forEach((r,i)=>{
    const radius=(full?Math.min(.85,w/820):1)*(3+Math.min(5,r.selected_k/16));
    p.circle(x(i),y(r.omega),radius,r.omega<0?'#ff7999':amber);
    if(i%12===0||i===rows.length-1)p.label(x(i),bot+18,r.window_id,muted,size);
  });
  const negatives=rows.filter(r=>r.omega<0).length;
  p.label((start+end)/2,bot+42,'Tamaño del punto según k'+(negatives?'   ·   '+negatives+' negativas':''),negatives?'#ff9db2':muted,size,'center',end-start);
  if(full){
    p.label(w/2,h-12,'Vista 2D · Datos procesados de CWRU',cyan,11);
    if(cursor!==null&&rows[cursor]){
      p.line([[x(cursor),top],[x(cursor),bot]],ink,1);
      p.circle(x(cursor),y(rows[cursor].omega),6,'#08192a',ink);
    }
  }
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',title+'. '+rows.length+' ventanas, '+negatives+' con valores negativos.');
}
export function ecgGraph(canvas,choose){
  const p=painter(canvas);let last='',count=0;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Evolución sintética de ε, τ y Ω/R³. Elegí la ventana en el selector.');
  canvas.style.cursor='pointer';
  canvas.addEventListener('click',e=>{
    if(count>1)choose(Math.round((e.offsetX-50)/(canvas.clientWidth-77)*(count-1)));
  });
  return (rows,frame)=>{
    const key=[rows.length,frame.t.toFixed(2),canvas.clientWidth,canvas.clientHeight].join('/');
    if(key===last||rows.length<2)return;
    last=key;count=rows.length;
    const [w,h]=p.begin(),top=h*.32,bot=h*.71;
    const {x,y}=plotter(p,50,top,w-27,bot,0,1,count,.25);
    p.label(w/2,h*.105,'ECG   /   SIMULACIÓN EN 2D',cyan,12);
    p.label(w/2,h*.18,frame.label,ink,w<550?17:22,'center',w-46);
    const active=frame.t/rows.at(-1).t*(count-1);
    p.line([[x(active),top-8],[x(active),bot+4]],ink);
    rows.forEach((r,i)=>p.label(x(i),bot+19,i+1,muted,12));
    const keys=[['epsilon','ε',cyan],['tau','τ',purple],['omega','Ω/R³',amber]];
    keys.forEach(([key,title,color],j)=>{
      const points=rows.map((r,i)=>[x(i),y(r[key])]);
      p.line(points,color,2.1);points.forEach(([a,b])=>p.circle(a,b,3,color));
      p.circle(x(active),y(frame[key]),5,color,'#061025');
      p.label(w*(j+.5)/3,top-26,title+'  '+frame[key].toFixed(2),color,w<550?12:15);
    });
    p.label(w/2,bot+49,'Seleccioná una ventana en el gráfico',muted,12);
  };
}
export function scalpMap(canvas,readMode){
  const p=painter(canvas),positions={Fp1:[-.32,-.74],Fp2:[.32,-.74],F3:[-.43,-.38],Fz:[0,-.38],F4:[.43,-.38],T3:[-.8,0],C3:[-.4,0],Cz:[0,0],C4:[.4,0],T4:[.8,0],P3:[-.43,.38],Pz:[0,.38],P4:[.43,.38],O1:[-.3,.74],O2:[.3,.74]};
  function render(){
    const [w,h]=p.begin(),cx=w/2,cy=(h+58)/2,r=Math.min((w-34)*.44,(h-151)*.48);
    if(r<1)return;
    const mode=readMode();
    p.line([[cx-r*.12,cy-r*.98],[cx,cy-r*1.09],[cx+r*.12,cy-r*.98]],cyan,1.6);
    [-1,1].forEach(a=>p.circle(cx+a*r,cy,.08*r,'#162339',grid));
    p.circle(cx,cy,r,'#0c1a2b',cyan);
    p.line([[cx,cy-r],[cx,cy+r]],grid);p.line([[cx-r,cy],[cx+r,cy]],grid);
    for(const [name,[dx,dy]] of Object.entries(positions)){
      const v=mode.activity[name],x=cx+r*dx,y=cy+r*dy,col=mode.colorHex;
      p.circle(x,y,(.105+.065*v)*r,col+'28');
      p.circle(x,y,(.08+.049*v)*r,col+'55',col);
      p.label(x,y,name,ink,Math.min(15,Math.max(9,r/11)));
    }
    p.label(cx,cy+r+18,'EEG en 2D · Intensidad simulada por electrodo',mode.colorHex,12,'center',w-26);
    canvas.setAttribute('aria-label',mode.label+'. Mayor tamaño indica más actividad simulada.');
  }
  canvas.setAttribute('role','img');new ResizeObserver(render).observe(canvas);render();return render;
}
export function profileGraph(app){
  const canvas=document.createElement('canvas');app.appendChild(canvas);
  const p=painter(canvas),buttons=[...document.querySelectorAll('[data-profile]')];
  const profiles=[...document.querySelectorAll('.profile-card polyline')].map(el=>({
    color:el.getAttribute('stroke'),wave:el.getAttribute('points').split(/\s+/).map(pt=>pt.split(',').map(Number))
  }));
  document.querySelector('.profiles .title').textContent='Contraste de señales';
  document.getElementById('assetStatus').textContent='Perfiles sintéticos · vista 2D';
  const orient=document.querySelector('.bottom-left');
  orient.querySelector('h2').textContent='Lectura de perfiles';
  orient.querySelector('p').textContent='Elegí un perfil o superponé ambos. El cursor recorre el mismo intervalo simulado.';
  orient.querySelector('#viewControls').remove();
  let active=0;
  buttons.forEach((b,i)=>b.onclick=()=>{active=i;buttons.forEach(t=>t.classList.toggle('active',t===b))});
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Comparación de perfiles de señal simulados en 400 ms.');
  function draw(t){
    const [w,h]=p.begin(),ms=Math.round(t*.55%1000*.4);
    const span=matchMedia('(min-width:1181px) and (min-height:800px)').matches?w*.375:Math.min(w-68,720);
    const left=(w-span)/2,right=left+span,top=h*.28,bot=h*.65;
    const x=u=>left+u*span,y=v=>top+v*(bot-top)/70;
    p.label(w/2,h*.12,'PERFILES SINTÉTICOS   /   2D',cyan,12);
    p.label(w/2,h*.21,buttons[active].textContent,ink,20);
    for(let i=0;i<=4;i++){
      p.line([[x(i/4),top],[x(i/4),bot]],grid);
      p.line([[left,y(70*i/4)],[right,y(70*i/4)]],grid);
      p.label(x(i/4),bot+20,i*100,muted,12);
    }
    p.label(w/2,bot+45,'Tiempo simulado (ms)',muted);
    profiles.forEach((d,i)=>{if(!active||active===i+1)p.line(d.wave.map(([a,b])=>[x(a/220),y(b)]),d.color,2.6)});
    p.line([[x(ms/400),top],[x(ms/400),bot]],amber,1.6);
    document.getElementById('timeLabel').textContent=ms+' ms';
    document.getElementById('knob').style.left=ms/4+'%';
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
