const $=id=>document.getElementById(id);
const KEY='phys-drill-v1',SKEY='phys-drill-subj';
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const SUBJ={kiso:'物理基礎',phys:'物理'};
const DR={know:{name:'基本知識・用語',desc:'法則・意味・しくみを4択で',ic:'知'},fact:{name:'暗記（単位・公式）',desc:'物理量の単位、公式の形など',ic:'暗'},calc:{name:'計算',desc:'数値は毎回かわる',ic:'計'},sym:{name:'文字式で考える',desc:'m・v などの文字で式を選ぶ',ic:'式'},graph:{name:'グラフの読み取り',desc:'v-t・x-t・p-Vグラフなど',ic:'図'}};
/* ===== 問題リストを作る ===== */
const hid=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)};
const _ids=new Set();
const uid=(pre,key)=>{let id=pre+'-'+hid(key),n=0;while(_ids.has(id))id=pre+'-'+hid(key)+'_'+(++n);_ids.add(id);return id};
const Q=[];
K.forEach((r,i)=>Q.push({id:uid('k',r[0]+'|'+r[1]+'|'+r[2]+'|'+r[3]),subj:r[0],unit:r[1],drill:'know',make:()=>({p:r[2],a:r[3],d:shuf(r[4]).slice(0,3),why:r[5]})}));
(()=>{
 const pool={};F.forEach((r,i)=>{const key=r[0]+'|'+r[1]+'|'+r[3];(pool[key]=pool[key]||[]).push({r,i})});
 Object.values(pool).forEach(rows=>{
  const vals=uniq(rows.map(x=>x.r[4]));
  rows.forEach(({r,i})=>{
   const [s,u,n,at,v]=r;
   const others=vals.filter(x=>x!==v);
   if(others.length>=2)Q.push({id:uid('f',r.join('|')),subj:s,unit:unitFor(s,u,n),drill:'fact',make:()=>({p:at==='答え'?`${n}は？`:`「${n}」の${at}は？`,a:v,d:shuf(others).slice(0,3),why:`${n}の${at}：<b>${v}</b>`})});
   const uniqV=rows.filter(x=>x.r[4]===v).length===1;
   const names=uniq(rows.filter(x=>x.r[4]!==v).map(x=>x.r[2]));
   if(uniqV&&at!=='答え'&&names.length>=2)Q.push({id:uid('r',r.join('|')),subj:s,unit:unitFor(s,u,n),drill:'fact',make:()=>({p:`${at}が「${v}」なのはどれ？`,a:n,d:shuf(names).slice(0,3),why:`${n}の${at}：<b>${v}</b>`})});
  });
 });
})();
CALC.forEach(g=>Q.push({id:g.id,subj:g.subj,unit:g.unit,drill:g.drill||'calc',make:()=>{const q=g.fn();return {...q,p:q.p.replace(/\n/g,'<br>')}}}));
DQ.forEach(q=>Q.push({...q,drill:'dist'}));
let P=LS(KEY,{});
let subj=LS(SKEY,'kiso');if(!SUBJ[subj])subj='kiso';
let unit='';
const mastered=id=>(P[id]?.s||0)>=2;
const DAYS=[1,3,7,21];
const dueOf=id=>{const p=P[id];return !!(p&&(p.s||0)>=2&&p.t&&Date.now()>=p.t+DAYS[Math.min(p.r||0,3)]*864e5)};
const stat=qs=>({n:qs.length,m:qs.filter(q=>mastered(q.id)).length});
const sq=()=>Q.filter(q=>q.subj===subj);
const unitsOf=()=>uniq(sq().map(q=>q.unit));
const pool=(t)=>{let a=sq();if(t==='wrong')return a.filter(q=>P[q.id]?.last==='ng');if(unit)a=a.filter(q=>q.unit===unit);return t==='all'?a:a.filter(q=>q.drill===t)};
/* ===== 画面 ===== */
function home(){
 const all=stat(sq()),wr=pool('wrong').length,us=unitsOf();
 if(unit&&!us.includes(unit))unit='';
 $('app').innerHTML=`
 <header class="top"><div><h1>物理ドリル（共通テスト形式）</h1><div class="sub">物理基礎・物理を、すきま時間のクイズで</div></div>
 <div class="total"><b>${all.m}</b> / ${all.n} 習得<div class="bar"><i style="width:${all.m/all.n*100}%"></i></div></div></header>
 <div class="seg">${Object.keys(SUBJ).map(k=>`<button data-s="${k}" aria-pressed="${k===subj}">${SUBJ[k]}</button>`).join('')}</div>
 <h2>範囲をえらぶ</h2><div class="chips"><button class="chip" data-u="" aria-pressed="${unit===''}">全範囲</button>${us.map(u=>`<button class="chip" data-u="${u}" aria-pressed="${unit===u}">${u}</button>`).join('')}</div>
 <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button><button class="big ghost" data-go="wrong" ${wr?'':'disabled'}>${wr?`復習する<small>まちがえた問題 あと${wr}問（最大10問）</small>`:`復習する<small>復習する問題はありません</small>`}</button></div>

 <h2>模擬テスト</h2><div class="card mockc"><span class="ic">模</span><span class="tx"><b>共通テスト形式 模擬10問</b><small>計算4・文字式2・グラフ2・知識1・暗記1の配分。時間を計って解き、終わってから採点します</small><span class="chips" style="margin-top:8px">${[10,15,20].map(m=>`<button class="chip" data-mm="${m}" aria-pressed="${m===mockMin}">${m}分</button>`).join('')}</span><button class="big" id="mgo" style="margin-top:8px">スタート</button>${(()=>{const H=LS('phys-drill-mock',[]).filter(h=>h.s===subj).slice(-3).reverse();return H.length?`<span class="n">最近：${H.map(h=>`${h.d} ${h.sc}/${h.n}（${fmtTime(h.sec)}）`).join('　')}</span>`:''})()}</span></div>
 <h2>ドリルをえらぶ</h2><div class="grid">${Object.keys(DR).map(t=>{const qs=pool(t),s=stat(qs);
  return `<button class="card" data-go="${t}" ${qs.length?'':'disabled'}><span class="ic">${DR[t].ic}</span><span class="tx"><b>${DR[t].name}</b><small>${DR[t].desc}</small>
  <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${s.n?s.m/s.n*100:0}%"></i></span></span></button>`}).join('')}</div>
 <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button><button class="btn" id="fxb">演出：${FX.on()?'オン':'オフ'}</button></div>
 <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
 <details class="legend"><summary>表記のきまり</summary><ul><li>重力加速度は g＝9.8 m/s²。計算の答えは有効数字2桁で示します。</li><li>気体の仕事：W は気体が<b>された</b>仕事、W′ は気体が<b>した</b>仕事（W＝−W′）。</li><li>文字式の問題は、出題のたびに m→M、v→u などの文字が入れかわります。式の形で考えましょう。</li></ul></details>
 <p class="foot">本アプリは大学入試センターおよび各大学とは無関係の、非公式の学習教材です。収録した問題・解説はすべて独自に作成したものです（共通テストの形式を参考にしています）。2回続けて正解すると「習得」になり、習得した問題も、1日・3日・7日・21日たつと復習として再び出ます。計算問題は数値が毎回かわります。内容は教科書・参考書でも確認してください。</p>`;
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
 document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{subj=b.dataset.s;unit='';setLS(SKEY,subj);home()});
 document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{unit=b.dataset.u;home()});
 document.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{mockMin=+b.dataset.mm;setLS('phys-drill-mockmin',mockMin);home()});
 $('mgo').onclick=mockStart;
 backup();
 $('fxb').onclick=()=>{setLS('phys-drill-fx',FX.on()?'off':'on');home();if(FX.on())FX.pop('🎉 演出オン！')};
}
/* ===== 模擬テスト（10問・時間つき） ===== */
let mockMin=+LS('phys-drill-mockmin',15);if(![10,15,20].includes(mockMin))mockMin=15;
let mk=null;
const fmtTime=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function mockPick(){
 const pick10=[];const types=['know','fact','calc','sym','graph'];
 const base=sq().filter(q=>!unit||q.unit===unit);
 const used=new Set();
 const cnt={know:1,fact:1,calc:4,sym:2,graph:2};
 types.forEach(t=>{shuf(base.filter(q=>q.drill===t)).slice(0,cnt[t]).forEach(q=>{pick10.push(q);used.add(q.id)})});
 shuf(base.filter(q=>!used.has(q.id))).slice(0,Math.max(0,10-pick10.length)).forEach(q=>pick10.push(q));
 return shuf(pick10).slice(0,10);
}
function mockStart(){
 const qs=mockPick();if(qs.length<2)return;
 mk={qs:qs.map(q=>{const m=q.make();return {q,m,opts:shuf([m.a,...m.d]),ans:-1}}),i:0,min:mockMin,t0:Date.now(),end:Date.now()+mockMin*60000,done:false};
 clearInterval(mk.timer);mk.timer=setInterval(mtick,1000);mshow();
}
function mtick(){
 if(!mk||mk.done)return;const left=Math.max(0,Math.ceil((mk.end-Date.now())/1000));
 const el=$('mt');if(el){el.textContent='残り '+fmtTime(left);el.classList.toggle('low',left<=60)}
 if(left<=0)mfinish(true);
}
function mshow(){
 const c=mk.qs[mk.i],n=mk.qs.length;
 $('app').innerHTML=`<div class="qh"><button class="back" id="mq">◀ やめる</button><span class="mtime" id="mt"></span><span class="tag">${mk.i+1} / ${n}</span></div>
 <div class="mdots">${mk.qs.map((x,j)=>`<button class="md${j===mk.i?' cur':''}${x.ans>=0?' done':''}" data-j="${j}" aria-label="${j+1}問目">${j+1}</button>`).join('')}</div>
 <div class="qbox"><div class="qtext">${c.m.p}</div></div>
 <div class="opts">${c.opts.map((o,k)=>`<button class="opt${c.ans===k?' sel':''}" data-k="${k}">${o}</button>`).join('')}</div>
 <div class="row2"><button class="big ghost" id="mp" ${mk.i?'':'disabled'}>◀ 前へ</button>${mk.i<n-1?'<button class="big" id="mn">次へ ▶</button>':'<button class="big" id="mf">終了して採点</button>'}</div>
 ${mk.i<n-1?'<div class="row2"><button class="big ghost" id="mf2">ここで終了して採点</button></div>':''}
 <p class="sub">答えは選びなおせます。上の番号で、ほかの問題に移れます。</p>`;
 mtick();
 $('mq').onclick=()=>{if(confirm('やめると、この模擬テストの結果は保存されません。ホームに戻りますか？')){clearInterval(mk.timer);mk=null;home()}};
 document.querySelectorAll('.md').forEach(b=>b.onclick=()=>{mk.i=+b.dataset.j;mshow();window.scrollTo(0,0)});
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{c.ans=+b.dataset.k;document.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x===b));document.querySelectorAll('.md')[mk.i].classList.add('done')});
 if($('mp'))$('mp').onclick=()=>{mk.i--;mshow();window.scrollTo(0,0)};
 if($('mn'))$('mn').onclick=()=>{mk.i++;mshow();window.scrollTo(0,0)};
 const fin=()=>{const un=mk.qs.filter(x=>x.ans<0).length;if(!un||confirm(`まだ答えていない問題が ${un} 問あります。採点しますか？`))mfinish(false)};
 if($('mf'))$('mf').onclick=fin;if($('mf2'))$('mf2').onclick=fin;
}
function mfinish(timeup){
 if(!mk||mk.done)return;mk.done=true;clearInterval(mk.timer);
 const used=Math.min(mk.min*60,Math.round((Date.now()-mk.t0)/1000));const n=mk.qs.length;
 let sc=0;const byU={};
 mk.qs.forEach(x=>{const ok=x.ans>=0&&x.opts[x.ans]===x.m.a;x.ok=ok;if(ok)sc++;
  (byU[x.q.unit]=byU[x.q.unit]||{n:0,ok:0}).n++;if(ok)byU[x.q.unit].ok++;
  if(x.ans>=0){const p=P[x.q.id]||{s:0,n:0,w:0};p.n++;if(ok){p.s++;p.last='ok'}else{p.s=0;p.w++;p.last='ng'}P[x.q.id]=p}});
 setLS(KEY,P);
 const H=LS('phys-drill-mock',[]);const d=new Date();H.push({d:`${d.getMonth()+1}/${d.getDate()}`,s:subj,sc,n,sec:used});setLS('phys-drill-mock',H.slice(-20));
 const miss=mk.qs.filter(x=>!x.ok);
 $('app').innerHTML=`<h1 class="rt">模擬テスト　${sc} / ${n}</h1>
 <div class="bar lg"><i style="width:${sc/n*100}%"></i></div>
 <p class="sub"><b>${Math.round(sc*100/n)}点</b>｜所要時間 ${fmtTime(used)}（制限 ${mk.min}分）${timeup?'｜時間切れで終了しました':''}</p>
 <h2>単元ごとの結果</h2><div class="rule">${Object.entries(byU).map(([u,v])=>`<div>${u}：<b>${v.ok} / ${v.n}</b></div>`).join('')}</div>
 ${miss.length?`<h2>まちがい・未回答の問題</h2>${miss.map(x=>`<div class="miss"><div class="qtext">${x.m.p}</div><div class="fb ng"><div>${x.ans<0?'<b>未回答</b>':'あなたの答え：'+x.opts[x.ans]}<br>正解：<b>${x.m.a}</b><br>${x.m.why}</div></div></div>`).join('')}`:'<p class="sub">全問正解！すばらしい。</p>'}
 <div class="row2"><button class="big" id="again">もう一度（新しい10問）</button><button class="big ghost" id="hm">ホーム</button></div>`;
 $('again').onclick=mockStart;$('hm').onclick=()=>{mk=null;home()};window.scrollTo(0,0);
}
let run=null;
function start(t){
 const pl=pool(t);if(!pl.length)return;
 const ng=shuf(pl.filter(q=>!mastered(q.id))),due=shuf(pl.filter(q=>dueOf(q.id))),ok=shuf(pl.filter(q=>mastered(q.id)&&!dueOf(q.id)));
 run={t,qs:[...due.slice(0,3),...ng,...due.slice(3),...ok].slice(0,10),i:0,sc:0,miss:[]};show();
}
function show(){
 const q=run.qs[run.i],m=q.make();run.cur={q,m,opts:shuf([m.a,...m.d]),done:false};
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${q.unit}</span></div>
 <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
 <div class="qbox"><div class="qtext">${m.p}</div></div>
 <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
 <div class="opts" id="opts" hidden>${run.cur.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
 <div id="fb"></div>`;
 $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
 $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
 window.scrollTo(0,0);
}
let STK=0;
function cheer(ok,c){
 if(ok){STK++;
  if(STK%10===0)FX.big('🏆 '+STK+'連続正解！！ 天才！');
  else if(STK%5===0)FX.big('🎊 '+STK+'連続正解！');
  else if(STK>=7)FX.pop('🔥 '+STK+'連続！止まらない！',4);
  else if(STK>=5)FX.pop('🌟 '+STK+'連続！すごい！',3);
  else if(STK>=3)FX.pop('✨ '+STK+'連続！いいね！',2);
  else FX.pop(['🎉 正解！','🎯 ばっちり！'][STK%2],1)
 }else{const lost=STK>=3;
  FX.oops(lost?'😢 '+STK+'連続でストップ… 次はいける！':['😣 残念…','💪 次はいける！','🔥 もっと頑張れ！','🌱 ここから伸びる！'][(run.i+c.q.id.length)%4],lost);STK=0}
}
function answer(i){
 const c=run.cur;if(c.done)return;c.done=true;const q=c.q,m=c.m,ok=c.opts[i]===m.a;cheer(ok,c);
 const p=P[q.id]||{s:0,n:0,w:0};const dueBefore=dueOf(q.id);p.n++;if(ok){p.s++;p.last='ok';run.sc++;p.t=Date.now();if(p.s===2)p.r=0;else if(p.s>2&&dueBefore)p.r=Math.min((p.r||0)+1,3)}else{p.s=0;p.w++;p.last='ng';run.miss.push({q,m})}P[q.id]=p;setLS(KEY,P);
 document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===m.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
 $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b><div>${ok?'':'正解：<b>'+m.a+'</b><br>'}${m.why}</div></div>
 <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
 $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
 $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function result(){
 const n=run.qs.length,s=run.sc,w=pool('wrong').length;
 $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1>
 <div class="bar lg"><i style="width:${s/n*100}%"></i></div>
 <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
 ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(({m})=>`<div class="miss"><div class="qtext">${m.p}</div><div class="fb ng"><div>正解：<b>${m.a}</b><br>${m.why}</div></div></div>`).join('')}`:''}
 <p class="sub" id="pend">${w?`復習待ち：あと${w}問`:'復習待ち：なし'}</p>
 <div class="row2">${run.t==='wrong'&&!w?'':`<button class="big" id="again">${run.t==='wrong'?'もう一度（次の復習へ）':'もう10問'}</button>`}<button class="big ghost" id="hm">ホーム</button></div>`;
 if($('again'))$('again').onclick=()=>start(run.t);$('hm').onclick=home;
 if(s===n&&n>=5)setTimeout(()=>FX.big('🎊 全問正解！おめでとう！'),250);
 window.scrollTo(0,0);
}
function backup(){
 const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
 const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))));
 let mode='';
 const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
  if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:'phys-drill',v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする';}
  else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む';}};
 $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
 $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(KEY,P);home()}};
 $('bkok').onclick=async()=>{
  if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
  let o;try{o=b64d($('bkt').value);if(o.app!=='phys-drill'||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
  let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}setLS(KEY,P);$('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';
  setTimeout(home,900)};
}
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('svg.gr');if(g)g.classList.toggle('zoom')});
{const seen=new Set(),dup=[];Q.forEach(q=>{if(seen.has(q.id))dup.push(q.id);seen.add(q.id)});if(dup.length)console.error('問題IDが重複しています',dup)}
home();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
