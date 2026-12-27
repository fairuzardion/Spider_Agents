const CMDS={"New chat":()=>{if(busy)return;chat=[];$("feed").replaceChildren();welcome()},
"Scan project":()=>{if(busy||demo)return;if(ws?.readyState!==1)return post("Scan needs the server: npm start.","step bad");busy=true;mood("search");swarm();send({type:"scan"})},
"Export chat":()=>{const a=el("a");a.download="spider-chat.txt";a.href="data:text/plain;charset=utf-8,"+encodeURIComponent($("feed").innerText);a.click()},
"Follow spider":()=>follow=!follow,"Sound":()=>{sound=!sound;beep(600)},"Reset camera":()=>{follow=false;cam={x:0,y:0,z:1}},"Demo":playDemo,
"Dance":()=>mood("dance",5000),"Jump":()=>mood("jump",1600),"Groom":()=>mood("groom",4000),"Sleep":()=>mood("sleep"),"Call spiderlings":swarm,"Menu":()=>{$("find").value="";palette();$("pal").showModal()}};
function palette(){$("cmds").replaceChildren();for(const n in CMDS)if(n!=="Menu"&&n.toLowerCase().includes($("find").value.toLowerCase()))el("button",n,$("cmds"),"row flat").onclick=()=>{$("pal").close();CMDS[n]()}}
document.querySelectorAll("[data-c]").forEach(b=>b.onclick=CMDS[b.dataset.c]);$("find").oninput=palette;$("find").onkeydown=e=>{if(e.key==="Enter")$("cmds").firstChild?.click()};
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();if(!$("ask").open&&!$("pal").open)CMDS.Menu()}});
$("go").onclick=run;$("q").onkeydown=e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))run()};
$("stop").onclick=()=>{if(demo){demo=busy=false;$("ask").close()}else send({type:"stop"});mood("idle")};
const decide=ok=>{send({type:"decide",id:askId,ok});$("ask").close();mood("think")};$("yes").onclick=()=>decide(true);$("no").onclick=()=>decide(false);$("ask").oncancel=e=>{e.preventDefault();decide(false)};

