/* side panels */
const PANES={
Files(s){const f=el("input","",s,"field");f.placeholder="Filter files";f.style.marginTop="12px";const box=el("div","",s);
 const draw=()=>{box.replaceChildren();[...nodes.values()].filter(n=>n.path!=="."&&n.path.includes(f.value)).sort((a,b)=>a.path.localeCompare(b.path)).forEach(n=>{const b=el("button",(n.dir?"▸ ":"")+n.path.split("/").pop(),box,"row flat");b.style.paddingLeft=10+(n.path.split("/").length-1)*14+"px";b.onclick=()=>open_(n)})};f.oninput=draw;draw()},
Models(s){el("h3","Add model",s);const p=el("select","",s,"field");for(const k in URLS)p.add(new Option(k));
 const [n,u,k]=["Model name","Base URL","API key (not saved)"].map(h=>{const i=el("input","",s,"field");i.placeholder=h;return i});k.type="password";u.value=URLS.ollama;p.onchange=()=>u.value=URLS[p.value];
 el("button","Save model",s,"primary field").onclick=()=>{if(!n.value.trim())return n.focus();models.push({provider:p.value,model:n.value.trim(),baseUrl:u.value.trim()});if(k.value)keys[models.length-1]=k.value;saveModels()};
 models.forEach((m,i)=>{const c=el("div",m.model,s,"card");el("div",m.provider+(i===main_?", primary":"")+(i===backup?", backup":""),c).style.color="var(--dim)";
  el("button","Make primary",c).onclick=()=>{main_=i;saveModels()};el("button","Backup",c).onclick=()=>{backup=backup===i?-1:i;saveModels()};
  if(m.provider!=="ollama")el("button",keys[i]?"Change key":"Add key",c).onclick=()=>{k.value="";k.focus();k.onchange=()=>{keys[i]=k.value;k.value="";k.onchange=null;side()}};
  el("button","Delete",c).onclick=()=>{models.splice(i,1);const old={...keys};for(const x in keys)delete keys[x];for(const x in old)if(+x!==i)keys[x>i?x-1:+x]=old[x];main_=main_===i?0:main_-(main_>i);backup=backup===i?-1:backup-(backup>i);saveModels()}})},
Tasks(s){el("h3","Task templates",s);for(const t in TEMPLATES)el("button",t,s,"row").onclick=()=>{$("q").value=TEMPLATES[t];$("q").focus()}},
History(s){el("h3","Previous tasks",s);if(!hist.length)el("p","Nothing yet.",s);hist.forEach(t=>el("button",t,s,"row").onclick=()=>$("q").value=t)},
Token(s){el("h3",tokens+" tokens this session",s);for(const m in use){el("div",m+": "+use[m],s);const x=el("meter","",s,"field");x.max=tokens;x.value=use[m]}}};
function side(){$("side").replaceChildren();PANES[tab]($("side"));[...$("tabs").children].forEach(b=>b.setAttribute("aria-pressed",b.textContent===tab))}
function saveModels(){keep("models",models);keep("main",main_);keep("backup",backup);side()}
for(const t in PANES)el("button",t,$("tabs")).onclick=()=>{tab=t;side()};

