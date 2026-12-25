// Runs the lessons. No accounts, no tracking; progress stays in this browser only.
(function(){
var $=function(i){return document.getElementById(i)},fa=function(n){return Number(n).toLocaleString('fa')},main=$('main');
var KEY='nokhodi1',done={};try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(done))}catch(e){}}
function count(){return LESSONS.filter(function(_,i){return done[i]}).length}
var cur=null,born=0; // born: when an explanation appeared; a hurried second tap must not skip it
function btn(t,cls,fn){var b=document.createElement('button');b.type='button';b.innerHTML=t;if(cls)b.className=cls;b.onclick=function(){if(cls==='go'&&Date.now()-born<450)return;fn()};return b}
function frame(title,back){$('bar').hidden=!back;$('ttl').textContent=title;main.scrollTop=0}

function home(){cur=null;document.body.style.background='#0f8b8d';frame('',false);$('foot').innerHTML='';var n=count(),nx=LESSONS.findIndex(function(_,i){return !done[i]});
 main.innerHTML='<div class="hero"><div class="heroart">'+robot()+'</div><h1>به نخودی یاد بده</h1><p>نخودی رباتی است که هیچی بلد نیست. در ۸ درس کوتاه معلمش شو و بفهم هوش مصنوعی چطور کار می‌کند.</p><p class="meta">برای ۸ تا ۱۲ سال، رایگان، بدون ثبت‌نام</p></div><ol class="map">'+LESSONS.map(function(l,i){return '<li><a href="#d'+(i+1)+'" class="'+(done[i]?'ok':i===nx?'now':'')+'"><span class="num">'+(done[i]?'<svg viewBox="0 0 24 24" aria-label="تمام شده"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>':fa(i+1))+'</span><span><b>'+l.t+'</b><small>'+l.goal+'</small></span></a></li>'}).join('')+'</ol><p class="links"><a href="guide.html">راهنمای والدین و مربی</a></p>';
 $('foot').appendChild(btn(n===LESSONS.length?'گواهی من':n?'ادامه: درس '+fa(nx+1):'شروع درس اول','go',function(){location.hash=n===LESSONS.length?'#end':'#d'+(nx+1)}))}

function start(i){var L=LESSONS[i],c={};cur={i:i,steps:L.steps(c),k:0,first:0,total:0};document.body.style.background=L.color;frame('درس '+fa(i+1)+': '+L.t,true);step()}
// Draws one step: picture on top, Nokhodi's speech, buttons by the thumb.
function paint(s){main.innerHTML='<div class="stage">'+(typeof s.art==='function'?s.art():s.art||'')+'</div><div class="talk"><div class="face">'+robot(s.mood)+'</div><div class="bub" id="bub" tabindex="-1" aria-live="polite">'+s.say+'</div></div>';main.scrollTop=0;$('foot').innerHTML=''}
function say(t,m){$('bub').innerHTML=t;main.querySelector('.face').innerHTML=robot(m||'happy');var b=main.querySelector('.talk');if(b.scrollIntoView)b.scrollIntoView({block:'nearest'})}
function next(){cur.k++;step()}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function step(){if(cur.k>=cur.steps.length)return finish();var s=cur.steps[cur.k];if(typeof s==='function')s=s();
 $('prog').style.width=(cur.k/cur.steps.length*100)+'%';var f=$('foot');
 if(s.type==='draw')return drawGame();if(s.type==='film')return filmGame();
 if(!s.mood&&(s.type==='guess'||s.type==='check'))s.mood='think';paint(s);
 if(s.recall)main.querySelector('.stage').insertAdjacentHTML('afterbegin','<span class="tag">یادآوری درس قبل</span>');
 if(s.type==='tell')f.appendChild(btn(s.btn||'فهمیدم، بعدی','go',next));
 else if(s.type==='pick')s.opts.forEach(function(t,i){f.appendChild(btn(t,'',function(){s.on(i);next()}))});
 else if(s.type==='guess'){s.opts.forEach(function(t,i){f.appendChild(btn(t,'',function(){var a=s.after;if(a.art)main.querySelector('.stage').innerHTML=a.art;say('<b class="mark">'+(i===s.truth?'خوب حدس زدی!':'حدس خوبی بود، ببین چه شد:')+'</b> '+a.say,a.mood);born=Date.now();f.innerHTML='';f.appendChild(btn('بعدی','go',next))}))})}
 else{var tries=0;if(!s.quiet)cur.total++;shuffle(s.opts).forEach(function(o){var b=btn(o.t,'',function(){if(o.ok){if(!tries&&!s.quiet)cur.first++;say(/^(درست است|بله|آفرین|عالی|دقیقاً|همین است|فهمیدم)/.test(o.why)?o.why:'<b class="mark">درست است.</b> '+o.why);born=Date.now();f.innerHTML='';f.appendChild(btn('بعدی','go',next))}else{tries++;b.disabled=true;say((o.why.indexOf('دوباره')===0?'':'<b class="mark">دوباره فکر کن.</b> ')+o.why,'think')}});f.appendChild(b)})}}

function finish(){var L=LESSONS[cur.i],i=cur.i,weak=cur.first<cur.total/2;done[i]=1;save();$('prog').style.width='100%';
 main.innerHTML='<div class="stage"><div class="big">'+robot()+'</div></div><div class="rule"><small>قانون امروز</small><strong>'+L.rule+'</strong></div><p class="score">'+fa(cur.first)+' سؤال از '+fa(cur.total)+' سؤال را بار اول درست گفتی.'+(weak?' یک بار دیگر این درس را بازی کن تا محکم شود.':'')+'</p><p class="score"><b>مأموریت:</b> قانون امروز را با حرف خودت برای یک نفر توضیح بده و یک مثال تازه بزن.</p>';main.scrollTop=0;
 var f=$('foot');f.innerHTML='';f.appendChild(btn(i+1<LESSONS.length?'درس بعدی: '+LESSONS[i+1].t:'گرفتن گواهی','go',function(){location.hash=i+1<LESSONS.length?'#d'+(i+2):'#end'}));f.appendChild(btn(weak?'دوباره همین درس':'فهرست درس‌ها','',function(){if(weak)start(i);else location.hash=''}))}

function pickRow(name,set,obj,val,on){return '<div class="row"><span>'+name+'</span>'+Object.keys(obj).map(function(k){return '<button type="button" data-s="'+set+'" data-k="'+k+'" aria-pressed="'+(val===k)+'">'+obj[k][0]+'</button>'}).join('')+'</div>'}
function drawGame(){var s={who:'',where:'',does:''},last={who:'cat',where:'space',does:'bike'},text='حالا تو بگو چه بکشم. باید شبیه تصویر بالا شود.';
 function view(){paint({mood:'think',art:'<div class="two"><figure>'+scene(target)+'<figcaption>تصویر ذهن تو</figcaption></figure><figure>'+scene(last)+'<figcaption>نقاشی من</figcaption></figure></div>',say:text});
  main.insertAdjacentHTML('beforeend','<div class="rows">'+pickRow('چه کسی؟','who',WHO,s.who)+pickRow('کجا؟','where',WHERE,s.where)+pickRow('چه کار؟','does',DOES,s.does)+'</div>');
  main.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){var g=b.dataset.s;s[g]=s[g]===b.dataset.k?'':b.dataset.k;main.querySelectorAll('[data-s="'+g+'"]').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.k===s[g])})}});
  $('foot').appendChild(btn('بکش!','go',function(){var miss=[],bad=[];[['who',WHO,'چه کسی'],['where',WHERE,'کجا'],['does',DOES,'چه کار']].forEach(function(g){var k=g[0];if(s[k])last[k]=s[k];else{miss.push(g[2]);last[k]=Object.keys(g[1]).filter(function(x){return x!==target[k]})[0]}if(s[k]&&s[k]!==target[k])bad.push(g[2])});
   if(!miss.length&&!bad.length){text='';view();$('foot').innerHTML='';main.querySelector('.rows').remove();say('<b class="mark">همان شد!</b> چون گفتی چه کسی، کجا و چه کار. ابزارهای واقعی گاهی با سؤال روشن هم اشتباه می‌کنند. آن‌وقت دوباره توضیح می‌دهیم.');$('foot').appendChild(btn('بعدی','go',next))}
   else{text=miss.length?'نگفتی <b>'+miss.join(' و ')+'</b>، پس خودم حدس زدم. اضافه‌اش کن.':'با تصویر ذهنت مقایسه کن. <b>'+bad.join(' و ')+'</b> را عوض کن.';view()}}))}
 view()}
function filmGame(){var who='',shots=[],names=['اول','بعد','آخر'],timer;
 function cast(){paint({art:'<div class="big">'+robot()+'</div>',say:'بیا یک فیلم کوتاه بسازیم. تو کارگردانی و من نقاش. قهرمان فیلم کیست؟'});Object.keys(WHO).forEach(function(k){$('foot').appendChild(btn(WHO[k][0],'',function(){who=k;shot()}))})}
 function shot(){var n=shots.length;if(n===3)return play();var all=[];['mount','space'].forEach(function(w){['bike','tea'].forEach(function(d){if(!shots.some(function(x){return x.where===w&&x.does===d}))all.push({who:who,where:w,does:d})})});
  paint({mood:'think',art:'<span class="tag">صحنه‌ی '+fa(n+1)+' از ۳</span><div class="two pickshots">'+all.map(function(s,i){return '<button type="button" data-i="'+i+'">'+scene(s)+'<span>'+WHERE[s.where][0]+' '+DOES[s.does][0]+'</span></button>'}).join('')+'</div>',say:'<b>'+names[n]+'</b> چه اتفاقی می‌افتد؟ یک صحنه را انتخاب کن.'});
  main.querySelectorAll('[data-i]').forEach(function(b){b.onclick=function(){shots.push(all[+b.dataset.i]);shot()}})}
 function play(){var i=0;function show(){var s=shots[i],e=main.querySelector('.scene');if(!e)return clearInterval(timer);e.innerHTML=scene(s)+'<p class="cap">'+names[i]+'، '+WHO[who][0]+' '+WHERE[s.where][0]+' '+DOES[s.does][0]+'.</p>'}
  paint({art:'<div class="scene"></div>',say:'این فیلم توست! داستانش را بلند برای یک نفر تعریف کن.'});show();timer=setInterval(function(){i=(i+1)%3;show()},2600);
  $('foot').appendChild(btn('بعدی','go',function(){clearInterval(timer);next()}));$('foot').appendChild(btn('از اول بسازم','',function(){clearInterval(timer);shots=[];cast()}))}
 cast()}

function end(){if(count()<LESSONS.length){location.hash='';return}document.body.style.background='#0f8b8d';frame('پایان دوره',true);$('prog').style.width='100%';
 main.innerHTML='<div class="cert"><h1>گواهی معلم نخودی</h1><div class="heroart">'+robot()+'</div><p>تو ۸ درس را تمام کردی. حالا می‌دانی هوش مصنوعی چطور یاد می‌گیرد، چرا اشتباه می‌کند و چطور باید از آن پرسید.</p></div><ol class="rules">'+LESSONS.map(function(l){return '<li>'+l.rule+'</li>'}).join('')+'</ol><p class="score light">یک هفته‌ی دیگر برگرد و بدون نگاه کردن، چند قانون را بگو. این بهترین راه برای یاد ماندن است.</p><p id="shared" class="score light" role="status"></p>';main.scrollTop=0;
 var f=$('foot');f.innerHTML='';f.appendChild(btn('برای دوستت بفرست','go',function(){var u=location.href.split('#')[0],ok=function(){$('shared').textContent='لینک کپی شد: '+u};
  if(navigator.share)navigator.share({title:'به نخودی یاد بده',url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,function(){$('shared').textContent=u});else $('shared').textContent=u}));
 f.appendChild(btn('فهرست درس‌ها','',function(){location.hash=''}))}

function route(){var m=/^#d([1-8])$/.exec(location.hash);if(m)start(m[1]-1);else if(location.hash==='#end')end();else home()}
$('back').onclick=function(){location.hash=''};addEventListener('hashchange',route);route();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(function(){});
})();
