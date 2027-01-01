/* Gateway Observatory. Discrete-event experiment and shared network renderer. */
(() => {
'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const icons={
 shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 12l3 3 5-6',
 folder:'M3 5h7l2 3h9v12H3zM3 11h18', layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 link:'M9 15l6-6M14 14l-4 4a5 5 0 0 1-7-7l4-4M10 10l4-4a5 5 0 0 1 7 7l-4 4',
 wave:'M2 12h5l3-9 4 18 3-9h5',bolt:'M14 2 4 14h8l-2 8 10-12h-8Z',seek:'M20 6v12M4 6l7 6-7 6M11 6l7 6-7 6',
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
 Guard:'پس از هر پذیرش، اعضای آماده را دوباره بررسی می‌کند. اگر عضو آمادهٔ نخست هنوز ۳۲ میلی‌ثانیه سن نداشته باشد، به اولین عضو دیرآماده با فاصلهٔ عرضهٔ حداکثر ۱۲ میلی‌ثانیه اجازهٔ سبقت می‌دهد. عبور پیاپی یا جابه‌جایی عضو دارای اولویت ممنوع است.',
 Shadow:'مشاهدهٔ نخستین داده در سوکت مصنوعی و انتخاب بر پایهٔ سن آمادگی. زیر نظر گرفتن فشار صف در این حالت نوبت را تغییر نمی‌دهد.',
 Active:'در نخستین مشاهدهٔ داده، یک امتیاز آموزشی خطر تأخیر را از سن آمادگی و فشار هم‌زمان محاسبه می‌کنیم. مثبت بودن حجم داده و رسیدن امتیاز به دو، شرط نامزدی است. صف از جابه‌جایی پیاپی، عبور از سرِ صف با سن حداقل ۴۳ میلی‌ثانیه و فاصلهٔ عرضهٔ بیش از ۹ میلی‌ثانیه جلوگیری می‌کند.',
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
let choices=[],changeTimes=[],matrixPending=false,overhead=false,copiedTimer;
const projectBox=$('#projection');
function resize(){
 const ratio=Math.min(devicePixelRatio||1,2);
 width=projectBox.clientWidth;height=projectBox.clientHeight;
 canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);dirty=true;
}
new ResizeObserver(resize).observe(projectBox);
function makeNodes(count=opts.n){
 nodes=[];const slots=count===200?[19,25,31,36,42,47]:[12,16,20,24,28];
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
function nodeName(k){if(page==='stream' && ['a','b'].includes(k))return k==='a'?'Reply A':'Reply B';return ({gate:'Gateway',a:'Echo 01',b:'Echo 02'})[k]||name(k)}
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
function sceneState(){return {active,opts,elapsed}}
function draw(frame){
 const live=!!frame,{active,opts,elapsed}=frame||sceneState();

 if(!width||!height||!active)return;
 const angle=yaw+(live&&!overhead&&!selected&&!drag&&!still17&&!turned17 ? .088*Math.sin(elapsed*.0027):0);
 const W=width,H=height,sy=Math.sin(angle),cy=Math.cos(angle),sp=Math.sin(pitch),cp=Math.cos(pitch);
 const base=Math.min(W*.465,H*(.716-.22*limit((pitch-.65)/.61,0,1)))*zoom;
 const scale=limit(base/380,.63,1.5),tiny=W<560;
 const focusY=H*.502+(tiny?9:0);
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
 // Light field referenced to the camera. Its geometry carries no measurements.
 for(let k=1;k<97;k++){
   const x=((k*1901)%417)/417, y=((k*4521)%347)/347;
   if(y<.38)dot({x:x*W,y:y*H},k%7?.65:1,'#9bc4ea40');
 }
 const left=pos(nodes[Math.floor((opts.n-1)*.75)]);halo(left,.67*base,'#164fc62a');
 // A ground plane and three-dimensional projected geometry share one camera.
 for(let i=-16;i<=16;i++){
  const k=i*.125,ink=i%4?'#5d8ec310':'#6399dd22';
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
 // The rear arc marks the perimeter of the sensor field.
 for(let k=0;k<52;k++){
  const t=k/51*2.78-1.39,at=r=>P(.055-r*Math.cos(t),r*.87*Math.sin(t),-.008);
  poly([at(1.047),at(k%5?1.061:1.083)],k%5?'#6394ca72':'#9acfffaa',null,k%5?.8:1.4);
 }
 const rings=new Set(nodes.slice(0,-3).map(n=>n.r));
 for(const r of rings){
  poly(Array.from({length:60},(_,i)=>{
   const t=i/59*2.74-1.37;return P(.055-r*Math.cos(t),r*.87*Math.sin(t),.025)
  }),'#6aaafa48',null,.85);
 }
 for(const n of [a,b]){
  const p=pos(n),shade=ctx.createLinearGradient(origin.x,origin.y,p.x,p.y);
  shade.addColorStop(0,'#56fbe6a0');shade.addColorStop(1,'#8a94ffb0');
  poly([origin,p],'#528eff16',null,13*scale);
  const dx=(p.x-origin.x),dy=(p.y-origin.y),len=Math.max(1,Math.hypot(dx,dy));
  const rail=(t,r)=>({x:origin.x+dx*t-r*dy/len,y:origin.y+dy*t+r*dx/len});
  for(const side of [-1,1])poly([rail(0,side*3),rail(1,side*3)],shade,null,.95*scale);
  for(let k=0;k<3;k++){
   const t=.4+.085*k;
   poly([rail(t,-4),rail(t+.016,0),rail(t,4)],'#81aed8bc',null,1.15*scale);
  }
  for(let i=1;i<15;i++){
   const f=i/15;dot({x:origin.x*(1-f)+p.x*f,y:origin.y*(1-f)+p.y*f},1.1,'#91dcff88');
  }
 }
 // Clockwise dials represent live occupancy and waiting requests.
 halo(origin,.39*base,'#00deb542');
 for(let k=0;k<60;k++) {
   const rad=k*tau/60;
   const at=r=>P(gate.x+Math.cos(rad)*r,gate.z+Math.sin(rad)*r,.001);
   poly([at(.263),at(k%5?.271:.283)],k%5?'#5fd9cf56':'#91faf3af',null,.95*scale);
 }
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
  const col=q.blocked?colors.drop:q.cached?colors.queue:q.stage==='return'?colors.ok:q.slow?'#ffbd69':'#bca0ff';
  const pt=pos(n),srv=pos(s);
  const point=(a,b,t,arc)=>P(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,a.y+(b.y-a.y)*t+arc*4*t*(1-t));
  const back=q.stage==='return';
  const traffic=back?[s,gate,n]:[n,gate,s];
  const [from,to]=q.cached&&back?[gate,n]:back?(q.progress<.35?traffic.slice(0,2):traffic.slice(1)):(q.stage==='server'?traffic.slice(1):traffic.slice(0,2));
  const fraction=q.cached&&back?q.progress:back?(q.progress<.35?q.progress/.35:(q.progress-.35)/.65):q.progress;
  const lift=(to===n||from===n) ? .082 : .028;
  const mark=selected===String(q.dev)||hovered===String(q.dev);
  poly(Array.from({length:10},(_,i)=>point(n,gate,i/9,.082)),mark?'#ffffff':col+(q.stage==='queue'?'24':'50'),null,mark?2*scale:scale);
  if(mark)poly([g,srv],'#fff',null,1.7*scale);
  if(q.stage==='queue'){
   const angle=slot++*tau/48+now*.33;
   traces.push([P(gate.x+.217*Math.cos(angle),.217*Math.sin(angle),.042),col,2.2]);
  }else if(q.stage==='tls'){
   const angle=q.dev*2.4+now;
   traces.push([P(gate.x+.134*Math.cos(angle),.134*Math.sin(angle),.04+q.progress*.16),col,2.5]);
  }else{
   const trail=Array.from({length:10},(_,i)=>point(from,to,Math.max(0,fraction-(9-i)*.025),lift));
   const tip=trail.at(-1);
   poly(trail,col+'c8',null,(live?2.35:2)*scale);
   if(live&&fraction>.12){
     const dx=tip.x-trail[5].x,dy=tip.y-trail[5].y,mag=Math.max(1,Math.hypot(dx,dy));
     const corner=v=>({x:tip.x-scale*(dx*10+v*dy*4)/mag,y:tip.y-scale*(dy*10-v*dx*4)/mag});
     poly([corner(-1),tip,corner(1)],col+'ce',null,1.4*scale);
   }
   traces.push([tip,col,3.45]);
  }
 }
 for(const n of screen.slice(0,-3)){
  const live=work.get(n.n.id),token=marks.get(n.n.id);
  const col=live?(live.blocked?colors.drop:live.cached?colors.queue:live.slow?'#ffc477':live.stage==='return'?colors.ok:'#c1a1ff'):(token||'#7dbdff');
  const r=limit(n.s*.0064,1.25,4.1)*(live||token?1.42:1);
  if(live||token){halo(n,6*r,col+'99');arc(n.n,.019,.011,col+'a5',.9,0,tau,12)}
  const stem=pos(n.n,-.018);
  if(!tiny){
   const top=pos(n.n,.013),w=r*1.95;
   const face=(p)=>[{x:p.x-w,y:p.y},{x:p.x,y:p.y-w*.47},{x:p.x+w,y:p.y},{x:p.x,y:p.y+w*.47}];
   poly(face(stem),col+'57','#111f37',.7);
   poly(face(top),col+'bb','#17436a',.7);
  }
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
  const levels=central?3:5,r=central?.119:.104;
  const hPlatform=.002;
  poly(hull(hPlatform-.033,r*1.37),ink+'91','#0e1830',.9);
  poly(hull(hPlatform-.011,r*1.37),ink+'af',central?'#123a49':'#272b52',1.1);
  poly(hull(hPlatform,r*1.19),ink+'8f','#0b152c',1);
  const bp=pos(n,0),tc=pos(n,.33);
  const beam=ctx.createLinearGradient(bp.x,bp.y,tc.x,tc.y);
  beam.addColorStop(0,ink+'26');beam.addColorStop(1,ink+'00');
  poly([{x:bp.x-bp.s*r,y:bp.y},{x:bp.x+bp.s*r,y:bp.y},{x:tc.x+tc.s*r,y:tc.y},{x:tc.x-tc.s*r,y:tc.y}],null,beam);
  for(let j=0;j<levels;j++){
   const lo=.016+j*(central?.067:.041),hi=lo+(central?.047:.031);
   const top=hull(hi,r),bottom=hull(lo,r);
   const faces=top.map((p,i)=>[p,top[(i+1)%verts],bottom[(i+1)%verts],bottom[i]]);
   faces.sort((u,v)=>u[0].d+u[1].d-v[0].d-v[1].d);
   for(const face of faces){
    const left=face[0].x>face[1].x;
    const gradient=ctx.createLinearGradient(face[0].x,face[0].y,face[1].x,face[1].y);
    gradient.addColorStop(0,central?'#122e45':'#1d2550');gradient.addColorStop(1,central?'#188e8a':'#5658a8');
    poly(face,ink+'85',gradient,.8);poly([face[2],face[3]],ink+'e0',null,1.3*scale);
    if(left){
     const [u,v,m]=face;
     for(let q=.12;q<=.41;q+=.14)dot({x:u.x+(v.x-u.x)*q,y:u.y+(v.y-u.y)*q+(m.y-v.y)*.5},1.15*scale,ink);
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
  const x=limit(p.x,w*.5+4,W-w*.5-4),y=limit(p.y+dy,tiny?59:68,H-42);
  poly([p,{x,y}],c+'88');
  ctx.beginPath();ctx.roundRect(x-w*.5,y-h*.5,w,h,5);ctx.fillStyle='#0c1829ed';ctx.fill();ctx.strokeStyle=c+'80';ctx.lineWidth=.8;ctx.stroke();ctx.fillStyle=c;ctx.fillText(label,x,y+.5);
 }
 tag(gate,'GW · '+opts.method.toUpperCase(),colors.ok,tiny?-23:-34);
 tag(a,live?'REPLY A':'ECHO 01','#b3c7ff',tiny?17:25);tag(b,live?'REPLY B':'ECHO 02','#b3c7ff',tiny?17:25);
 if(!tiny&&H>450&&Math.abs(yaw)<.15&&zoom<=1.06&&pitch<.7){
  const cloud={x:-.65,z:.74,y:0};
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
 result=Lab.run(opts);comparison=Lab.compare(opts);
 choices=result.requests.filter(q=>q.socket).sort((a,b)=>a.admit-b.admit||a.dispatch-b.dispatch);
 changeTimes=choices.filter(q=>q.socket.possible);
 $('#ticks').innerHTML=[...new Set(changeTimes.map(x=>x.admit))].map(t=>'<i style="left:'+(t/result.duration*100)+'%"></i>').join('');
 matrixPending=true;selected='';makeNodes();select('');$('.trace').hidden=true;
 trend=Array.from({length:101},(_,i)=>Lab.at(result,result.duration*i/100).summary.rate);
 $('#scrub').max=result.duration;$('#end').textContent=time(result.duration);
 const pivot=changeTimes[0]?.admit;
 seek(replay?0:(pivot ?? Math.min(224,result.duration*.14)));
 setPlay(page==='network'&&(replay||!matchMedia('(prefers-reduced-motion: reduce)').matches));
 updateComparison();showCode();if(page==="monitor")showMonitor();
}
function plot(){
 const f=elapsed/result.duration,ex=300*f,ey=50-active.summary.rate*.46;
 const points=trend.slice(0,Math.floor(f*100)+1).map((v,i)=>i*3+','+(50-v*.46)).join(' ')+' '+ex+','+ey;
 $('#trend').innerHTML='<defs><linearGradient id="under" x2="0" y2="1"><stop stop-color="#44f9d8" stop-opacity=".33"/><stop offset="1" stop-color="#44f9d8" stop-opacity="0"/></linearGradient></defs><path d="M0 4H300 M0 27H300 M0 50H300" fill="none" stroke="#334459" stroke-dasharray="3 5"/><polygon points="0,50 '+points+' '+ex+',50" fill="url(#under)"/><polyline points="'+points+'" fill="none" stroke="#55efce" stroke-width="2.2" stroke-linejoin="round"/><circle cx="'+ex+'" cy="'+ey+'" r="3.3" fill="#8cffe4"/>';
}
function panel(){
 status();
 const s=active.summary;
 $('#scrub').value=elapsed;$('#scrub').style.setProperty('--time',(elapsed/result.duration*100)+'%');$('#clock').textContent=time(elapsed);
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
 plot();nodePanel();livePanel();
}
function select(k){
 selected=k;$('#inspect').value=k;$('#nodeinfo').hidden=!k;nodePanel();dirty=true;
}
function nodePanel(){
 if(!selected||!active)return;
 if(page==='stream'){$('#nodeinfo article').innerHTML=Stream17.info(selected,nodeName(selected));return}
 const q=active.active.find(q=>String(q.dev)===selected);
 const row=(s,n)=>'<div class="between"><span>'+s+'</span><b>'+n+'</b></div>';
 let content='<h3 dir="ltr" style="text-align:right">'+nodeName(selected)+'</h3>';
 if(selected==='gate'){
  const s=active.summary;
  content+=row('سیاست',opts.method)+row('در حال خدمت',s.busy)+row('صف',s.queued)+row('انقضای صف',s.waitingExpired)+row('انقضای اتصال',s.handshakeExpired);
  if(['B13','Shadow','Active','Guard'].includes(opts.method))content+=row('عبور با اولویت',s.bypasses);
  if(choices.length)content+=row('رکورد مشاهده',s.samples)+row('نامزد تأخیر',s.flagged)+row(opts.method==='Guard'?'تغییر نسبت به B13':'تغییر نسبت به سایه',s.changed);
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
   if(latest.readout && latest.start+latest.readout.observedAge<=elapsed){
    content+=row('بایت در نخستین مشاهده',latest.readout.available)+row('امتیاز تأخیر',latest.readout.rank+' / 3');
   }
   if(latest.bypassed&&latest.admit!==null&&latest.admit<=elapsed)content+='<p>پذیرش با اولویت محدود</p>';
   if(latest.serverAt!==null&&latest.serverAt<=elapsed)content+=row('خدمت','Echo 0'+latest.server);
  }
 }
 $('#nodeinfo article').innerHTML=content;
}
const still17=matchMedia('(prefers-reduced-motion: reduce)').matches;
let turned17=false;
function tick(now){
 if(page==='stream'){
   if(!document.hidden&&now-lastPaint>=(still17?165:29)){
     const frame=Stream17.frame(now);
     if(now-lastPanel>180){Stream17.update(now);nodePanel();lastPanel=now}
     draw(frame);lastPaint=now;
   }
   prev=now;requestAnimationFrame(tick);return;
 }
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
 $('#pairRange').hidden=true;$('#paired').disabled=false;
 const live=comparison.find(x=>x.method==='Active'),shadow=comparison.find(x=>x.method==='Shadow');
 $('#liveDetail').innerHTML='در اجرای فعال، '+fa(live.samples)+' مشاهده و '+fa(live.changed)+' تغییر نوبت نسبت به قاعدهٔ سایه در وضعیت همان لحظه ثبت شد. اختلاف دو اجرای کامل برای کل درخواست‌ها <bdi>'+diff(live.rate,shadow.rate)+'</bdi> واحد درصد است. هر تغییر به معنی نجات یک پاسخ نیست.';
 if(page==='compare')matrix();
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
function turn(dx,dy){turned17=true;overhead=false;$('[data-cam=top]').setAttribute('aria-pressed','false');yaw+=dx;pitch=limit(pitch+dy,.2,1.34);dirty=true}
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
 if(a==='home'||a==='top'){turned17=false;
  overhead=a==='top'&&!overhead;
  $('[data-cam=top]').setAttribute('aria-pressed',String(overhead));
  yaw=0;pitch=overhead?1.28:.56;zoom=1;dirty=true
 }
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
 const data=JSON.stringify({label:'SYNTHETIC — educational model only',version:'R17',illustrativeLayer:{mode:'separate synthetic message stream, independent of service',enforce,rows:Lab.monitor(result,enforce),energyCase:$('#condition16').value,example:sampleEnergy()},config:Lab.config,comparison,run:result},null,2);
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
 if(page==='stream'){
   Stream17.stop();select('');$('#origin17').textContent='شبیه‌سازی با دادهٔ مصنوعی';
 }
 document.body.classList.toggle('live17',target==='stream');
 if(page==='monitor')stopMessages();
 if(page==='network'){resume=playing;setPlay(false)}
 const restore=page==='stream';page=target;if(restore)makeNodes();if(page==='compare')matrix();if(page==='monitor')showMonitor();
 all('[data-page]').forEach(el=>el.dataset.page===page?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));
 all('.view').forEach(el=>el.hidden=el.id!==(page==='stream'?'network':page));
 if(page==='stream'){
   $('.hover').hidden=true;hovered='';
   Stream17.start(count=>{select('');makeNodes(count);resize()},select);
 }
 if(page==='network'){resize();setPlay(resume&&elapsed<result.duration)}
}
all('[data-page]').forEach(el=>el.onclick=()=>go(el.dataset.page));
$('#policy').innerHTML=Lab.methods.map(v=>'<option>'+v+'</option>').join('');$('#policy').value='Guard';
all('.choices select, #seed').forEach(el=>el.onchange=()=>renderRun());
function focusChoice(){
 const latest=choices.findLast(q=>q.admit<=elapsed);
 if(!latest)return;
 return changeTimes.find(q=>q.admit===latest.admit)||latest;
}
function livePanel(){
 const q=focusChoice(),s=active.summary;
 const guard=opts.method==="Guard";
 $('.trace>p').textContent=guard?'این تصمیم فقط بر پایهٔ آمادگی و زمان صف گرفته می‌شود. طبقهٔ واقعی حسگر در تصمیم ورودی ندارد.':'این شاخص آموزشی خطر تأخیر را تقریب می‌زند. مقدار بایت ساختگی است. تشخیص حمله یا خواندن بستهٔ حقیقی در مرورگر انجام نمی‌شود.';
 $(".tracecols article:nth-child(2) span").textContent=guard?"۲ / شرط حفاظت":"۲ / امتیاز تأخیر";
 const row=(k,v)=>'<div><span>'+k+'</span><b dir="ltr">'+v+'</b></div>';
 $('#nextChoice span').textContent=changeTimes.length?'تغییر نوبت بعدی':'پذیرش بعدی';
 const o=q?.readout,mode=opts.method;
 if(mode==='Guard'){
   guardView(q);return
 }
 $('#probeTitle').innerHTML=q?'<bdi>'+name(q.dev)+' · '+q.admit+' ms</bdi> &nbsp; '+(q.socket.changed?'تغییر نوبت':q.socket.possible?'اختلاف با حالت فعال':'پذیرش'):(choices.length?'در انتظار نخستین پذیرش':'نمایش وضعیت دروازه');
 $('#probeStats').innerHTML=choices.length?
  row('سن آمادگی',o?o.observedAge+' ms':'—')+row('بایت آماده',o?o.available+' B':'—')+row('صف در مشاهده',o?o.depth+' / 48':'—')+row('اشغال در مشاهده',o?o.occupied+' / 10':'—')+row('امتیاز تأخیر',o?o.rank+' / 3':'—'):
  row('عرضه',s.total)+row('در جریان',s.pending)+row('پاسخ به‌موقع',s.ok)+row('عبور با اولویت',s.bypasses)+row('صدک ۹۵',s.ok+s.late?s.p95+' ms':'—');
 $('#explain').textContent=choices.length?'بازرسی صف':'نمایش حالت فعال';
 if(!o){$('.trace').hidden=true;return}
 if($('.trace').hidden)return;
 const c=q.socket;
 const dev=id=>'<bdi>'+name(result.requests[id-1].dev)+'</bdi>';
 $('#traceRead').innerHTML='در '+fa(q.start+o.observedAge)+' میلی‌ثانیه، برای '+dev(q.id)+' تعداد '+fa(o.available)+' بایت مصنوعی آماده بود. در همان لحظه '+fa(o.depth)+' درخواست در صف و '+fa(o.occupied)+' جایگاه درگیر بود.';
 $('#traceRank').textContent='سهم زمان آمادگی '+fa(o.rank-Number(o.pressure))+' و سهم فشار '+fa(Number(o.pressure))+' است. حاصل جمع '+fa(o.rank)+' شد. '+(o.flag?'این درخواست نامزد اولویت بود.':'این درخواست نامزد اولویت نبود.');
 $('#traceChoice').innerHTML='در '+fa(q.admit)+' میلی‌ثانیه، نخستین درخواست آماده '+dev(c.head)+' بود. انتخاب سایه '+dev(c.reference)+' و انتخاب فعال '+dev(c.alternative)+' است. '+(c.lastBonus?'در گام قبلی سبقت رخ داده بود. ':'')+'در این اجرا '+dev(q.id)+' پذیرفته شد.';
}
function chooseNext(){
 const list=changeTimes.length?changeTimes:choices.length?choices:result.requests.filter(q=>q.admit!==null).sort((a,b)=>a.admit-b.admit);
 const q=list.find(q=>q.admit>elapsed)||list[0];if(!q)return;
 setPlay(false);
 if(choices.length) $('.trace').hidden=false;
 seek(q.admit);
 select(choices.length?'':String(q.dev));
}
$('#nextChoice').onclick=chooseNext;
$('#explain').onclick=()=>{
 if(!choices.length){const t=elapsed;$('#policy').value='Active';renderRun();seek(t)}
 if(!focusChoice()){chooseNext();return}
 setPlay(false);$('.trace').hidden=false;livePanel();
};
$('#hideTrace').onclick=()=>$('.trace').hidden=true;
function matrix(){
 if(!matrixPending)return;
 loadView();
 const formatted=d=>(d>0?'+':'')+d.toFixed(2);
 $('#strip').innerHTML=[...$('#scenario').options].map(o=>{
  const results=['Active','Shadow'].map(method=>Lab.run({...opts,scenario:o.value,method}).summary);
  const d=results[0].rate-results[1].rate;
  return '<button class="'+(d>0?'positive':d<0?'negative':'neutral')+'" data-load="'+o.value+'" aria-pressed="'+(opts.scenario===o.value)+'"><span>'+o.textContent+'</span><b dir="ltr">'+formatted(d)+'</b></button>';
 }).join('');
 matrixPending=false;
}
$('#strip').onclick=e=>{
 const b=e.target.closest('[data-load]');if(!b)return;
 $('#scenario').value=b.dataset.load;$('#policy').value='Active';go('network');renderRun();
 $('#network').scrollIntoView({block:'nearest'});
};
$('#paired').onclick=()=>{
 const t=Lab.sensitivity(opts,24,'Active','Shadow').all;
 $('#pairRange').innerHTML='میانهٔ اختلاف کل در ۲۴ بذر <bdi>'+t.median.toFixed(2)+'</bdi> واحد درصد است. '+fa(t.positive)+' افزایش، '+fa(t.negative)+' کاهش و '+fa(t.tie)+' تساوی ثبت شد.';
 $('#pairRange').hidden=false;$('#paired').disabled=true;
};
// Per-admission diagnostic. No input depends on the hidden group or a terminal status.
function guardView(q) {
 const box=(k,v)=>'<div><span>'+k+'</span><b dir="ltr">'+v+'</b></div>';
 const a=q?.audit, c=q?.socket;
 $('#probeTitle').innerHTML=q?'<bdi>'+name(q.dev)+' · '+q.admit+' ms</bdi> &nbsp; '+(q.bypassed?'سبقت مجاز':c.changed?'حفظ نوبت در برابر B13':'انتخاب سر صف'):'در انتظار پذیرش';
 $('#probeStats').innerHTML=box('صف',a?a.waiting+' / 48':'—')+box('اعضای آماده',a?a.ready:'—')+
 box('سن سر صف',a?a.headAge+' ms':'—')+box('فاصلهٔ عرضه',a?.gap==null?'—':a.gap+' ms')+
 box('سبقت پیشین',q?(c.lastBonus?'YES':'NO'):'—');
 $('#explain').textContent='بازرسی صف';
 $('#nextChoice span').textContent=changeTimes.length?'اختلاف بعدی با B13':'پذیرش بعدی';
 if(!q){$('.trace').hidden=true;return}
 if($('.trace').hidden)return;
 const names=id=>'<bdi>'+name(result.requests[id-1].dev)+'</bdi>';
 const why={prior:'پس از یک سبقت، نوبت عادی رعایت می‌شود.',old:'سن سر صف به حد حفاظت ۳۲ میلی‌ثانیه رسیده است.',priority:'خود سر صف دیرآماده بود.',none:'هیچ عضو دیرآماده‌ای در صف وجود نداشت.',gap:'فاصلهٔ عرضه بیش از ۱۲ میلی‌ثانیه بود.',pass:'سن سر صف کمتر از ۳۲ و فاصلهٔ عرضه حداکثر ۱۲ میلی‌ثانیه بود. درخواست دیرآماده اجازهٔ سبقت گرفت.'};
 $('#traceRead').innerHTML=names(c.head)+' در ابتدای صف آماده با سن '+fa(a.headAge)+' میلی‌ثانیه قرار داشت. '+(a.firstLate?'نخستین عضو دیرآماده '+names(a.firstLate)+' بود.':'');
 $('#traceRank').textContent=why[a.reason];
 $('#traceChoice').innerHTML='روی همین صف، <bdi>B13</bdi> حسگر '+names(c.reference)+' را برمی‌گزید. انتخاب <bdi>Guard</bdi> حسگر '+names(q.id)+' بود. پس از پذیرش، اعضای آماده دوباره بررسی می‌شوند.';
}
function loadView(){
 $('#sweep16').disabled=false;$('#swept16').hidden=true;
 const diff=v=>(v>0?'+':'')+v.toFixed(2);
 $('#loads16').innerHTML='<div class="row16 head16"><span>الگوی ورود</span><span>نرخ گروه کند</span><span>تغییر کند</span><span>تغییر کل</span></div>'+[...$('#scenario').options].map(o=>{
  const [g,b]=['Guard','B13'].map(method=>Lab.run({...opts,scenario:o.value,method}).summary);
  const bar=d=>'<span><i><em style="width:'+d.slowRate+'%"></em></i><b>'+(d.slowTotal?pct(d.slowRate):'—')+'</b></span>';
  const label=n=>'<strong class="'+(n>0?'win':n<0?'loss':'')+'" dir="ltr">'+(n===null?'—':diff(n))+'</strong>';
  return '<button class="row16" data-wave="'+o.value+'" aria-pressed="'+(opts.scenario===o.value)+'"><span>'+o.textContent+'</span><span class="bin16" dir="ltr">'+bar(g)+bar(b)+'</span>'+label(g.slowTotal?g.slowRate-b.slowRate:null)+label(g.rate-b.rate)+'</button>';
 }).join('');
}
$('#loads16').onclick=e=>{
 const b=e.target.closest('[data-wave]');if(!b)return;
 $('#scenario').value=b.dataset.wave;$('#policy').value='Guard';go('network');renderRun();
 $('#network').scrollIntoView({block:'nearest'});
};
$('#sweep16').onclick=()=>{
 const d=Lab.sensitivity(opts,24,'Guard','B13').slow;
 $('#swept16').textContent=d.count?'برای گروه کند در '+fa(d.count)+' بذر قابل مقایسه، '+fa(d.positive)+' افزایش، '+fa(d.negative)+' کاهش و '+fa(d.tie)+' تساوی ثبت شد. میانهٔ اختلاف '+fa(+d.median.toFixed(2))+' واحد درصد بود.':'نمونهٔ کند برای مقایسه در دسترس نبود.';
 $('#swept16').hidden=false;$('#sweep16').disabled=true;
};
let enforce=true, messages=[], pointer=0;
let ticker16;
function stopMessages(){clearInterval(ticker16);ticker16=null;$('#play16').textContent='پخش پیام‌ها'}
$('#play16').onclick=()=>{
 if(ticker16){stopMessages();return}
 if(pointer===messages.length-1)pointer=0;
 $('#play16').textContent='مکث پیام‌ها';drawMonitor();
 ticker16=setInterval(()=>{
   if(page!=='monitor'||pointer>=messages.length-1||document.hidden){stopMessages();return}
   pointer++;drawMonitor();
 },470);
};
$('#monitor').addEventListener('click',e=>{if(e.target.closest('button') && e.target.id!=='play16')stopMessages()},true);
function showMonitor(keep=false){
 stopMessages();
 messages=Lab.monitor(result,enforce);
 if(!keep)pointer=Math.max(0,messages.findLastIndex(m=>m.t<=elapsed));
 $('#at16').max=messages.length;
 $('#block').setAttribute('aria-pressed',String(enforce));$('#listen').setAttribute('aria-pressed',String(!enforce));
 drawMonitor();showEnergy();
}
function drawMonitor(){
 const m=messages[pointer];if(!m)return;
 $('#at16').value=pointer+1;
 $('#step16').textContent=(pointer+1)+' / '+messages.length;
 $('#prev16').disabled=pointer===0;$('#more16').disabled=pointer===messages.length-1;
 const why={stale:'تکرار یا عقب‌گرد',gap:'پرش خارج از بازه',ok:'در بازهٔ مجاز'};
 const card=(title,main,hint,colour)=>'<div class="'+colour+'"><small>'+title+'</small><b dir="ltr">'+main+'</b><span>'+hint+'</span></div>';
 $('#flow16').innerHTML=card('دریافت پیام',name(m.dev),'<bdi>'+m.t+' ms · CH '+m.channel+'</bdi>','')+
 card('شمارهٔ معتبر ← ورودی',m.last+' → '+m.value,why[m.reason],m.alert?'alarm':'')+
 card('اقدام',m.held?'HOLD':m.alert?'LOG':'PASS',m.held?'قرنطینه شد':m.alert?'ثبت هشدار':'عبور پیام',m.alert?'alarm':'pass');
 const stats=messages.slice(0,pointer+1);
 const line=(txt,v)=>'<div>'+txt+'<b>'+fa(v)+'</b></div>';
 $('#stream16').innerHTML=line('هشدار تا اینجا',stats.filter(v=>v.alert).length)+line('قرنطینه',stats.filter(v=>v.held).length)+line('خطای کشف‌نشده',stats.filter(v=>v.injected==='hidden').length);
 const desc=m.injected==='hidden'?'در این مثال، حسگر با شمارهٔ معتبر محتوای معیوب فرستاده است. پایش توالی این خطا را نمی‌بیند.':m.alert?'نشانگر کانال پس از هشدار بدون تغییر روی '+fa(m.checkpoint)+' ماند.':'آخرین شمارهٔ معتبر کانال به '+fa(m.checkpoint)+' رسید.';
 $('#note16').textContent=desc+' این پیام‌ها مصنوعی‌اند و روی نتایج صف اثر ندارند.';
 for (const [id,check] of [['alert16',z=>z.alert],['miss16',z=>z.injected==='hidden']]){
  const el=$('#'+id);el.disabled=!messages.some(check);
  el.onclick=()=>{let next=messages.findIndex((z,i)=>i>pointer&&check(z));pointer=next>=0?next:messages.findIndex(check);drawMonitor()};
 }
}
$('#block').onclick=()=>{enforce=true;showMonitor(true)};
$('#listen').onclick=()=>{enforce=false;showMonitor(true)};
$('#at16').oninput=e=>{stopMessages();pointer=+e.target.value-1;drawMonitor()};
$('#prev16').onclick=()=>{pointer=Math.max(0,pointer-1);drawMonitor()};
$('#more16').onclick=()=>{pointer=Math.min(messages.length-1,pointer+1);drawMonitor()};
$('#go16').onclick=()=>{
 const m=messages[pointer];go('network');setPlay(false);seek(m.t);select(String(m.dev));$('#projection').scrollIntoView({block:'nearest'});
};
function sampleEnergy(){
 const choice=$('#condition16').value;
 const records=[{pkg:1,s:0,uJ:2000000},{pkg:1,s:2,uJ:16000000},{pkg:1,s:5,uJ:61000000}];
 if(choice==='off')records.length=0;
 if(choice==='reset')records[2].uJ=1200000;
 if(choice==='gap')records[1]=null;
 return {records,values:Lab.energy(records)};
}
function showEnergy(){
 const {records,values:r}=sampleEnergy();
 const unit=(v,u)=>v===null?'—':v.toFixed(1)+' '+u;
 const data=(k,v)=>'<div>'+k+'<b dir="ltr">'+v+'</b></div>';
 const samples=['شروع بی‌کاری','شروع کار','پایان کار'].map((k,i)=>data(k,records[i]?(records[i].uJ/1e6).toFixed(1)+' J':'—')).join('');
 $('#gauge16').innerHTML='<div class="counter16">'+samples+'</div><div class="period16"><span>بی‌کاری • ۲ ثانیه</span><span>کار • ۳ ثانیه</span></div><div class="watts16">'+data('توان پایه',unit(r.idleW,'W'))+data('توان هنگام کار',unit(r.W,'W'))+data('انرژی هنگام کار',unit(r.J,'J'))+data('پس از کسر پایه',unit(r.netJ,'J'))+'</div>';
 $('#meaning16').textContent=({off:'بدون قرائت معتبر، توان و انرژی نامعلوم‌اند. بازه‌ها فقط برای توضیح روش ترسیم شده‌اند.',example:'اعداد این مثال از پیش تعیین شده‌اند و از ترافیک بالای صفحه یا زمان پردازنده محاسبه نشده‌اند.',reset:'کاهش مقدار شمارنده می‌تواند به علت بازنشانی یا سرریز باشد. پنجره را کنار می‌گذاریم.',gap:'مرز میان دو پنجره خوانده نشده است. انرژی و توان هر دو نامعلوم می‌مانند.'})[$('#condition16').value];
}
$('#condition16').onchange=showEnergy;

const launch=new URLSearchParams(location.hash.slice(1));
for(const [key,field] of [['policy','method'],['count','n'],['scenario','scenario']]){
 const e=$('#'+key);if([...e.options].some(o=>o.value===launch.get(field)))e.value=launch.get(field);
}
if(/^\d{1,6}$/.test(launch.get('seed')))$('#seed').value=launch.get('seed');
$('#share').onclick=async()=>{
 const address=new URL(location.href);
 const extra=page==='monitor'?{frame:pointer,mode:enforce?'hold':'audit',power:$('#condition16').value}:{};
 address.hash=new URLSearchParams({...opts,at:Math.floor(elapsed),page,...extra});
 const display=$('#copied');
 clearTimeout(copiedTimer);
 try{
  await navigator.clipboard.writeText(address.href);
  display.textContent=location.protocol==='file:'?'پیوند محلی کپی شد':'پیوند این لحظه کپی شد';
 }catch{display.textContent=address.href}
 display.hidden=false;copiedTimer=setTimeout(()=>display.hidden=true,5200)
};
resize();renderRun();
if(/^\d+$/.test(launch.get('at'))){setPlay(false);seek(Number(launch.get('at')))}
if(Stream17.requested||!['network','compare','source','guide','monitor'].includes(launch.get('page')))go('stream');
else if(launch.get('page')==='network'){
 document.body.classList.remove('live17');
 $('[data-page=stream]').removeAttribute('aria-current');
 $('[data-page=network]').setAttribute('aria-current','page');
 $('#origin17').textContent='شبیه‌سازی با دادهٔ مصنوعی';
 resize();
}else go(launch.get('page'));
if(page==='monitor'){
 const frame=launch.get('frame'),kind=launch.get('power');
 enforce=launch.get('mode')!=='audit';
 if(/^[0-9]{1,4}$/.test(frame))pointer=limit(Number(frame),0,messages.length-1);
 if([...$('#condition16').options].some(x=>x.value===kind))$('#condition16').value=kind;
 showMonitor(true);
}
requestAnimationFrame(tick);

})();
