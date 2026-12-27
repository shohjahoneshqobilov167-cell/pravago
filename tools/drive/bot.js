window.BOT=function(mode,ex,o={}){const D=PDRIVE._t,L=D.L;D.play(mode,ex);D.pause(true);let G=D.G;G.man=!!o.man;let ph=0,pe=-1,tr=[],w=0;const cl=(v,a,b)=>v<a?a:v>b?b:v;
 const pursue=(off=0,la)=>{const P=D.ptAt(G.st+la),x=P.x-Math.sin(P.a)*off,y=P.y+Math.cos(P.a)*off,dx=x-G.x,dy=y-G.y,l=-dx*Math.sin(G.a)+dy*Math.cos(G.a),d2=dx*dx+dy*dy;return cl(Math.atan(2*2.6*l/d2)/.63,-1,1)};
 const to=(t)=>{G.sw+=cl(t-G.sw,-.022,.022)};const spd=v=>{if(G.man){const s=G.gear==='R'?-1:1;if(v===0){G.clu=1;G.gas=0;G.brk=.6;return}if(G.gn!==s){G.clu=1;G.brk=.5;G.gas=0;G.gn=s;return}const c=G.v*s,e=v-c;G.bt=(G.bt||0);const t=cl(.42-e*.35-(G.bi=cl((G.bi||0)+e*.004,-.3,.35)),c>1.6&&e>-.3?0:.05,1);G.clu+=cl(t-G.clu,-.012,.05);G.gas=cl(.22+e*.25+(c>1.8?e*.5:0)+(G.pitch>.03?.4:0),0,1);if(e<-.3){G.gas=0;G.brk=cl(-e*.6,0,1);G.clu=c<2?1:G.clu}else G.brk=0;return}const e=v-G.v*(G.gear==='R'?-1:1);G.gas=e>0?cl(e*1.2,0,1):0;G.brk=v===0?.6:e<-.25?cl(-e*.5,0,1):0};
 const f=()=>{if(G.ex!==pe){pe=G.ex;ph=0;w=0}const e=G.ex,d=G.d;let v=3.6,off=0,la=4.6;G.gear=G.gear==='N'?'D':G.gear;if(G.man&&!G.eng){G.clu=1;G.gn=0;G.eng=true;G.rpm=900}G.belt=true;
  if(e===0){G.sig=-1;G.hb=G.ext<1}else if(e!==11)G.hb=G.ext<.4&&mode==='one';
  if(e===1){const q=L.cross-G.fs;v=d.ok?3:q<4.5?(q<.8?0:1.1):3}
  if(e===2){const q=L.ramp-G.fs;if(!d.ok)v=q<.8?0:q<5?1.4:3;else{G.hb=ph<30;ph++;v=3}}
  if(e===3){v=1.8;la=3.2}
  if(e===4){if(ph===0){v=G.x>-1?2.5:0;off=G.x<17?1.7:0;if(G.x<=0&&G.v<.1){ph=1;G.gear='R'}}}
  if(e===5){G.sig=1;const q=L.light-G.fs;v=q>0&&G.light!=='green'?(q<.8?0:q<6?1.4:3):2.4;la=3.6}
  if(e===6){const A=o.A||2.4;v=1.9;la=o.la||3;const x=G.x+la-(o.lag||0);off=x<-12?0:x<-5?A*(x+12)/7:x>35?A*Math.max(0,1-(x-36)/5):A*Math.cos(Math.PI*(x+5)/10);}
  if(e===8){const q=L.rail-G.fs;v=d.ok?3:q<4.5?(q<.8?0:1.1):3}
  if(e===9){const q=L.ac1-G.fs;v=q>17?6.6:4.6}
  if(e===10){if(d.trig&&!d.ok){v=0;G.brk=1;G.clu=1;G.haz=true;G.gas=0;return}if(d.ok)G.haz=false}
  if(e===11){G.sig=1;const q=L.fin0-G.fs;v=q>-3?2.6:0;if(v===0&&G.v<.1)G.hb=true}
  if((e===4||e===7)&&ph>=1){o.park(e,G,{to,spd,get ph(){return ph},set ph(x){ph=x},cl,D});return}
  if(e===7&&ph===0){off=.7;v=2.4;if(G.x>o.px){v=0;if(G.v<.1){ph=1;G.gear='R'}}}
  to(pursue(off,la));spd(v);if(G.hb&&e!==2)G.gas=0};
 window.TR=[];for(let i=0;i<90*600&&!G.over;i++){D.step(1,f);if(i%12===0)TR.push([G.ex,G.gear,+G.x.toFixed(2),+G.y.toFixed(2),G.d.ok?1:0])}
 return{ok:G.ok,over:G.over,ex:G.ex+1,pen:G.pen,errs:G.errs.map(e=>[e[0]+1,e[1],e[2]]),t:Math.round(G.t),x:+G.x.toFixed(1),y:+G.y.toFixed(1),a:+G.a.toFixed(2),odo:Math.round(G.odo)}};
/* orqaga parkovka: boks -> maqsad chiziqqa orqa o'q bo'yicha qaytish */
window.PARK=function(e,G,b){if(G.d.ok){G.gear='D';b.out=1;/* chiqish */
   if(e===4){if(G.a===undefined)return;const tx=G.y>45.2?0:-1;b.spd(1.6);const want=Math.PI,cur=G.a;let da=Math.atan2(Math.sin(want-cur),Math.cos(want-cur));b.to(G.y>47.3?0:b.cl(da*1.8+(43-G.y)*-.25,-1,1));}
   else{b.spd(1.5);const da=Math.atan2(Math.sin(-G.a),Math.cos(-G.a));b.to(b.cl(da*1.6+(84-G.y)*.45,-1,1))}return}
  const a=Math.atan2(Math.sin(G.a),Math.cos(G.a));
  if(e===4){/* orqa: dumi shimolga, bosh janubga (a=-pi/2) */const c=(7.5),h=-Math.PI/2;let da=Math.atan2(Math.sin(h-G.a),Math.cos(h-G.a));/* orqaga: rul teskari */
    if(b.ph===1){b.spd(1.1);const R=3.75;/* burilish boshlanishi */if(G.x>c-R-.1){b.to(-1)}else b.to(0);if(Math.abs(da)<.9)b.ph=2}
    else{b.spd(G.y>51.6?0:.8);b.to(b.cl(-da*2.2+(G.x-c)*-1.0*1,-1,1));}}
  else{const Y=80.05;if(b.ph===1){b.spd(.9);b.to(-1);if(a>.76)b.ph=2}else if(b.ph===2){b.spd(.9);b.to(0);if(G.y<81.75)b.ph=3}else if(b.ph===3){b.spd(.8);b.to(1);if(a<.04)b.ph=4}else{b.spd(0);b.to(0)}}};
