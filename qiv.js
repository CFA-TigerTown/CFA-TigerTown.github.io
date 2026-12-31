/* ===== QIV results (EcoSure TrueView) in Reports > QIV =====
   Synced with the Sync to Portal bookmark on the Restaurant QIV Results report (admin and directors). Managers can view.
   The results are kept by the script, not in the public repo. */
(function(){
var TV='https://analytics-bi.trueview.ecosure.com',LINK=TV+'/#/cid/b6064a26-a045-4a7f-927b-52ade97899e4/rpt/20d2ed76-e60b-4b7a-866a-7c1313a216fa',K='tt_qiv_v1';
var S={d:null,at:0,busy:false,err:'',msg:'',pend:null,open:null};
try{var c=JSON.parse(localStorage.getItem(K)||'null');if(c)S.d=c}catch(e){}
var _clr=window.trClear;window.trClear=function(){if(_clr)_clr();S.d=null;S.at=0;try{localStorage.removeItem(K)}catch(e){}};
function H(s){return esc(s)}
function lv(){return window.LV?LV():0}
function call(b){return api('POST',{tp:b}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||'Something went wrong.');if(r.qiv){S.d=r.qiv;S.at=Date.now();try{localStorage.setItem(K,JSON.stringify(r.qiv))}catch(e){}}return r})}
function load(){if(S.busy)return;S.busy=true;S.err='';render();call({op:'qivget'}).then(function(){S.busy=false;render()},function(e){S.busy=false;S.at=Date.now();S.err=e.message;render()})}
function day(s){var t=new Date(s+'T12:00:00');return isNaN(t)?s:t.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function qn(q){var m=String(q).match(/(\d{4})\.?\s*(Q\d)/);return m?m[2]+' '+m[1]:q}
window.qivShow=function(){if(lv()<2)return;if(S.pend)return send();render();if(!S.busy&&Date.now()-S.at>60000)load()};
function render(){var box=$('qivrep');if(!box)return;var V=(S.d&&S.d.visits)||[],h='';
  if(S.msg)h+='<p class="small" style="color:var(--ok);margin:0 0 8px"><b>'+H(S.msg)+'</b></p>';
  if(S.err)h+='<p class="small" style="color:var(--bad);margin:0 0 8px">'+H(S.err)+'</p>';
  if(!V.length)h+='<p class="small">'+(S.busy?'Loading QIV results…':'No QIV results synced yet.')+'</p>';
  else{h+='<div class="cemgrid">'+V.slice(0,8).map(function(v){return'<div class="cemt"><b>'+H(qn(v.q))+'</b><div class="v">'+H(v.score||'–')+'</div><small>'+H(day(v.date))+'</small><small class="'+(v.miss.length?'dn':'up')+'">'+v.miss.length+' missed</small></div>'}).join('')+'</div>';
    var rp={};V.forEach(function(v){v.miss.forEach(function(m){var x=rp[m.code]=rp[m.code]||{code:m.code,name:m.name,in:[]};x.in.push(qn(v.q))})});
    var R=Object.keys(rp).map(function(k){return rp[k]}).filter(function(x){return x.in.length>1}).sort(function(a,b){return b.in.length-a.in.length});
    if(R.length)h+='<h4 class="repgrp">Missed on more than one visit</h4>'+R.slice(0,15).map(function(x){return'<div class="opsf"><div><b>'+H(x.code)+'</b> '+H(x.name)+'</div><div class="small">'+x.in.length+' visits: '+H(x.in.join(', '))+'</div></div>'}).join('');
    h+='<h4 class="repgrp">Each visit</h4><div class="opslist">'+V.map(row).join('')+'</div>'+
      '<p class="small" style="margin:8px 0 0">Synced '+H(new Date(S.d.at).toLocaleString([], {month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}))+(S.d.by?' by '+H(S.d.by):'')+'.</p>'}
  if(lv()>=3)h+='<details class="opssync"><summary>Sync QIV results</summary><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open <a href="'+LINK+'" target="_blank" rel="noopener">Restaurant QIV Results in TrueView</a>, signed in, and wait for the report to load.</li><li>Tap your <b>Sync to Portal</b> bookmark. It reads each visit, which takes about half a minute per visit. Keep that tab on screen.</li><li>Tap <b>Send to Portal</b>.</li></ol></details>';
  box.innerHTML=h;
  box.querySelectorAll('[data-qiv]').forEach(function(b){b.onclick=function(){S.open=S.open===b.dataset.qiv?null:b.dataset.qiv;render()}})}
function row(v){var on=S.open===v.id,h='<div class="opsrow'+(on?' on':'')+'"><button class="opshead" data-qiv="'+H(v.id)+'"><span><b>'+H(qn(v.q))+' · '+H(day(v.date))+'</b><small>Score '+H(v.score||'–')+' · '+v.miss.length+' standard'+(v.miss.length===1?'':'s')+' missed</small></span><span class="opsnc '+(v.miss.length?'':'ok')+'">'+v.miss.length+'</span></button>';
  if(on){var low=(v.tps||[]).filter(function(t){return parseFloat(t[1])<100}).sort(function(a,b){return parseFloat(a[1])-parseFloat(b[1])}),g={};
    v.miss.forEach(function(m){var k=(m.tp||'').split(' · ')[0]||'Other';(g[k]=g[k]||[]).push(m)});
    h+='<div class="opsbody">'+(low.length?'<div class="opscats">'+low.map(function(t){return'<span class="bad">'+H(t[0])+': '+H(t[1])+'</span>'}).join('')+'</div>':'')+
      (v.miss.length?Object.keys(g).map(function(k){return'<h5>'+H(k)+'</h5>'+g[k].map(function(m){return'<div class="opsf"><div><b>'+H(m.code)+'</b> '+H(m.name)+'</div><div class="small">Met '+m.got+' of '+m.of+'</div>'+(m.notes||[]).map(function(n){return'<div class="small">• '+H(n)+'</div>'}).join('')+'</div>'}).join('')}).join(''):'<p class="small">No missed standards.</p>')+'</div>'}
  return h+'</div>'}
function send(){var v=S.pend;S.pend=null;if(lv()<3){S.err='Only the admin and directors can sync.';render();return}
  S.msg='';S.err='';var box=$('qivrep');if(box)box.innerHTML='<p class="small">Saving '+v.length+' visits…</p>';
  call({op:'qivsync',visits:v}).then(function(r){S.msg='Synced '+r.n+' QIV visits.';render()},function(e){S.err='Sync failed: '+e.message;render()})}
/* hand-off from the bookmark */
if(window.opener&&/#manager/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;try{window.opener.postMessage({tt:'ready'},TV)}catch(e){}if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(e.origin!==TV||!e.data||e.data.tt!=='qiv'||!Array.isArray(e.data.visits))return;clearInterval(iv);S.pend=e.data.visits;
    try{setRep('qiv')}catch(x){}if(typeof view!=='undefined'&&view==='manager')qivShow()})}
})();
