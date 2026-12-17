/* ===== Smart Shop dashboard (Analytics Hub) in Reports > Smart Shop =====
   Synced with the Sync to Portal bookmark on analytics.cfahome.com/dashboard/smart-shop-report (admin and directors).
   The bookmark reads the data behind every chart on every dashboard tab. Managers can view. */
(function(){
var ORIGIN='https://analytics.cfahome.com',KEY='tt_ssd_v1';
var D={dash:null,at:0,busy:false,err:'',msg:'',pend:null};
try{var c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.dash){D.dash=c.dash;D.at=c.at||0}}catch(e){}
var _clr=window.trClear;window.trClear=function(){if(_clr)_clr();D.dash=null;try{localStorage.removeItem(KEY)}catch(e){}};
function H(s){return esc(s)}
function keep(dash){D.dash=dash;D.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify({dash:dash,at:D.at}))}catch(e){}}
function call(tr){return api('POST',{tr:tr,mp:L.mpw}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||'Something went wrong.');if(r.dash!==undefined)keep(r.dash);return r})}
function load(){if(D.busy)return;D.busy=true;D.err='';render();call({op:'dashget'}).then(function(){D.busy=false;render()},function(e){D.busy=false;D.err=e.message;render()})}
window.ssdShow=function(){if(!(window.LV&&LV()>=2))return;if(D.pend)return doSync();render();if(!D.dash||Date.now()-D.at>60000)load()};

/* ---- helpers ---- */
var AGG=/^(SUM|AGG|AVG|MIN|MAX|CNT|COUNTD|MEDIAN)\(/;
function cc(n){var s=String(n);for(var k=0;k<3;k++)s=s.replace(/^(SUM|AGG|AVG|MIN|MAX|MY|MONTH|ATTR|CNT|COUNTD|MEDIAN)\((.*)\)$/,'$2');
  return s.replace(/\s*\(Smart Shop Dashboard[^)]*\)?\)?/g,'').replace(/^Calc:\s*/,'').trim()}
function isMonthCol(c){return /^(MY|MONTH)\(/.test(c)}
function num(v){var s=String(v).replace(/,/g,'').trim();return /^-?\d+(\.\d+)?%?$/.test(s)?parseFloat(s):null}
function fmt(col,v){if(v==null||v==='Null'||v==='%null%'||v==='')return'—';var s=String(v);if(/%$/.test(s))return s;var n=num(s);if(n==null)return s;
  if(/pct|rate|compliance|accuracy|percent/i.test(col)&&Math.abs(n)<=1.0001)return Math.round(n*100)+'%';
  return String(Math.round(n*10)/10)}
function mdate(m){var t=Date.parse('1 '+m);return isNaN(t)?0:t}
function sheet(name){var S=(D.dash&&D.dash.sheets)||[];for(var i=0;i<S.length;i++)if(S[i].name===name)return S[i];return null}
function val(name){var s=sheet(name);if(!s||!s.rows[0])return null;return{v:s.rows[0][s.rows[0].length-1],c:s.cols[s.cols.length-1]}}
function tierCls(t){return /good|excellent/i.test(t)?'up':/needs|poor|unsat/i.test(t)?'dn':/fair/i.test(t)?'fair':''}
function tbl(head,rows,hi){return'<div class="sdwrap"><table class="sdt">'+(head?'<tr>'+head.map(function(x){return'<th>'+H(x)+'</th>'}).join('')+'</tr>':'')+
  rows.map(function(r){var on=hi&&hi(r);return'<tr'+(on?' class="me"':'')+'>'+r.map(function(x){return'<td>'+H(x)+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>'}

/* turn one Tableau sheet into a readable table */
function sheetHtml(s){var C=s.cols,R=s.rows;if(!R.length)return'<p class="small">No data.</p>';
  var mn=C.indexOf('Measure Names'),mv=C.indexOf('Measure Values');
  if(mn>=0&&mv>=0){var keys=[];C.forEach(function(c,i){if(i!==mn&&i!==mv&&!AGG.test(c))keys.push(i)});
    var cols=[],rows={},order=[];R.forEach(function(r){var m=r[mn];if(cols.indexOf(m)<0)cols.push(m);var k=keys.map(function(i){return r[i]}).join('\u0001');if(!rows[k]){rows[k]={};order.push(k)}rows[k][m]=r[mv]});
    if(keys.length===1&&isMonthCol(C[keys[0]]))order.sort(function(a,b){return mdate(b)-mdate(a)});
    var head=keys.map(function(i){return cc(C[i])}).concat(cols),line=function(k){return k.split('\u0001').concat(cols.map(function(m){return fmt(m,rows[k][m])}))};
    if(keys.length>=3){var gs={},go=[];order.slice(0,500).forEach(function(k){var g=k.split('\u0001')[0];if(!gs[g]){gs[g]=[];go.push(g)}gs[g].push(k)});
      return go.map(function(g){return'<details class="sdtab"><summary>'+H(g)+' ('+gs[g].length+')</summary>'+tbl(head.slice(1),gs[g].map(function(k){return line(k).slice(1)}))+'</details>'}).join('')}
    return tbl(head,order.slice(0,400).map(line))}
  var mi=-1;C.forEach(function(c,i){if(mi<0&&isMonthCol(c))mi=i});
  var dims=[],meas=[];C.forEach(function(c,i){if(i===mi||/^ATTR\(/.test(c))return;(AGG.test(c)?meas:dims).push(i)});
  if(mi>=0&&dims.length===1&&meas.length&&R.length>6){var vi=meas.filter(function(i){return /score|pct|compliance|rate|accuracy/i.test(C[i])})[0];if(vi==null)vi=meas[0];
    var ms=[],rw={},ro=[];R.forEach(function(r){var m=r[mi];if(ms.indexOf(m)<0)ms.push(m);var k=r[dims[0]];if(!rw[k]){rw[k]={};ro.push(k)}rw[k][m]=r[vi]});
    ms.sort(function(a,b){return mdate(b)-mdate(a)});ms=ms.slice(0,12);
    return'<p class="small" style="margin:0 0 4px">'+H(cc(C[vi]))+' by month (newest first). Scroll sideways.</p>'+tbl([cc(C[dims[0]])].concat(ms.map(function(m){return m.replace(/(\w{3})\w* (\d{2})(\d{2})/,'$1 $3')})),ro.slice(0,300).map(function(k){return[k].concat(ms.map(function(m){return fmt(C[vi],rw[k][m])}))}))}
  if(mi>=0)R=R.slice().sort(function(a,b){return mdate(b[mi])-mdate(a[mi])});
  return tbl(C.map(cc),R.slice(0,300).map(function(r){return r.map(function(v,i){return fmt(C[i],v)})}),function(r){return r.join(' ').indexOf('01445')>=0})}

/* ---- Overview tab, laid out like the dashboard ---- */
var CATS=[['Craveable Food','Craveable Food (2)','Craveable Food Tier','Craveable Food Category Weight'],
  ['Attentive & Friendly Team Members','Attentive and Friendly Team Members (2)','Attentive & FriendlyTier','Attentive And Friendly Category Weight'],
  ['Fast & Accurate Service','Fast & Accurate (2)','Fast & Accurate Tier','Fast Category Weight'],
  ['2nd Mile Service','2nd Mile Service (2)','Second Mile Service tier','Second Mile Category Weight'],
  ['Welcoming Environment','Welcoming Environment (2)','Welcoming Environment tier','Welcoming Environment Category Weight']];
var USED={'Performance Score Box':1,'Top Opportunites All':1,'Top Opportunites Top 5':1,'Performance Score Trend':1,'Updated Monthend date':1};
CATS.forEach(function(c){USED[c[1]]=USED[c[2]]=USED[c[3]]=1});
function overview(){var h='',b=sheet('Performance Score Box'),sc='',tier='';
  if(b&&b.rows[0]){b.cols.forEach(function(c,i){if(/Overall Score/.test(c))sc=fmt(c,b.rows[0][i]);if(/Overall Tier/.test(c))tier=b.rows[0][i]})}
  h+='<div class="sdtop"><div><b>Index score</b><small>Last 30 shops, newest count most</small></div><div class="sdlv '+(tierCls(tier)==='up'?'l2':tierCls(tier)==='dn'?'l8':'l5')+'"><span>'+H(sc||'—')+'</span><small>'+H(tier)+'</small></div></div>';
  var rows=CATS.map(function(c){var s=val(c[1]),t=val(c[2]),w=val(c[3]);return[c[0],w?fmt('pct',w.v):'',t?t.v:'',s?fmt('',s.v):'']}).filter(function(r){return r[3]});
  if(rows.length)h+='<div class="sdwrap"><table class="sdt"><tr><th>Category</th><th>Weight</th><th>Level</th><th>Score</th></tr>'+rows.map(function(r){return'<tr><td>'+H(r[0])+'</td><td>'+H(r[1])+'</td><td class="'+tierCls(r[2])+'">'+H(r[2])+'</td><td><b>'+H(r[3])+'</b></td></tr>'}).join('')+'</table></div>';
  var tr=sheet('Performance Score Trend');
  if(tr&&tr.rows.length){var mi=0,ni=tr.cols.indexOf('Measure Names'),vi=1;tr.cols.forEach(function(c,i){if(isMonthCol(c))mi=i;if(/Select Category Calc/.test(c))vi=i});
    var pts=tr.rows.filter(function(r){return ni<0||/index/i.test(r[ni])}).map(function(r){return{m:r[mi],v:num(r[vi])}}).filter(function(p){return p.v!=null}).sort(function(a,b){return mdate(a.m)-mdate(b.m)}).slice(-12);
    if(pts.length>1){var W=320,Hh=140,lo=Math.min.apply(null,pts.map(function(p){return p.v}))-3,hi=Math.max.apply(null,pts.map(function(p){return p.v}))+3,
      px=function(i){return 18+i*(W-36)/(pts.length-1)},py=function(v){return 14+(hi-v)*(Hh-40)/(hi-lo||1)};
      h+='<h5>Index score by month</h5><svg viewBox="0 0 '+W+' '+Hh+'" class="sdsvg"><polyline fill="none" stroke="#33475b" stroke-width="2" points="'+pts.map(function(p,i){return px(i)+','+py(p.v)}).join(' ')+'"/>'+
        pts.map(function(p,i){return'<circle cx="'+px(i)+'" cy="'+py(p.v)+'" r="3.5" fill="#dd0033"/><text x="'+px(i)+'" y="'+(py(p.v)-7)+'" text-anchor="middle" font-size="9" fill="#333">'+Math.round(p.v)+'</text><text x="'+px(i)+'" y="'+(Hh-6)+'" text-anchor="middle" font-size="8" fill="#777">'+H(String(p.m).slice(0,3))+'</text>'}).join('')+'</svg>'}}
  var op=sheet('Top Opportunites All');
  if(op&&op.rows.length){var g={},go=[];op.rows.forEach(function(r){var k=r[0];if(!g[k]){g[k]=[];go.push(k)}g[k].push({q:r[1],p:num(r[2])||0})});
    var all=op.rows.map(function(r){return{c:r[0],q:r[1],p:num(r[2])||0}}).sort(function(a,b){return b.p-a.p});
    h+='<h5>Top opportunities <small style="font-weight:400">(points you could gain)</small></h5>'+all.slice(0,5).map(function(x){return'<div class="opsf"><div><b>'+(Math.round(x.p*10)/10)+'</b> '+H(x.q)+'</div><div class="small">'+H(x.c)+'</div></div>'}).join('')+
      go.map(function(k){var L2=g[k].sort(function(a,b){return b.p-a.p});return'<details class="sdtab"><summary>'+H(k)+' ('+L2.length+')</summary>'+L2.map(function(x){return'<div class="opsf"><div><b>'+(Math.round(x.p*10)/10)+'</b> '+H(x.q)+'</div></div>'}).join('')+'</details>'}).join('')}
  return h}

function render(){var box=$('ssdash');if(!box)return;var lv=window.LV?LV():0,h='<h4 class="repgrp" style="margin-top:4px">Smart Shop dashboard</h4>';
  if(D.msg)h+='<p class="small" style="color:var(--ok);margin:0 0 8px"><b>'+H(D.msg)+'</b></p>';
  if(D.err)h+='<p class="small" style="color:var(--bad);margin:0 0 8px">'+H(D.err)+'</p>';
  var x=D.dash;
  if(!x)h+='<p class="small">'+(D.busy?'Loading the dashboard…':'No dashboard synced yet.'+(lv>=3?' See “Sync the dashboard” below.':''))+'</p>';
  else{h+='<p class="small" style="margin:0 0 8px">'+(x.month?'Updated through <b>'+H(x.month)+'</b> · ':'')+'synced '+H(new Date(x.at).toLocaleString([], {month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}))+(x.by?' by '+H(x.by):'')+'</p>';
    h+='<details class="sdtab" open><summary>Overview</summary>'+overview()+'</details>';
    (x.tabs||[]).forEach(function(t){if(t==='Overview')return;var S=x.sheets.filter(function(s){return s.tab===t&&!USED[s.name]&&s.rows.length});if(!S.length)return;
      var one=S.filter(function(s){return s.rows.length===1&&s.cols.length===1}),many=S.filter(function(s){return!(s.rows.length===1&&s.cols.length===1)});
      h+='<details class="sdtab"><summary>'+H(t)+'</summary>'+(one.length?'<div class="sdfacts">'+one.map(function(s){return'<div><small>'+H(s.name.replace(/ Box$/,''))+'</small><b>'+H(fmt(s.cols[0]+' '+s.name,s.rows[0][0]))+'</b></div>'}).join('')+'</div>':'')+
        many.map(function(s){return'<h5>'+H(s.name.trim())+'</h5>'+sheetHtml(s)}).join('')+'</details>'})}
  if(lv>=3)h+='<details class="opssync"><summary>Sync the dashboard</summary><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open the <a href="'+ORIGIN+'/dashboard/smart-shop-report" target="_blank" rel="noopener">Smart Shop dashboard on Analytics Hub</a>, signed in, and wait for it to load.</li><li>Tap your <b>Sync to Portal</b> bookmark. It reads every tab of the dashboard (about 30 seconds).</li><li>Tap <b>Send to Portal</b>.</li></ol></details>';
  box.innerHTML=h}
function doSync(){var x=D.pend;D.pend=null;if(!(window.LV&&LV()>=3)){D.err='Only the admin and directors can sync.';render();return}
  D.msg='';D.err='';var box=$('ssdash');if(box)box.innerHTML='<p class="small">Saving the Smart Shop dashboard…</p>';
  call({op:'dashsync',dash:x}).then(function(r){D.msg='Synced the dashboard ('+r.n+' charts and tables).';render()},function(e){D.err='Sync failed: '+e.message;render()})}
/* hand-off from the bookmark */
if(window.opener&&/#manager/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;try{window.opener.postMessage({tt:'ready'},ORIGIN)}catch(e){}if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(e.origin!==ORIGIN||!e.data||e.data.tt!=='ssdash'||!e.data.dash)return;clearInterval(iv);D.pend=e.data.dash;
    try{setRep('ss')}catch(x){}if(typeof view!=='undefined'&&view==='manager')ssdShow()})}
})();
