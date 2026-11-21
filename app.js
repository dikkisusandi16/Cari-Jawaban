/* CARI JAWABAN ALFA - script pencarian.
   Butuh bank.js (data soal) dimuat lebih dulu. Dipakai oleh index.html. */
const D=window.BANK||{S:[],B:[]},S=D.S,B=D.B;if(!B.length)document.addEventListener('DOMContentLoaded',()=>{document.getElementById('out').innerHTML='<div class="empty">⚠️ File bank.js tidak ditemukan. Taruh bank.js satu folder dengan index.html.</div>'});
const $=id=>document.getElementById(id);
const N=s=>String(s).toLowerCase().replace(/_/g,'').replace(/[\u2026]/g,' ').replace(/[^a-z0-9\u00c0-\uffff]+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const canon=s=>{const n=N(s);if(['benar','true','ya','betul'].includes(n))return'T';if(['salah','false','tidak'].includes(n))return'F';return null};
const L5='ABCDEFGH';
function parseBlock(txt){let lines=txt.replace(/Question\s*\d+\s*(Select one:?)?/gi,' ').replace(/Select one:?/gi,' ').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
let stem=[],opts=[],cur=-1;
for(const ln of lines){const m=ln.match(/^\(?([A-Ha-h])[\.\)]\s*(.*)$/);
if(m&&m[1].toUpperCase()===L5[opts.length]&&(opts.length>0||m[1].toUpperCase()==='A')){opts.push(m[2]);cur=opts.length-1}
else if(cur>=0)opts[cur]+=' '+ln;else stem.push(ln)}
let s=stem.join(' ').trim();
if(!opts.length){const m=s.match(/^([\s\S]*?)\s*:\s+([^]+;[^]+)$/);if(m){const o=m[2].split(';').map(x=>x.trim()).filter(Boolean);if(o.length>=2){s=m[1].trim();opts=o}}}
return{stem:s,opts}}
function parseAll(t){const parts=t.split(/^\s*(?:SOAL|NO|NOMOR)\s*\.?\s*(\d+)\s*[:.)]?\s*$/im);
if(parts.length<3)return[{n:1,...parseBlock(t)}];const r=[];for(let i=1;i<parts.length;i+=2)r.push({n:+parts[i],...parseBlock(parts[i+1]||'')});return r.filter(x=>x.stem)}
const exact=new Map(),inv=new Map(),toks=[];
B.forEach((e,i)=>{const k=N(e[0]);(exact.get(k)||exact.set(k,[]).get(k)).push(i);const t=new Set(k.split(' ').filter(w=>w.length>2));toks.push(t);t.forEach(w=>(inv.get(w)||inv.set(w,[]).get(w)).push(i))});
$('st').innerHTML=`<b>📚 ${B.length.toLocaleString('id')} soal unik</b><b>🗂️ ${S.length} sumber</b><b>🤓 anti halu</b>`;
const optKey=o=>o.map(N).sort().join('|');
function fuzzy(p){const q=new Set(N(p.stem).split(' ').filter(w=>w.length>2));if(!q.size)return[];const sc=new Map();
q.forEach(w=>{const l=inv.get(w);if(!l)return;const idf=Math.log(1+B.length/l.length);l.forEach(i=>sc.set(i,(sc.get(i)||0)+idf))});
const r=[...sc.entries()].sort((a,b)=>b[1]-a[1]).slice(0,150).map(([i])=>{const t=toks[i];let c=0;q.forEach(w=>t.has(w)&&c++);let d=2*c/(q.size+t.size);
if(p.opts.length&&B[i][1].length){const a=new Set(B[i][1].map(N));d=d*.8+.2*p.opts.filter(x=>a.has(N(x))).length/Math.max(p.opts.length,B[i][1].length)}return[i,d]});
return r.sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>=.7).slice(0,3)}
function solve(p){let cands,kind,pct=100;const ex=exact.get(N(p.stem));
if(ex){cands=ex;kind='exact'}else{const f=fuzzy(p);if(!f.length)return{nf:1};cands=f.map(x=>x[0]);kind='fuzzy';pct=Math.round(f[0][1]*100)}
const ok=optKey(p.opts),same=cands.some(i=>optKey(B[i][1])===ok);
if(!p.opts.length){const g={};cands.forEach(i=>B[i][2].forEach(([t,s])=>{const c=canon(t)||N(t);g[c]=g[c]||{t:canon(t)==='T'?'Benar':canon(t)==='F'?'Salah':t,n:0};g[c].n+=s.length}));
const l=Object.values(g).sort((a,b)=>b.n-a.n);return{kind,pct,tf:l[0].t,alt:l.slice(1).map(x=>x.t),conf:l.length>1,sure:l.length===1&&kind==='exact'}}
const score=o=>{let s=0,pre=0;const no=N(o);cands.forEach(i=>{const w=optKey(B[i][1])===ok?3:1;B[i][2].forEach(([t,src])=>{const nt=N(t);if(nt===no)s+=w*src.length;else if(nt.length>=4&&no.startsWith(nt))pre+=w*src.length*.5})});return s||pre*.01};
const sc=p.opts.map(score);const mx=Math.max(...sc);
if(mx<=0){const bank=B[cands[0]][2].map(a=>a[0]).join(' / ');return{kind,pct,miss:bank}}
const top=sc.map((s,i)=>[s,i]).filter(x=>x[0]===mx).map(x=>x[1]);const alt=sc.map((s,i)=>[s,i]).filter(x=>x[0]>0&&x[0]<mx).map(x=>x[1]);
return{kind,pct,top,alt,conf:top.length>1||alt.length>0,sure:kind==='exact'&&same&&!top.length>1&&!alt.length&&top.length===1,opts:p.opts}}
let res=[];
function run(){const t=$('q').value.trim();if(!t){$('out').innerHTML='<div class="empty">📋 Kosong melompong kayak dompet akhir bulan 💸 Tempel soalnya dulu, bro!</div>';return}
const ps=parseAll(t);res=ps.map(p=>({p,r:solve(p)}));
const c={ex:0,fz:0,gone:0,cf:0};
res.forEach(({r})=>{if(r.nf||r.miss!==undefined)c.gone++;else{r.kind==='exact'?c.ex++:c.fz++;if(r.conf)c.cf++}});
const key=res.map(({p,r})=>{const a=r.nf||r.miss!==undefined?'?':r.tf?r.tf:L5[r.top[0]]+(r.top.length>1?'/'+r.top.slice(1).map(i=>L5[i]).join('/'):'');return[p.n,a]});
const msg=c.gone===0?'🎉 Semua ketemu! Gak usah belajar, tinggal salin 😎🔥':`😭 ${c.gone} soal ngilang entah ke mana. Kalau ada syukur, kalau gak ada ya mau gimana lagi, ikhlasin aja 🕊️`;
let h=`<div class="score"><div class="sc ok"><b>🎯 ${c.ex}</b><span>PERSIS SAMA 🔥</span></div><div class="sc wa"><b>🧐 ${c.fz}</b><span>KEMBARAN 👯</span></div><div class="sc no"><b>🤷 ${c.gone}</b><span>KABUR 🏃</span></div><div class="sc cf"><b>⚠️ ${c.cf}</b><span>BERANTEM 🥊</span></div></div><div class="note">📊 ${res.length} soal diinterogasi: <b>${c.ex}</b> ngaku persis ada di bank, <b>${c.gone}</b> kabur.<br>${msg}</div>`;
h+='<div class="key">'+key.map(k=>`<span>${k[0]}. ${esc(k[1])}</span>`).join('')+'</div>';
h+=res.map(({p,r})=>{const head=`<div class="no1">📝 SOAL ${p.n}</div><div class="q">${esc(p.stem)}</div>`;
if(r.nf)return`<div class="card res no">${head}<div class="it"><div class="lt x">🤷</div><div><div class="at">Soal ini kabur, gak ada di bank 🏃💨</div><div class="meta">Ikhlasin aja 🕊️ atau kirim ulang kalimat soalnya yang lengkap, siapa tau jodoh.</div></div></div></div>`;
const tag=r.kind==='exact'?'<span class="badge ok">🎯 persis 100%, mantap jiwa 🔥</span>':`<span class="badge wa">🧐 mirip ${r.pct}%, kembaran tapi bukan, cek lagi ya</span>`;
const cf=r.conf?' <span class="badge wa">⚠️ konflik</span>':'';
if(r.tf)return`<div class="card res ${r.conf?'wa':'ok'}">${head}<div class="it"><div class="lt ${r.conf?'w':''}">${r.tf==='Benar'?'✅':r.tf==='Salah'?'❌':'•'}</div><div><div class="at">${esc(r.tf)}</div>${tag}${cf}${r.conf?'<div class="meta">Versi lain di bank: '+esc(r.alt.join(', '))+'</div>':''}</div></div></div>`;
if(r.miss!==undefined)return`<div class="card res wa">${head}<div class="it"><div class="lt w">🤔</div><div><div class="at">Soalnya ada, tapi jawabannya gak nyambung sama pilihanmu, kayak chat dibalas “oke” 🙃</div><div class="meta">Jawaban di bank: ${esc(r.miss)}</div>${tag}</div></div></div>`;
const L=r.top.map(j=>L5[j]).join(' / ');
return`<div class="card res ${r.conf?'wa':'ok'}">${head}<div class="it"><div class="lt ${r.conf?'w':''}">${L}</div><div><div class="at">✅ ${r.top.map(j=>esc(r.opts[j])).join('  atau  ')}</div>${tag}${cf}${r.alt.length?'<div class="meta">Versi lain di bank: '+r.alt.map(j=>L5[j]+'. '+esc(r.opts[j])).join('; ')+'</div>':''}</div></div></div>`}).join('');
$('out').innerHTML=h;$('out').scrollIntoView({behavior:'smooth',block:'start'})}
$('go').onclick=run;$('clr').onclick=()=>{$('q').value='';$('out').innerHTML='';res=[]};
$('cp').onclick=async()=>{const t=[...document.querySelectorAll('.key span')].map(x=>x.textContent).join('\n');try{await navigator.clipboard.writeText(t);$('cp').textContent='✅ Tersalin'}catch(e){$('cp').textContent='😬 Gagal'}setTimeout(()=>$('cp').textContent='📑 Salin Kunci',1500)};

/* ===== Cari pakai kata kunci ===== */
let HS=null,HA=null,kwList=[],kwShown=0,kwTokens=[];
function kwBuild(){if(HS)return;HS=B.map(e=>N(e[0]));HA=B.map((e,i)=>N(e[0]+' '+e[1].join(' ')+' '+e[2].map(a=>a[0]).join(' ')))}
function kwSearch(q){kwBuild();const tk=N(q).split(' ').filter(w=>w.length>=2);if(!tk.length)return{tk,list:[]};const r=[];
for(let i=0;i<B.length;i++){const h=HA[i];let ok=true;for(const t of tk)if(!h.includes(t)){ok=false;break}if(!ok)continue;
let s=0;for(const t of tk)if(HS[i].includes(t))s+=3;else s+=1;r.push([i,s-HS[i].length/1000])}
r.sort((a,b)=>b[1]-a[1]);return{tk,list:r.map(x=>x[0])}}
function hl(s,tk){if(!tk.length)return esc(s);const re=new RegExp('('+tk.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');return s.split(re).map((p,i)=>i%2?'<mark>'+esc(p)+'</mark>':esc(p)).join('')}
function ansOf(e){const g=[];e[2].forEach(([t,src])=>{const c=canon(t)||N(t);const f=g.find(x=>x.c===c);if(f)f.n+=src.length;else g.push({c,t:canon(t)==='T'?'Benar':canon(t)==='F'?'Salah':t,n:src.length})});return g.sort((a,b)=>b.n-a.n)}
function kwCard(i,tk){const e=B[i],g=ansOf(e),top=g[0],nt=N(top.t);
let h='<div class="card res '+(g.length>1?'wa':'ok')+'"><div class="at" style="font-size:15px">'+hl(e[0],tk)+'</div>';
if(e[1].length)h+='<ul class="opts">'+e[1].map(o=>{const no=N(o);const hit=no===nt||(nt.length>=4&&no.startsWith(nt));return'<li class="'+(hit?'hit':'')+'">'+hl(o,tk)+'</li>'}).join('')+'</ul>';
h+='<div class="ans">✅ Jawaban: '+hl(top.t,tk)+'</div>';
g.slice(1).forEach(x=>h+='<div class="ans alt">⚠️ Versi lain: '+esc(x.t)+'</div>');
return h+'</div>'}
function kwRender(more){const box=$('kwout');if(!more){const r=kwSearch($('kwq').value);kwList=r.list;kwTokens=r.tk;kwShown=0;box.innerHTML='';
if(!r.tk.length){box.innerHTML='<div class="empty">🗝️ Ketik kata kunci, misal: <b>kapasitas tumpuk</b></div>';return}
if(!kwList.length){box.innerHTML='<div class="empty">🤷 Gak ada yang cocok. Coba kata yang lebih pendek.</div>';return}
box.insertAdjacentHTML('beforeend','<div class="note" id="kwn"></div><div id="kwl"></div><div class="row" id="kwm"></div>')}
const next=kwList.slice(kwShown,kwShown+30);$('kwl').insertAdjacentHTML('beforeend',next.map(i=>kwCard(i,kwTokens)).join(''));kwShown+=next.length;
$('kwn').innerHTML='🗝️ <b>'+kwList.length.toLocaleString('id')+'</b> soal cocok, tampil '+kwShown;
$('kwm').innerHTML=kwShown<kwList.length?'<button class="btn g" id="kwmore">➕ Tampilkan 30 lagi</button>':'';
const mb=$('kwmore');if(mb)mb.onclick=()=>kwRender(true)}
let kwT=null;
$('kwq').oninput=()=>{clearTimeout(kwT);kwT=setTimeout(()=>kwRender(false),250)};
$('kwgo').onclick=()=>kwRender(false);
$('kwclr').onclick=()=>{$('kwq').value='';kwRender(false)};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));$('cek').hidden=b.dataset.t!=='cek';$('kw').hidden=b.dataset.t!=='kw';$('lat').hidden=b.dataset.t!=='lat';if(b.dataset.t==='lat')latInit()});

/* ===== Latihan soal + login (data tersimpan di HP ini) ===== */
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const mem={users:{},cur:null};
const U=()=>LS.get('cja_users')||mem.users;
function saveU(u){mem.users=u;LS.set('cja_users',u)}
function curUser(){return LS.get('cja_cur')||mem.cur}
function setCur(n){mem.cur=n;if(n)LS.set('cja_cur',n);else{try{localStorage.removeItem('cja_cur')}catch(e){}}}
async function hashPin(n,p){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('cja|'+n+'|'+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of 'cja|'+n+'|'+p)h=((h<<5)+h+c.charCodeAt(0))>>>0;return'x'+h}}
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let POOL=null,sess=null;
function catOf(e){const s=S[e[2][0][1][0]]||'Lainnya';return s.replace(/^(BERSIH|VS|SEMUA)\//,'').replace(/(_\d+)+$/,'').replace(/_/g,' ').trim()||'Lainnya'}
function buildPool(){if(POOL)return POOL;POOL=[];B.forEach((e,i)=>{const g=ansOf(e);if(g.length!==1)return;const a=g[0],cat=catOf(e);
if(e[1].length>=2){const na=N(a.t);let ix=e[1].findIndex(o=>N(o)===na);if(ix<0&&na.length>=4){const m=e[1].map((o,j)=>[j,N(o)]).filter(x=>x[1].startsWith(na));if(m.length===1)ix=m[0][0]}if(ix<0)return;POOL.push({i,cat,opts:e[1],ans:ix,key:N(e[0])})}
else{const c=canon(a.t);if(c)POOL.push({i,cat,opts:['Benar','Salah'],ans:c==='T'?0:1,key:N(e[0]),tf:1})}});return POOL}
function latInit(){const u=U()[curUser()];if(u)renderHome();else renderLogin()}
function renderLogin(msg){$('lat').innerHTML=`<div class="card"><div class="at" style="font-size:17px">🔐 Login dulu, bro</div><div class="meta" style="margin-bottom:10px">Latihan soal butuh akun supaya skor dan soal yang salah tersimpan di HP ini.</div><label>👤 Nama</label><input id="ln" autocomplete="username" maxlength="20" placeholder="nama kamu"><div style="height:10px"></div><label>🔑 Kata sandi (min. 4 karakter)</label><input id="lp" type="password" autocomplete="current-password" maxlength="30"><div class="row"><button class="btn" id="lin">🔑 Masuk</button><button class="btn g" id="lreg">📝 Daftar</button></div><div class="meta" id="lmsg" style="margin-top:8px">${msg||''}</div></div>`;
$('lin').onclick=()=>doAuth(false);$('lreg').onclick=()=>doAuth(true)}
async function doAuth(reg){const n=$('ln').value.trim(),p=$('lp').value,m=$('lmsg');if(n.length<2){m.textContent='⚠️ Nama minimal 2 huruf.';return}if(p.length<4){m.textContent='⚠️ Kata sandi minimal 4 karakter.';return}
const us=U(),k=n.toLowerCase(),h=await hashPin(k,p);
if(reg){if(us[k]){m.textContent='⚠️ Nama itu sudah dipakai. Coba Masuk, atau pakai nama lain.';return}us[k]={name:n,h,hist:[],wrong:[],tot:0,ok:0};saveU(us)}
else if(!us[k]||us[k].h!==h){m.textContent='❌ Nama atau kata sandi salah.';return}
setCur(k);renderHome()}
function renderHome(msg){const u=U()[curUser()];if(!u){renderLogin();return}buildPool();
const cats={};POOL.forEach(q=>cats[q.cat]=(cats[q.cat]||0)+1);const cl=Object.entries(cats).filter(x=>x[1]>=10).sort((a,b)=>b[1]-a[1]);
const acc=u.tot?Math.round(100*u.ok/u.tot):0,wk=new Set(POOL.map(q=>q.key)),wr=u.wrong.filter(k=>wk.has(k)).length;
const hist=u.hist.slice(0,5).map(x=>`<div class="cand"><b>${new Date(x.t).toLocaleDateString('id-ID',{day:'numeric',month:'short'})}</b> · ${esc(x.cat)} · ${x.ok}/${x.n} <small>(${Math.round(100*x.ok/x.n)}%)</small></div>`).join('');
$('lat').innerHTML=`<div class="card"><div class="at" style="font-size:17px">👋 Halo, ${esc(u.name)}!</div><div class="score" style="margin:10px 0 0"><div class="sc"><b>${u.hist.length}</b><span>SESI 📚</span></div><div class="sc ok"><b>${u.ok}</b><span>BENAR ✅</span></div><div class="sc no"><b>${u.tot-u.ok}</b><span>SALAH ❌</span></div><div class="sc cf"><b>${acc}%</b><span>AKURASI 🎯</span></div></div></div>
<div class="card"><label>📂 Kategori</label><select id="lc"><option value="">🌐 Semua kategori (${POOL.length})</option>${cl.map(x=>`<option value="${esc(x[0])}">${esc(x[0])} (${x[1]})</option>`).join('')}</select><div style="height:10px"></div><label>🔢 Jumlah soal</label><select id="lj"><option>10</option><option selected>20</option><option>30</option><option>50</option></select>
<div class="row"><button class="btn" id="lst">🚀 Mulai Latihan</button><button class="btn g" id="lwr" ${wr?'':'disabled'}>🔁 Ulang yang salah (${wr})</button></div><div class="meta" style="margin-top:8px">${msg||''}</div></div>
${hist?'<div class="card"><label>🕒 Riwayat terakhir</label>'+hist+'</div>':''}<div class="row"><button class="btn g" id="lout">🚪 Keluar</button></div>`;
$('lst').onclick=()=>startSess($('lc').value,+$('lj').value,false);$('lwr').onclick=()=>startSess('',+$('lj').value,true);$('lout').onclick=()=>{setCur(null);renderLogin()}}
function startSess(cat,n,wo){const u=U()[curUser()];let pl=POOL.filter(q=>!cat||q.cat===cat);if(wo){const w=new Set(u.wrong);pl=POOL.filter(q=>w.has(q.key))}
pl=shuf(pl).slice(0,n);if(!pl.length){renderHome('🤷 Belum ada soal di situ.');return}
sess={q:pl.map(q=>({...q,ord:q.tf?q.opts.map((_,i)=>i):shuf(q.opts.map((_,i)=>i))})),i:0,ok:0,wrong:[],right:[],cat:wo?'Soal yang salah':(cat||'Semua kategori'),done:0};renderQ()}
function renderQ(){const s=sess,q=s.q[s.i],e=B[q.i],pct=Math.round(100*s.i/s.q.length);
$('lat').innerHTML=`<div class="card"><div class="meta" style="display:flex;justify-content:space-between"><span>📝 Soal ${s.i+1}/${s.q.length}</span><span>✅ ${s.ok} · ❌ ${s.wrong.length}</span></div><div class="bar"><i style="width:${pct}%"></i></div><div class="at" style="font-size:16px;margin:12px 0">${esc(e[0])}</div><div>${q.ord.map((j,k)=>`<button class="opt" data-j="${j}"><b>${L5[k]}.</b> ${esc(q.opts[j])}</button>`).join('')}</div><div id="lf"></div></div>`;
$('lat').querySelectorAll('.opt').forEach(b=>b.onclick=()=>pick(+b.dataset.j))}
function pick(j){const s=sess,q=s.q[s.i];if(s.done)return;s.done=1;const ok=j===q.ans;
$('lat').querySelectorAll('.opt').forEach(b=>{const x=+b.dataset.j;b.disabled=true;if(x===q.ans)b.classList.add('good');else if(x===j)b.classList.add('bad')});
if(ok){s.ok++;s.right.push(q.key)}else s.wrong.push(q);
const OK=['Mantap! 🔥','Benar bro 😎','Gaskeun, bener! 🚀','Otak encer 🧠✨'],NO=['Yah salah 😅','Hampir… tapi bukan 🙃','Aduh, ikhlasin aja 🕊️','Salah, tapi gapapa 🤗'],r=a=>a[Math.floor(Math.random()*a.length)];
$('lf').innerHTML=`<div class="note">${ok?r(OK):r(NO)+'<br>✅ Jawaban benar: <b>'+esc(q.opts[q.ans])+'</b>'}</div><div class="row"><button class="btn" id="lnx">${s.i+1<s.q.length?'Lanjut ➡️':'🏁 Selesai'}</button></div>`;
$('lnx').onclick=()=>{s.i++;s.done=0;s.i<s.q.length?renderQ():finish()}}
function finish(){const s=sess,us=U(),u=us[curUser()],n=s.q.length,pc=Math.round(100*s.ok/n);
u.tot+=n;u.ok+=s.ok;u.hist.unshift({t:Date.now(),cat:s.cat,n,ok:s.ok});u.hist=u.hist.slice(0,20);
const w=new Set(u.wrong);s.right.forEach(k=>w.delete(k));s.wrong.forEach(q=>w.add(q.key));u.wrong=[...w].slice(-300);saveU(us);
const cm=pc>=90?'🏆 Sakti! Siap ujian!':pc>=70?'😎 Mantap, dikit lagi!':pc>=50?'🙂 Lumayan, belajar lagi ya':'😭 Waduh… ikhlasin, lanjut belajar 📚';
$('lat').innerHTML=`<div class="card"><div style="text-align:center"><div style="font-family:Bungee,system-ui;font-size:44px">${pc}%</div><div class="at">${cm}</div><div class="meta">Benar ${s.ok} dari ${n}</div></div></div>`+(s.wrong.length?`<div class="card"><label>❌ Yang salah (cek jawaban benarnya)</label>`+s.wrong.map(q=>`<div class="cand"><div class="at" style="font-size:14px">${esc(B[q.i][0])}</div><div class="ans">✅ ${esc(q.opts[q.ans])}</div></div>`).join('')+'</div>':'')+`<div class="row"><button class="btn" id="lag">🔁 Latihan lagi</button></div>`;
$('lag').onclick=()=>renderHome()}
