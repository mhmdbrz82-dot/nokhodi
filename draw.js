// Lab 1: the child draws, a real network learns, and the drawing goes to live where Nokhodi thinks it belongs.
function pad(box,onChange){box.innerHTML='<canvas aria-label="کاغذ نقاشی"></canvas>';var c=box.firstChild,x=c.getContext('2d'),P={strokes:[],color:'#17324d'},cur=null,r=1;
 function size(){var b=box.getBoundingClientRect();r=Math.min(3,devicePixelRatio||1);c.width=b.width*r;c.height=b.height*r;paint()}
 function paint(){x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,c.width,c.height);x.lineWidth=9;x.lineCap=x.lineJoin='round';P.strokes.forEach(function(q){x.strokeStyle=q.c||'#17324d';x.beginPath();q.forEach(function(p,i){i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});if(q.length===1)x.lineTo(q[0][0]+.1,q[0][1]);x.stroke()})}
 function at(e){var b=c.getBoundingClientRect();return[Math.round(e.clientX-b.left),Math.round(e.clientY-b.top)]}
 c.onpointerdown=function(e){e.preventDefault();if(cur)return;try{c.setPointerCapture(e.pointerId)}catch(z){}cur=[at(e)];cur.c=P.color;cur.id=e.pointerId;P.strokes.push(cur);paint()};
 c.onpointermove=function(e){if(!cur||e.pointerId!==cur.id)return;var p=at(e),l=cur[cur.length-1];if(Math.abs(p[0]-l[0])+Math.abs(p[1]-l[1])<4)return;cur.push(p);paint();if(cur.length%5===0)onChange()};
 c.onpointerup=c.onpointercancel=function(e){if(cur&&e.pointerId===cur.id){cur=null;onChange()}};
 P.clear=function(){P.strokes=[];cur=null;paint();onChange()};P.undo=function(){P.strokes.pop();cur=null;paint();onChange()};P.ink=function(){var n=0;P.strokes.forEach(function(q){for(var i=1;i<q.length;i++)n+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1])});return n};
 size();P.size=size;return P}
function toSvg(st){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;st.forEach(function(q){q.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])})});return '<svg viewBox="'+[x0-8,y0-8,x1-x0+16,y1-y0+16].join(' ')+'"><g fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">'+st.map(function(q){return '<path d="M'+q.map(function(p){return p.join(' ')}).join('L')+(q.length<2?'l.1 0':'')+'"/>'}).join('')+'</g>'+st.map(function(q){return '<path d="M'+q.map(function(p){return p.join(' ')}).join('L')+(q.length<2?'l.1 0':'')+'" fill="none" stroke="'+(q.c||'#17324d')+'" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'}).join('')+'</svg>'}
var DK='nokhodi-draw',INK={sun:'#e88a2d',fish:'#2f8fc4',flower:'#d8433f',house:'#17324d',car:'#d8433f',butterfly:'#3d9a57'};
function drawLab(){var st={ids:[],data:[],world:[]},net=null,PER=3,mission=0,P=null;
 try{var o=JSON.parse(localStorage.getItem(DK));if(o&&o.ids&&o.ids.length>2){st=o;st.data.concat(st.world).forEach(function(d){(d.x||d.s).forEach(function(q,i){q.c=d.c&&d.c[i]})})}}catch(e){}
 function save(){try{localStorage.setItem(DK,JSON.stringify({ids:st.ids,data:st.data,world:st.world.slice(-14)}))}catch(e){}}
 function copy(s){return s.map(function(q){var a=q.map(function(p){return p.slice()});a.c=q.c;return a})}
 function icons(){return st.ids.map(function(k){return THINGS[k].i.replace('<svg ','<svg width="100" height="100" ')})}
 function resize(){if(P)P.size()}addEventListener('resize',resize);leave=function(){removeEventListener('resize',resize);P=null};
 if(st.ids.length)fit(80,play);else teach(['sun','fish','flower'],0,[]);

 // 1. Give examples: PER drawings of each thing
 function teach(queue,done){var id=queue[0];if(st.ids.indexOf(id)<0)st.ids.push(id);var y=st.ids.indexOf(id),t=THINGS[id];main.className='paper';
  main.innerHTML='<div id="say" class="say"></div><div class="task"><span class="ico">'+t.i+'</span><b>'+t.n+'</b><span class="dots">'+[0,1,2].map(function(i){return '<i class="'+(i<done?'on':'')+'"></i>'}).join('')+'</span></div><div class="pad" id="pad"></div><div class="tools"><button id="un" aria-label="برگرداندن خط آخر">'+UNDO+'</button><button class="go" id="ok" disabled aria-label="این نقاشی را یاد بده">'+YES+'</button></div>';
  say(done===0?'یک <b>'+t.n+'</b> برایم بکش.':done===1?'یکی دیگر، یک شکل دیگر.':'آخری! کوچک یا کج هم باشد خوب است.',done?'happy':'think');
  P=pad($('pad'),function(){$('ok').disabled=P.ink()<60});P.color=INK[id];$('un').onclick=function(){P.undo()};
  $('ok').onclick=function(){beep(S.pop);var c=copy(P.strokes);st.data.push({x:c,y:y,c:c.map(function(q){return q.c})});if(done+1<PER)teach(queue,done+1);else if(queue.length>1)teach(queue.slice(1),0);else{save();fit(110,play)}}}
 // 2. Train the network, live
 function fit(rounds,then){P=null;net=new Net(G*G,20,st.ids.length);net.run(raster(st.data[0].x));training('دارم در نقاشی‌هایت دنبال شکل‌های تکراری می‌گردم…',net,icons(),function(){epoch(net,st.data,raster,2,.01)},rounds,then)}
 // 3. Use it: he decides where each new drawing lives
 function put(w){var t=THINGS[st.ids[w.y]],e=el('<div class="thing z-'+t.zone+' t-'+st.ids[w.y]+'" style="--x:'+w.r+'%;--d:-'+(w.r%7)+'s"><div>'+toSvg(w.s)+'</div></div>');$('w').appendChild(e);return e}
 function play(){main.className='play';main.innerHTML='<div class="world" id="w">'+WORLD+'</div><div id="say" class="say"></div><div id="bars" class="bars"></div><div class="pad" id="pad"></div><div class="tools" id="tools"></div>';
  st.world.forEach(put);P=pad($('pad'),live);P.color='#d8433f';var MSG=['حالا یک <b>'+THINGS[st.ids[Math.floor(Math.random()*st.ids.length)]].n+' تازه</b> بکش. ببینم می‌شناسم؟','<b>گولم بزن!</b> چیزی بکش که یادم نداده‌ای، مثلاً یک خانه.','هر چه دوست داری بکش. دنیایمان را پر کنیم!'];say(MSG[Math.min(mission,2)],mission===1?'think':'happy');tools();live()}
 function tools(){$('tools').innerHTML='<button id="un" aria-label="برگرداندن خط آخر">'+UNDO+'</button>'+['#17324d','#d8433f','#e88a2d','#2f8fc4','#3d9a57'].map(function(c){return '<button class="dot" data-c="'+c+'" aria-label="رنگ" style="background:'+c+'" aria-pressed="'+(c===P.color)+'"></button>'}).join('')+'<button class="go" id="ok" disabled aria-label="بفرست به دنیا">'+YES+'</button>';
  $('un').onclick=function(){P.undo()};$('tools').querySelectorAll('.dot').forEach(function(b){b.onclick=function(){P.color=b.dataset.c;$('tools').querySelectorAll('.dot').forEach(function(z){z.setAttribute('aria-pressed',z===b)})}});$('ok').onclick=send}
 function live(){if(!P||!$('bars'))return;var on=P.ink()>60,p=on?net.run(raster(P.strokes)):null,b=on?top1(p):-1;$('bars').innerHTML=st.ids.map(function(k,i){return '<div class="'+(i===b?'top':'')+'"><span>'+THINGS[k].i+'</span><u><i style="width:'+(on?Math.round(p[i]*100):0)+'%"></i></u></div>'}).join('');if($('ok'))$('ok').disabled=!on}
 function send(){var s=copy(P.strokes),y=top1(net.run(raster(s))),t=THINGS[st.ids[y]],w={s:s,y:y,r:8+Math.floor(Math.random()*70),c:s.map(function(q){return q.c})},e=put(w);e.classList.add('new');beep(S.pop);$('w').scrollIntoView({block:'nearest'});
  say('من می‌گویم <b>'+t.n+'</b>! درست گفتم؟');$('tools').innerHTML='<button class="go yes" id="y" aria-label="بله، درست گفت">'+YES+'</button><button class="no" id="n" aria-label="نه، اشتباه گفت">'+NO+'</button>';$('pad').classList.add('off');
  $('y').onclick=function(){beep(S.good);st.world.push(w);save();var first=mission===0;mission=Math.max(mission,1);end(first?'هیچ‌کس قانون '+t.n+' را برایم ننوشت. <b>از نقاشی‌های تو یاد گرفتم.</b>':'آخ جان! یکی دیگر به دنیایمان اضافه شد.')};
  $('n').onclick=function(){beep(S.oops);say('پس این چیست؟','oops');var rest=Object.keys(THINGS).filter(function(k){return st.ids.indexOf(k)<0});$('tools').innerHTML='<div class="picks">'+st.ids.filter(function(_,i){return i!==y}).concat(rest).map(function(k){return '<button data-k="'+k+'" class="'+(st.ids.indexOf(k)<0?'fresh':'')+'">'+THINGS[k].i+'<small>'+THINGS[k].n+'</small></button>'}).join('')+'<button data-k=""><b>؟</b><small>هیچ‌کدام</small></button></div>';
   $('tools').querySelectorAll('[data-k]').forEach(function(b){b.onclick=function(){fix(b.dataset.k,w,e)}})}}
 // 4. He was wrong: the child's correction becomes a new example
 function fix(k,w,e){e.remove();if(!k){mission=2;return end('من فقط '+st.ids.map(function(i){return THINGS[i].n}).join('، ')+' را دیده‌ام. پس هر چه بکشی، <b>به یکی از همین‌ها شبیهش می‌کنم.</b>','oops')}
  var isNew=st.ids.indexOf(k)<0;if(isNew)st.ids.push(k);var y=st.ids.indexOf(k);st.data.push({x:w.s,y:y,c:w.c});w.y=y;st.world.push(w);mission=2;save();
  if(isNew){main.className='paper';main.innerHTML='<div id="say" class="say"></div><div class="fill"><div class="hold">'+toSvg(w.s)+'</div></div><div class="tools"><button class="go wide" id="ok">یادش می‌دهم '+YES+'</button></div>';P=null;say('من هیچ‌وقت <b>'+THINGS[k].n+'</b> ندیده بودم! دو تای دیگر بکش تا یاد بگیرم.','think');$('ok').onclick=function(){teach([k],1)}}
  else fit(70,play)}
 function end(t,m){P=null;say(t,m);$('tools').innerHTML='<button class="go wide" id="ok">بعدی</button>';$('ok').onclick=play}
}
