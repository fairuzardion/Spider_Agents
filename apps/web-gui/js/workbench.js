/* editor tabs, bottom panel, terminal */
const tabsOpen=new Map();let current=null,problems=[];
function showTab(p){current=p;$("viewer").hidden=!p;if(p){$("viewer").replaceChildren();tabsOpen.get(p).split("\n").forEach((l,i)=>{const r=el("div","",$("viewer"),"ln");el("i",i+1,r);el("span",l,r)})}
 $("etabs").replaceChildren();const web=el("button","Spider web",$("etabs"));web.setAttribute("aria-selected",!p);web.onclick=()=>showTab(null);
 for(const k of tabsOpen.keys()){const b=el("button",k.split("/").pop(),$("etabs"));b.title=k;b.setAttribute("aria-selected",k===p);b.onclick=()=>showTab(k);el("span"," ×",b).onclick=e=>{e.stopPropagation();tabsOpen.delete(k);showTab(current===k?null:current)}}}
const logs={Terminal:[],Output:[],Problems:[]};let bview="Terminal";
function logTo(v,t){logs[v].push(t);if(logs[v].length>300)logs[v].shift();if(v===bview)drawBottom()}
function drawBottom(){$("blog").textContent=logs[bview].join("\n");$("blog").scrollTop=1e9;$("term").hidden=bview!=="Terminal";[...$("btabs").children].forEach(b=>b.setAttribute("aria-selected",b.dataset.v===bview))}
for(const v in logs){const b=el("button",v,$("btabs"));b.dataset.v=v;b.onclick=()=>{bview=v;drawBottom()}}
const baseOn=on;on=e=>{if(e.type==="file"){tabsOpen.set(e.path,e.text);return showTab(e.path)}baseOn(e);
 if(e.type==="leg"){showTab(null);logTo("Output",`[${new Date().toLocaleTimeString()}] ${e.tool} ${e.target}`)}
 if(e.type==="problem")logTo("Problems",e.text);
 if(e.type==="scan"){e.todos.forEach(t=>logTo("Problems","TODO  "+t));e.secrets.forEach(t=>logTo("Problems","SECRET  "+t))}};
function terminal(line){const [c,...a]=line.trim().split(" "),arg=a.join(" ");if(!c)return;logTo("Terminal","› "+line);
 const name=Object.keys(CMDS).find(n=>n.toLowerCase()===line.trim().toLowerCase());
 if(name)return CMDS[name]();
 if(c==="help")return logTo("Terminal","ls, open <file>, ask <task>, clear, or a command name:\n"+Object.keys(CMDS).join(", "));
 if(c==="ls")return logTo("Terminal",[...nodes.keys()].slice(1).join("\n")||"(empty)");
 if(c==="open"){const n=nodes.get(arg);return n?open_(n):logTo("Terminal","File not found: "+arg)}
 if(c==="ask"){$("q").value=arg;return run()}
 if(c==="clear"){logs.Terminal=[];return drawBottom()}
 logTo("Terminal","Unknown command. Type help.")}
$("term").onkeydown=e=>{if(e.key==="Enter"){terminal($("term").value);$("term").value=""}};
