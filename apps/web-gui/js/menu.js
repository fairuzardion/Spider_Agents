/* menu bar, layout toggles, spider actions */
const toggle=c=>document.body.classList.toggle(c);
const shoot=(x,y)=>{shots.push({x,y,l:1});ring(x,y)};
Object.assign(CMDS,{"Explorer":()=>toggle("no-left"),"Terminal panel":()=>toggle("no-bottom"),"Prompt dock":()=>toggle("no-right"),
"Flip":()=>mood("flip",1400),"Wave":()=>mood("wave",3000),"Shoot web":()=>{for(let i=0;i<5;i++)setTimeout(()=>shoot(S.x+Math.cos(i*1.26)*260,S.y+Math.sin(i*1.26)*200),i*120)},

"Screenshot":()=>{const a=el("a");a.download="spider.png";a.href=$("cv").toDataURL();a.click()},
"Fullscreen":()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),
"Manage models":()=>{tab="Models";document.body.classList.remove("no-left");side()},"Help":()=>{bview="Terminal";document.body.classList.remove("no-bottom");terminal("help")}});
const MENUS={File:["New chat","Export chat","Screenshot"],View:["Explorer","Terminal panel","Prompt dock","Follow spider","Reset camera","Fullscreen"],
Agent:["Scan project","Manage models","Demo"],Spider:["Dance","Jump","Flip","Wave","Shoot web","Groom","Sleep","Call spiderlings","Sound"],Help:["Menu","Help"]};
for(const m in MENUS){const d=el("details","",$("menus"));el("summary",m,d);const box=el("div","",d);for(const n of MENUS[m])el("button",n==="Menu"?"Search commands (Ctrl+K)":n,box).onclick=()=>{d.open=false;CMDS[n]()};
 d.ontoggle=()=>{if(d.open)[...$("menus").children].forEach(o=>{if(o!==d)o.open=false})}}
addEventListener("click",e=>{if(!e.target.closest("#menus"))[...$("menus").children].forEach(d=>d.open=false)});
PANES.Spider=s=>{el("h3","Spider actions",s);for(const n of MENUS.Spider)el("button",n,s,"row").onclick=CMDS[n]};
el("button","Spider",$("tabs")).onclick=()=>{tab="Spider";side()};
function pickModel(){const s=$("msel");s.replaceChildren(...models.map((m,i)=>new Option(m.model,i)));if(!models.length)s.add(new Option("No model yet",""));s.value=models.length?main_:""}
const baseSave=saveModels;saveModels=()=>{baseSave();pickModel()};$("msel").onchange=e=>{if(e.target.value!==""){main_=+e.target.value;saveModels()}};
cv.addEventListener("contextmenu",e=>{e.preventDefault();const p=world(e);shoot(p.x,p.y)});
addEventListener("keydown",e=>{const k=(e.ctrlKey||e.metaKey)&&{b:e.altKey?"Prompt dock":"Explorer",j:"Terminal panel"}[e.key];if(k){e.preventDefault();CMDS[k]()}});
