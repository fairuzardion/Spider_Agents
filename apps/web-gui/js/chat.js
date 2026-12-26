/* feed */
function post(text,cls="msg",tag="div"){const f=$("feed"),stick=f.scrollHeight-f.scrollTop-f.clientHeight<80,e=el(tag,text,f,cls);if(stick)f.scrollTop=f.scrollHeight;return e}
function answer(text){const box=post("","msg");text.split("```").forEach((part,i)=>{if(!part)return;if(i%2){const code=part.replace(/^\w*\n/,"");el("pre",code,box);el("button","Copy code",box).onclick=()=>navigator.clipboard.writeText(code)}else el("span",part,box)});$("feed").scrollTop=1e9}
const welcome=()=>post("Hi. Add a model in Models, then give me a task. No model yet? Type /demo, or /scan to inspect the project.");

