/* events */
function on(e){
 if(e.type==="tree"){e.entries.forEach(n=>add(n.path,n.dir));if(tab==="Files")side()}
 if(e.type==="file"){post(e.path,"step");post(e.text,"msg","pre")}
 if(e.type==="thinking"){busy=true;model=e.model;mood("think")}
 if(e.type==="usage"){use[model]=(use[model]||0)+e.total-tokens;tokens=e.total;if(tab==="Token")side()}
 if(e.type==="plan")post("Plan\n"+e.steps.map((s,i)=>i+1+". "+s).join("\n"),"msg card");
 if(e.type==="leg"){post(e.tool==="search"?e.target:e.tool+" "+e.target,"step");if(e.tool!=="run"&&e.tool!=="search")add(e.target,e.tool==="list");const n=nodes.get(e.target)||nodes.get(".");n.hit=1;ring(n.x,n.y);go(n,{read:"eat",write:"write",run:"run"}[e.tool]||"search");if(e.tool==="search"||e.tool==="list")swarm();beep(520)}
 if(e.type==="approval"){askId=e.id;mood("wait");$("atitle").textContent=e.title;$("adetail").textContent=e.detail;$("ask").showModal();beep(760)}
 if(e.type==="problem"){post(e.text,"step bad");mood("confused",2800);beep(140)}
 if(e.type==="final"){answer(e.text);chat.push({role:"assistant",content:e.text});go(nodes.get("."),"done");beep(880)}
 if(e.type==="scan"){busy=false;swarm();go(nodes.get("."),"done");answer(`Scan: ${e.files} files, ${e.lines} lines.\nTypes: ${e.types}\nLargest:\n${e.largest.join("\n")||"-"}\nTODO/FIXME (${e.todos.length}):\n${e.todos.join("\n")||"-"}\nPossible secrets:\n${e.secrets.join("\n")||"none found"}`)}
 if(e.type==="idle"){busy=false;$("ask").close();if(S.mode==="think")mood("idle")}
}
let pw="";if(location.protocol.startsWith("http")){try{pw=sessionStorage.pw||""}catch{}}
let ws=null,retry=0;const status=t=>$("status").textContent=t;
const send=o=>{if(ws?.readyState!==1)return false;ws.send(JSON.stringify(o));return true};
function connect(){ws=new WebSocket(`${location.protocol==="https:"?"wss":"ws"}://${location.host}/?token=${location.hash.slice(1)}&pw=${encodeURIComponent(pw)}`);
 ws.onopen=()=>{ws.opened=true;retry=0;status("Connected")};ws.onmessage=m=>!demo&&on(JSON.parse(m.data));
 ws.onclose=()=>{busy=false;$("ask").close();if(!ws.opened&&!retry)return dispatchEvent(new Event("needlogin"));if(retry>=6){try{delete sessionStorage.pw}catch{}return status("Disconnected. Check the password, then refresh.")}status("Reconnecting…");setTimeout(connect,1000*2**retry++)}}
if(location.protocol.startsWith("http"))addEventListener("load",connect);else status("Demo mode");
$("ask").addEventListener("cancel",e=>e.preventDefault()); /* Esc must not leave the agent waiting */

function run(){const q=$("q").value.trim();if(!q)return;const slash={"/scan":"Scan project","/demo":"Demo","/clear":"New chat"}[q];if(slash){$("q").value="";return CMDS[slash]()}
 if(busy||demo)return;if(ws?.readyState!==1)return post("Not connected. Run npm start, or type /demo.","step bad");
 const get=i=>models[i]&&{...models[i],apiKey:keys[i]};const cheap=get(main_);if(!cheap){tab="Models";return side()}
 post(q,"msg me");hist=[q,...hist.filter(x=>x!==q)].slice(0,20);keep("hist",hist);busy=true;tokens=0;use={};$("q").value="";
 send({type:"run",prompt:AGENTS[$("agent").value]+q,cheap,smart:get(backup)||cheap,prior:chat.slice(-6)});chat.push({role:"user",content:q})}
async function playDemo(){if(busy||demo)return;demo=true;tokens=0;use={};post("Show the demo","msg me");const wait=ms=>new Promise(r=>setTimeout(r,ms));
 on({type:"tree",entries:["src","tests"].map(p=>({path:p,dir:true})).concat(["package.json","README.md","src/app.ts","src/auth.ts","src/db.ts","tests/auth.test.ts"].map(path=>({path})))});
 for(const [type,a,b] of [["thinking","demo"],["plan",["Find login code","Read","Fix","Test"]],["leg","search","search: login"],["leg","read","src/auth.ts"],["problem","Test failed: token undefined"],["leg","read","src/db.ts"],["leg","write","src/auth.ts"],["leg","run","$ npm test"],["final","Demo done, no files changed. Example:\n```js\nif (!token) throw new Error('log in first');\n```"],["idle"]]){
  if(!demo)return;on({type,model:a,steps:a,tool:a,target:b,text:a});await wait(type==="leg"?3000:1400)}demo=false}

