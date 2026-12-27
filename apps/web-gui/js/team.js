/* tim: layout bersama, tarik pakai jaring, menu lingkaran, ping */
let role="host",root="",lastSync="",sentAt=0;const carried=new Map(),changes=new Map();
let shared=null,fitted=false;
const zoneOf=n=>{const p=n.path+(n.dir?"/":"");return/(^|\/)(security|auth|policy-engine|tests)\//i.test(p)?"Security":/(^|\/)(web|web-gui|frontend|client|ui|public)\/|\.(css|html|jsx|tsx|vue)$/i.test(p)?"Frontend":/(^|\/)(api|server|backend|db|database)\/|\.(sql|py|go|java|php)$/i.test(p)?"Backend":"General"};
const ZONE={Frontend:"#5aa9ff",Backend:"#f2bd6b",Security:"#ff6b8b",General:"#6fa98c"};
LAYOUTS.tim=l=>{let x=0;for(const z in ZONE){const k=l.filter(n=>zoneOf(n)===z).sort((a,b)=>a.path.localeCompare(b.path)),cols=Math.ceil(k.length/10)||1;k.forEach((n,i)=>{n.x=x+Math.floor(i/10)*190;n.y=(i%10)*52});x+=cols*190+90}};
function fit(){const l=[...nodes.values()],xs=l.map(n=>n.x),ys=l.map(n=>n.y),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
 cam.z=Math.max(.35,Math.min(1.2,cv.clientWidth/(b-a+260),cv.clientHeight/(d-c+260)));cam.x=-(a+b)/2*cam.z;cam.y=-(c+d)/2*cam.z;follow=false}
function applyLayout(l){shared=l;view.mode=l.mode;view.size=l.size;view.sizes={...l.sizes};pos[l.mode]={...l.pos};const keepHeld=held&&[held.n.x,held.n.y];relayout();if(keepHeld)[held.n.x,held.n.y]=keepHeld;saveView();const s=$("w-graph").querySelector("select");s.value=l.mode;
 if(!fitted){fitted=true;setTimeout(fit,600)}}
const share=o=>send({type:"layout",...o});
setInterval(()=>{if(!shared||held)return;
 if(view.mode!==shared.mode){shared={...shared,mode:view.mode,pos:{}};return share({mode:view.mode})}
 if(view.size!==shared.size||JSON.stringify(view.sizes)!==JSON.stringify(shared.sizes)){Object.assign(shared,{size:view.size,sizes:{...view.sizes}});return share({size:view.size,sizes:view.sizes})}
 const add={};for(const n of nodes.values())if(!shared.pos[n.path])add[n.path]=[n.x,n.y];if(Object.keys(add).length)share({add})},400);
const up=cv.onpointerup;cv.onpointerup=e=>{const h=held;up(e);if(h?.moved)share({move:{[h.n.path]:[h.n.x,h.n.y]}})};
{const w=$("w-graph");w.querySelector("select").add(new Option("layout: team (by area)","tim"));
 for(const b of w.querySelectorAll("button"))if(b.textContent==="reset positions")b.onclick=()=>share({reset:true})}
const teamOn=on;on=e=>{
 if(e.type==="hello"){role=e.role;root=e.root||"";e.history.forEach(h=>changes.set(h.path,h));applyLayout(e.layout)}
 if(e.type==="layout")return applyLayout(e.layout);
 if(e.type==="drag"){const n=nodes.get(e.path);if(n){n.x=e.x;n.y=e.y;carried.set(e.path,{id:e.id,until:performance.now()+400})}return}
 if(e.type==="ping"){const n=nodes.get(e.path);if(n){ring(n.x,n.y);burst(n.x,n.y,hue(e.name),20);cam.x=-n.x*cam.z;cam.y=-n.y*cam.z;follow=false;beep(990)}return post(`📡 ${e.name} nge-ping ${e.path}`,"step")}
 if(e.type==="changed")changes.set(e.entry.path,e.entry);
 teamOn(e)};
const silk=(x,y,n,c)=>{for(const o of[-8,0,8])path([[x,y],[n.x+o,n.y]],c,o?.6:1.8)};
const teamPeers=drawPeers;drawPeers=t=>{if(held?.moved)silk(S.x,S.y,held.n,"#eef0ff");
 for(const[k,c]of carried){const p=peers.get(c.id),n=nodes.get(k);if(c.until<performance.now())carried.delete(k);else if(p&&n)silk(p.sx,p.sy,n,hue(p.name))}if(view.mode==="tim")for(const z in ZONE){const k=[...nodes.values()].filter(n=>zoneOf(n)===z);if(!k.length)continue;g.fillStyle=ZONE[z];g.font='700 18px "JetBrains Mono",monospace';g.textAlign="center";g.fillText(z,k.reduce((s,n)=>s+n.x,0)/k.length,Math.min(...k.map(n=>n.y))-42)}teamPeers(t)};
const down=cv.onpointerdown,move=cv.onpointermove;
cv.onpointerdown=e=>{closeRadial();if(e.button)return;down(e);if(held){shots.push({x:held.n.x,y:held.n.y,l:1});S.goal=held.n;S.next="idle";mood("walk")}};
cv.onpointermove=e=>{move(e);if(held?.moved){S.goal=held.n;if(S.mode!=="walk")mood("walk");if(performance.now()-sentAt>50){sentAt=performance.now();send({type:"drag",path:held.n.path,x:held.n.x,y:held.n.y})}}};

const radial=el("div","",document.body);radial.id="radial";
const closeRadial=()=>radial.replaceChildren();
function ringMenu(x,y,items){closeRadial();const R=Math.max(72,items.length*17);
 x=Math.max(R+50,Math.min(innerWidth-R-50,x));y=Math.max(R+24,Math.min(innerHeight-R-24,y));
 items.forEach(([label,act],i)=>{const a=i/items.length*6.283-1.571,b=el("button",label,radial);b.style.left=x+Math.cos(a)*R+"px";b.style.top=y+Math.sin(a)*R+"px";b.onclick=()=>{closeRadial();act()}})}
function inspect(n){const h=changes.get(n.path);post(`${n.path}\n${n.dir?"folder":"file"} · your role: ${role}\n${h?`terakhir diubah ${h.who}, baris ${h.line}, ${new Date(h.ts).toLocaleString()}`:"no history yet"}`,"msg card");reveal($("right"))}
cv.oncontextmenu=e=>{e.preventDefault();const n=nodeAt(world(e)),x=e.clientX,y=e.clientY;
 if(!n)return ringMenu(x,y,[["AI output","right"],["Terminal","bottom"],["Explorer","w-menu"],["Chat","w-chat"],["Editor","w-code"],["Graph","w-graph"]].map(([l,id])=>[l,()=>reveal($(id))]));
 const ping=to=>send({type:"ping",path:n.path,to});
 const items=[["Editor",()=>open_(n)],["Inspect",()=>inspect(n)],["Ping",()=>ringMenu(x,y,[["Semua",()=>ping("")],...[...peers].map(([id,p])=>[p.name,()=>ping(id)])])],["Copy path",()=>navigator.clipboard?.writeText(n.path)]];
 if(root)items.push(["VS Code",()=>location.href="vscode://file/"+encodeURI((root+(n.path==="."?"":"/"+n.path)).replaceAll("\\","/").replace(/^\//,""))]);
 ringMenu(x,y,items)};
addEventListener("keydown",e=>{if(e.key==="Escape")closeRadial()});
for(const id of["right","bottom","w-menu","w-chat"])if(!layout[id]){$(id).classList.add("off");$(id).task.classList.add("dim")}
