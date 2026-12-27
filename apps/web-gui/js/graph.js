/* project graph */
const nodes=new Map([[".",{path:".",dir:true,x:0,y:0,hit:0}]]);
function add(path,dir){if(nodes.has(path)||nodes.size>150)return;const i=path.lastIndexOf("/"),parent=i<0?".":path.slice(0,i);if(!nodes.has(parent))add(parent,true);nodes.set(path,{path,dir,parent,x:0,y:0,hit:1});
 const kids=p=>[...nodes.values()].filter(n=>n.parent===p),wt=n=>kids(n.path).reduce((s,k)=>s+wt(k),0)||1;
 (function place(p,a,b,d){const l=kids(p),sum=l.reduce((s,k)=>s+wt(k),0);l.forEach((k,j)=>{const w=(b-a)*wt(k)/sum,r=d*155+(l.length>7&&j%2?60:0);k.x=Math.cos(a+w/2)*r;k.y=Math.sin(a+w/2)*r;place(k.path,a,a+w,d+1);a+=w})})(".",-1.57,4.71,1)}
function open_(n){if(!busy)go(n,n.dir?"search":"eat");if(!demo)send({type:"open",path:n.path,dir:n.dir})}

