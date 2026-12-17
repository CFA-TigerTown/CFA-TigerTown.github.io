/* ===== OpsHub reports (EcoSure SAFE + Smart Shop) in Reports > EcoSure & Smart Shop reports =====
   Synced with the Sync to Portal bookmark on OpsHub (admin and directors). Managers can view.
   Each report keeps its date, daypart, counts by area and every non-compliant item. */
(function(){
var OPS_ORIGIN='https://report.opshub.cfahome.com',SMG_ORIGIN='https://360.smg.com',OK='tt_ops_v1';
var O={data:null,at:0,busy:false,err:'',open:'',msg:'',pend:null,cpend:null,cmsg:'',cerr:'',ci:0};
try{var c=JSON.parse(localStorage.getItem(OK)||'null');if(c&&c.data){O.data=c.data;O.at=c.at||0}}catch(e){}
var _clr=window.trClear;window.trClear=function(){if(_clr)_clr();O.data=null;try{localStorage.removeItem(OK)}catch(e){}};
function H(s){return esc(s)}
function call(tr){return api('POST',{tr:tr,mp:L.mpw}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||'Something went wrong.');if(r.ops){O.data=r.ops;O.at=Date.now();try{localStorage.setItem(OK,JSON.stringify({data:O.data,at:O.at}))}catch(e){}}return r})}
function load(){if(O.busy)return;O.busy=true;O.err='';render();call({op:'opsget'}).then(function(){O.busy=false;render()},function(e){O.busy=false;O.err=e.message;render()})}
function d(s){var t=new Date(s);return isNaN(t)?String(s).slice(0,10):t.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function wd(s){var t=new Date(s);return isNaN(t)?'':t.toLocaleDateString('en-US',{weekday:'short'})}
function link(id){return OPS_ORIGIN+'/post-assessment-report?assessmentId='+encodeURIComponent(id)+'&showNoncompliantFilter=true'}
window.orShow=function(){if(!(window.LV&&LV()>=2))return;if(O.pend)return doSync();render();if(!O.data||Date.now()-O.at>60000)load()};
function render(){renderCem();var box=$('opsrep');if(!box)return;var lv=window.LV?LV():0,h='';
  if(O.msg)h+='<p class="small" style="color:var(--ok);margin:0 0 8px"><b>'+H(O.msg)+'</b></p>';
  if(O.err)h+='<p class="small" style="color:var(--bad);margin:0 0 8px">'+H(O.err)+'</p>';
  var R=(O.data&&O.data.reports)||[];
  if(!O.data)h+='<p class="small">'+(O.busy?'Loading reports…':'')+'</p>';
  else if(!R.length)h+='<p class="small">No reports synced from OpsHub yet.'+(lv>=3?' See “Sync from OpsHub” below.':'')+'</p>';
  else{[['SAFE','EcoSure SAFE (food safety)'],['SMARTSHOP','Smart Shop (guest experience)']].forEach(function(g){var L2=R.filter(function(r){return r.prog===g[0]});if(!L2.length)return;
      h+='<h4 class="repgrp">'+g[1]+'</h4><div class="opslist">'+L2.map(row).join('')+'</div>'});
    h+='<p class="small" style="margin:8px 0 0">Synced '+H(new Date(O.data.at).toLocaleString([], {month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}))+(O.data.by?' by '+H(O.data.by):'')+'. Older saved PDFs are below.</p>'}
  if(lv>=3)h+='<details class="opssync"><summary>Sync from OpsHub</summary><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open OpsHub (<a href="'+OPS_ORIGIN+'/01445/food-safety-report/all-assessments" target="_blank" rel="noopener">Food Safety</a> or <a href="'+OPS_ORIGIN+'/01445/smart-shop" target="_blank" rel="noopener">Smart Shop</a>), signed in.</li><li>Tap your <b>Sync to Portal</b> bookmark (the same one as HotSchedules). It reads every EcoSure SAFE and Smart Shop report from the last 12 months.</li><li>Tap <b>Send to Portal</b>.</li></ol></details>';
  box.innerHTML=h;
  box.querySelectorAll('[data-ops]').forEach(function(b){b.onclick=function(){O.open=O.open===b.dataset.ops?'':b.dataset.ops;render()}})}
function row(r){var on=O.open===String(r.id),title=r.prog==='SAFE'?(r.round||'SAFE')+' · '+d(r.date):wd(r.date)+' '+(r.part||'')+' · '+d(r.date);
  var h='<div class="opsrow'+(on?' on':'')+'"><button class="opshead" data-ops="'+H(r.id)+'"><span><b>'+H(title)+'</b><small>'+(r.prog==='SAFE'&&r.part?H(r.part)+' · ':'')+r.n.nc+' non-compliant · '+r.n.c+' compliant</small></span><span class="opsnc '+(r.n.nc?'':'ok')+'">'+r.n.nc+'</span></button>';
  if(on){var cats={};r.f.forEach(function(x){(cats[x.cat||'Other']=cats[x.cat||'Other']||[]).push(x)});
    h+='<div class="opsbody">'+(r.cats.length?'<div class="opscats">'+r.cats.filter(function(c){return c.c+c.nc}).map(function(c){return'<span class="'+(c.nc?'bad':'')+'">'+H(c.name)+': '+c.nc+' of '+(c.c+c.nc)+' missed</span>'}).join('')+'</div>':'')+
      (r.f.length?Object.keys(cats).map(function(k){return'<h5>'+H(k)+'</h5>'+cats[k].map(function(x){return'<div class="opsf"><div><b>'+H(x.code)+'</b>'+(x.risk==='HIGH'?' <span class="opsrisk">High risk</span>':'')+' '+H(x.q)+'</div>'+(x.a?'<div class="small">'+H(x.a)+'</div>':'')+'</div>'}).join('')}).join(''):'<p class="small">No non-compliant items.</p>')+
      '<p class="small" style="margin:10px 0 0"><a href="'+H(link(r.id))+'" target="_blank" rel="noopener">Open the full report on OpsHub</a> (needs a CFA sign-in)</p></div>'}
  return h+'</div>'}

/* ---- CEM scores (SMG 360) ---- */
window.cemShow=function(){if(!(window.LV&&LV()>=2))return;if(O.cpend)return doCem();renderCem()};
function renderCem(){var box=$('cemrep');if(!box)return;var lv=window.LV?LV():0,C=(O.data&&O.data.cem)||[],h='<h4 class="repgrp">CEM scores (guest surveys)</h4>';
  if(O.cmsg)h+='<p class="small" style="color:var(--ok);margin:0 0 8px"><b>'+H(O.cmsg)+'</b></p>';
  if(O.cerr)h+='<p class="small" style="color:var(--bad);margin:0 0 8px">'+H(O.cerr)+'</p>';
  if(!C.length)h+='<p class="small">'+(O.data?'No CEM scores synced yet.':'')+'</p>';
  else{var i=Math.min(O.ci,C.length-1),s=C[i];
    if(C.length>1)h+='<label class="small" style="display:block;margin:0 0 4px">Period<select id="cem_sel">'+C.map(function(x,k){return'<option value="'+k+'"'+(k===i?' selected':'')+'>'+H(x.range)+'</option>'}).join('')+'</select></label>';
    else h+='<p class="small" style="margin:0">'+H(s.range)+'</p>';
    h+='<div class="cemgrid">'+s.tiles.map(function(t){return'<div class="cemt"><b>'+H(t.name)+'</b><div class="v">'+t.cur+'%</div>'+t.cmp.filter(function(c){return!/current/i.test(c.label)}).map(function(c){return'<small class="'+(c.v>0?'up':c.v<0?'dn':'')+'">'+(c.v>0?'+':'')+c.v+'% '+H(c.label.replace(/^vs\.?\s*/i,'vs '))+'</small>'}).join('')+'</div>'}).join('')+'</div>'+
      '<p class="small" style="margin:0">Synced '+H(new Date(s.at).toLocaleString([], {month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}))+(s.by?' by '+H(s.by):'')+'.</p>'}
  if(lv>=3)h+='<details class="opssync"><summary>Sync CEM scores</summary><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open the <a href="https://360.smg.com/#/dashboard/6824d2b950406414b0ea3e3f?languageiso=en-US&view=dashboard&id=6824d2b950406414b0ea3e3f" target="_blank" rel="noopener">CEM dashboard in SMG 360</a>, signed in, and wait for the scores to load.</li><li>Tap your <b>Sync to Portal</b> bookmark, then <b>Send to Portal</b>.</li></ol></details>';
  box.innerHTML=h+'<hr style="border:0;border-top:1px solid var(--line);margin:14px 0">';var sel=$('cem_sel');if(sel)sel.onchange=function(){O.ci=+this.value;renderCem()}}
function doCem(){var t=O.cpend;O.cpend=null;if(!(window.LV&&LV()>=3)){O.cerr='Only the admin and directors can sync.';renderCem();return}
  O.cmsg='';O.cerr='';var box=$('cemrep');if(box)box.innerHTML='<p class="small">Saving '+t.length+' CEM scores…</p>';
  call({op:'cemsync',tiles:t}).then(function(r){O.ci=0;O.cmsg='Synced '+r.n+' CEM scores.';render()},function(e){O.cerr='Sync failed: '+e.message;renderCem()})}
if(window.opener&&/#manager/.test(location.hash)){var ctries=0,civ=setInterval(function(){ctries++;try{window.opener.postMessage({tt:'ready'},SMG_ORIGIN)}catch(e){}if(ctries>40)clearInterval(civ)},700);
  window.addEventListener('message',function(e){if(e.origin!==SMG_ORIGIN||!e.data||e.data.tt!=='cem'||!Array.isArray(e.data.tiles))return;clearInterval(civ);O.cpend=e.data.tiles;
    try{$('mt_rep').click()}catch(x){}if(typeof view!=='undefined'&&view==='manager')cemShow()})}
/* hand-off from the bookmark */
if(window.opener&&/#manager/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;try{window.opener.postMessage({tt:'ready'},OPS_ORIGIN)}catch(e){}if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(e.origin!==OPS_ORIGIN||!e.data||e.data.tt!=='ops'||!Array.isArray(e.data.reports))return;clearInterval(iv);O.pend=e.data.reports;
    try{$('mt_rep').click()}catch(x){}if(typeof view!=='undefined'&&view==='manager')orShow()})}
function doSync(){var rows=O.pend;O.pend=null;if(!(window.LV&&LV()>=3)){O.err='Only the admin and directors can sync.';render();return}
  O.msg='';O.err='';var box=$('opsrep');if(box)box.innerHTML='<p class="small">Saving '+rows.length+' reports from OpsHub…</p>';
  call({op:'opsync',reports:rows}).then(function(r){O.msg='Synced: '+r.added+' new, '+r.updated+' updated.';render()},function(e){O.err='Sync failed: '+e.message;render()})}
})();
