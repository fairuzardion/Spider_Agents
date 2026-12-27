/* camera input */
const cv=$("cv"),g=cv.getContext("2d");let drag;
const world=e=>({x:(e.offsetX-cv.clientWidth/2-cam.x)/cam.z,y:(e.offsetY-cv.clientHeight/2-cam.y)/cam.z});
cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,m:0};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{mouse=world(e);if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;cam.x+=dx;cam.y+=dy;drag={x:e.clientX,y:e.clientY,m:drag.m+Math.abs(dx)+Math.abs(dy)};if(drag.m>5)follow=false};
cv.onpointerup=e=>{if(drag?.m<5){const p=world(e),n=[...nodes.values()].find(n=>Math.hypot(n.x-p.x,n.y-p.y)<18);ring(p.x,p.y);if(n)open_(n);else if(Math.hypot(S.x-p.x,S.y-p.y)<50){mood("jump",1600);burst(S.x,S.y,"#f2798f",10,"♥")}else if(!busy){S.goal={...p};S.next="idle";mood("walk")}}drag=null};
cv.ondblclick=()=>mood("dance",4000);
cv.onwheel=e=>{e.preventDefault();cam.z=Math.min(2.6,Math.max(.35,cam.z*Math.exp(-e.deltaY*.0012)))};

