/* CARI JAWABAN ALFA - pembantu di halaman latihan.
   Menampilkan jawaban dari bank soal di bawah tiap soal. TIDAK mengeklik / mengisi jawaban,
   kamu tetap memilih sendiri. Dimuat lewat bookmark (lihat petunjuk). Butuh bank.js di folder yang sama. */
(function(){
var cs=document.currentScript,BASE=cs&&cs.src?cs.src.replace(/[^\/]*$/,''):'';
function boot(){
var B=window.BANK.B,S=window.BANK.S;
var N=function(s){return String(s).toLowerCase().replace(/_/g,'').replace(/\u2026/g,' ').replace(/[^a-z0-9\u00c0-\uffff]+/g,' ').trim()};
var canon=function(s){var n=N(s);return['benar','true','ya','betul'].indexOf(n)>=0?'T':['salah','false','tidak'].indexOf(n)>=0?'F':null};
var optKey=function(o){return o.map(N).sort().join('|')};
if(!window.__cjaIdx){var exact=new Map(),inv=new Map(),toks=[];
B.forEach(function(e,i){var k=N(e[0]);(exact.get(k)||exact.set(k,[]).get(k)).push(i);var t=new Set(k.split(' ').filter(function(w){return w.length>2}));toks.push(t);t.forEach(function(w){(inv.get(w)||inv.set(w,[]).get(w)).push(i)})});
window.__cjaIdx={exact:exact,inv:inv,toks:toks}}
var X=window.__cjaIdx;
function fuzzy(p){var q=new Set(N(p.stem).split(' ').filter(function(w){return w.length>2}));if(!q.size)return[];var sc=new Map();
q.forEach(function(w){var l=X.inv.get(w);if(!l)return;var idf=Math.log(1+B.length/l.length);l.forEach(function(i){sc.set(i,(sc.get(i)||0)+idf)})});
var r=Array.from(sc.entries()).sort(function(a,b){return b[1]-a[1]}).slice(0,150).map(function(x){var i=x[0],t=X.toks[i],c=0;q.forEach(function(w){if(t.has(w))c++});var d=2*c/(q.size+t.size);
if(p.opts.length&&B[i][1].length){var a=new Set(B[i][1].map(N));d=d*.8+.2*p.opts.filter(function(o){return a.has(N(o))}).length/Math.max(p.opts.length,B[i][1].length)}return[i,d]});
return r.sort(function(a,b){return b[1]-a[1]}).filter(function(x){return x[1]>=.7}).slice(0,3)}
function solve(p){var cands,kind,pct=100,ex=X.exact.get(N(p.stem));
if(ex){cands=ex;kind='exact'}else{var f=fuzzy(p);if(!f.length)return{nf:1};cands=f.map(function(x){return x[0]});kind='fuzzy';pct=Math.round(f[0][1]*100)}
var ok=optKey(p.opts);
if(!p.opts.length){var g={};cands.forEach(function(i){B[i][2].forEach(function(a){var c=canon(a[0])||N(a[0]);g[c]=g[c]||{t:canon(a[0])==='T'?'Benar':canon(a[0])==='F'?'Salah':a[0],n:0};g[c].n+=a[1].length})});
var l=Object.values(g).sort(function(a,b){return b.n-a.n});return{kind:kind,pct:pct,txt:l[0].t,conf:l.length>1}}
function match(o,t){var a=N(o),b=N(t);if(a===b)return 1;var c1=canon(o);if(c1&&c1===canon(t))return 1;return 0}
var sc=p.opts.map(function(o){var s=0,pre=0,no=N(o);cands.forEach(function(i){var w=optKey(B[i][1])===ok?3:1;B[i][2].forEach(function(a){if(match(o,a[0]))s+=w*a[1].length;else{var nt=N(a[0]);if(nt.length>=4&&no.indexOf(nt)===0)pre+=w*a[1].length*.5}})});return s||pre*.01});
var mx=Math.max.apply(null,sc);if(mx<=0)return{kind:kind,pct:pct,miss:1};
var top=[],alt=[];sc.forEach(function(s,i){if(s===mx)top.push(i);else if(s>0)alt.push(i)});return{kind:kind,pct:pct,top:top,alt:alt,conf:top.length>1||alt.length>0}}
window.__cja={solve:solve};
var L='ABCDEFGH';
function optText(el){var lab=el.querySelector('.flex-fill')||el.querySelector('label')||el;var c=lab.cloneNode(true);var n=c.querySelector('.answernumber');if(n)n.remove();return c.textContent.replace(/^\s*[a-hA-H][\.\)]\s*/,'').replace(/\s+/g,' ').trim()}
var qs=document.querySelectorAll('.que'),done=0,miss=0;
qs.forEach(function(q){var old=q.querySelector('.cja-box');if(old)old.remove();
var qt=q.querySelector('.qtext');if(!qt)return;var stem=qt.textContent.replace(/Pilih salah satu:?|Select one:?|Pilih satu atau lebih:?|Select one or more:?/gi,' ').replace(/\s+/g,' ').trim();
var ans=q.querySelectorAll('.answer > div');var opts=Array.prototype.map.call(ans,optText).filter(Boolean);
var r=solve({stem:stem,opts:opts});var box=document.createElement('div');box.className='cja-box';
var base='margin:10px 0;padding:10px 12px;border-radius:10px;font:600 14px/1.4 system-ui,sans-serif;';var h;
if(r.nf){box.style.cssText=base+'background:#fee2e2;color:#991b1b;border:1px solid #dc2626';h='🤷 Gak ada di bank soal. Mau gimana lagi 😅';miss++}
else if(r.miss){box.style.cssText=base+'background:#fef3c7;color:#92400e;border:1px solid #d97706';h='🤔 Soalnya ada, tapi jawaban bank gak cocok sama pilihan di sini'}
else{var tag=r.kind==='exact'?'🎯 persis':'🧐 mirip '+r.pct+'% (cek lagi)';
box.style.cssText=base+(r.conf||r.kind!=='exact'?'background:#fef3c7;color:#92400e;border:1px solid #d97706':'background:#d1fae5;color:#065f46;border:1px solid #059669');
if(r.txt!==undefined)h='✅ '+r.txt+' · '+tag+(r.conf?' · ⚠️ konflik':'');
else{h='✅ '+r.top.map(function(j){return L[j]+'. '+opts[j]}).join(' atau ')+' · '+tag+(r.conf?' · ⚠️ konflik':'')+(r.alt.length?'<br><span style="font-weight:500">Versi lain: '+r.alt.map(function(j){return L[j]+'. '+opts[j]}).join('; ')+'</span>':'')}}
box.innerHTML=h;qt.parentNode.insertBefore(box,qt.nextSibling);done++});
if(!qs.length)alert('Tidak ada soal terbaca di halaman ini. Buka halaman latihan yang menampilkan soal, lalu jalankan lagi.');
else console.log('CARI JAWABAN ALFA: '+done+' soal, '+miss+' tidak ada di bank')}
if(window.BANK)boot();else{var s=document.createElement('script');s.src=BASE+'bank.js';s.onload=boot;s.onerror=function(){alert('bank.js gagal dimuat. Cek alamat hosting.')};document.head.appendChild(s)}
})();
