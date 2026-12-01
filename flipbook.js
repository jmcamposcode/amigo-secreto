(() => {
const ART = ['capa','camisetas','bermudas','bebidas','casa','obrigado'].map(n => `assets/${n}.webp`);
const titles = ['Amigo Secreto. Minhas sugestões de presentes.','Camisetas lisas, sem estampas: preta, marrom, verde e azul. Tamanho G.','Bermudas leves e confortáveis para caminhada. Tamanho 46.','Bebidas. Uma boa bebida também é sempre bem-vinda.','Coisas de casa: presentes úteis para o dia a dia.','Obrigado! Qualquer uma dessas opções já será um excelente presente.'];
const $ = id => document.getElementById(id);
const book = $('book'), page = $('page'), canvas = $('flip'), ctx = canvas.getContext('2d'), next = $('next'), back = $('back'), audio = $('audio'), music = $('music');
const LAST = ART.length - 1;
const images = ART.map(src => { const im = new Image(); im.src = src; return im; });
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let idx = 0, busy = false, drag = null, muted = false;
audio.volume = .45;
function startMusic(){if(!muted && audio.paused)audio.play().catch(()=>{});}
function musicState(){music.setAttribute('aria-pressed',String(muted));music.setAttribute('aria-label',muted?'Ativar música':'Silenciar música');music.textContent=muted?'♪̸':'♪';}
music.addEventListener('click',()=>{muted=!muted;if(muted)audio.pause();else startMusic();musicState();});
book.addEventListener('pointerdown',startMusic);
book.addEventListener('click',startMusic);
startMusic();
function show(n){const returnedToCover=idx!==0&&n===0;idx=n;page.src=ART[n];page.alt=titles[n];book.classList.remove('turning');next.hidden=n===LAST;back.hidden=n===0;next.classList.toggle('cover',n===0);$('status').textContent=`Página ${n+1} de ${ART.length}. ${titles[n]}`;if(returnedToCover){audio.pause();audio.currentTime=0;startMusic();}}
const rect=(w,h)=>[{x:0,y:0},{x:w,y:0},{x:w,y:h},{x:0,y:h}];
function clipPoly(poly,m,n,side){const out=[];const d=p=>((p.x-m.x)*n.x+(p.y-m.y)*n.y)*side;for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],da=d(a),db=d(b);if(da<=0)out.push(a);if((da<=0)!==(db<=0)){let k=da/(da-db);out.push({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k})}}return out}
function path(poly){ctx.beginPath();if(!poly.length)return;ctx.moveTo(poly[0].x,poly[0].y);for(const p of poly.slice(1))ctx.lineTo(p.x,p.y);ctx.closePath()}
function drawArt(i,w,h){if(images[i].complete&&images[i].naturalWidth)ctx.drawImage(images[i],0,0,w,h);else{ctx.fillStyle='#f6e5c5';ctx.fillRect(0,0,w,h);}}
function setup(dir){if(busy||idx+dir<0||idx+dir>LAST||!images[idx+dir].naturalWidth||!images[idx].naturalWidth)return null;busy=true;const w=book.clientWidth,h=book.clientHeight,dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);book.classList.add('turning');return {dir,w,h,dpr,p:{x:w-.1,y:h-.1},from:idx,to:idx+dir};}
function render(f,p){const {w,h,dpr,dir,from,to}=f;f.p=p;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.save();drawArt(to,w,h);ctx.restore();ctx.save();if(dir<0){ctx.translate(w,0);ctx.scale(-1,1)}const C={x:w,y:h},dx=C.x-p.x,dy=C.y-p.y,L=Math.max(.01,Math.hypot(dx,dy)),n={x:dx/L,y:dy/L},m={x:(C.x+p.x)/2,y:(C.y+p.y)/2};const base=rect(w,h),front=clipPoly(base,m,n,1),fold=clipPoly(base,m,n,-1),reflect=q=>{let k=2*((q.x-m.x)*n.x+(q.y-m.y)*n.y);return{x:q.x-k*n.x,y:q.y-k*n.y}},back=fold.map(reflect);const shade=Math.min(w*.17,Math.max(3,L*.16));
if(fold.length){ctx.save();path(fold);ctx.clip();const g=ctx.createLinearGradient(m.x,m.y,m.x+n.x*shade,m.y+n.y*shade);g.addColorStop(0,'rgba(34,25,13,.40)');g.addColorStop(1,'rgba(34,25,13,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore()}
if(front.length){ctx.save();path(front);ctx.clip();if(dir<0){ctx.translate(w,0);ctx.scale(-1,1)}drawArt(from,w,h);ctx.restore();ctx.save();path(front);ctx.clip();const g=ctx.createLinearGradient(m.x-n.x*shade,m.y-n.y*shade,m.x,m.y);g.addColorStop(0,'rgba(37,28,18,0)');g.addColorStop(.82,'rgba(37,28,18,.13)');g.addColorStop(1,'rgba(37,28,18,.32)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.restore()}
if(back.length){ctx.save();path(back);ctx.shadowColor='rgba(27,20,10,.40)';ctx.shadowBlur=12;ctx.shadowOffsetX=-n.x*4;ctx.shadowOffsetY=-n.y*4;ctx.fillStyle='#f2ede5';ctx.fill();ctx.shadowColor='transparent';path(back);ctx.clip();const g=ctx.createLinearGradient(m.x,m.y,m.x-n.x*Math.max(8,L*.55),m.y-n.y*Math.max(8,L*.55));g.addColorStop(0,'#c9c0b2');g.addColorStop(.12,'#e9dcc3');g.addColorStop(.32,'#faf8f4');g.addColorStop(.65,'#f2ede5');g.addColorStop(1,'#d7c8ad');ctx.fillStyle=g;ctx.fillRect(-w,-h,w*3,h*3);ctx.strokeStyle='#faf8f4';ctx.lineWidth=.7;path(back);ctx.stroke();ctx.restore()}
ctx.restore()}
function complete(f,commit){busy=false;show(commit?f.to:f.from);}
function finish(f,commit){const start={...f.p},end=commit?{x:-f.w-3,y:f.h-.1}:{x:f.w-.1,y:f.h-.1},t0=performance.now(),duration=reduced.matches?1:commit?540:300;function frame(now){const t=Math.min(1,(now-t0)/duration),u=1-Math.pow(1-t,3);render(f,{x:start.x+(end.x-start.x)*u,y:start.y+(end.y-start.y)*u});if(t<1)requestAnimationFrame(frame);else complete(f,commit);}requestAnimationFrame(frame);}
async function turn(dir){startMusic();if(busy||idx+dir<0||idx+dir>LAST)return;const from=idx;try{await images[idx+dir].decode();await images[idx].decode();}catch{return;}if(busy||idx!==from)return;if(reduced.matches){show(idx+dir);return;}const f=setup(dir);if(!f)return;const start=performance.now();function frame(now){const t=Math.min(1,(now-start)/760),u=t*t*(3-2*t);render(f,{x:f.w*(1-2.01*u),y:f.h-f.h*.19*Math.sin(Math.PI*u)});if(t<1)requestAnimationFrame(frame);else complete(f,true);}requestAnimationFrame(frame);}
book.addEventListener('pointerdown',e=>{if(busy||!e.isPrimary||e.button>0)return;const dir=e.target.closest('.next')?1:e.target.closest('.back')?-1:0;drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,dir,f:null};book.setPointerCapture(e.pointerId);});
book.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;if(!drag.f&&Math.abs(dx)>7){if(!drag.dir)drag.dir=dx<0?1:-1;if(!reduced.matches)drag.f=setup(drag.dir);}if(drag.f){const f=drag.f,move=-dx*drag.dir;render(f,{x:Math.min(f.w-.1,Math.max(-f.w,f.w-move*1.7)),y:Math.max(f.h*.25,Math.min(f.h-.1,f.h+dy-Math.max(0,move)*.13))});}});
function endDrag(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;const move=-(e.clientX-d.startX)*d.dir;if(d.f)finish(d.f,!cancel&&move>d.f.w*.18);else if(!cancel&&d.dir&&(Math.abs(e.clientX-d.startX)<8||move>book.clientWidth*.18))turn(d.dir);}
book.addEventListener('pointerup',e=>endDrag(e));book.addEventListener('pointercancel',e=>endDrag(e,true));
next.addEventListener('click',e=>{if(e.detail===0)turn(1);});back.addEventListener('click',e=>{if(e.detail===0)turn(-1);});
document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1);}});
show(0);
})();
