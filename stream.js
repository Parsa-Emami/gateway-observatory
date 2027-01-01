/* R17. Real browser MessageChannel traffic from virtual clients OR an explicitly
   requested local laboratory stream. No remote service and no persistent state. */
(function(root) {
 'use strict';

 // Only the per-channel history, sequence number and payload reach this rule.
 function decide(state,seq,value){
   if(!Number.isSafeInteger(seq)||seq<1||!Number.isSafeInteger(value)||value<0||value>1000)
     return {decision:'hold',reason:'invalid'};
   if(state.seq===seq&&state.value===value)return {decision:'cached',reason:'retry'};
   if(seq<=state.seq)return {decision:'hold',reason:'stale'};
   if(seq-state.seq>4)return {decision:'hold',reason:'jump'};
   if(state.seq!==0&&Math.abs(state.value-value)>12)return {decision:'hold',reason:'drift'};
   state.seq=seq;state.value=value;
   return {decision:'pass',reason:'normal'};
 }
 function gateway(dispatch){
   self.onmessage=function(e){
     const p=e.ports[0],state={seq:0,value:null};
     p.onmessage=function(event){
       const {seq,value,nonce}=event.data;
       const verdict=dispatch(state,seq,value);
       p.postMessage({nonce,seq,value,...verdict});
     };
     p.start();
     p.postMessage({ready:true});
   };
 }
 function valid(m){
   const uint=x=>Number.isSafeInteger(x)&&x>=0;
   const number=x=>Number.isFinite(x)&&x>=0;
   return !!m&&uint(m.id)&&uint(m.sensor)&&m.sensor>0&&m.sensor<=200&&uint(m.seq)&&
     Number.isSafeInteger(m.value)&&Math.abs(m.value)<=1000000&&
     ['pass','hold','cached'].includes(m.decision)&&
     ['normal','jump','stale','retry','drift','invalid'].includes(m.reason)&&
     number(m.latency_ms)&&m.latency_ms<3600000&&uint(m.ts)&&m.ts<8640000000000000&&
     ((m.energy_j===null&&m.power_w===null)||(number(m.energy_j)&&number(m.power_w)));
 }
 if(typeof module==='object'&&module.exports){module.exports={decide,valid};return}
 const $=id=>document.getElementById(id);
 const fmt=n=>n.toLocaleString('fa-IR');
 const clock=t=>new Date(t).toTimeString().slice(0,8);
 const requested=new URLSearchParams(location.search).get('live')==='tls';
 const local=location.protocol==='http:'&&location.hostname==='127.0.0.1';
 const labels={pass:'عبور',hold:'قرنطینه',cached:'رسید قبلی'};
 const reasons={normal:'مجاز',jump:'پرش شماره',retry:'تکرار',stale:'شمارهٔ قدیمی',drift:'جهش مقدار',invalid:'نامعتبر'};
 const name=id=>'S-'+String(id).padStart(3,'0');
 let worker,stream,urls,interval,channels=[],resetView,select,epoch=0,count;
 let ring,last,stats,history,seconds,startAt,receivedAt,lastID,dropped,source,signal,filter=false,held,live;
 const status=(state,text)=>{
   if(text===signal)return;
   signal=text;$('state17').textContent=text;$('light17').dataset.state=state;
 };
 function reset(){
   stats={pass:0,hold:0,cached:0,a:0,b:0};
   last=[];ring=[];history=[];seconds=[];held=[];startAt=performance.now();receivedAt=null;lastID=null;dropped=0;
 }
 function receive(msg){
   if(!valid(msg)){dropped++;return}
   if(lastID!==null&&msg.id<=lastID){dropped++;return}
   if(lastID!==null&&msg.id>lastID+1)dropped+=msg.id-lastID-1;
   lastID=msg.id;
   if(requested)status('on','زنده');
   const now=performance.now();receivedAt=now;
   const {id,sensor,seq,value,decision,reason,latency_ms,energy_j,power_w,ts}=msg;
   const row={id,sensor,seq,value,decision,reason,latency_ms,energy_j,power_w,ts};
   const record={row,at:now};
   ring.push(record);if(ring.length>500)ring.shift();
   if(decision==='hold'){held.push(record);if(held.length>12)held.shift()}
   last[sensor]=row;stats[decision]++;
   if(decision==='pass') stats[sensor%2?'a':'b']++;
   seconds.push(now);
   while(seconds.length&&seconds[0]<now-1100)seconds.shift();
   const bucket=Math.floor((now-startAt)/1000);
   if(history.at(-1)?.bucket!==bucket){
     history.push({bucket,count:0});if(history.length>31)history.shift();
   }
   history.at(-1).count++;
 }
 function stop(){
   epoch++;live=false;
   if(stream){stream.close();stream=null}
   clearInterval(interval);
   channels.forEach(c=>c.port.close());channels=[];
   if(worker){worker.terminate();worker=null}
   if(urls){URL.revokeObjectURL(urls);urls=null}
 }
 function fail(text){
   stop();status('bad',text);
 }
 function localTLS(version){
   if(!local){fail('به میزبان محلی وصل نیستید');return}
   stream=new EventSource('/events');
   stream.onopen=()=>{if(version===epoch){reset();status('wait','انتظار پیام')}};
   stream.onmessage=e=>{
     if(version!==epoch)return;
     if(e.data.length>2048){dropped++;return}
     try{receive(JSON.parse(e.data))}catch{dropped++}
   };
   stream.onerror=()=>{
     if(version!==epoch)return;
     status('bad',stream.readyState===EventSource.CLOSED?'اتصال بسته شد':'قطع ارتباط • تلاش مجدد');
   };
 }
 function channelLab(version){
   const script='('+gateway.toString()+')('+decide.toString()+');';
   urls=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
   worker=new Worker(urls);
   worker.onerror=()=>{if(epoch===version)fail('خطای دروازهٔ مرورگر')};
   let serial=0,pointer=0,ready=0;
   for(let sensor=1;sensor<=count;sensor++){
     const {port1:port,port2:peer}=new MessageChannel();
     const c={port,sensor,seq:0,value:380+sensor,pending:false};
     channels.push(c);
     port.onmessage=event=>{
       if(version!==epoch)return;
       const m=event.data;
       if(m.ready){if(++ready===count){status('on','زنده');emit()}return}
       if(!c.pending||m.nonce!==c.nonce)return;
       c.pending=false;
       if(m.decision==='pass'){c.seq=m.seq;c.value=m.value}
       receive({id:++serial,sensor,ts:Date.now(),seq:m.seq,value:m.value,decision:m.decision,
         reason:m.reason,latency_ms:Math.max(0,performance.now()-c.at),energy_j:null,power_w:null});
     };
     worker.postMessage({sensor},[peer]);
   }
   function emit(){
     if(version!==epoch)return;
     const t=(performance.now()-startAt)/1000,mode=$('load17').value;
     const amount=mode==='peak'?4:mode==='group'?8:mode==='steady'?1:1+Math.floor((Math.sin(t*1.15)+1)*1.35);
     for(let i=0;i<amount;i++){
       // A permutation rather than a repeated segment of events. One open request per port.
       pointer=(pointer+73)%count;
       const c=channels[pointer];if(c.pending)continue;
       let seq=c.seq+1,value=Math.max(110,Math.min(780,c.value+Math.floor(Math.random()*9)-4));
       const u=Math.random();
       if(c.seq&&u<.055){seq=c.seq;value=c.value}
       else if(u<.095){seq+=6}
       else if(c.seq&&u<.145){value=c.value+60}
       else if(c.seq>1&&u<.17){seq=c.seq-1}
       c.pending=true;c.nonce=(c.nonce||0)+1;c.at=performance.now();
       c.port.postMessage({nonce:c.nonce,seq,value});
     }
     interval=setTimeout(emit, mode==='peak'?56:mode==='group'?290:mode==='steady'?55:52+Math.random()*24);
   }
 }
 function begin(){
   stop();reset();live=true;
   count=requested?200:Number($('count17').value);
   source=requested?'local-tls':'browser-messagechannel';
   resetView(count);
   status('wait','آغاز اتصال');
   $('origin17').textContent=requested?'آزمایش محلی TLS':'حسگرهای مجازی';
   $('source17').textContent=requested?'پیام‌های آزمایش محلی • TLS':'دروازهٔ مرورگر • ورودی مصنوعی';
   $('scope17').textContent=requested?'جریان محلی پیام‌ها':'جریان پیام‌های مجازی';
   $('path17').innerHTML='SENSORS <b>→</b> '+(requested?'TLS':'WORKER')+' <b>→</b> REPLY';
   $('config17').hidden=requested;
   $('note17').textContent=requested?
     'نمایش نتایج جریان آزمایش محلی روی همین میزبان. در قطع ارتباط، دادهٔ ساختگی جایگزین نمی‌شود.':
     'پیام‌های ساختگی از کانال‌های مرورگر به یک پردازشگر جدا می‌رسند. زمان رفت‌وبرگشت اندازه‌گیری می‌شود. حسگر فیزیکی و شمارندهٔ برق متصل نیستند.';
   try{if(requested)localTLS(epoch);else channelLab(epoch)}
   catch{fail('راه‌اندازی انجام نشد')}
   update(performance.now());
 }
 function frame(now){
   const traces=[],events=[];
   for(let i=ring.length-1;i>=0&&traces.length<120;i--){
     const {row:r,at}=ring[i],age=now-at;
     const cached=r.decision==='cached',blocked=r.decision==='hold';
     const duration=blocked?670:cached?860:1110;
     if(age>1450)break;
     if(age>=duration){
       if(age<duration+260)events.push({type:blocked?'drop':cached?'late':'ok',t:now*.04,dev:r.sensor});
       continue;
     }
     const t=Math.max(0,age/duration);
     const first=blocked?1:cached ? .5 : .34;
     const stage=t<first?'uplink':t<.5?'server':'return';
     traces.push({dev:r.sensor,server:r.sensor%2?1:2,stage,cached,blocked,
       progress:stage==='uplink'?t/first:stage==='server'?(t-first)/(.5-first):2*t-1});
   }
   return {active:{active:traces,events,summary:{busy:Math.min(10,Math.ceil(traces.length/5))}},
     opts:{method:requested?'TLS':'LIVE',n:count},elapsed:now*.04};
 }
 function info(k,title){
   const item=(label,value)=>'<div class="between"><span>'+label+'</span><b dir="ltr">'+value+'</b></div>';
   let html='<h3 dir="ltr" style="text-align:right">'+title+'</h3>';
   if(k==='gate')return html+item('منبع',requested?'TLS':'Worker')+item('قرنطینه',fmt(stats.hold))+item('تکرار',fmt(stats.cached))+item('گسست یا رد رکورد',fmt(dropped));
   if(k==='a'||k==='b')return html+'<p>مسیر نمایشی حسگرهای '+(k==='a'?'فرد':'زوج')+'</p>'+item('پیام عبوری',fmt(stats[k]));
   const r=last[+k];
   if(!r)return html+'<p>در انتظار نخستین پیام این حسگر</p>';
   return html+item('آخرین دریافت',clock(r.ts))+item('شمارهٔ توالی',r.seq)+item('مقدار',r.value)+
     item('تصمیم',labels[r.decision])+item('وضعیت',reasons[r.reason])+item('رفت‌وبرگشت',r.latency_ms.toFixed(2)+' ms');
 }
 function plot(now){
   const bucket=Math.max(0,Math.floor((now-startAt)/1000));
   const size=Math.min(bucket+1,30);
   const values=Array.from({length:size},(_,i)=>history.find(h=>h.bucket===bucket+i-size+1)?.count||0);
   const max=Math.max(...values,1);
   const points=values.map((n,i)=>[295-(size-1-i)*10,58-50*n/max]);
   $('peak17').textContent='اوج '+fmt(Math.max(...values));
   $('spark17').innerHTML='<defs><linearGradient id="mass17" x2="0" y2="1"><stop stop-color="#54f8d3" stop-opacity=".4"/><stop offset="1" stop-color="#54f8d3" stop-opacity="0"/></linearGradient></defs>'+
   '<path d="M0 9H300 M0 33H300 M0 58H300" fill="none" stroke="#2c455d" stroke-dasharray="3 4"/>'+
   '<path d="M'+points[0][0]+' 63 L'+points.join(' ')+' L295 63Z" fill="url(#mass17)"/>'+
   '<polyline points="'+points.join(' ')+'" fill="none" stroke="#5defcc" stroke-width="2" stroke-linejoin="round"/>'+
   '<circle cx="295" cy="'+points.at(-1)[1]+'" r="3.5" fill="#baffea"/>';
 }
 function update(now){
   const total=stats.pass+stats.hold+stats.cached;
   const rate=seconds.reduce((n,t)=>n+Number(t>now-1000),0);
   if(live&&now-(receivedAt??startAt)>4000&&$('light17').dataset.state!=='bad')status('wait','انتظار پیام');
   else if(live&&rate>0&&$('light17').dataset.state!=='bad')status('on','زنده');
   const streamOK=$('light17').dataset.state==='on';
   const lastRow=ring.at(-1)?.row;
   const latency=ring.map(v=>v.row.latency_ms).sort((a,b)=>a-b);
   $('p9517').textContent=total?latency[Math.ceil(latency.length*.95)-1].toFixed(2)+' ms':'—';
   $('clock17').textContent=clock(Date.now());
   $('rate17').textContent=streamOK?fmt(rate):'—';
   $('total17').textContent=fmt(total);
   $('dl17').disabled=!total;
   for(const k of ['pass','hold','cached'])$(k+'17').textContent=fmt(stats[k]);
   $('watts17').textContent=streamOK&&lastRow?.power_w!=null?lastRow.power_w.toFixed(2)+' W':'—';
   $('joules17').textContent=streamOK&&lastRow?.energy_j!=null?lastRow.energy_j.toFixed(2)+' J':'—';
   const records=(filter?held:ring).slice(-8).reverse();
   const list=$('rows17');
   if(!records.length){list.textContent=filter?'هنوز پیامی قرنطینه نشده است.':'در انتظار پیام';delete list.dataset.last}
   else if(list.dataset.last!==filter+':'+records[0].row.id+':'+epoch){
     list.dataset.last=filter+':'+records[0].row.id+':'+epoch;
     if(!list.querySelector('button'))list.replaceChildren();
     records.forEach(({row:r},i)=>{
       const b=list.children[i]||document.createElement('button');
       if(!b.parentNode)list.append(b);
       b.className=r.decision;
       b.innerHTML='<b dir="ltr">'+name(r.sensor)+'</b><span>'+labels[r.decision]+'</span><time>'+clock(r.ts)+'</time>';
       b.title=reasons[r.reason]+' • '+r.latency_ms.toFixed(2)+' ms';
       b.onpointerdown=e=>{if(e.button===0)select(String(r.sensor))};
       b.onclick=()=>select(String(r.sensor));
       });
     while(list.children.length>records.length)list.lastElementChild.remove();
   }
   plot(now);
 }
 $('filter17').onclick=()=>{filter=!filter;$('filter17').setAttribute('aria-pressed',String(filter))};
 $('count17').onchange=$('load17').onchange=begin;
 $('dl17').onclick=()=>{
   const bytes=JSON.stringify({source,version:'R17',virtual_clients:true,sensors:count,pattern:requested?'local':$('load17').value,received:stats.pass+stats.hold+stats.cached,
     gaps_or_invalid:dropped,rows:ring.map(r=>r.row)},null,2);
   const link=document.createElement('a');
   link.href=URL.createObjectURL(new Blob([bytes],{type:'application/json'}));
   link.download='r17-'+source+'-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
 };
 root.Stream17={frame,update,info,start:(reset,inspect)=>{resetView=reset;select=inspect;begin()},stop,requested};
})(globalThis);
