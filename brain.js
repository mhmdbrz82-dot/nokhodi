// A real neural network that is trained on this device, from the child's own examples.
// input -> tanh hidden layer -> softmax, trained with momentum gradient descent.
function Net(nIn,nHid,nOut){this.i=nIn;this.h=nHid;this.o=nOut;function w(n,s){var a=new Float32Array(n);for(var k=0;k<n;k++)a[k]=(Math.random()*2-1)*s;return a}
 this.w1=w(nIn*nHid,1.6/Math.sqrt(nIn));this.b1=new Float32Array(nHid);this.w2=w(nHid*nOut,.4);this.b2=new Float32Array(nOut);
 this.m1=new Float32Array(nIn*nHid);this.m2=new Float32Array(nHid*nOut);this.a=new Float32Array(nHid);this.p=new Float32Array(nOut)}
Net.prototype.run=function(x){var h,i,k,s,m=-1e9,t=0;for(h=0;h<this.h;h++){s=this.b1[h];k=h*this.i;for(i=0;i<this.i;i++)if(x[i])s+=x[i]*this.w1[k+i];this.a[h]=Math.tanh(s)}
 for(i=0;i<this.o;i++){s=this.b2[i];for(h=0;h<this.h;h++)s+=this.a[h]*this.w2[i*this.h+h];this.p[i]=s;if(s>m)m=s}
 for(i=0;i<this.o;i++){this.p[i]=Math.exp(this.p[i]-m);t+=this.p[i]}for(i=0;i<this.o;i++)this.p[i]/=t;return this.p};
Net.prototype.learn=function(x,y,lr){this.run(x);var h,i,k,g=new Float32Array(this.h),d,e;for(i=0;i<this.o;i++){d=this.p[i]-(i===y?.94:.06/(this.o-1));this.b2[i]-=lr*d;for(h=0;h<this.h;h++){k=i*this.h+h;g[h]+=d*this.w2[k];this.m2[k]=.85*this.m2[k]+d*this.a[h]+1e-4*this.w2[k];this.w2[k]-=lr*this.m2[k]}}
 for(h=0;h<this.h;h++){e=g[h]*(1-this.a[h]*this.a[h]);this.b1[h]-=lr*e;k=h*this.i;for(i=0;i<this.i;i++)if(x[i]||this.m1[k+i]){this.m1[k+i]=.85*this.m1[k+i]+e*x[i];this.w1[k+i]-=lr*this.m1[k+i]}}};
function top1(p){var b=0;for(var i=1;i<p.length;i++)if(p[i]>p[b])b=i;return b}

// Drawings: strokes -> a small 20x20 picture. Augmenting = the same drawing, slightly turned, stretched and moved.
var G=20;
function raster(strokes,aug){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,c=1,s=0,sx=1,sy=1,dx=0,dy=0,r=Math.random,pts=strokes.map(function(q){return q.length>60?q.filter(function(_,i){return i%Math.ceil(q.length/60)===0||i===q.length-1}):q});
 if(aug){var t=(r()-.5)*.55;sx=.82+r()*.36;sy=.82+r()*.36;c=Math.cos(t);s=Math.sin(t);if(r()<.5)sx=-sx}
 pts=pts.map(function(q){return q.map(function(p){var x=p[0]*sx,y=p[1]*sy;return[x*c-y*s,x*s+y*c]})});
 pts.forEach(function(q){q.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])})});
 var z=(G-4)/Math.max(x1-x0,y1-y0,1);if(aug){z*=.88+r()*.16;dx=(r()-.5)*2;dy=(r()-.5)*2}
 var ox=G/2-(x0+x1)/2*z+dx,oy=G/2-(y0+y1)/2*z+dy,out=new Float32Array(G*G);
 pts.forEach(function(q){for(var i=0;i<q.length;i++){var a=q[i],b=q[Math.min(i+1,q.length-1)],ax=a[0]*z+ox,ay=a[1]*z+oy,bx=b[0]*z+ox,by=b[1]*z+oy,vx=bx-ax,vy=by-ay,L=vx*vx+vy*vy||1e-6;
  for(var y=Math.max(0,Math.floor(Math.min(ay,by)-2));y<=Math.min(G-1,Math.ceil(Math.max(ay,by)+1));y++)for(var x=Math.max(0,Math.floor(Math.min(ax,bx)-2));x<=Math.min(G-1,Math.ceil(Math.max(ax,bx)+1));x++){var u=Math.max(0,Math.min(1,((x+.5-ax)*vx+(y+.5-ay)*vy)/L)),d=Math.hypot(x+.5-ax-u*vx,y+.5-ay-u*vy),v=1-d/1.5;if(v>out[y*G+x])out[y*G+x]=v}}});return out}
// data: [{x:strokes or features, y:class}], view(example, augmented) -> input array
function epoch(net,data,view,times,lr){var order=[],i,j,t;for(t=0;t<times;t++)for(i=0;i<data.length;i++)order.push(i);for(i=order.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=order[i];order[i]=order[j];order[j]=t}order.forEach(function(k){net.learn(view(data[k].x,true),data[k].y,lr)})}
function score(net,data,view){return data.filter(function(d){return top1(net.run(view(d.x,false)))===d.y}).length/data.length}

// Camera: a 20x15 colour thumbnail, with light and contrast evened out.
var CW=20,CH=15;
function eye(px){var n=CW*CH,o=new Float32Array(n*3),m=0,v=0,i;for(i=0;i<n;i++)for(var c=0;c<3;c++){o[i*3+c]=px[i*4+c];m+=px[i*4+c]}m/=n*3;for(i=0;i<n*3;i++){o[i]-=m;v+=o[i]*o[i]}v=Math.sqrt(v/(n*3))||1;for(i=0;i<n*3;i++)o[i]=o[i]/v*.5;return o}
function eyeView(x,aug){if(!aug)return x;var r=Math.random,dx=Math.floor(r()*3)-1,dy=Math.floor(r()*3)-1,o=new Float32Array(x.length);for(var yy=0;yy<CH;yy++)for(var xx=0;xx<CW;xx++){var a=Math.min(CW-1,Math.max(0,xx+dx)),b=Math.min(CH-1,Math.max(0,yy+dy));for(var c=0;c<3;c++)o[(yy*CW+xx)*3+c]=x[(b*CW+a)*3+c]+(r()-.5)*.12}return o}
