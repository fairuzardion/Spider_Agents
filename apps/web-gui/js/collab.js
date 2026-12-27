/* multiplayer spiders, chat bubbles, change history */
let myName=load("name","");myName||="spider";
const peers=new Map(),bubbles=new Map();
const hue=s=>`hsl(${[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,7)} 85% 65%)`;
function tagAt(x,y,name,id,col){g.font='700 12px "JetBrains Mono",monospace';g.textAlign="center";
 const put=(text,dy,bg,fg)=>{const w=g.measureText(text).width+16;g.fillStyle=bg;g.beginPath();g.roundRect(x-w/2,y+dy,w,20,8);g.fill();g.fillStyle=fg;g.fillText(text,x,y+dy+14)};
 put(name,52,col,"#04110d");const b=bubbles.get(id);if(b&&b.until>performance.now())put(b.text.length>48?b.text.slice(0,47)+"…":b.text,-128,"#eef0ff","#04110d")}
function drawPeers(t){const mine=feet.map(f=>({...f})),was={a:S.a,mode:S.mode,goal:S.goal};
 for(const [id,p] of peers){p.sx+=(p.x-p.sx)*.15;p.sy+=(p.y-p.sy)*.15;const col=hue(p.name);
  Object.assign(S,{a:p.a,mode:p.mode,goal:{x:p.sx,y:p.sy+44}});feet.forEach((f,i)=>Object.assign(f,p.feet[i]));
  legs(p.sx,p.sy,16,col);baseBody(p.sx,p.sy,col,t);g.shadowBlur=0;if(p.mode==="write")laptop(p.sx,p.sy+30,t);if(p.mode==="eat")book(p.sx,p.sy+34,t);
  p.feet=feet.map(f=>({...f}));tagAt(p.sx,p.sy,p.name,id,col)}
 Object.assign(S,was);feet.forEach((f,i)=>Object.assign(f,mine[i]));tagAt(S.x,S.y,myName,"me",hue(myName))}
let lastMe="";setInterval(()=>{const me={type:"me",name:myName,x:S.x,y:S.y,a:S.a,mode:now_()<typeUntil?"write":now_()<readUntil?"eat":S.mode},k=JSON.stringify(me,(_,v)=>typeof v==="number"?Math.round(v):v);if(k!==lastMe&&send(me))lastMe=k},120);

const cw=newWin("w-chat","chat"),msgs=el("div","",cw,"scroll"),say=el("input","",cw);say.placeholder="Type a message, Enter to send";say.maxLength=200;
say.onkeydown=e=>{if(e.key==="Enter"&&say.value.trim()){send({type:"chat",text:say.value.trim()});say.value=""}};
const hw=newWin("w-history","history.changed"),rows=el("div","",hw,"scroll");let myId="";
function addChange(h){const d=el("details","",null,"card");el("summary",`${new Date(h.ts).toLocaleTimeString()} ${h.who} → ${h.path}:${h.line}`,d);
 for(const l of h.removed)el("div","- "+l,d,"del");for(const l of h.added)el("div","+ "+l,d,"add");rows.prepend(d)}
const collabOn=on;on=e=>{
 if(e.type==="hello"){rows.replaceChildren();peers.clear();e.history.forEach(addChange);if(!e.owner){$("go").disabled=true;$("go").title="Only the host can run the agent"}return}
 if(e.type==="peer"){const old=peers.get(e.id);return peers.set(e.id,{...e,sx:old?.sx??e.x,sy:old?.sy??e.y,feet:old?.feet??feet.map(f=>({...f}))})}
 if(e.type==="left")return peers.delete(e.id);
 if(e.type==="changed")return addChange(e.entry);
 if(e.type==="chat"){const mine=e.name===myName&&!peers.has(e.id);bubbles.set(mine?"me":e.id,{text:e.text,until:performance.now()+6000});
  const r=el("div","",msgs);el("b",e.name+": ",r).style.color=hue(e.name);r.append(e.text);msgs.scrollTop=1e9;return}
 collabOn(e)};
if(!layout["w-history"]){hw.classList.add("off");hw.task.classList.add("dim")}
