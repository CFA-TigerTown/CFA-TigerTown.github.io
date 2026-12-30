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
  else{var pg=window.REPK==='ss'?'SMARTSHOP':'SAFE',L2=R.filter(function(r){return r.prog===pg});if(pg==='SAFE')h+=safeDash(L2,O.data.scores||[]);else if(L2.length)h+='<h4 class="repgrp">Each Smart Shop</h4>';
      h+=L2.length?'<div class="opslist" style="margin-top:8px">'+L2.map(row).join('')+'</div>':'<p class="small">No '+(pg==='SAFE'?'EcoSure SAFE':'Smart Shop')+' reports synced yet.</p>';
    h+='<p class="small" style="margin:8px 0 0">Synced '+H(new Date(O.data.at).toLocaleString([], {month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}))+(O.data.by?' by '+H(O.data.by):'')+'.</p>'}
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

/* ---- EcoSure dashboard: newest round's level, risk counts, top focus areas, level by round ---- */
function lvCls(n){return n<=1?'l1':n<=4?'l2':n<=7?'l5':n<=9?'l8':'l10'}
function lvName(n){return n>=2&&n<=4?'Good':n===8||n===9?'Unsatisfactory':''}
function lvChip(n){return n?'<span class="lvchip '+lvCls(n)+'">'+n+(lvName(n)?' · '+lvName(n):'')+'</span>':'—'}
function safeDash(L2,S){var r=L2[0];if(!r)return'';var h='<div class="sdbox">';
  h+='<div class="sdtop"><div><b>'+H(r.round||'SAFE')+'</b><small>'+H(d(r.date))+(r.part?' · '+H(r.part):'')+'</small><small>'+(r.tot||r.n.nc)+' responses'+(r.prevLvl?' · previous round '+lvChip(r.prevLvl):'')+'</small></div>'+
     (r.lvl?'<div class="sdlv '+lvCls(r.lvl)+'"><span>'+r.lvl+'</span><small>'+H(lvName(r.lvl)||'Level')+'</small></div>':'')+'</div>';
  if(r.risk){var k=['immediate','high','medium','low'],tn=0,tr=0;h+='<table class="sdt"><tr><th>Risk</th><th>New</th><th>Repeat</th><th>Total</th></tr>'+k.map(function(x){var v=r.risk[x];tn+=v.n;tr+=v.r;return'<tr><td>'+x.charAt(0).toUpperCase()+x.slice(1)+'</td><td>'+v.n+'</td><td'+(v.r?' class="bad"':'')+'>'+v.r+'</td><td><b>'+(v.n+v.r)+'</b></td></tr>'}).join('')+'<tr><td><b>All</b></td><td>'+tn+'</td><td>'+tr+'</td><td><b>'+(tn+tr)+'</b></td></tr></table>'}
  if(r.top&&r.top.length)h+='<h5>Top focus areas</h5>'+r.top.map(function(t){return'<div class="opsf"><div><b>'+H(t.code)+'</b> <span class="opsrisk">'+H(String(t.risk||'').toLowerCase())+'</span> '+H(t.q)+'</div><div class="small">'+H(t.cat)+'</div></div>'}).join('');
  var sc=S.slice().sort(function(a,b){return String(a.date).localeCompare(String(b.date))}).slice(-8);
  if(sc.length>1){var W=320,Hh=150,px=function(i){return 24+i*(W-40)/(sc.length-1)},py=function(l){return 12+(l-1)*(Hh-36)/9};
    h+='<h5>Level by round <small style="font-weight:400">(1 is best, 10 is worst)</small></h5><svg viewBox="0 0 '+W+' '+Hh+'" class="sdsvg"><polyline fill="none" stroke="#33475b" stroke-width="2" points="'+sc.map(function(x,i){return px(i)+','+py(x.lvl)}).join(' ')+'"/>'+
      sc.map(function(x,i){return'<circle cx="'+px(i)+'" cy="'+py(x.lvl)+'" r="10" class="'+lvCls(x.lvl)+'"/><text x="'+px(i)+'" y="'+(py(x.lvl)+4)+'" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">'+x.lvl+'</text><text x="'+px(i)+'" y="'+(Hh-4)+'" text-anchor="middle" font-size="9" fill="#777">'+H(String(x.round).replace('-20','-'))+'</text>'}).join('')+'</svg>'}
  return h+'</div><h4 class="repgrp">Each EcoSure SAFE visit</h4>'}

/* ---- CEM scores (SMG 360) ---- */
window.cemShow=function(){if(!(window.LV&&LV()>=2))return;if(O.cpend)return doCem();renderCem();if(!O.data&&!O.busy)load()};
function renderCem(){var box=$('cemrep');if(!box)return;var lv=window.LV?LV():0,C=(O.data&&O.data.cem)||[],h='';
  if(O.cmsg)h+='<p class="small" style="color:var(--ok);margin:0 0 8px"><b>'+H(O.cmsg)+'</b></p>';
  if(O.cerr)h+='<p class="small" style="color:var(--bad);margin:0 0 8px">'+H(O.cerr)+'</p>';
  if(!C.length)h+='<p class="small">'+(O.data?'No CEM scores synced yet.':'')+'</p>';
  else{var i=Math.min(O.ci,C.length-1),s=C[i];
    if(C.length>1)h+='<label class="small" style="display:block;margin:0 0 4px">Period<select id="cem_sel">'+C.map(function(x,k){return'<option value="'+k+'"'+(k===i?' selected':'')+'>'+H(x.range)+'</option>'}).join('')+'</select></label>';
    else h+='<p class="small" style="margin:0">'+H(s.range)+'</p>';
    h+='<div class="cemgrid">'+s.tiles.map(function(t){return'<div class="cemt"><b>'+H(t.name)+'</b><div class="v">'+t.cur+'%</div>'+t.cmp.filter(function(c){return!/current/i.test(c.label)}).map(function(c){return'<small class="'+(c.v>0?'up':c.v<0?'dn':'')+'">'+(c.v>0?'+':'')+c.v+'% '+H(c.label.replace(/^vs\.?\s*/i,'vs '))+'</small>'}).join('')+'</div>'}).join('')+'</div>'+
      '<p class="small" style="margin:0">Synced '+H(new Date(s.at).toLocaleString([], {month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}))+(s.by?' by '+H(s.by):'')+'.</p>'}
  h+=cmtHtml();
  if(lv>=3)h+='<details class="opssync"><summary>Sync CEM scores</summary><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open the <a href="https://360.smg.com/#/dashboard/6824d2b950406414b0ea3e3f?languageiso=en-US&view=dashboard&id=6824d2b950406414b0ea3e3f" target="_blank" rel="noopener">CEM dashboard in SMG 360</a>, signed in, and wait for the scores to load.</li><li>Tap your <b>Sync to Portal</b> bookmark, then <b>Send to Portal</b>. It also reads Comment Explorer, so guest comments come with the scores. (On the Comment Explorer page, the bookmark sends only comments.)</li></ol></details>';
  box.innerHTML=h;var sel=$('cem_sel');if(sel)sel.onchange=function(){O.ci=+this.value;renderCem()};
  box.querySelectorAll('[data-cmf]').forEach(function(b){b.onclick=function(){O.cmf=b.dataset.cmf;O.cmn=25;renderCem()}});
  var cq=$('cm_q');if(cq)cq.oninput=function(){O.cmq=cq.value;O.cmn=25;var p=cq.selectionStart;renderCem();var n=$('cm_q');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}};
  var cmore=$('cm_more');if(cmore)cmore.onclick=function(){O.cmn=(O.cmn||25)+25;renderCem()}}
/* ---- guest comments from SMG Comment Explorer (Dec 30 2026) ---- */
function cmtHtml(){var A=(O.data&&O.data.cmts)||[];if(!A.length)return O.data?'<div class="cmbox"><h3>Guest comments</h3><p class="small">No comments synced yet.</p></div>':'';
  var f=O.cmf||'all',q=(O.cmq||'').toLowerCase(),low=function(c){return c.os!=null&&c.os<=3},hasT=function(c,re){return(c.tags||[]).concat(c.ctags||[]).some(function(t){return re.test(t)})};
  var L=A.filter(function(c){if(f==='low'&&!low(c))return false;if(f==='cel'&&!c.cel)return false;if(f==='miss'&&!hasT(c,/^(Missing|Accuracy)/))return false;if(f==='cat'&&!c.cat)return false;
    if(q){var all=[c.txt,c.cel].concat(c.tags||[],c.ctags||[]).join(' ').toLowerCase();if(all.indexOf(q)<0)return false}return true});
  var os=A.filter(function(c){return c.os!=null}),avg=os.length?Math.round(os.reduce(function(a,c){return a+c.os},0)/os.length*10)/10:null;
  var h='<div class="cmbox"><h3>Guest comments</h3>';
  if(O.data.csum&&O.data.csum.txt)h+='<div class="cmsum"><b>What guests are saying</b><p>'+H(O.data.csum.txt)+'</p><small>SMG summary · '+H(new Date(O.data.csum.at).toLocaleDateString())+'</small></div>';
  h+='<div class="cmstat"><span><b>'+A.length+'</b> comments</span>'+(avg!=null?'<span><b>'+avg+'</b> avg OSAT</span>':'')+'<span><b>'+A.filter(low).length+'</b> scored 3 or less</span><span><b>'+A.filter(function(c){return c.cel}).length+'</b> shout-outs</span></div>';
  h+='<div class="cmf">'+[['all','All'],['low','3 or less'],['miss','Missing or wrong'],['cel','Shout-outs'],['cat','Catering']].map(function(x){return'<button class="'+(f===x[0]?'on':'')+'" data-cmf="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
  h+='<input id="cm_q" class="cmq" type="search" placeholder="Search comments, names, items" value="'+H(O.cmq||'')+'" autocomplete="off">';
  var n=O.cmn||25,day='';h+=L.slice(0,n).map(function(c){var d=c.d!==day?(day=c.d,'<h4 class="cmday">'+H(new Date(c.d+'T12:00:00').toLocaleDateString([], {weekday:'long',month:'short',day:'numeric'}))+'</h4>'):'';
    var tg=function(a){return(a||[]).length?'<div class="cmtags">'+a.map(function(t){return'<span>'+H(t)+'</span>'}).join('')+'</div>':''};
    return d+'<div class="cmc'+(low(c)?' low':'')+'"><div class="cmh"><span class="cmos s'+(c.os==null?'n':c.os)+'">'+(c.os==null?'–':c.os)+'</span><small>'+H(c.tm)+' · '+H(c.cat?'Catering':(c.sv||'').replace(/ • .*$/,''))+'</small></div>'+
      (c.txt?'<p>'+H(c.txt)+'</p>'+tg(c.tags):'')+(c.cel?'<div class="cmcel"><b>Shout-out</b><p>'+H(c.cel)+'</p>'+tg(c.ctags)+'</div>':'')+'</div>'}).join('');
  if(!L.length)h+='<p class="small">No comments match.</p>';
  if(L.length>n)h+='<button id="cm_more">Show more ('+(L.length-n)+')</button>';
  return h+'</div>'}
function doCem(){var t=O.cpend,cm=O.cpc||[],sm=O.cps||'';O.cpend=null;O.cpc=null;O.cps='';if(!(window.LV&&LV()>=3)){O.cerr='Only the admin and directors can sync.';renderCem();return}
  O.cmsg='';O.cerr='';var box=$('cemrep');if(box)box.innerHTML='<p class="small">Saving '+(t.length?t.length+' CEM scores and ':'')+cm.length+' comments…</p>';
  call({op:'cemsync',tiles:t,cmts:cm,sum:sm}).then(function(r){O.ci=0;if(r.ops)O.data=r.ops;O.cmsg='Synced '+(r.n?r.n+' CEM scores':'')+(r.n&&r.nc?' and ':'')+(r.nc?r.nc+' comments ('+(r.nNew||0)+' new)':'')+'.';render()},function(e){O.cerr='Sync failed: '+e.message;renderCem()})}
if(window.opener&&/#manager/.test(location.hash)){var ctries=0,civ=setInterval(function(){ctries++;try{window.opener.postMessage({tt:'ready'},SMG_ORIGIN)}catch(e){}if(ctries>40)clearInterval(civ)},700);
  window.addEventListener('message',function(e){if(e.origin!==SMG_ORIGIN||!e.data||e.data.tt!=='cem'||!Array.isArray(e.data.tiles))return;clearInterval(civ);O.cpend=e.data.tiles;O.cpc=Array.isArray(e.data.cmts)?e.data.cmts:[];O.cps=String(e.data.sum||'');
    try{setRep('cem')}catch(x){}if(typeof view!=='undefined'&&view==='manager')cemShow()})}
/* hand-off from the bookmark */
if(window.opener&&/#manager/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;try{window.opener.postMessage({tt:'ready'},OPS_ORIGIN)}catch(e){}if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(e.origin!==OPS_ORIGIN||!e.data||e.data.tt!=='ops'||!Array.isArray(e.data.reports))return;clearInterval(iv);O.pend=e.data.reports;O.pscores=Array.isArray(e.data.scores)?e.data.scores:null;
    try{setRep('safe')}catch(x){}if(typeof view!=='undefined'&&view==='manager')orShow()})}
function doSync(){var rows=O.pend;O.pend=null;if(!(window.LV&&LV()>=3)){O.err='Only the admin and directors can sync.';render();return}
  O.msg='';O.err='';var box=$('opsrep');if(box)box.innerHTML='<p class="small">Saving '+rows.length+' reports from OpsHub…</p>';
  call({op:'opsync',reports:rows,scores:O.pscores||undefined}).then(function(r){O.msg='Synced: '+r.added+' new, '+r.updated+' updated.';render()},function(e){O.err='Sync failed: '+e.message;render()})}
})();
