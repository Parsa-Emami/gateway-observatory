/* Gateway Observatory. No dependencies, network calls, telemetry or persistent state. */
(() => {
'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const icons={
 orbit:'M9 5h6M9 19h6M5 9v6m14-6v6M8 8l8 8M2 5a3 3 0 1 1 6 0 3 3 0 1 1-6 0M16 5a3 3 0 1 1 6 0 3 3 0 1 1-6 0M2 19a3 3 0 1 1 6 0 3 3 0 1 1-6 0M16 19a3 3 0 1 1 6 0 3 3 0 1 1-6 0',
 chart:'M4 4v16h17M9 15V9m5 6V4m5 11v-4', code:'M8 6l-6 6 6 6m8-12 6 6-6 6m-3-14-2 16',
 book:'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2v15',
 reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6', download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 home:'M3 10l9-7 9 7v10h-6v-6H9v6H3z', full:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
 search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0m12 5 6 6',
 play:'M6 4l13 8-13 8z',pause:'M6 5h3v14H6zm9 0h3v14h-3z',step:'M4 5l11 7-11 7zM19 5v14'
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>';
all('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const fa=n=>n.toLocaleString('fa-IR'),pct=n=>n.toFixed(1)+'%',time=n=>Math.round(n)+' ms';
const name=id=>'S-'+String(id).padStart(3,'0');
const labels={offer:'عرضه',queue:'انتظار',ready:'آماده',admit:'پذیرش',server:'خدمت',ok:'پاسخ به‌موقع',late:'پاسخ دیر',drop:'رد ظرفیت',expired:'انقضا',uplink:'در راه دروازه',tls:'برقراری ارتباط',return:'در راه بازگشت'};
const colors={ok:'#56ffda',offer:'#c5aaff',ready:'#a7cdff',queue:'#ffcb78',admit:'#88aeff',server:'#a7b4ff',late:'#ffc277',drop:'#ff8379',expired:'#ff8379'};
const descriptions={
 B0:'۱۰ جایگاه با زمان‌سنج ثابت ۱۰۰ میلی‌ثانیه‌ای.',
 B3:'انتخاب برنامهٔ کم‌هزینه بر اساس پایش نمونه، بدون شرط اعتماد.',
 B1:'انتخاب از همان برنامه‌ها با امکان حذف زمان‌سنج کوتاه بر اساس شرط اعتماد. در این نسخه، برنامه‌ریز و شاخص‌های پایش آموزشی‌اند.',
 B10:'انتظار کوتاه برای ظرفیت، با زمان‌سنج وابسته به اشغال و وضعیت پایش.',
 FIFO60:'از میان اعضای حاضر، درخواستی که زودتر عرضه شده، حتی پیش از آماده شدن داده‌اش انتخاب می‌شود. حداکثر ۴۸ درخواست معلق و ۶۰ میلی‌ثانیه انتظار.',
 B13:'اولویت محدود برای دیرآماده‌ها در نمونهٔ آموزشی. اگر در پذیرش قبلی از عضو آمادهٔ قدیمی‌تر عبور نشده باشد، به قدیمی‌ترین عضو آماده‌ای که آمادگی آن نخست پس از دست‌کم ۲۴ میلی‌ثانیه قابل مشاهده بوده اولویت می‌دهد. در غیر این صورت از انتخاب B11 پیروی می‌کند.',
 B11:'انتخاب قدیمی‌ترین درخواست آماده بر حسب زمان عرضه از همان صف با همان ظرفیت و مهلت. درخواست‌های فاقد داده در انتظار می‌مانند.'
};
const canvas=$('#sky'),ctx=canvas.getContext('2d'),tau=2*Math.PI;
const limit=(x,a,b)=>Math.max(a,Math.min(x,b));
let opts,result,comparison,trend,active,elapsed=0,rate=40,playing=false,page='network';
let width=0,height=0,yaw=0,pitch=.56,zoom=1,nodes=[],screen=[],selected='',hovered='',drag=null;
let lastPaint=0,lastPanel=0,prev=0,dirty=true;
const projectBox=$('#projection');
function resize(){
 const ratio=Math.min(devicePixelRatio||1,2);
 width=projectBox.clientWidth;height=projectBox.clientHeight;
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);dirty=true;
}
new ResizeObserver(resize).observe(projectBox);
function makeNodes(){
 nodes=[];const slots=opts.n===200?[19,25,31,36,42,47]:[12,16,20,24,28];
 for(const [row,n] of slots.entries()){
  const r=.395+.62*row/(slots.length-1);
  for(let j=0;j<n;j++){
   const theta=(j/(n-1)-.5)*2.68+(row%2 ? .015 : -.015);
   nodes.push({key:String(nodes.length+1),id:nodes.length+1,x:.055-r*Math.cos(theta),z:.87*r*Math.sin(theta),y:.025,r});
  }
 }
 nodes.push({key:'gate',x:.093,z:0,y:.105},{key:'a',x:.74,z:-.435,y:.085},{key:'b',x:.705,z:.38,y:.085});
 const names=nodes.map(node=>'<option dir="ltr" value="'+node.key+'">'+nodeName(node.key)+'</option>').join('');
 $('#inspect').innerHTML='<option value="">بازرسی گره</option>'+names;
}
function nodeName(k){return ({gate:'Gateway',a:'Echo 01',b:'Echo 02'})[k]||name(k)}
function poly(pts,line,fill,w=1){
 ctx.beginPath();
 for(const [i,p] of pts.entries())i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
 if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
 if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke()}
}
function dot(p,r,c){
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(p.x,p.y,r,0,tau);ctx.fill();
}
function halo(p,r,c){
 const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
 ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);
}
function draw(){
 if(!width||!height||!active)return;
 const W=width,H=height,sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
 const base=Math.min(W*.471,H*.72)*zoom;
 const scale=limit(base/380,.63,1.5),tiny=W<560;
 const focusY=H*.513+(tiny?10:0);
 const P=(x,z,y=0)=>{
  const X=x*cy-z*sy,Z=x*sy+z*cy,d=Z*cp+y*sp,s=base*4/(4-d);
  return {x:W*.502+X*s,y:focusY+(Z*sp-y*cp)*s,s,d};
 };
 const pos=(n,h=n.y)=>P(n.x,n.z,h);
 const arc=(n,r,h,c,w=1,a=0,b=tau,N=64)=>poly(Array.from({length:N+1},(_,i)=>{
  const t=a+(b-a)*i/N;return P(n.x+Math.cos(t)*r,n.z+Math.sin(t)*r,h)
 }),c,null,w);
 ctx.clearRect(0,0,W,H);ctx.direction='ltr';
 ctx.lineCap='round';ctx.lineJoin='round';
 const now=elapsed*.005;
 // A ground plane and three-dimensional projected geometry share one camera.
 for(let i=-16;i<=16;i++){
  const k=i*.125,ink=i%4?'#4776af18':'#528fce28';
  poly([P(-2,k,-.03),P(2,k,-.03)],ink);
  poly([P(k,-2,-.03),P(k,2,-.03)],ink);
 }
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++)dot(P(i*.25,j*.25,-.03),.78,'#87cfff35');
 const [gate,a,b]=nodes.slice(-3),origin=pos(gate);
 const high=active.active,work=new Map(high.map(q=>[q.dev,q]));
 const marks=new Map();
 for(let i=active.events.length-1;i>=0;i--){
  const e=active.events[i];
  if(elapsed-e.t<15&&['ok','late','drop','expired'].includes(e.type))marks.set(e.dev,colors[e.type]);
 }
 screen=nodes.map(n=>({...pos(n),n}));
 const rings=new Set(nodes.slice(0,-3).map(n=>n.r));
 for(const r of rings){
  poly(Array.from({length:60},(_,i)=>{
   const t=i/59*2.74-1.37;return P(.055-r*Math.cos(t),r*.87*Math.sin(t),.025)
  }),'#6aaafa48',null,.85);
 }
 for(const n of [a,b]){
  const p=pos(n),shade=ctx.createLinearGradient(origin.x,origin.y,p.x,p.y);
  shade.addColorStop(0,'#56fbe6a0');shade.addColorStop(1,'#8a94ffb0');
  poly([origin,p],'#528eff19',null,11*scale);poly([origin,p],shade,null,1.5*scale);
  for(let i=1;i<15;i++){
   const f=i/15;dot({x:origin.x*(1-f)+p.x*f,y:origin.y*(1-f)+p.y*f},1.1,'#91dcff88');
  }
 }
 // Clockwise dials represent live occupancy and waiting requests.
 halo(origin,.37*base,'#00deb52c');
 for(const r of [.135,.171,.206,.254])arc(gate,r,0,'#54dfdd46',.8);
 for(let i=0;i<10;i++){
  const angle=i*tau/10+.12;
  arc(gate,.19,.004,i<active.summary.busy?'#51f4cb':'#42787d80',3.2*scale,angle,angle+.48,10);
 }
 arc(gate,.237,.002,'#59f6dcca',1.4,now,now+1.25);
 arc(gate,.237,.002,'#59f6dc88',1.4,now+Math.PI,now+5.5);
 for(const n of [a,b]){
  arc(n,.16,.003,'#838aff80');arc(n,.18,.002,'#788dff4c');halo(pos(n),base*.235,'#554dff35');
 }
 // Discrete queue positions are synthetic. All animation phases come from the event clock.
 let slot=0;
 const traces=[];
 for(const q of high){
  const n=nodes[q.dev-1],s=q.server===1?a:b,g=origin;
  const col=q.stage==='return'?colors.ok:q.slow?'#ffbd69':'#bca0ff';
  const pt=pos(n),srv=pos(s);
  const point=(a,b,t,arc)=>P(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,a.y+(b.y-a.y)*t+arc*4*t*(1-t));
  const back=q.stage==='return';
  const traffic=back?[s,gate,n]:[n,gate,s];
  const [from,to]=back?(q.progress<.35?traffic.slice(0,2):traffic.slice(1)):(q.stage==='server'?traffic.slice(1):traffic.slice(0,2));
  const fraction=back?(q.progress<.35?q.progress/.35:(q.progress-.35)/.65):q.progress;
  const lift=(to===n||from===n) ? .056 : .02;
  poly([pt,point(n,gate,.5,.056),g],col+(q.stage==='queue'?'28':'48'),null,scale);
  if(q.stage==='queue'){
   const angle=slot++*tau/48+now*.33;
   traces.push([P(gate.x+.217*Math.cos(angle),.217*Math.sin(angle),.042),col,2.2]);
  }else if(q.stage==='tls'){
   const angle=q.dev*2.4+now;
   traces.push([P(gate.x+.134*Math.cos(angle),.134*Math.sin(angle),.04+q.progress*.16),col,2.5]);
  }else{
   const trail=Array.from({length:10},(_,i)=>point(from,to,Math.max(0,fraction-(9-i)*.025),lift));
   const tip=trail.at(-1);
   poly(trail,col+'c8',null,2*scale);
   traces.push([tip,col,3.45]);
  }
 }
 for(const n of screen.slice(0,-3)){
  const live=work.get(n.n.id),token=marks.get(n.n.id);
  const col=live?(live.slow?'#ffc477':live.stage==='return'?colors.ok:'#c1a1ff'):(token||'#7dbdff');
  const r=limit(n.s*.0066,1.45,4.1)*(live||token?1.42:1);
  if(live||token){halo(n,6*r,col+'99');arc(n.n,.019,.011,col+'a5',.9,0,tau,12)}
  const stem=pos(n.n,-.018);
  poly([n,stem],col+'77',null,1);
  dot(stem,r*.8,col+'35');dot(n,r*1.65,col+'34');dot(n,r,col);dot({x:n.x-.3*r,y:n.y-.33*r},.38*r,'#e8faff');
 }
 // Extruded, depth-sorted prisms for three layers of the gateway and both echo services.
 function rack(n,central){
  const verts=central?6:4,ink=central?'#62f7d9':'#9aafff';
  const t0=central?Math.PI/6:Math.PI/4-.24;
  const hull=(h,r)=>Array.from({length:verts},(_,i)=>{
   const t=i*tau/verts+t0;return P(n.x+r*Math.cos(t),n.z+r*Math.sin(t),h);
  });
  const levels=central?3:4,r=central?.113:.106;
  for(let j=0;j<levels;j++){
   const lo=.016+j*(central?.062:.044),hi=lo+(central?.044:.034);
   const top=hull(hi,r),bottom=hull(lo,r);
   const faces=top.map((p,i)=>[p,top[(i+1)%verts],bottom[(i+1)%verts],bottom[i]]);
   faces.sort((u,v)=>u[0].d+u[1].d-v[0].d-v[1].d);
   for(const face of faces){
    const left=face[0].x>face[1].x;
    const gradient=ctx.createLinearGradient(face[0].x,face[0].y,face[1].x,face[1].y);
    gradient.addColorStop(0,central?'#134356':'#263c74');gradient.addColorStop(1,central?'#147a82':'#424b86');
    poly(face,ink+'85',gradient,.8);poly([face[2],face[3]],ink+'e0',null,1.3*scale);
    if(left){
     const [u,v,m]=face;
     for(let q=.16;q<=.34;q+=.15)dot({x:u.x+(v.x-u.x)*q,y:u.y+(v.y-u.y)*q+(m.y-v.y)*.5},1.15*scale,ink);
    }
   }
   poly(top,ink,central?'#12666e':'#384a88',1.1*scale);
   poly(hull(hi+.001,r*.81),ink+'9f',central?'#0c4655':'#23376c',.8);
   if(j===levels-1){
    poly(hull(hi+.002,r*.43),ink,central?'#25b6a9':'#5e72d5',1.2*scale);
    poly(hull(hi+.003,r*.28),null,central?'#97fff1':'#abbaef');
   }
  }
 }
 for(const n of [gate,a,b].sort((u,v)=>pos(u).d-pos(v).d))rack(n,n===gate);
 for(const [p,c,r] of traces){halo(p,r*4*scale,c+'aa');dot(p,r*scale,c);dot(p,r*.52*scale,'#fff')}
 for(const p of screen){
  if(p.n.key===selected||p.n.key===hovered){
   const r=p.n.id ? .029 : .202;arc(p.n,r,p.n.id ? .01 : 0,'#fff',2);halo(p,r*base*1.6,'#93e4ff50');
  }
 }
 function tag(n,label,c,dy){
  const p=pos(n,dy<0?.194:0);
  ctx.font='600 '+(tiny?10:12)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  const w=ctx.measureText(label).width+(tiny?11:18),h=tiny?20:24;
  const x=limit(p.x,w*.5+4,W-w*.5-4),y=limit(p.y+dy,55,H-42);
  poly([p,{x,y}],c+'88');
  ctx.beginPath();ctx.roundRect(x-w*.5,y-h*.5,w,h,5);ctx.fillStyle='#0c1829ed';ctx.fill();ctx.strokeStyle=c+'80';ctx.lineWidth=.8;ctx.stroke();ctx.fillStyle=c;ctx.fillText(label,x,y+.5);
 }
 tag(gate,'GW · '+opts.method,colors.ok,tiny?-23:-34);
 tag(a,'ECHO 01','#b3c7ff',tiny?17:25);tag(b,'ECHO 02','#b3c7ff',tiny?17:25);
 if(!tiny&&Math.abs(yaw)<.15&&zoom<=1.06){
  const cloud={x:-.48,z:.86,y:0};
  tag(cloud,opts.n+' SENSORS','#9fceff',18);
 }
}
function seek(t,immediate=true){
 elapsed=limit(t,0,result.duration);active=Lab.at(result,elapsed);dirty=true;
 if(immediate)panel();
}
function setPlay(on){
 playing=on;
 $('#play').innerHTML='<i>'+icon(on?'pause':'play')+'</i>';
 $('#play').setAttribute('aria-label',on?'مکث':'پخش');
 status();
}
function status(){
 $('#status').textContent=playing?'در حال پخش':elapsed>=result.duration?'پایان اجرا':'مکث';
}
function renderRun(replay=false){
 const seed=limit(Math.round(Number($('#seed').value)||1),1,999999);$('#seed').value=seed;
 opts={method:$('#policy').value,n:+$('#count').value,scenario:$('#scenario').value,seed};
 result=Lab.run(opts);comparison=Lab.compare(opts);makeNodes();select('');
 trend=Array.from({length:101},(_,i)=>Lab.at(result,result.duration*i/100).summary.rate);
 $('#scrub').max=result.duration;$('#end').textContent=time(result.duration);
 seek(replay?0:Math.min(224,result.duration*.14));
 setPlay(page==='network'&&(replay||!matchMedia('(prefers-reduced-motion: reduce)').matches));
 updateComparison();showCode();
}
function plot(){
 const f=elapsed/result.duration,ex=300*f,ey=50-active.summary.rate*.46;
 const points=trend.slice(0,Math.floor(f*100)+1).map((v,i)=>i*3+','+(50-v*.46)).join(' ')+' '+ex+','+ey;
 $('#trend').innerHTML='<defs><linearGradient id="under" x2="0" y2="1"><stop stop-color="#44f9d8" stop-opacity=".33"/><stop offset="1" stop-color="#44f9d8" stop-opacity="0"/></linearGradient></defs><path d="M0 4H300 M0 27H300 M0 50H300" fill="none" stroke="#334459" stroke-dasharray="3 5"/><polygon points="0,50 '+points+' '+ex+',50" fill="url(#under)"/><polyline points="'+points+'" fill="none" stroke="#55efce" stroke-width="2.2" stroke-linejoin="round"/><circle cx="'+ex+'" cy="'+ey+'" r="3.3" fill="#8cffe4"/>';
}
function panel(){
 status();
 const s=active.summary;
 $('#scrub').value=elapsed;$('#clock').textContent=time(elapsed);
 $('#success').textContent=s.total?pct(s.rate):'—';
 $('#quality').textContent=fa(s.ok)+' از '+fa(s.total)+' عرضه';
 $('#inflight').textContent=fa(s.pending)+' در جریان';
 const slots=result.requests.findLast(q=>q.start<=elapsed)?.slots||10;
 $('#slots').textContent=s.busy+' / '+slots;
 $('.slots').innerHTML=Array.from({length:slots},(_,i)=>'<span class="'+(i<s.busy?'used':'')+'"></span>').join('');
 $('#queued').textContent=fa(s.queued);$('#failed').textContent=fa(s.drop+s.expired);$('#late').textContent=fa(s.late);
 const rows=active.events.slice().reverse().map(e=>'<button style="--ev:'+colors[e.type]+'" data-t="'+e.t+'" data-d="'+e.dev+'"><b dir="ltr">'+name(e.dev)+'</b><span>'+labels[e.type]+'</span><time>'+e.t+'</time></button>').join('');
 if($('#events').dataset.rows!==rows){
  $('#events').innerHTML='<div>'+rows+'</div>';$('#events').dataset.rows=rows;
 }
 plot();nodePanel();
}
function select(k){
 selected=k;$('#inspect').value=k;$('#nodeinfo').hidden=!k;nodePanel();dirty=true;
}
function nodePanel(){
 if(!selected||!active)return;
 const q=active.active.find(q=>String(q.dev)===selected);
 const row=(s,n)=>'<div class="between"><span>'+s+'</span><b>'+n+'</b></div>';
 let content='<h3 dir="ltr" style="text-align:right">'+nodeName(selected)+'</h3>';
 if(selected==='gate'){
  const s=active.summary;
  content+=row('سیاست',opts.method)+row('در حال خدمت',s.busy)+row('صف',s.queued)+row('انقضای صف',s.waitingExpired)+row('انقضای اتصال',s.handshakeExpired);
  if(opts.method==='B13')content+=row('عبور با اولویت',s.bypasses);
  const round=result.requests.findLast(q=>q.start<=elapsed)?.round||1;
  const d=result.decisions[round-1],probe=d.probe;
  content+=row('دور / انتخاب',round+' / '+d.mode)+row('سن پایش',probe.valid?time(probe.age):'—');
 }else if(['a','b'].includes(selected)){
  const sr=selected==='a'?1:2;
  content+='<p>خدمت بازتاب نمایشی</p>'+row('در حال پردازش',active.active.filter(q=>q.server===sr&&q.stage==='server').length)+row('پاسخ به‌موقع',result.requests.filter(q=>q.server===sr&&q.end<=elapsed&&q.status==='ok').length);
 }else{
  const latest=q||result.requests.findLast(q=>String(q.dev)===selected&&q.start<=elapsed);
  if(!latest)content+='<p>هنوز درخواستی ثبت نشده است.</p>';
  else {
   content+='<p>'+labels[q?q.stage:latest.status]+' • '+(latest.slow?'حسگر کند':'حسگر عادی')+'</p>';
   content+=row('شمارهٔ درخواست','#'+latest.id)+row('عرضه',time(latest.start))+row('پذیرش',latest.admit!==null&&latest.admit<=elapsed?time(latest.admit):'—')+row('مهلت',time(latest.start+Lab.config.deadline))+row('زمان سپری‌شده',time(Math.min(elapsed,latest.end)-latest.start));
   if(latest.bypassed&&latest.admit!==null&&latest.admit<=elapsed)content+='<p>پذیرش با اولویت محدود</p>';
   if(latest.serverAt!==null&&latest.serverAt<=elapsed)content+=row('خدمت','Echo 0'+latest.server);
  }
 }
 $('#nodeinfo article').innerHTML=content;
}
function tick(now){
 const dt=prev?Math.min(now-prev,120):0;prev=now;
 if(page==='network' && !document.hidden && now-lastPaint>=20 && (dirty||playing)){
  if(playing){
   seek(elapsed+rate*dt/1000,false);
   if(elapsed>=result.duration)setPlay(false);
  }
  if(now-lastPanel>115||!playing){panel();lastPanel=now}
  draw();dirty=false;lastPaint=now;
 }else if(playing&&page==='network'&&!document.hidden){seek(elapsed+rate*dt/1000,false)}
 requestAnimationFrame(tick);
}
function updateComparison(){
 $('#cmpTitle').textContent=$('#scenario').selectedOptions[0].textContent+' • '+fa(opts.n)+' حسگر • سه دور عرضه • بذر '+fa(opts.seed)+' • دادهٔ مصنوعی';
 const bar=(v,n)=>'<span><i style="width:'+v+'%"></i>'+(n?pct(v):'—')+'</span>';
 $('#bars').innerHTML=comparison.map(s=>'<div><b>'+s.method+'</b>'+bar(s.rate,s.total)+bar(s.slowRate,s.slowTotal)+'</div>').join('');
 $('#comparison').innerHTML=comparison.map(s=>'<tr class="'+(s.method===opts.method?'chosen':'')+'">'+[s.method,s.total,s.ok,s.slowOk+' / '+s.slowTotal,s.late,s.drop,s.expired,s.p95||'—'].map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('');
 const [fifo,ready]=['FIFO60','B11'].map(m=>comparison.find(s=>s.method===m));
 const diff=(a,b)=>(a>b?'+':'')+(a-b).toFixed(2);
 $('#delta').textContent=diff(ready.rate,fifo.rate)+' pp';
 $('#deltaDetails').innerHTML='تفاوت سهم موفقیت <bdi>B11</bdi> منهای <bdi>FIFO60</bdi> در کل، به واحد درصد. برای زیرگروه کند این تفاوت <bdi>'+(ready.slowTotal?diff(ready.slowRate,fifo.slowRate):'—')+'</bdi> است.';
 const priority=comparison.find(s=>s.method==='B13');
 $('#priorityDetails').innerHTML='در قیاس با <bdi>B11</bdi>، تغییر سهم موفقیت کل <bdi>'+diff(priority.rate,ready.rate)+'</bdi> واحد درصد و تغییر سهم موفقیت حسگرهای کند <bdi>'+(priority.slowTotal?diff(priority.slowRate,ready.slowRate):'—')+'</bdi> واحد درصد بود. در این اجرا '+fa(priority.bypasses)+' بار درخواست دیرآماده از یک عضو آمادهٔ قدیمی‌تر عبور کرد.';
 $('#sensitivityAlt').hidden=true;$('#sensitivityPriority').disabled=false;
 $('#sensitivity').hidden=true;$('#seeds').disabled=false;
}
function showCode(){
 $('#methods').innerHTML=Lab.methods.map(m=>'<button dir="ltr" data-method="'+m+'" aria-pressed="'+(m===opts.method)+'">'+m+'</button>').join('');
 $('#desc').textContent=descriptions[opts.method];$('#code').textContent=Lab.code(opts.method);$('#copy').textContent='کپی کد';
}
function pick(e){
 const box=canvas.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
 let closest=null,distance=Infinity;
 for(const p of screen){
  const d=Math.hypot(p.x-x,p.y-y);
  if(d<(p.n.id?(e.pointerType==='touch'?18:10):p.s*.14)&&d<distance){closest=p;distance=d}
 }
 return closest;
}
function turn(dx,dy){yaw+=dx;pitch=limit(pitch+dy,.2,1.34);dirty=true}
function zoomBy(f){zoom=limit(zoom*f,.62,2.8);dirty=true}
function release(){
 drag=null;canvas.style.cursor='grab';hovered='';$('.hover').hidden=true;dirty=true;
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,d:0};canvas.style.cursor='grabbing';$('.hover').hidden=true;
};
canvas.onpointermove=e=>{
 if(drag){
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy);
  turn(-dx*.006,dy*.006);return;
 }
 const p=pick(e);hovered=p?.n.key||'';$('.hover').hidden=!hovered;dirty=true;
 canvas.style.cursor=hovered?'pointer':'grab';
 if(p){
  const h=$('.hover');h.textContent=nodeName(hovered);h.style.left=limit(p.x+10,4,width-99)+'px';h.style.top=limit(p.y-35,5,height-34)+'px';
 }
};
canvas.onpointerup=e=>{if(drag&&drag.d<6)select(pick(e)?.n.key||'');release()};
canvas.onpointercancel=release;canvas.onpointerleave=()=>{if(!drag)release()};
canvas.onwheel=e=>{if(!e.ctrlKey&&!$('.scene').classList.contains('max'))return;e.preventDefault();zoomBy(Math.exp(-e.deltaY*.001))};
canvas.onkeydown=e=>{
 if(e.key.startsWith('Arrow')){e.preventDefault();turn(({ArrowLeft:.08,ArrowRight:-.08})[e.key]||0,({ArrowUp:.05,ArrowDown:-.05})[e.key]||0)}
 if(e.key==='+')zoomBy(1.15);if(e.key==='-')zoomBy(.87);
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(selected)select('');else $('.scene').classList.remove('max')}
});
all('[data-cam]').forEach(button=>button.onclick=()=>{
 const a=button.dataset.cam;
 if(a==='home'){yaw=0;pitch=.56;zoom=1;dirty=true}
 else if(a==='full')$('.scene').classList.toggle('max');
 else zoomBy(a==='in'?1.18:1/1.18);
});
$('#closeinfo').onclick=()=>select('');
$('#inspect').onchange=e=>select(e.target.value);
$('#events').onpointerdown=e=>{if(e.target.closest('button'))e.preventDefault();setPlay(false)};
$('#events').onpointerup=e=>{if(e.pointerType!=='mouse')showEvent(e)};
$('#events').onfocusin=()=>setPlay(false);
function showEvent(e){
 const b=e.target.closest('button');if(!b)return;setPlay(false);seek(+b.dataset.t);select(b.dataset.d);
}
$('#events').onclick=showEvent;
$('#play').onclick=()=>{if(elapsed>=result.duration)seek(0);setPlay(!playing)};
$('#step').onclick=()=>{setPlay(false);seek(result.events.find(e=>e.t>elapsed)?.t??result.duration)};
$('#scrub').oninput=e=>{setPlay(false);seek(+e.target.value)};
$('#speed').onchange=e=>rate=+e.target.value;
$('#again').onclick=()=>{go('network');renderRun(true)};
$('#export').onclick=()=>{
 const data=JSON.stringify({label:'SYNTHETIC — educational model only',version:'R13',config:Lab.config,comparison,run:result},null,2);
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
 link.download='synthetic-'+opts.method+'-'+opts.scenario+'-'+opts.n+'-'+opts.seed+'.json';
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
};
$('#methods').onclick=e=>{if(e.target.dataset.method){$('#policy').value=e.target.dataset.method;renderRun()}};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#code').textContent);$('#copy').textContent='کپی شد'}
 catch{const r=document.createRange();r.selectNodeContents($('#code'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy').textContent='متن انتخاب شد'}
};
$('#seeds').onclick=()=>{
 const s=Lab.sensitivity(opts,24);
 $('#sensitivity').innerHTML='در ۲۴ بذر پیاپی، تفاوت کل از <bdi>'+s.all.min.toFixed(2)+'</bdi> تا <bdi>'+s.all.max.toFixed(2)+'</bdi> واحد درصد تغییر کرد. میانهٔ تفاوت <bdi>'+s.all.median.toFixed(2)+'</bdi> بود. در '+fa(s.all.positive)+' حالت به نفع آمادگی، در '+fa(s.all.negative)+' حالت به نفع ترتیب صف و در '+fa(s.all.tie)+' حالت برابر بود. این دامنه، فاصلهٔ اطمینان نیست.';
 $('#sensitivity').hidden=false;$('#seeds').disabled=true;
};
$('#sensitivityPriority').onclick=()=>{
 const s=Lab.sensitivity(opts,24,'B13','B11');
 const fmt=v=>'<bdi>'+v.toFixed(2)+'</bdi>';
 const rng=v=>v.count?'از '+fmt(v.min)+' تا '+fmt(v.max)+' با میانهٔ '+fmt(v.median):'بدون نمونه';
 $('#sensitivityAlt').innerHTML='در ۲۴ بذر پیاپی، تفاوت <bdi>B13</bdi> منهای <bdi>B11</bdi> برای کل '+rng(s.all)+' واحد درصد بود. در '+fa(s.all.positive)+' اجرا سهم کل بهبود یافت و در '+fa(s.all.negative)+' اجرا افت کرد. تفاوت گروه کند '+rng(s.slow)+' واحد درصد بود. دامنهٔ شبیه‌سازی برای توصیف حساسیت است.';
 $('#sensitivityAlt').hidden=false;$('#sensitivityPriority').disabled=true;
};
let resume=false;
function go(target){
 if(target===page)return;
 if(page==='network'){resume=playing;setPlay(false)}
 page=target;
 all('[data-page]').forEach(el=>el.dataset.page===page?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));
 all('.view').forEach(el=>el.hidden=el.id!==page);
 if(page==='network'){resize();setPlay(resume&&elapsed<result.duration)}
}
all('[data-page]').forEach(el=>el.onclick=()=>go(el.dataset.page));
$('#policy').innerHTML=Lab.methods.map(v=>'<option>'+v+'</option>').join('');$('#policy').value='B11';
all('.choices select, #seed').forEach(el=>el.onchange=()=>renderRun());
resize();renderRun();requestAnimationFrame(tick);
})();
