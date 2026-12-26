/* code editor window, layout window, reading and typing animations */
stars.length=0; /* graph theme has its own dot grid */
function newWin(id,title){const w=el("section","",document.body,"win");w.id=id;w.dataset.title=title;makeWindow(w);return w}

/* animations: drawn in front of the spider, the spider itself is untouched */
let readUntil=0,typeUntil=0;const now_=()=>performance.now();
const box=(x,y,w,h,f,s)=>{g.fillStyle=f;g.fillRect(x,y,w,h);g.strokeStyle=s;g.lineWidth=1.2;g.strokeRect(x,y,w,h)};
function book(x,y,t){const flip=(t%1100)/1100;
 for(const s of[-1,1]){g.fillStyle="#eef0ff";g.strokeStyle="#c9853f";g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+s*14,y-9,x+s*30,y-3);g.lineTo(x+s*30,y+22);g.quadraticCurveTo(x+s*14,y+17,x,y+25);g.closePath();g.fill();g.stroke();
  for(let k=0;k<4;k++)path([[x+s*5,y+3+k*5],[x+s*25,y+1+k*5]],"#56708f",1)}
 const a=Math.cos(flip*Math.PI);g.fillStyle="#d8dcf5";g.beginPath();g.moveTo(x,y);g.lineTo(x+a*28,y-4-Math.sin(flip*Math.PI)*10);g.lineTo(x+a*28,y+19);g.lineTo(x,y+25);g.fill()}
function laptop(x,y,t){box(x-28,y-8,56,34,"#04110d","#4dffa6");const n=Math.floor(t/90);
 for(let k=0;k<5;k++){const w=10+(k*17+Math.floor(n/12)*11)%30;path([[x-23,y-2+k*6],[x-23+(k===4?n%12/12*w:w),y-2+k*6]],k%2?"#f2bd6b":"#4dffa6",2)}
 box(x-34,y+28,68,13,"#0d2a20","#4dffa6");for(let k=0;k<18;k++){const on=(n*7)%18===k;g.fillStyle=on?"#fff":"#1f5a43";g.fillRect(x-31+(k%9)*7,y+30+Math.floor(k/9)*5+(on?1:0),5,3)}
 for(const s of[-1,1])dot(x+s*(12+(n*5%9)),y+33+((n+(s>0))%2)*3,3,"#eef0ff")}
const baseBody=body;body=(x,y,c,t)=>{baseBody(x,y,c,t);g.shadowBlur=0;
 if(S.mode==="write"||now_()<typeUntil)laptop(x,y+30,t);else if(S.mode==="eat"||now_()<readUntil)book(x,y+34,t)};
const baseOpen=open_;open_=n=>{if(!n.dir)readUntil=now_()+3500;baseOpen(n)};
$("yes").addEventListener("click",()=>{if($("atitle").textContent.startsWith("Write "))typeUntil=now_()+4000});

/* editor */
const code=newWin("w-code","editor"),acts=el("div","",code,"acts"),pane=el("div","",code,"pane"),gutter=el("pre","",pane),wrap=el("div","",pane,"hl"),shade=el("pre","",wrap),ta=el("textarea","",wrap);
ta.spellcheck=false;ta.wrap="off";ta.setAttribute("aria-label","Code editor");
const saveBtn=el("button","save (Ctrl+S)",acts,"primary"),reloadBtn=el("button","reload",acts),info=el("span","",acts),drafts=new Map();
const dirty=p=>drafts.has(p)&&drafts.get(p).text!==tabsOpen.get(p);
const TOK=/(\/\/.*|\/\*[\s\S]*?\*\/|^\s*#.*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(const|let|var|function|return|if|else|for|while|class|new|import|export|from|async|await|def|public|private|static|void|int|type|interface|try|catch|throw|true|false|null|this)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\()|(<\/?[A-Za-z][\w-]*|\/?>)/gm;
const CLS=["com","str","kw","num","fn","tag"];
function colour(text){shade.replaceChildren();let last=0;for(const m of text.matchAll(TOK)){shade.append(text.slice(last,m.index));el("span",m[0],shade,CLS[m.slice(1).findIndex(x=>x!==undefined)]);last=m.index+m[0].length}shade.append(text.slice(last)+" ")}
const sync=()=>{gutter.scrollTop=shade.scrollTop=ta.scrollTop;shade.scrollLeft=ta.scrollLeft};
function paint(){colour(ta.value);gutter.textContent=ta.value.split("\n").map((_,i)=>i+1).join("\n");sync();info.textContent=(current??"")+(dirty(current)?" ● unsaved":"")}
const baseShow=showTab;showTab=p=>{baseShow(p);$("viewer").hidden=true;
 if(!p){code.classList.add("off");code.task.classList.add("dim");return}
 reveal(code);ta.value=drafts.get(p)?.text??tabsOpen.get(p).replaceAll("\r\n","\n");paint()};
ta.oninput=()=>{const base=drafts.get(current)?.base??tabsOpen.get(current);drafts.set(current,{text:ta.value,base});typeUntil=now_()+900;paint();clearTimeout(autoT);autoT=setTimeout(saveFile,1200)};
ta.onscroll=sync;let autoT;
function saveFile(){if(!current||!dirty(current))return;const d=drafts.get(current);typeUntil=now_()+2000;
 if(!send({type:"save",path:current,text:d.text,base:d.base}))info.textContent="Not connected, nothing saved"}
ta.onkeydown=e=>{if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();ta.setRangeText("  ",ta.selectionStart,ta.selectionEnd,"end");ta.oninput()}};
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();saveFile()}});
saveBtn.onclick=saveFile;
reloadBtn.onclick=()=>{if(!current||(dirty(current)&&reloadBtn.textContent==="reload")){reloadBtn.textContent="discard edits?";return}
 reloadBtn.textContent="reload";drafts.delete(current);send({type:"open",path:current})};
const editorOn=on;on=e=>{if(e.type==="saved"){if(!tabsOpen.has(e.path))return;const d=drafts.get(e.path),text=e.text.replaceAll("\r\n","\n");tabsOpen.set(e.path,text);
  if(d&&d.text===text)drafts.delete(e.path);else if(d&&e.mine)d.base=text;
  if(current===e.path){if(!drafts.has(e.path)){const at=ta.selectionStart;ta.value=text;ta.setSelectionRange(at,at)}paint();if(drafts.has(e.path)&&!e.mine)info.textContent=e.who+" changed this file, press reload"}return}
 if(e.type==="leg"&&e.tool==="read")readUntil=now_()+3500;
 if(e.type==="leg"&&e.tool==="write")typeUntil=now_()+3500;
 editorOn(e)};
code.classList.add("off");code.task.classList.add("dim");

/* graph layout window */
const lw=newWin("w-graph","graph"),b=el("div","",lw,"acts col");
const sel=el("select","",b);for(const k in LAYOUTS)sel.add(new Option("layout: "+k,k));sel.value=view.mode;
sel.onchange=()=>{view.mode=sel.value;relayout();saveView()};
const checks={};for(const [k,label] of [["curve","curved edges"],["labels","labels"]]){const l=el("label","",b),c=el("input","",l);c.type="checkbox";c.checked=view[k];l.append(" "+label);checks[k]=c;c.onchange=()=>{view[k]=c.checked;saveView()}}
el("button","reset positions",b).onclick=()=>{delete pos[view.mode];relayout();saveView()};
let slots=load("graphslots",{});
const name=el("input","",b);name.placeholder="layout name";
const list=el("select","",b);const fill=v=>{list.replaceChildren(...Object.keys(slots).map(k=>new Option(k)));if(v)list.value=v};fill();
const snapshot=()=>({mode:view.mode,curve:view.curve,labels:view.labels,cam:{...cam},nodes:Object.fromEntries([...nodes.values()].map(n=>[n.path,[n.x,n.y]])),
 wins:Object.fromEntries([...document.querySelectorAll(".win[id]")].map(w=>[w.id,w.style.cssText]))});
function apply(s){if(!s||!LAYOUTS[s.mode])return;Object.assign(view,{mode:s.mode,curve:s.curve,labels:s.labels});pos[s.mode]={...s.nodes};
 sel.value=s.mode;checks.curve.checked=s.curve;checks.labels.checked=s.labels;Object.assign(cam,s.cam);follow=false;
 for(const id in s.wins){const w=$(id);if(w)w.style.cssText=s.wins[id]}relayout();saveView()}
el("button","save layout",b,"primary").onclick=()=>{const k=name.value.trim()||"layout "+(Object.keys(slots).length+1);slots[k]=snapshot();keep("graphslots",slots);fill(k);name.value=""};
el("button","load",b).onclick=()=>apply(slots[list.value]);
el("button","delete",b).onclick=()=>{delete slots[list.value];keep("graphslots",slots);fill()};
el("button","export",b).onclick=()=>{const a=el("a");a.download="spider-layouts.json";a.href="data:application/json,"+encodeURIComponent(JSON.stringify(slots));a.click()};
const file=el("input","",b);file.type="file";file.accept=".json";file.title="Import layouts";
file.onchange=async()=>{try{Object.assign(slots,JSON.parse(await file.files[0].text()));keep("graphslots",slots);fill()}catch{logTo("Problems","Invalid layout file")}};
CMDS["Graph layout"]=()=>reveal(lw);
if(!layout["w-graph"]){lw.classList.add("off");lw.task.classList.add("dim")}
relayout();
view.size??=1;const size=el("input","",b);size.type="range";size.min=.7;size.max=2.2;size.step=.1;size.value=view.size;size.title="Node size (Shift+scroll on a node resizes just that one)";
size.oninput=()=>{view.size=+size.value;relayout();saveView()};b.prepend(size);
