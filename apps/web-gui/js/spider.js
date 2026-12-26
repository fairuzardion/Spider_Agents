/* spider */
const S={x:0,y:0,vx:0,vy:0,a:-1.57,mode:"idle",next:"",goal:null,t:0};let parts=[],rings=[],babies=[],cam={x:0,y:0,z:1},follow=false,mouse={x:0,y:-100},T=0;
const feet=Array.from({length:8},()=>({x:0,y:0,fx:0,fy:0,tx:0,ty:0,p:1}));
const LABEL={idle:"Ready.",walk:"Heading to file…",think:"Thinking…",search:"Scanning…",eat:"Reading data…",write:"Weaving code…",run:"Running command…",wait:"Waiting for your approval",confused:"Hit an error, finding another way…",done:"Done.",dance:"Dancing…",sleep:"Sleeping. Click to wake.",groom:"Grooming…",jump:"Jump!",wave:"Hello!",flip:"Flip!"};
const COL={write:"#f2bd6b",run:"#f2bd6b",wait:"#f2bd6b",confused:"#f2798f",done:"#7ddcb0"};
function mood(m,ms){S.mode=m;S.t=ms?T+ms:0;$("now").textContent=LABEL[m]+(busy&&model?" ("+model+")":"")}
function go(n,next){S.goal=n;S.next=next;mood("walk")}
function ring(x,y){rings.push({x,y,r:0})}
function burst(x,y,c,n,g){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=1+Math.random()*3;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,l:1,g})}}
function swarm(){babies=Array.from({length:9},(_,i)=>({x:S.x,y:S.y,i,l:6000}))}
function beep(f){if(!sound)return;ac??=new AudioContext();const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.setValueAtTime(.04,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.2);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+.2)}

