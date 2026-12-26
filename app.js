// Home, sounds and small helpers. Everything stays on the phone: no accounts, no uploads.
var $=function(i){return document.getElementById(i)},fa=function(n){return Number(n).toLocaleString('fa')},main=$('main'),leave=null;
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
var ac=null;function beep(notes){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();notes.forEach(function(f,i){var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.09;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.17)})}catch(e){}}
var S={pop:[520],good:[523,659,784],oops:[300,220],jump:[440,660]};
function face(m){return '<div class="face">'+robot(m)+'</div>'}
function say(t,m){var b=$('say');if(!b)return;b.innerHTML=face(m||'happy')+'<p>'+t+'</p>'}
// The network, drawn live: 12 of its inner cells and one output per thing.
function brainView(box,net,labels){var n=Math.min(12,net.h),k=labels.length,W=320,H=150,Y=function(i,c){return (i+.5)*H/c},s='<svg viewBox="0 0 320 150" class="net" aria-hidden="true">',h,o;
 for(h=0;h<n;h++)for(o=0;o<k;o++){var w=net.w2[o*net.h+h];s+='<path d="M95 '+Y(h,n)+'L235 '+Y(o,k)+'" stroke="'+(w>0?'#f4b93a':'#6f8fb0')+'" stroke-width="'+Math.min(5,Math.abs(w)*2.4).toFixed(1)+'" opacity=".7"/>'}
 for(h=0;h<n;h++){for(o=0;o<5;o++)s+='<path d="M20 '+Y(o,5)+'L95 '+Y(h,n)+'" stroke="#6f8fb0" stroke-width="'+Math.min(2.5,Math.abs(net.w1[h*net.i+Math.floor(net.i/2)+o*7])*7).toFixed(1)+'" opacity=".45"/>';s+='<circle cx="95" cy="'+Y(h,n)+'" r="6" fill="'+(net.a[h]>0?'#f4b93a':'#6f8fb0')+'"/>'}
 for(o=0;o<k;o++)s+='<circle cx="235" cy="'+Y(o,k)+'" r="'+(8+8*net.p[o]).toFixed(1)+'" fill="#f4b93a"/><g transform="translate(262 '+(Y(o,k)-17)+') scale(.34)" color="#fff">'+labels[o]+'</g>';box.innerHTML=s+'</svg>'}
function training(title,net,labels,stepFn,rounds,done){main.className='dark';main.innerHTML='<div id="say" class="say"></div><div class="fill"><div id="net"></div><div class="meter"><i id="mt"></i></div></div>';say(title,'think');var i=0;(function go(){if(!$('mt'))return;for(var k=0;k<2&&i<rounds;k++,i++)stepFn();$('mt').style.width=i/rounds*100+'%';if(i%4===0||i>=rounds)brainView($('net'),net,labels);if(i%10===0)beep([260+i*6]);if(i<rounds)setTimeout(go,45);else{beep(S.good);setTimeout(function(){if($('mt'))done()},700)}})()}
function home(){main.className='home';main.innerHTML='<div class="world">'+WORLD+'<div class="big">'+robot()+'</div></div><h1>هوش مصنوعی خودت را بساز</h1><p>نخودی هیچی بلد نیست. تو یادش می‌دهی.</p><a class="lab a" href="#draw"><span>'+PEN+'</span><b>با نقاشی یادش بده</b></a><a class="lab b" href="#move"><span>'+HAND+'</span><b>با حرکت دستت بازی کن</b></a><a class="g" href="guide.html">راهنمای مربی و والدین</a>'}
function route(){if(leave){leave();leave=null}var h=location.hash;$('back').hidden=!(h==='#draw'||h==='#move');scrollTo(0,0);if(h==='#draw')drawLab();else if(h==='#move')moveLab();else home()}
$('back').innerHTML=BACK;$('back').onclick=function(){location.hash=''};addEventListener('hashchange',route);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(function(){});
