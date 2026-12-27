const $=i=>document.getElementById(i),el=(t,x="",p,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;p?.append(e);return e};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,keys={};
const URLS={ollama:"http://127.0.0.1:11434",openai:"https://api.openai.com/v1",anthropic:"https://api.anthropic.com"};
const AGENTS={Builder:"",Reviewer:"Review the code and report bugs without changing files. Task: ",Explainer:"Explore and explain simply without changing files. Task: ",Tester:"Write and run tests. Task: ",Security:"Audit security without changing files. Task: "};
for(const a in AGENTS)$("agent").add(new Option(a));
const TEMPLATES={"Explain project":"Explain the structure and flow of this project.","Find bugs":"Find the riskiest bug and explain how to fix it.","Write README":"Write a complete README.md for this project.","Landing page":"Build a clean single-file HTML landing page in site/.","REST API":"Build a simple Node REST API with tests in api/.","Refactor":"Refactor the most complex file without changing behavior.","Add tests":"Add tests for untested parts."};
let models=load("models",[]),main_=load("main",0),backup=load("backup",-1),chat=[],hist=load("hist",[]),tab="Files",busy=false,demo=false,askId,model="",sound=false,ac,tokens=0,use={};

