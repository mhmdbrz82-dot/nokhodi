// A child's line drawing becomes a piece of cut card: closed shapes are filled, the outline is cut, a shadow falls.
function bounds(st){var a=1e9,b=1e9,c=-1e9,d=-1e9;st.forEach(function(q){q.forEach(function(p){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])})});return[a,b,c,d]}
function tint(hex,k){var n=parseInt(hex.slice(1),16);return 'rgb('+[n>>16,n>>8&255,n&255].map(function(v){return Math.round(v+((k>0?255:0)-v)*Math.abs(k))}).join(',')+')'}
var fibre=null;
function fibres(){if(fibre)return fibre;var c=document.createElement('canvas'),x,i;c.width=c.height=128;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,128);for(i=0;i<240;i++){var a=Math.random()*128,b=Math.random()*128;x.strokeStyle=i%3?'rgba(120,80,60,.10)':'rgba(90,60,50,.17)';x.lineWidth=.6+Math.random()*.7;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.random()*9-4,b+Math.random()*9-4,a+Math.random()*18-9,b+Math.random()*18-9);x.stroke()}return fibre=c}
function paper(st,size){
 var S=size||300,b=bounds(st),pad=S*.11,z=(S-pad*2)/Math.max(b[2]-b[0],b[3]-b[1],20),w=(b[2]-b[0])*z+pad*2,h=(b[3]-b[1])*z+pad*2;w=Math.ceil(Math.max(w,S*.34));h=Math.ceil(Math.max(h,S*.34));
 var ox=w/2-(b[0]+b[2])/2*z,oy=h/2-(b[1]+b[3])/2*z;
 function cv(a,c){var q=document.createElement('canvas');q.width=a;q.height=c;return q}
 function line(x,q){x.beginPath();q.forEach(function(p,i){var a=p[0]*z+ox,c=p[1]*z+oy;i?x.lineTo(a,c):x.moveTo(a,c)});if(q.length===1)x.lineTo(q[0][0]*z+ox+.1,q[0][1]*z+oy);x.stroke()}
 // 1. closed areas: flood from the outside on a small copy (thick lines close a child's small gaps)
 var k=S/100,W=Math.ceil(w/k),H=Math.ceil(h/k),m=cv(W,H),mx=m.getContext('2d'),id=new Int16Array(W*H).fill(-1);mx.scale(1/k,1/k);mx.lineCap=mx.lineJoin='round';mx.lineWidth=S*.045;
 st.forEach(function(q,i){mx.clearRect(0,0,w,h);line(mx,q);var d=mx.getImageData(0,0,W,H).data;for(var j=0;j<W*H;j++)if(d[j*4+3]>90)id[j]=i});
 function flood(s0,mark){var s=[s0],hit={};id[s0]=mark;while(s.length){var j=s.pop(),X=j%W,Y=j/W|0;[[X-1,Y],[X+1,Y],[X,Y-1],[X,Y+1]].forEach(function(n){if(n[0]<0||n[1]<0||n[0]>=W||n[1]>=H)return;var t=n[1]*W+n[0];if(id[t]===-1){id[t]=mark;s.push(t)}else if(id[t]>=0)hit[id[t]]=(hit[id[t]]||0)+1})}return hit}
 for(var j=0;j<W*H;j++){var X=j%W,Y=j/W|0;if((X===0||Y===0||X===W-1||Y===H-1)&&id[j]===-1)flood(j,-2)}
 var cols={},mark=-3;for(j=0;j<W*H;j++)if(id[j]===-1){var hit=flood(j,mark),best=Object.keys(hit).sort(function(a,c){return hit[c]-hit[a]})[0]||0;cols[mark--]=st[best].c||'#33221c'}
 mx.setTransform(1,0,0,1,0,0);var im=mx.createImageData(W,H);for(j=0;j<W*H;j++)if(id[j]<-2){var rgb=tint(cols[id[j]],.42).match(/\d+/g);im.data[j*4]=+rgb[0];im.data[j*4+1]=+rgb[1];im.data[j*4+2]=+rgb[2];im.data[j*4+3]=255}
 mx.putImageData(im,0,0);
 // 2. the silhouette, then card, fills, ink
 function sil(width,color){var c=cv(w,h),x=c.getContext('2d');x.drawImage(m,0,0,W*k,H*k);x.lineCap=x.lineJoin='round';x.lineWidth=width;st.forEach(function(q){line(x,q)});x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,w,h);return c}
 var edge=sil(S*.125,'#6b3f32'),card=sil(S*.112,'#fbf1dc'),c=cv(w,h+Math.round(S*.03)),x=c.getContext('2d');
 x.save();x.shadowColor='rgba(88,38,44,.5)';x.shadowBlur=S*.03;x.shadowOffsetX=S*.018;x.shadowOffsetY=S*.028;x.drawImage(edge,0,0);x.restore();
 var a=cv(w,h),y=a.getContext('2d');y.drawImage(card,0,0);y.drawImage(m,0,0,W*k,H*k);y.lineCap=y.lineJoin='round';
 st.forEach(function(q){var col=q.c||'#33221c';y.lineWidth=S*.052;y.strokeStyle=tint(col,-.35);y.save();y.translate(S*.005,S*.008);line(y,q);y.restore();y.strokeStyle=col;y.lineWidth=S*.048;line(y,q);y.save();y.translate(-S*.006,-S*.008);y.strokeStyle=tint(col,.32);y.lineWidth=S*.01;line(y,q);y.restore()});
 y.globalCompositeOperation='multiply';y.fillStyle=y.createPattern(fibres(),'repeat');y.fillRect(0,0,w,h);y.globalCompositeOperation='destination-in';y.drawImage(card,0,0);x.drawImage(a,0,0);return c}

// Small sample drawings for the "draw this" cards. [points..., colour]
function arc(cx,cy,rx,ry,a,b){var o=[],i;a=a||0;b=b||6.4;for(i=0;i<=22;i++){var t=a+(b-a)*i/22;o.push([cx+rx*Math.cos(t),cy+ry*Math.sin(t)])}return o}
function shape(k){var o=[],i,t;function add(p,c){p.c=c;o.push(p)}var R='#d8433f',O='#ee8a2d',B='#2f7fb5',G='#3f8f55';
 if(k==='fish'){add(arc(90,60,52,30),O);add([[138,60],[176,34],[176,88],[138,62]],O);add(arc(62,52,4,4),B)}
 if(k==='sun'){add(arc(90,90,36,36),O);for(i=0;i<9;i++){t=i*.698;add([[90+46*Math.cos(t),90+46*Math.sin(t)],[90+70*Math.cos(t),90+70*Math.sin(t)]],O)}}
 if(k==='flower'){for(i=0;i<5;i++){t=i*1.257-1.57;add(arc(90+27*Math.cos(t),55+27*Math.sin(t),17,17),R)}add(arc(90,55,13,13),O);add([[90,100],[88,170]],G);add(arc(108,140,19,9),G)}
 if(k==='car'){add([[20,80],[170,80],[170,120],[20,120],[20,80]],R);add([[48,80],[64,46],[122,46],[144,80]],R);add(arc(56,124,16,16),B);add(arc(134,124,16,16),B)}
 if(k==='bird'){add(arc(90,80,42,28),B);add(arc(44,56,19,19),B);add([[26,54],[8,60],[27,64]],O);add([[80,74],[118,40],[122,84]],B);add([[130,78],[164,62],[162,96],[130,86]],B)}
 if(k==='tree'){add([[78,170],[80,110]],R);add([[102,170],[100,110]],R);add(arc(90,66,50,46),G)}
 if(k==='boat'){add([[24,100],[166,100],[140,136],[50,136],[24,100]],R);add([[94,100],[94,22]],R);add([[100,30],[148,88],[100,88],[100,30]],B)}
 return o}
