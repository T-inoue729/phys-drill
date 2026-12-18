/* 品質検査：プロジェクトのフォルダで  node tools/qa.js  を実行する。
   問題IDの重複／選択肢の重複／正解の欠落／NaN・undefined／単位の破壊／
   正解に近すぎる誤答／解説の太字と正解の食い違い を調べ、問題があれば終了コード1で終わる。 */
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const el=new Proxy(function(){},{get:()=>el,set:()=>true,apply:()=>el});
const def=(k,v)=>Object.defineProperty(global,k,{value:v,configurable:true,writable:true});
def('document',{getElementById:()=>el,querySelectorAll:()=>[],addEventListener(){},body:el,documentElement:el,createElement:()=>el});
def('localStorage',{getItem:()=>null,setItem(){}});
def('navigator',{serviceWorker:{register:()=>Promise.resolve()}});
['addEventListener','scrollTo','alert'].forEach(k=>def(k,()=>{}));
def('location',{protocol:'file:'});def('setInterval',()=>0);def('clearInterval',()=>{});def('confirm',()=>true);def('prompt',()=>null);
global.window=global;global.console={...console,error:()=>{}};
const files=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/src="([^"]+\.js)"/g).map(s=>s.slice(5,-1));
const code=files.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n')+`
;(()=>{
const R=n=>({n,bad:[]});const T={ids:R('問題IDの重複'),opt:R('選択肢（4つ・重複なし・正解を含む）'),tok:R('NaN/undefined/Infinity'),unit:R('単位の破壊（M/s など）'),near:R('正解に近すぎる誤答（3％未満）'),bold:R('解説の太字と正解の食い違い'),zero:R('単元で0問のドリル')};
const seen=new Set();Q.forEach(q=>{if(seen.has(q.id))T.ids.bad.push(q.id);seen.add(q.id)});
const num=s=>{const t=String(s).replace(/<[^>]*>/g,'');const fr=t.match(/^\\s*(\\d+)\\/(\\d+)/);if(fr)return +fr[1]/+fr[2];const m=t.match(/(-?\\d+(?:\\.\\d+)?)(?:×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/);if(!m)return null;const S={'⁻':'-','⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9'};let v=parseFloat(m[1]);if(m[2])v*=Math.pow(10,parseInt([...m[2]].map(c=>S[c]).join('')));return v};
Q.forEach(q=>{const dyn=['calc','graph','sym'].includes(q.drill);const N=dyn?150:3;
 for(let i=0;i<N;i++){const m=q.make();const o=[m.a,...m.d];
  if(!m.p||!m.why||!m.a||m.d.length!==3||new Set(o).size!==4||m.d.includes(m.a))T.opt.bad.push(q.id+' '+String(m.p).slice(0,24));
  if(/NaN|undefined|Infinity/.test(JSON.stringify(m)))T.tok.bad.push(q.id);
  if(/\\d\\s*(M\\/s|Kg|Km|M²|M³|Hz?z)/.test(JSON.stringify(m).replace(/Hz/g,'')))T.unit.bad.push(q.id+' '+m.a);
  if(q.drill==='calc'||q.drill==='graph'){const A=num(m.a);if(A!==null&&A!==0)m.d.forEach(d=>{const D=num(d);if(D!==null&&Math.abs(D-A)<0.03*Math.abs(A))T.near.bad.push(q.id+' '+m.a+' vs '+d)});
   const b=[...m.why.matchAll(/<b>([^<]*)<\\/b>/g)].pop();if(b&&/\\d/.test(b[1])&&/\\d/.test(m.a)){const B=num(b[1]),A2=num(m.a);if(B!==null&&A2!==null&&Math.abs(B-A2)>1e-9*Math.max(1,Math.abs(A2)))T.bold.bad.push(q.id+' 答え='+m.a+' 解説='+b[1])}}}});
for(const s of ['kiso','phys'])for(const u of new Set(Q.filter(q=>q.subj===s).map(q=>q.unit)))for(const t of ['know','fact','calc','sym','graph'])if(!Q.some(q=>q.subj===s&&q.unit===u&&q.drill===t))T.zero.bad.push(s+'/'+u+'/'+t);
let fail=0;console.log('問題数：'+Q.length);
for(const k in T){const x=T[k],u=[...new Set(x.bad)];console.log((u.length?'✕ ':'○ ')+x.n+'：'+u.length+'件');if(u.length){fail++;u.slice(0,12).forEach(b=>console.log('    '+b))}}
globalThis.__fail=fail})()`;
global.__fail=0;vm.runInThisContext(code);
process.exit(global.__fail?1:0);
