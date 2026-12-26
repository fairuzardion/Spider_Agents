/* drawing */
const path=(pts,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,6.29);g.fill()};
const line=path,dot=(x,y,r,c)=>oval(x,y,r,r,c),glow=(c,b=14)=>{g.shadowColor=c;g.shadowBlur=b};
const poly=(x,y,r,n,rot)=>Array.from({length:n+1},(_,i)=>[x+Math.cos(rot+i*6.283/n)*r,y+Math.sin(rot+i*6.283/n)*r]);
const shake=(x,y)=>rings.reduce((s,r)=>{const d=Math.abs(Math.hypot(x-r.x,y-r.y)-r.r);return d<40?s+Math.sin(d/6)*(1-r.r/600)*5:s},0);
const pt=(r,i)=>{const a=i*6.283/18,x=Math.cos(a)*r,y=Math.sin(a)*r,s=shake(x,y);return[x+s,y+s]};
const stars=Array.from({length:150},()=>[Math.random(),Math.random(),Math.random()]);let trail=[],shots=[],patrol=[];
function legs(x,y,dt,c){const m=S.mode,goal=S.goal||nodes.get("."),white="#eef0ff",silk="#174a6e",dark="#020712",dx=goal.x-S.x,dy=goal.y-44-S.y;
 feet.forEach((f,i)=>{const side=i<4?-1:1,k=i%4,a=S.a+side*(.5+k*.68),R=k%3?68:86,hx=x+Math.cos(a)*15,hy=y+Math.sin(a)*15,tx=x+Math.cos(a)*R,ty=y+Math.sin(a)*R;
  if(f.p>=1&&Math.hypot(f.x-tx,f.y-ty)>28&&feet[i^1].p>=1)Object.assign(f,{fx:f.x,fy:f.y,tx:tx+dx*.08,ty:ty+dy*.08,p:0});
  if(f.p<1){f.p=Math.min(1,f.p+(calm?1:.17*dt/16.7));f.x=f.fx+(f.tx-f.fx)*f.p;f.y=f.fy+(f.ty-f.fy)*f.p-Math.sin(f.p*3.14)*18}
  let ex=f.x,ey=f.y;
  if(m==="dance"&&k<2){ex=x+side*(62+k*18);ey=y-30+Math.sin(T/160+side+k)*36}
  if(m==="groom"&&k===0){ex=x+Math.cos(S.a)*36+side*(4+Math.sin(T/90)*7);ey=y+Math.sin(S.a)*36}
  if(m==="sleep"){ex=x+Math.cos(a)*R*.55;ey=y+Math.sin(a)*R*.55}
  if(m==="wave"&&k===0&&side>0){ex=x+52+Math.sin(T/90)*18;ey=y-62}
  if(k===0&&["eat","write","search"].includes(m)){ex=goal.x+side*12+Math.sin(T/70+i)*8;ey=goal.y+Math.cos(T/85+i)*8}
  if(k===0&&(m==="confused"||m==="wait")){ex=x+side*26;ey=y-38+Math.sin(T/90+i)*8}
  if(k===0&&m==="done"){ex=x+side*48;ey=y-48}
  const kx=hx+(ex-hx)*.4+Math.cos(a)*16,ky=hy+(ey-hy)*.4-30,ax=kx+(ex-kx)*.65+Math.cos(a)*10,ay=ky+(ey-ky)*.5-6,leg=[[hx,hy],[kx,ky],[ax,ay],[ex,ey]];
  line(leg.slice(0,2),silk,10);line(leg.slice(1,3),silk,7);glow(c,8);line(leg,c,2);line(leg.slice(2),white,2.5);
  for(const q of leg.slice(1,3)){dot(...q,5,dark);line(poly(...q,5,8,0),c,1.5)}dot(ex,ey,2.5,white);g.shadowBlur=0});
}
function body(x,y,c,t){const m=S.mode,white="#eef0ff",dark="#020712",cy="#53e6e0";
 g.save();g.translate(x,y);g.rotate(S.a);
 const plate=(pts)=>{const gr=g.createLinearGradient(0,-26,0,26);gr.addColorStop(0,"#5b7596");gr.addColorStop(.45,"#17263f");gr.addColorStop(1,"#050a14");g.fillStyle=gr;g.beginPath();pts.forEach(q=>g.lineTo(...q));g.closePath();g.fill();line([...pts,pts[0]],c,1.5)};
 glow(c,22);plate([[-10,-13],[-24,-25],[-46,-19],[-55,0],[-46,19],[-24,25],[-10,13]]);
 dot(-31,0,9+Math.sin(T/(busy?110:500))*2,c);dot(-31,0,4,white);line(poly(-31,0,15,6,T/600),c,1.5);
 for(const s of[-1,1]){line([[-48,s*9],[-38,s*17],[-22,s*17]],cy,1);const o=m==="eat"?Math.abs(Math.sin(T/80))*8:2;line([[17,s*7],[29,s*(5+o)],[35,s*o]],white,3)}
 plate([[-13,-13],[5,-18],[20,-9],[23,0],[20,9],[5,18],[-13,13]]);
 const blink=S.mode==="sleep"||t%3800<110;for(const [ex,ey,r] of [[15,-6,4.5],[15,6,4.5],[6,-11,2.4],[6,11,2.4],[20,0,2]]){
  if(blink||m==="done")line([[ex,ey-r],[ex+2,ey],[ex,ey+r]],white,1.5);else{dot(ex,ey,r,m==="confused"&&t%300<150?dark:c);dot(ex+1,ey,r*.4,white)}}
 g.restore();g.shadowBlur=0;
}
let last=0,idleAt=9000;
function frame(t){const dt=Math.min(40,t-last||16),step=dt/16.7;last=t;T=t;
 const W=cv.clientWidth,H=cv.clientHeight,d=devicePixelRatio;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=W*d;cv.height=H*d}
 const goal=S.goal||nodes.get("."),orbit=["search","eat","run"].includes(S.mode),gx=goal.x+(orbit?Math.cos(t/520)*58:0),gy=orbit?goal.y+Math.sin(t/520)*42:goal.y-(goal.path?44:0),dist=Math.hypot(gx-S.x,gy-S.y);
 S.vx=(S.vx+(gx-S.x)*.008*step)*Math.pow(.84,step);S.vy=(S.vy+(gy-S.y)*.008*step)*Math.pow(.84,step);S.x+=S.vx*step;S.y+=S.vy*step;
 const face=Math.hypot(S.vx,S.vy)>.5?Math.atan2(S.vy,S.vx):S.mode==="dance"?t/300:-1.57;S.a+=Math.atan2(Math.sin(face-S.a),Math.cos(face-S.a))*.1*step;
 if(S.mode==="walk"&&dist<6)mood(S.next,busy||S.next==="idle"?0:2400);
 if(S.t&&t>S.t)mood(busy?"think":"idle");
 if(t>idleAt&&!calm){idleAt=t+9000+Math.random()*6000;if(S.mode==="idle"&&!busy){const r=Math.random();if(r<.25)mood("groom",3500);else if(r<.4)mood("dance",3000);else if(r<.5)mood("jump",1500);else{const a=[...nodes.values()];S.goal=a[Math.random()*a.length|0];S.next="idle";mood("walk")}}}
 if(follow){cam.x+=(-S.x*cam.z-cam.x)*.06*step;cam.y+=(-S.y*cam.z-cam.y)*.06*step}
 const c=COL[S.mode]||"#53e6e0";g.setTransform(d,0,0,d,0,0);g.fillStyle="#020712";g.fillRect(0,0,W,H);g.lineCap=g.lineJoin="round";g.setTransform(d,0,0,d,0,0);for(const [a,b,z] of stars)dot((a*W+t*z*.008+cam.x*z*.1+W*9)%W,b*H,z*1.4,z>.8?"#53e6e0":"#174a6e");
 g.translate(W/2+cam.x,H/2+cam.y);g.scale(cam.z,cam.z);
 rings=rings.filter(r=>(r.r+=6*step)<600);
 drawPlanets(t,step,c);
 const m=S.mode,hop=m==="jump"?Math.abs(Math.sin(t/170))*55:m==="dance"?Math.abs(Math.sin(t/160))*12:0,x=S.x+(m==="confused"?Math.sin(t/45)*4:0),y=S.y-hop+Math.sin(t/500)*2;
 oval(S.x,S.y+34,44-hop/3,11,"#0006");path([[0,0],[(S.x)/2,(S.y)/2+40],[x,y]],"#cfcbe655",1);
 if(m==="search"){const a=Math.atan2(goal.y-y,goal.x-x)+Math.sin(t/240)*.6;g.fillStyle="#53e6e022";g.beginPath();g.moveTo(x,y);g.arc(x,y,170,a-.25,a+.25);g.fill()}
 trail.push([S.x,S.y]);if(trail.length>36)trail.shift();trail.forEach((q,k)=>dot(q[0],q[1],k/14,c));
 if(m==="flip")S.a+=.22*step;
 shots=shots.filter(s=>(s.l-=.02*step)>0);for(const s of shots){const k=Math.min(1,(1-s.l)*4),ex=x+(s.x-x)*k,ey=y+(s.y-y)*k;g.globalAlpha=Math.min(1,s.l*2);path([[x,y],[ex,ey]],"#eef0ff",1.5);for(let r=6;r<30&&k===1;r+=8)path(poly(ex,ey,r,8,0),"#eef0ff",.8);g.globalAlpha=1}
 legs(x,y,dt,c);body(x,y,c,t);g.shadowBlur=0;
 const say={think:"ANALYZING",search:"SCANNING",eat:"ABSORBING DATA",write:"WEAVING CODE",run:"EXECUTING",confused:"ERROR, RETHINKING",wait:"AWAITING APPROVAL",done:"MISSION COMPLETE"}[m];
 if(say){g.font="600 12px Orbitron,sans-serif";const w=g.measureText(say).width+22;g.fillStyle="#020712";g.fillRect(x-w/2,y-98,w,22);g.strokeStyle=c;g.strokeRect(x-w/2,y-98,w,22);g.fillStyle=c;g.fillText(say,x,y-82)}
 if(patrol.length&&S.mode==="idle"){go(patrol.shift(),"search")}
 $("hud").textContent=`STATE ${m.toUpperCase()} / NODES ${nodes.size} / ZOOM ${Math.round(cam.z*100)}%`;
 if(m==="write"){for(let k=0;k<5;k++){g.strokeStyle="#f2bd6b99";g.lineWidth=1;g.beginPath();g.ellipse(goal.x,goal.y,22,8+k*2,t/300+k*.63,0,6.29);g.stroke();path([[x,y],[goal.x+Math.sin(t/90+k)*18,goal.y+Math.cos(t/110+k)*14]],"#f2bd6b55",1)}if(Math.random()<.15)burst(goal.x,goal.y,c,1,"</>")}
 if(m==="eat"&&Math.random()<.3)parts.push({x:goal.x,y:goal.y,vx:(x-goal.x)/40,vy:(y-goal.y)/40,c,l:.7,g:"01"});
 if(m==="run"&&Math.random()<.04)ring(x,y);
 if(m==="done"&&Math.random()<.3)burst(x,y,c,2);
 if(m==="think")for(let k=0;k<6;k++){const a=t/450+k*1.047;oval(x+Math.cos(a)*56,y-8+Math.sin(a)*22,3,3,c)}
 g.fillStyle=c;g.font='16px "Instrument Sans",sans-serif';if(m==="sleep")for(let k=0;k<3;k++)g.fillText("z",x+25+k*13,y-30-((t/30+k*20)%50));if(m==="confused")g.fillText("?",x,y-60+Math.sin(t/150)*5);
 babies=babies.filter(b=>(b.l-=dt)>0);for(const b of babies){const a=b.i*.7+t/900,R=80+b.i*17,tx=S.x+Math.cos(a)*R,ty=S.y+Math.sin(a*1.3)*R,px=b.x,py=b.y;b.x+=(tx-b.x)*.04*step;b.y+=(ty-b.y)*.04*step;
  g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.y-py,b.x-px));g.globalAlpha=Math.min(1,b.l/800);for(let k=0;k<8;k++){const s=k<4?-1:1,j=k%4,w=Math.sin(t/55+k*2)*2;path([[0,0],[(j-1.5)*4+w,s*8],[(j-1.5)*7+w,s*13]],"#8a82b8",1.2)}oval(-4,0,6,5,"#4a4470");oval(3,0,4,3.5,"#342d55");oval(5,-1.5,1,1,"#fff");oval(5,1.5,1,1,"#fff");g.restore()}
 parts=parts.filter(p=>(p.l-=.016*step)>0);for(const p of parts){p.x+=p.vx*step;p.y+=p.vy*step;g.globalAlpha=Math.min(1,p.l*2);g.fillStyle=p.c;p.g?g.fillText(p.g,p.x,p.y):oval(p.x,p.y,2.5,2.5,p.c)}g.globalAlpha=1;
 requestAnimationFrame(frame)}
