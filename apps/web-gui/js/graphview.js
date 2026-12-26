/* graph theme: layouts, draggable nodes, saved positions. Replaces the planet drawing. */
function drawPeers(){} /* collab.js replaces this */
const badges=new Map(),view=Object.assign({mode:"tidy",curve:true,labels:true,size:1,sizes:{}},load("graphview2",{})),pos=load("graphpos",{});
const saveView=()=>{keep("graphview2",view);keep("graphpos",pos)};
const kidsOf=p=>[...nodes.values()].filter(n=>n.parent===p).sort((a,b)=>b.dir-a.dir||a.path.localeCompare(b.path));
const scaleOf=n=>view.size*(view.sizes[n.path]||1);
const boxOf=n=>{const k=scaleOf(n),name=n.path==="."?"project":n.path.split("/").pop();return{name,k,w:(name.length*7.5+56)*k,h:34*k}};
const nodeAt=p=>[...nodes.values()].find(n=>{const b=boxOf(n);return Math.abs(n.x-p.x)<b.w/2&&Math.abs(n.y-p.y)<b.h/2});
const LAYOUTS={
 tidy(l){const tall=Math.max(1,...l.map(scaleOf)),col=[];for(const n of l){const d=n.path==="."?0:n.path.split("/").length;col[d]=Math.max(col[d]||0,boxOf(n).w)}
  let y=0;const walk=(n,d,x)=>{const k=kidsOf(n.path);n.x=x+col[d]/2;k.forEach(c=>walk(c,d+1,x+col[d]+70));n.y=k.length?(k[0].y+k.at(-1).y)/2:(y+=48*tall)};
  walk(nodes.get("."),0,0);const{x,y:cy}=nodes.get(".");for(const n of l){n.x-=x;n.y-=cy}},
 radial(l){for(const n of l){n.x=n.rx??0;n.y=n.ry??0}},
 tree(){let leaf=0;const walk=(n,d)=>{const k=kidsOf(n.path);k.forEach(c=>walk(c,d+1));n.x=k.length?(k[0].x+k.at(-1).x)/2:leaf++*95;n.y=d*120};
  const r=nodes.get(".");walk(r,0);const dx=r.x;for(const n of nodes.values())n.x-=dx},
 circle(l){const k=l.filter(n=>n.path!=="."),R=Math.max(200,k.length*14);k.sort((a,b)=>a.path.localeCompare(b.path)).forEach((n,i)=>{const a=i/k.length*6.283;n.x=Math.cos(a)*R;n.y=Math.sin(a)*R})},
 grid(l){const c=Math.ceil(Math.sqrt(l.length));l.sort((a,b)=>a.path.localeCompare(b.path)).forEach((n,i)=>{n.x=(i%c-(c-1)/2)*120;n.y=(Math.floor(i/c)-(c-1)/2)*90})},
 force(l){LAYOUTS.radial(l);for(let it=0;it<200;it++){const cool=1-it/200;for(const a of l){let fx=-a.x*.004,fy=-a.y*.004;
   for(const b of l)if(a!==b){const dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy+1;fx+=dx/d*900;fy+=dy/d*900}
   for(const b of l)if(b.path===a.parent||b.parent===a.path){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-100)*.04;fx+=dx/d*f;fy+=dy/d*f}
   if(a.path!=="."){a.x+=Math.max(-12,Math.min(12,fx))*cool;a.y+=Math.max(-12,Math.min(12,fy))*cool}}}}
};
function relayout(){const l=[...nodes.values()];nodes.get(".").x=nodes.get(".").y=0;LAYOUTS[view.mode](l);
 for(const n of l){const p=pos[view.mode]?.[n.path];if(p)[n.x,n.y]=p}}
let queued=false;const baseAdd=add;
add=(p,d)=>{const size=nodes.size;baseAdd(p,d);if(nodes.size===size)return;
 /* baseAdd recomputes radial positions for every node */
 for(const n of nodes.values()){n.rx=n.x;n.ry=n.y}
 if(!queued){queued=true;queueMicrotask(()=>{queued=false;relayout()})}};

/* dragging a node moves and remembers it; a plain click still opens it */
const baseDown=cv.onpointerdown,baseMove=cv.onpointermove,baseUp=cv.onpointerup;let held=null;
cv.onpointerdown=e=>{const p=world(e),n=nodeAt(p);
 if(!n)return baseDown(e);held={n,x:e.clientX,y:e.clientY,moved:false};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!held)return baseMove(e);mouse=world(e);if(Math.hypot(e.clientX-held.x,e.clientY-held.y)>5)held.moved=true;
 if(held.moved){held.n.x=mouse.x;held.n.y=mouse.y;follow=false}};
cv.onpointerup=e=>{if(!held)return baseUp(e);const{n,moved}=held;held=null;
 if(moved){(pos[view.mode]??={})[n.path]=[n.x,n.y];saveView()}else{ring(n.x,n.y);open_(n)}};

const KIND={js:"#f2d36b",ts:"#5aa9ff",json:"#c79bff",md:"#9fe6a0",css:"#ff8fc7",html:"#ff9d5c"};
const baseWheel=cv.onwheel;cv.onwheel=e=>{const n=e.shiftKey&&nodeAt(world(e));if(!n)return baseWheel(e);e.preventDefault();
 view.sizes[n.path]=Math.min(3,Math.max(.6,(view.sizes[n.path]||1)*((e.deltaY||e.deltaX)<0?1.1:.9)));relayout();saveView()};
function drawPlanets(t,step,accent){
 const W=cv.clientWidth,H=cv.clientHeight,z=cam.z,x0=-(W/2+cam.x)/z,y0=-(H/2+cam.y)/z,gap=32;
 g.strokeStyle="#1f5a4333";g.lineWidth=1;g.beginPath();
 for(let x=Math.floor(x0/gap)*gap;x<x0+W/z;x+=gap){g.moveTo(x,y0);g.lineTo(x,y0+H/z)}
 for(let y=Math.floor(y0/gap)*gap;y<y0+H/z;y+=gap){g.moveTo(x0,y);g.lineTo(x0+W/z,y)}g.stroke();
 let i=0;
 for(const n of nodes.values()){const p=nodes.get(n.parent),hot=n===S.goal;if(!p)continue;
  const flat=view.mode==="tidy",ax=flat?p.x+boxOf(p).w/2:p.x,bx=flat?n.x-boxOf(n).w/2:n.x,m=(ax+bx)/2,c=view.curve?[[m,p.y],[m,n.y]]:[[ax,p.y],[bx,n.y]];
  g.strokeStyle=hot?accent:"#4f9d7c77";g.lineWidth=hot?2.4:1.4;g.beginPath();g.moveTo(ax,p.y);g.bezierCurveTo(...c[0],...c[1],bx,n.y);g.stroke();
  const q=(t/(hot?700:3500)+i++*.19)%1,r=1-q,at=(a,b,d,e)=>r*r*r*a+3*r*r*q*b+3*r*q*q*d+q*q*q*e;
  oval(at(ax,c[0][0],c[1][0],bx),at(p.y,c[0][1],c[1][1],n.y),2.4,2.4,hot?accent:"#9fe6c4")}
 g.textBaseline="middle";
 for(const n of nodes.values()){n.hit*=Math.pow(.98,step);const hot=n===S.goal,{name,k,w,h}=boxOf(n),s=shake(n.x,n.y),x=n.x+s-w/2,y=n.y+s-h/2,
  ext=n.dir?"":name.includes(".")?name.split(".").pop():"",col=n.dir?"#4dffa6":KIND[ext]||"#8fb8c9";
  const fill=g.createLinearGradient(x,y,x,y+h);fill.addColorStop(0,"#123528");fill.addColorStop(1,"#06130f");
  glow(col,hot?24:8);g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,9*k);g.fill();g.shadowBlur=0;
  g.strokeStyle=col;g.lineWidth=hot?2.6:1.2;g.stroke();
  g.fillStyle=col;g.beginPath();g.roundRect(x+5*k,y+6*k,30*k,22*k,5*k);g.fill();
  g.fillStyle="#04110d";g.textAlign="center";g.font=`700 ${10*k}px "JetBrains Mono",monospace`;g.fillText(n.dir?"DIR":(ext||"txt").slice(0,4).toUpperCase(),x+20*k,y+h/2);
  if(view.labels||hot){g.fillStyle=hot?"#fff":"#d6f5e6";g.textAlign="left";g.font=`${12*k}px "JetBrains Mono",monospace`;g.fillText(name,x+42*k,y+h/2)}
  if(badges.has(n.path))dot(x+w,y,4*k,badges.get(n.path))}
 g.textBaseline="alphabetic";g.textAlign="center";drawPeers(t);
 const goal=S.goal,color={eat:"#67c7d9",search:"#67c7d9",write:"#d9a75f",run:"#d9a75f",wait:"#d9a75f",confused:"#d46a7e",think:"#8b9bb8"}[S.mode];
 if(color){g.strokeStyle=color;g.lineWidth=1.4;g.setLineDash(S.mode==="confused"?[4,6]:[]);g.beginPath();g.moveTo(S.x,S.y);
  g.quadraticCurveTo(S.x/2,S.y/2-40,goal?.x??0,goal?.y??0);g.stroke();g.setLineDash([])}
}
