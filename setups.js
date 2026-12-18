/* ===== Setups: daily shift setups (FOH / BOH) built from the HotSchedules schedule =====
   Schedule comes in with the "Sync to Portal" bookmark, run on the HotSchedules Scheduling
   week page. The bookmark opens this page and hands over the week's shifts (postMessage).
   Data lives in the backend (Training.gs: db.sched, db.setups). Manager password required. */
(function(){
var HS_ORIGIN='https://app.hotschedules.com',PORTAL='https://cfa-tigertown.github.io/';
var T={
  foh:['Front counter','Mobile drinks','FC runner','FC Stuffer','FC Bagger','DT Bagger','DT Bagger 2','DT Stuffer','Desserts','Drinks','Drinks Support','Matcher','Expo','IPOS','List'],
  bohB:['Primary Screens','Primary Boards','Primary Buns','Hash Browns','Secondary minis','Secondary B&B','Biscuits','Prep','Dishes','Breader','Machines'],
  bohL:['Primary Screens','Primary Boards','Primary Buns','DT Fries','Secondary Nuggets','Secondary 2','Breader','Machines','Prep','Dishes','SAFE']};
var PARTS={bohB:'Breakfast',bohL:'After 10:30'};
/* setup position -> Training skill (for the rating hint) */
var SKILL={'front counter':'Register','mobile drinks':'Drinks','fc runner':'FC Running','fc stuffer':'FC Stuffing','fc bagger':'FC Bagging','dt bagger':'DT Bagging','dt bagger 2':'DT Bagging','dt stuffer':'DT Stuffing','desserts':'Desserts','drinks':'Drinks','drinks support':'Drinks','expo':'DT Expo','ipos':'IPOS','list':'list',
  'primary buns':'Buns','secondary minis':'Minis','biscuits':'Biscuits','prep':'Prep','breader':'Breading','machines':'Machines','dt fries':'Fries','secondary nuggets':'Nuggets','secondary 2':'Nuggets 2'};
var FC='Front counter',FCMAX=4;
var SK='tt_setups_v1',S={db:null,at:0,busy:false,err:'',view:'list',date:'',cur:null,sel:null,dirty:false,showAll:false,arm:'',pend:null,msg:'',ot:{}};
try{var c=JSON.parse(localStorage.getItem(SK)||'null');if(c&&c.db){S.db=c.db;S.at=c.at||0}}catch(e){}
function saveLocal(){try{localStorage.setItem(SK,JSON.stringify({db:S.db,at:S.at}))}catch(e){}}
var _clr=window.trClear;window.trClear=function(){if(_clr)_clr();S.db=null;S.cur=null;S.pend=null;try{localStorage.removeItem(SK)}catch(e){}};
function H(s){return esc(s)}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function today(){return ymd(new Date())}
function dlabel(s){var a=String(s).split('-');if(a.length!==3)return s;var d=new Date(+a[0],+a[1]-1,+a[2]);return['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+' '+(+a[1])+'/'+(+a[2])}
function hm(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),mm=m%60;return (h%12||12)+(mm?':'+String(mm).padStart(2,'0'):'')+(h<12?'a':'p')}
function t2m(t){var m=String(t||'').match(/^(\d\d):(\d\d)$/);return m?+m[1]*60+ +m[2]:null}
function tl(t){var m=t2m(t);return m==null?'':hm(m)}
/* Time picker: a list in 30-minute steps (5:00 AM to 12:00 AM). Keeps an old odd time if a setup already has one. */
function tsel(attr,val,blank){var o=blank?'<option value="">'+blank+'</option>':'',has=false;
  for(var m=300;m<=1440;m+=30){var v=String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(v===val)has=true;var hh=Math.floor(m/60)%24;o+='<option value="'+v+'"'+(v===val?' selected':'')+'>'+((hh%12)||12)+':'+String(m%60).padStart(2,'0')+(hh<12?' AM':' PM')+'</option>'}
  if(val&&!has)o='<option value="'+val+'" selected>'+tl(val)+'</option>'+o;return'<select class="sutsel" '+attr+'>'+o+'</select>'}
function rng(a,b){return a&&b?tl(a)+'–'+tl(b):''}
function uid(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3)}
function NK(s){return String(s||'').toLowerCase().replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim()}
function by(){return String(L.trBy||'').trim()}

/* ---- server ---- */
function call(tr){if(!syncOn())return Promise.reject(new Error('This device isn’t connected. Open the pinned GroupMe link first.'));
  tr.by=by();return api('POST',{tr:tr,mp:L.mpw}).then(function(r){if(!r||!r.ok){var e=r&&r.error;if(e==='bad_mgr'){mgrLock(true);throw new Error('Manager password changed. Unlock again.')}throw new Error(e==='bad_key'?(window.LV&&LV()?'Sign-in problem. Sign out, then sign in again.':'Wrong access key. Open the pinned GroupMe link again.'):(e||'Something went wrong.'))}
    if(r.db){S.db=r.db;S.at=Date.now();saveLocal()}return r})}
function load(quiet){if(S.busy)return;S.busy=true;S.err='';if(!quiet)render();
  call({op:'get'}).then(function(){S.busy=false;render()},function(e){S.busy=false;S.err=e.message;render()})}

/* ---- people ---- */
function person(n){if(!S.db)return null;var k=NK(n);return S.db.people.filter(function(p){var w=NK(p.name).split(' ');return NK(p.name)===k||(p.nick&&NK(p.nick)+' '+w[w.length-1]===k)})[0]||null}
function keyOf(n){var p=person(n);return p?p.id:'n:'+NK(n)}
function rating(k,posName){var sk=SKILL[String(posName).toLowerCase()];if(!sk||!S.db)return null;var p=S.db.people.filter(function(x){return x.id===k})[0];if(!p||!p.s||p.s[sk]===undefined)return null;return Number(p.s[sk])||0}
/* Side rules (Levi, Dec 18 2026). Same as trSide_ on the server, so schedules synced before the rule also follow it.
   Always BOH: [first name, start of last name]. Job with BOH = BOH; job with FOH, Leadership or Leader = FOH. */
var ALWAYS_BOH=[['jatavious','jones'],['seashell','san'],['aydan','a'],['ethan','jones']];
function sideOf(x){var w=NK(x.n).split(' '),f=w[0],l=w[w.length-1];
  if(w.length>1&&ALWAYS_BOH.some(function(r){return f===r[0]&&l.indexOf(r[1])===0}))return'boh';
  var job=String(x.j||'').split(' (')[0];if(/BOH/i.test(job))return'boh';if(/FOH|leadership|leader/i.test(job))return'foh';return x.sd==='boh'?'boh':'foh'}
function shifts(date){return ((S.db&&S.db.sched&&S.db.sched[date])||[]).map(function(x){var sd=sideOf(x);return sd!==x.sd?Object.assign({},x,{sd:sd}):x})}
/* pool for a setup: scheduled people on that side (overlapping the time frame unless "show all"), plus people added by hand */
function pool(su){var a=t2m(su.from),b=t2m(su.to);if(b!=null&&a!=null&&b<=a)b+=1440;var m={},out=[];
  shifts(su.date).forEach(function(x){if(x.sd!==su.side)return;if(!S.showAll&&a!=null&&b!=null&&!(x.s<b&&x.e>a))return;var k=keyOf(x.n);
    if(m[k]){m[k].sh.push(x);return}m[k]={k:k,n:x.n,sh:[x]};out.push(m[k])});
  (su.add||[]).forEach(function(x){if(!m[x.k]){m[x.k]={k:x.k,n:x.n,sh:[],added:1};out.push(m[x.k])}});
  return out.sort(function(p,q){return (p.sh[0]?p.sh[0].s:9999)-(q.sh[0]?q.sh[0].s:9999)||p.n.localeCompare(q.n)})}
function placed(su,k){var n=0;su.pos.forEach(function(p){p.people.forEach(function(x){if(x.k===k)n++})});return n}
function total(su,k){return 1+(su.extra||[]).filter(function(x){return x.k===k}).length}
function needsTime(su,k){return total(su,k)>1||placed(su,k)>1}
function shTxt(sh){return sh.map(function(x){return hm(x.s)+'–'+hm(x.e)}).join(', ')}

/* ---- new setup ---- */
function blank(date,side,part,from,to){var key=side==='foh'?'foh':(part==='Breakfast'?'bohB':'bohL');
  return{id:'',date:date,side:side,part:side==='boh'?part:'',from:from,to:to,pos:T[key].map(function(n){return{id:uid(),name:n,from:'',to:'',people:[]}}),extra:[],add:[],notes:''}}
/* ---- setup templates (db.sutpl): positions with times, time frame and notes; no people ---- */
function tpls(side){return((S.db&&S.db.sutpl)||[]).filter(function(t){return(!side||t.side===side)&&(!KSD()||t.side===KSD())}).sort(function(a,b){return a.name.localeCompare(b.name)})}
function fromTpl(tp,date,from,to){return{id:'',date:date,side:tp.side,part:tp.side==='boh'?(tp.part||''):'',from:from||tp.from,to:to||tp.to,pos:tp.pos.map(function(x){return{id:uid(),name:x.name,from:x.from||'',to:x.to||'',people:[]}}),extra:[],add:[],notes:tp.notes||''}}
window.suDbg=function(){return{S:S,tpls:tpls}};
function tmpl(su){return su.side==='foh'?T.foh:(su.part==='Breakfast'?T.bohB:T.bohL)}
function fcCount(su){return su.pos.filter(function(p){return p.name===FC}).length}

/* ---- checks before save ---- */
function problems(su){var e=[],w=[];if(!su.from||!su.to)e.push('Set the setup time frame.');
  var seen={};su.pos.forEach(function(p){p.people.forEach(function(x){if(needsTime(su,x.k)&&(!x.from||!x.to)&&!seen[x.k]){seen[x.k]=1;e.push(x.n+' is on this setup more than once. Give each spot a time frame.')}})});
  if(su.side==='foh'&&!su.pos.some(function(p){return p.name===FC&&p.people.length}))w.push('No one is on Front counter.');
  return{e:e,w:w}}

/* ---- text for GroupMe ---- */
function asText(su){var t=(su.side==='foh'?'FOH':'BOH')+' setup · '+dlabel(su.date)+(su.part?' · '+su.part:'')+' · '+rng(su.from,su.to);
  su.pos.forEach(function(p){if(!p.people.length)return;t+='\n'+p.name+(p.from&&p.to?' ('+rng(p.from,p.to)+')':'')+': '+p.people.map(function(x){return x.n+(x.from&&x.to?' ('+rng(x.from,x.to)+')':'')}).join(', ')});
  var open=su.pos.filter(function(p){return!p.people.length}).map(function(p){return p.name});if(open.length)t+='\nOpen: '+open.join(', ');
  if(su.notes)t+='\nNotes: '+su.notes;return t}

/* ---- view entry ---- */
function KSD(){return window.KS?KS():''}
window.suShow=function(){var box=$('v_su');if(window.LV&&LV()===1&&!KSD())return suMine(box);if(!L.mpw){box.innerHTML='<div class="card"><h3>Setups</h3><p class="small" style="margin:0 0 10px">Setups are for managers. Unlock with the manager password.</p><div class="row"><label class="wide">Manager password<input id="su_pw" type="password" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="primary" id="su_pwgo">Unlock</button></div><p class="small" id="su_pwerr" style="color:var(--bad)"></p></div>';
    $('su_pwgo').onclick=function(){var pw=$('su_pw').value.trim(),btn=this;if(!pw)return;joinThen('mp='+encodeURIComponent(pw),$('su_pwerr'),btn,function(){pwCheck('action=mpw&mp='+encodeURIComponent(pw),$('su_pwerr'),btn,function(r){if(!(r&&r.ok&&r.mgr))return false;L.mpw=pw;lsave();suShow();return true})})};
    $('su_pw').addEventListener('keydown',function(e){if(e.key==='Enter')$('su_pwgo').click()});return}
  if(!S.date)S.date=today();
  if(S.pend){if(window.LV&&LV()<3){S.pend=null;S.err='Only the admin and directors can sync the schedule.';}else return doSync()}
  render();if(!S.db||Date.now()-S.at>30000)load(!!S.db)};
window.suBack=function(){if(S.view==='list')return false;if(S.dirty&&S.arm!=='leave'){S.arm='leave';toast('Not saved. Tap again to leave without saving.');setTimeout(function(){if(S.arm==='leave')S.arm=''},4000);return true}S.view='list';S.cur=null;S.sel=null;S.dirty=false;S.arm='';render();return true};

function render(){var box=$('v_su');if(!box||box.hidden||!L.mpw)return;if(S.view==='new')return renderNew(box);if(S.view==='edit'&&S.cur)return renderEdit(box);renderList(box)}

/* ---- list ---- */
function renderList(box){var db=S.db,h='<div class="trhead"><h2 style="margin:0">Setups</h2><p class="small" style="margin:2px 0 0">Daily FOH and BOH setups from the HotSchedules schedule.</p></div>';
  if(S.err)h+='<div class="card trerr">'+H(S.err)+' <button id="su_retry">Try again</button></div>';
  if(S.msg)h+='<div class="card" style="border-left:6px solid var(--ok)">'+H(S.msg)+'</div>';
  h+='<div class="card"><div class="row"><label class="wide">Day<input type="date" id="su_date" value="'+H(S.date)+'"></label><button id="su_prev" aria-label="Previous day">‹</button><button id="su_next" aria-label="Next day">›</button></div>';
  if(!db)h+='<p class="small">'+(S.busy?'Loading…':'')+'</p>';
  else{var sh=shifts(S.date),f=sh.filter(function(x){return x.sd==='foh'}).length,b=sh.length-f;
    h+='<p class="small" style="margin:8px 0 0">'+(sh.length?'<b>'+dlabel(S.date)+':</b> '+sh.length+' shifts on the schedule ('+f+' FOH, '+b+' BOH).':'<b>No schedule for '+dlabel(S.date)+' yet.</b> Sync this week from HotSchedules (see below).')+(db.schedAt?' Last sync '+H(new Date(db.schedAt).toLocaleString([], {month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}))+(db.schedBy?' by '+H(db.schedBy):'')+'.':'')+'</p>';
    h+='<div class="actions" style="margin-top:10px"><button class="primary" id="su_new">+ New setup</button></div>';}
  h+='</div>';
  if(db){var list=(db.setups||[]).filter(function(x){return x.date===S.date&&(!KSD()||x.side===KSD())}).sort(function(a,b){return (a.side+a.from).localeCompare(b.side+b.from)});
    h+='<div class="card"><h3>Setups for '+H(dlabel(S.date))+'</h3>'+(list.length?'<div class="trlist">'+list.map(function(x){var n=0;x.pos.forEach(function(p){n+=p.people.length});
      return'<div class="surow"><button class="trrow" data-open="'+H(x.id)+'"><span class="trav">'+(x.side==='foh'?'FOH':'BOH')+'</span><span class="trmain"><b>'+H(rng(x.from,x.to))+(x.part?' · '+H(x.part):'')+'</b><span>'+n+' placed · '+x.pos.filter(function(p){return!p.people.length}).length+' open · by '+H(x.by||'?')+'</span></span></button>'+
      '<div class="suacts"><button data-copy="'+H(x.id)+'">Copy</button><button data-del="'+H(x.id)+'" class="'+(S.arm==='del'+x.id?'danger':'')+'">'+(S.arm==='del'+x.id?'Tap to delete':'Delete')+'</button></div></div>'}).join('')+'</div>':'<p class="small">None yet.</p>')+'</div>';}
  if(db){var TL=tpls();h+='<div class="card"><h3 style="margin:0 0 4px">Templates</h3><p class="small" style="margin:0 0 8px">Reusable setups. Save one from any setup (“Save as template”). Pick it under <b>+ New setup</b>.</p>'+
    (TL.length?'<div class="trlist">'+TL.map(function(t){return'<div class="surow"><div class="trrow" style="cursor:default"><span class="trav">'+(t.side==='foh'?'FOH':'BOH')+'</span><span class="trmain"><b>'+H(t.name)+'</b><span>'+t.pos.length+' positions'+(t.from&&t.to?' · '+H(rng(t.from,t.to)):'')+(t.part?' · '+H(t.part):'')+'</span></span></div>'+
      '<div class="suacts"><button data-tdel="'+H(t.id)+'" class="'+(S.arm==='tdel'+t.id?'danger':'')+'">'+(S.arm==='tdel'+t.id?'Tap to delete':'Delete')+'</button></div></div>'}).join('')+'</div>':'<p class="small">No templates yet.</p>')+'</div>'}
  if(window.LV&&LV()>=3)h+=syncCard();
  box.innerHTML=h;
  var on=function(id,f){var e=$(id);if(e)e.onclick=f};
  on('su_retry',function(){load()});
  $('su_date').onchange=function(){S.date=this.value||today();S.msg='';render()};
  on('su_prev',function(){var a=S.date.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]-1);S.date=ymd(d);S.msg='';render()});
  on('su_next',function(){var a=S.date.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]+1);S.date=ymd(d);S.msg='';render()});
  on('su_new',function(){S.view='new';S.msg='';render()});
  box.querySelectorAll('[data-open]').forEach(function(b){b.onclick=function(){var x=S.db.setups.filter(function(s){return s.id===b.dataset.open})[0];if(!x)return;S.cur=JSON.parse(JSON.stringify(x));S.cur.extra=S.cur.extra||[];S.cur.add=S.cur.add||[];S.view='edit';S.sel=null;S.dirty=false;S.msg='';render();window.scrollTo(0,0)}});
  box.querySelectorAll('[data-copy]').forEach(function(b){b.onclick=function(){var x=S.db.setups.filter(function(s){return s.id===b.dataset.copy})[0];if(!x)return;var c=JSON.parse(JSON.stringify(x));c.id='';c.extra=c.extra||[];c.add=c.add||[];c.pos.forEach(function(p){p.id=uid()});S.cur=c;S.view='edit';S.sel=null;S.dirty=true;S.msg='';render();toast('Copy made. Change the time frame, then save.');window.scrollTo(0,0)}});
  box.querySelectorAll('[data-tdel]').forEach(function(b){b.onclick=function(){var id=b.dataset.tdel;if(S.arm!=='tdel'+id){S.arm='tdel'+id;render();setTimeout(function(){if(S.arm==='tdel'+id){S.arm='';render()}},4000);return}
    S.arm='';b.disabled=true;call({op:'sutpldel',id:id}).then(function(){toast('Template deleted.');render()},function(e){toast(e.message);render()})}});
  box.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){var id=b.dataset.del;if(S.arm!=='del'+id){S.arm='del'+id;render();setTimeout(function(){if(S.arm==='del'+id){S.arm='';render()}},4000);return}
    S.arm='';b.disabled=true;call({op:'setupdel',id:id}).then(function(){toast('Setup deleted.');render()},function(e){toast(e.message);render()})}});
  var bc=$('su_bmcopy');if(bc)bc.onclick=function(){var t=bookmarklet();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Copied. Now edit your bookmark and paste it as the address.')},function(){window.prompt('Copy this bookmark code:',t)})};
  var bm=$('su_bm');if(bm)bm.onclick=function(e){e.preventDefault();toast('Drag this button to your bookmarks bar. Then use it on the HotSchedules Scheduling page.')}}

function syncCard(){return'<div class="card"><h3>Sync from HotSchedules</h3>'+
  '<p class="small" style="margin:6px 0 4px"><b>On a computer</b> (one time): drag this button to your bookmarks bar: <a id="su_bm" class="btnlink" href="'+H(bookmarklet())+'">Sync to Portal</a></p>'+
  '<p class="small" style="margin:10px 0 4px"><b>On a phone</b> (one time, Safari): bookmark any page, then edit that bookmark: name it <b>Sync to Portal</b> and paste this as its address. <button id="su_bmcopy" type="button">Copy bookmark code</button></p>'+
  '<ol class="small" style="margin:8px 0 10px;padding-left:20px;line-height:1.6"><li>Sign in to HotSchedules (on a phone: app.hotschedules.com in Safari, any page).</li><li>Tap the <b>Sync to Portal</b> bookmark. It reads 2 weeks: the week open in Scheduling, or this week, plus the next week.</li><li>Check the counts, then tap <b>Send to Portal</b>. This page opens and saves them.</li></ol>'+
  '<p class="small" style="margin:0">Sync again after schedule changes. Each sync replaces those days.</p></div>'}

/* The bookmark is a small loader for hs-sync.js (on this site), so fixes never need a new bookmark. */
function bookmarklet(){return"javascript:(function(){var s=document.createElement('script');s.src='"+PORTAL+"hs-sync.js?'+Date.now();document.body.appendChild(s)})()"}

/* Portal side of the hand-off: tell the bookmark we are ready, take the week, save it. */
if(window.opener&&/#setups/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;try{window.opener.postMessage({tt:'ready'},HS_ORIGIN)}catch(e){}if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(e.origin!==HS_ORIGIN||!e.data||e.data.tt!=='hs')return;clearInterval(iv);S.pend=e.data;if(e.data.week)S.date=pickDate(e.data);
    if((typeof view!=='undefined'&&view==='setups')||location.hash==='#setups')suShow()})}
function pickDate(d){var t=today();return d.days&&d.days[t]!==undefined?t:d.week}
function doSync(){var d=S.pend,box=$('v_su');if(!d)return render();box.innerHTML='<div class="card"><h3>Syncing schedule…</h3><p class="small">'+d.n+' shifts from HotSchedules, week of '+H(dlabel(d.week))+'.</p></div>';
  var days={};Object.keys(d.days||{}).forEach(function(k){if(/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(d.days[k]))days[k]=d.days[k]});
  S.pend=null;call({op:'sched',days:days}).then(function(r){S.msg='Synced '+r.shifts+' shifts on '+r.days+' days, starting '+dlabel(d.week)+'.';S.view='list';render()},function(e){S.err='Sync failed: '+e.message;S.view='list';render()})}

/* ---- new setup form ---- */
function renderNew(box){var h='<div class="trsecthead"><h2 style="margin:4px">New setup</h2><button class="back" id="su_cancel">Cancel</button></div><div class="card">'+
  '<label>Day<input type="date" id="sn_date" value="'+H(S.date)+'"></label>'+
  '<div class="sumode" role="group" aria-label="Side"><button data-side="foh" class="on">Front of house</button><button data-side="boh">Back of house</button></div>'+
  '<div id="sn_partw" hidden><div class="sumode" role="group" aria-label="Daypart"><button data-part="Breakfast" class="on">Breakfast</button><button data-part="After 10:30">After 10:30</button></div></div>'+
  '<label>Template<select id="sn_tpl"></select></label>'+
  '<div class="row"><label>From'+tsel('id="sn_from"','','Pick')+'</label><label>To'+tsel('id="sn_to"','','Pick')+'</label></div>'+
  '<p class="small" id="sn_err" style="color:var(--bad)"></p><div class="actions"><button class="primary" id="sn_go">Create setup</button></div></div>';
  box.innerHTML=h;var side=KSD()||'foh',part='Breakfast';
  function fillT(){var L2=tpls(side);$('sn_tpl').innerHTML='<option value="">Standard (all positions)</option>'+L2.map(function(t){return'<option value="'+H(t.id)+'">'+H(t.name)+(t.part?' · '+H(t.part):'')+'</option>'}).join('')}
  function curT(){var id=$('sn_tpl').value;return id?tpls(side).filter(function(t){return t.id===id})[0]:null}
  setTimeout(function(){fillT();$('sn_tpl').onchange=function(){var tp=curT();if(!tp)return;if(tp.from)$('sn_from').value=tp.from;if(tp.to)$('sn_to').value=tp.to;
    if(tp.side==='boh'&&tp.part){part=tp.part;box.querySelectorAll('[data-part]').forEach(function(x){x.classList.toggle('on',x.dataset.part===part)})}}},0);
  if(KSD()){var sm=box.querySelector('.sumode');if(sm)sm.hidden=true;$('sn_partw').hidden=side!=='boh'}
  box.querySelectorAll('[data-side]').forEach(function(b){b.onclick=function(){side=b.dataset.side;box.querySelectorAll('[data-side]').forEach(function(x){x.classList.toggle('on',x===b)});$('sn_partw').hidden=side!=='boh';fillT()}});
  box.querySelectorAll('[data-part]').forEach(function(b){b.onclick=function(){part=b.dataset.part;box.querySelectorAll('[data-part]').forEach(function(x){x.classList.toggle('on',x===b)})}});
  $('su_cancel').onclick=function(){S.view='list';render()};
  $('sn_go').onclick=function(){var d=$('sn_date').value,f=$('sn_from').value,t=$('sn_to').value;
    if(!d||!f||!t){$('sn_err').textContent='Pick the day and the time frame (From and To).';return}
    if(t2m(t)===t2m(f)){$('sn_err').textContent='From and To can’t be the same.';return}
    var tp=curT();S.date=d;S.cur=tp?fromTpl(tp,d,f,t):blank(d,side,part,f,t);if(tp&&tp.side==='boh'&&!tp.part)S.cur.part=part;S.view='edit';S.sel=null;S.dirty=true;render();window.scrollTo(0,0)}}

/* ---- editor ---- */
function renderEdit(box){var su=S.cur,P=pool(su),sel=S.sel;
  var h='<div class="trsecthead"><h2 style="margin:4px">'+(su.side==='foh'?'FOH':'BOH')+' setup'+(su.part?' · '+H(su.part):'')+'</h2><button class="back" id="su_back">‹ Setups</button></div>';
  h+='<div class="card"><div class="su3"><label>Day<input type="date" id="se_date" value="'+H(su.date)+'"></label><label>From'+tsel('id="se_from"',su.from)+'</label><label>To'+tsel('id="se_to"',su.to)+'</label></div></div>';
  /* pool */
  h+='<div class="card supool"><div class="trsecthead"><h3 style="margin:0">On the schedule</h3><label class="small suall"><input type="checkbox" id="se_all"'+(S.showAll?' checked':'')+'> Show everyone '+(su.side==='foh'?'FOH':'BOH')+' today</label></div>'+
    (sel?'<div class="suplacing"><span>Placing <b>'+H(sel.n)+'</b> · tap <b>Place here</b></span><button id="se_selx" type="button">Cancel</button></div>':'<p class="small" style="margin:4px 0 6px">Tap a name, then <b>Place here</b> on a position. Swipe for more names. ⧉ = place twice.</p>')+'<div class="suchips">';
  var any=false;P.forEach(function(p){var left=total(su,p.k)-placed(su,p.k);if(left<=0)return;any=true;var on=sel&&sel.from==='pool'&&sel.k===p.k;
    h+='<span class="suchip'+(on?' on':'')+'"><button class="suname" data-pk="'+H(p.k)+'"><b>'+H(p.n)+(left>1?' ×'+left:'')+'</b><small>'+(p.sh.length?H(shTxt(p.sh)):'added')+'</small></button><button class="sumini" data-pcopy="'+H(p.k)+'" title="Copy" aria-label="Copy '+H(p.n)+'">⧉</button>'+((su.extra||[]).some(function(x){return x.k===p.k})&&left>0?'<button class="sumini" data-puncopy="'+H(p.k)+'" title="Remove a copy" aria-label="Remove a copy">−</button>':'')+'</span>'});
  if(!any)h+='<p class="small" style="margin:0">'+(shifts(su.date).length?'Everyone is placed.':'No schedule for this day. Sync from HotSchedules, or add people below.')+'</p>';
  h+='</div></div><div class="card"><div class="row"><label class="wide">Add someone not on the schedule<input id="se_addn" list="se_ppl" placeholder="Name"></label><button id="se_add">Add</button></div><datalist id="se_ppl">'+(S.db?S.db.people.filter(function(p){return p.status!=='inactive'}).map(function(p){return'<option value="'+H(p.name)+'">'}).join(''):'')+'</datalist></div>';
  /* positions */
  h+='<div class="supos">';su.pos.forEach(function(p,i){var r=sel?rating(sel.k,p.name):null,isFC=p.name===FC;
    h+='<div class="card sucard'+(p.people.length?'':' sunone')+'"><div class="suhead"><b>'+H(p.name)+'</b>'+(r!=null?'<span class="surate '+(r<=0?'z':r<=4?'lo':r<=7?'mid':'hi')+'">'+(r<=0?'not trained':r+'/10')+'</span>':'')+
      '<span class="sutools"><button class="sumini" data-ptog="'+i+'" title="Position time">⏱</button><button class="sumini" data-poscopy="'+i+'" title="Copy position"'+(isFC&&fcCount(su)>=FCMAX?' disabled':'')+'>⧉</button><button class="sumini" data-posdel="'+i+'" title="Remove position"'+(isFC&&fcCount(su)<=1?' disabled':'')+'>✕</button></span></div>'+
      ((p.from||p.to||S.ot['p'+p.id])?'<div class="sutime">'+tsel('data-pf="'+i+'" aria-label="Position from"',p.from,'From')+'<span class="small">to</span>'+tsel('data-pt="'+i+'" aria-label="Position to"',p.to,'To')+'</div>':'');
    p.people.forEach(function(x,j){var need=needsTime(su,x.k),bad=need&&(!x.from||!x.to),on=sel&&sel.from==='pos'&&sel.pi===i&&sel.ii===j;
      var showT=need||x.from||x.to||S.ot['x'+p.id+'.'+j];
      h+='<div class="superson'+(on?' on':'')+(bad?' bad':'')+'"><div class="suprow"><button class="suname" data-sel="'+i+'.'+j+'"><b>'+H(x.n)+'</b>'+(x.from&&x.to?'<small>'+H(rng(x.from,x.to))+'</small>':'')+'</button>'+
        (showT?'':'<button class="sumini" data-xtog="'+i+'.'+j+'" title="Set a time">⏱</button>')+'<button class="sumini" data-xcopy="'+i+'.'+j+'" title="Copy name">⧉</button><button class="sumini" data-xdel="'+i+'.'+j+'" title="Take off">✕</button></div>'+
        (showT?'<div class="sutime">'+tsel('data-xf="'+i+'.'+j+'" aria-label="From"',x.from,'From')+'<span class="small">to</span>'+tsel('data-xt="'+i+'.'+j+'" aria-label="To"',x.to,'To')+'</div>':'')+'</div>'+(bad?'<p class="small" style="color:var(--bad);margin:2px 0 6px">On this setup more than once: time frame needed.</p>':'')});
    if(sel)h+='<button class="suplace" data-place="'+i+'">Place '+H(sel.n)+' here</button>';
    h+='</div>'});
  h+='</div>';
  var rest=tmpl(su).filter(function(n){return!su.pos.some(function(p){return p.name===n})});
  h+='<div class="card"><div class="row"><label class="wide">Add a position<input id="se_posn" list="se_posl" placeholder="Position name"></label><button id="se_posadd">Add</button></div><datalist id="se_posl">'+rest.concat(tmpl(su)).filter(function(v,i,a){return a.indexOf(v)===i}).map(function(n){return'<option value="'+H(n)+'">'}).join('')+'</datalist>'+
    '<label style="margin-top:10px">Notes<textarea id="se_notes" rows="2">'+H(su.notes||'')+'</textarea></label></div>';
  var pr=problems(su);
  h+='<div class="trsave">'+(pr.e.length?'<p class="small" style="color:var(--bad);margin:0 0 8px">'+pr.e.map(H).join('<br>')+'</p>':'')+(pr.w.length?'<p class="small" style="color:#a86b00;margin:0 0 8px">'+pr.w.map(H).join('<br>')+'</p>':'')+
    '<div class="actions"><button class="primary" id="se_save"'+(pr.e.length?' disabled':'')+'>Save setup</button><button id="se_text">Copy as text</button><button id="se_tpl">Save as template</button></div></div>';
  box.innerHTML=h;wire(box)}

function chg(){S.dirty=true}
function wire(box){var su=S.cur;var q=function(s){return box.querySelectorAll(s)};var ij=function(v){var a=String(v).split('.');return[+a[0],+a[1]]};
  $('su_back').onclick=function(){suBack()};
  $('se_date').onchange=function(){su.date=this.value||su.date;chg();render()};
  $('se_from').onchange=function(){su.from=this.value;chg();render()};
  $('se_to').onchange=function(){su.to=this.value;chg();render()};
  var sx=$('se_selx');if(sx)sx.onclick=function(){S.sel=null;render()};
  $('se_all').onchange=function(){S.showAll=this.checked;render()};
  q('[data-pk]').forEach(function(b){b.onclick=function(){var k=b.dataset.pk;if(S.sel&&S.sel.from==='pool'&&S.sel.k===k)S.sel=null;else{var p=pool(su).filter(function(x){return x.k===k})[0];S.sel={from:'pool',k:k,n:p?p.n:k}}render()}});
  q('[data-pcopy]').forEach(function(b){b.onclick=function(){var k=b.dataset.pcopy,p=pool(su).filter(function(x){return x.k===k})[0];su.extra.push({k:k,n:p?p.n:k});chg();render();toast('Copy made. Each spot will need a time frame.')}});
  q('[data-puncopy]').forEach(function(b){b.onclick=function(){var k=b.dataset.puncopy,ix=-1;su.extra.forEach(function(x,i){if(x.k===k)ix=i});if(ix>=0)su.extra.splice(ix,1);if(S.sel&&S.sel.k===k&&total(su,k)-placed(su,k)<=0)S.sel=null;chg();render()}});
  q('[data-sel]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.sel),x=su.pos[a[0]].people[a[1]];if(S.sel&&S.sel.from==='pos'&&S.sel.pi===a[0]&&S.sel.ii===a[1])S.sel=null;else S.sel={from:'pos',pi:a[0],ii:a[1],k:x.k,n:x.n};render()}});
  q('[data-place]').forEach(function(b){b.onclick=function(){var i=+b.dataset.place,s=S.sel;if(!s)return;
    if(s.from==='pool'){su.pos[i].people.push({k:s.k,n:s.n,from:'',to:''});var left=total(su,s.k)-placed(su,s.k);S.sel=null}
    else{var x=su.pos[s.pi].people.splice(s.ii,1)[0];su.pos[i].people.push(x);S.sel=null}
    chg();render()}});
  q('[data-ptog]').forEach(function(b){b.onclick=function(){var p=su.pos[+b.dataset.ptog];S.ot['p'+p.id]=!S.ot['p'+p.id];render()}});
  q('[data-xtog]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.xtog);S.ot['x'+su.pos[a[0]].id+'.'+a[1]]=1;render()}});
  q('[data-xcopy]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.xcopy),x=su.pos[a[0]].people[a[1]];su.extra.push({k:x.k,n:x.n});chg();render();toast('Copy of '+x.n+' is in the list. Place it, then set both time frames.')}});
  q('[data-xdel]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.xdel);su.pos[a[0]].people.splice(a[1],1);S.sel=null;chg();render()}});
  q('[data-xf]').forEach(function(b){b.onchange=function(){var a=ij(b.dataset.xf);su.pos[a[0]].people[a[1]].from=b.value;chg();render()}});
  q('[data-xt]').forEach(function(b){b.onchange=function(){var a=ij(b.dataset.xt);su.pos[a[0]].people[a[1]].to=b.value;chg();render()}});
  q('[data-pf]').forEach(function(b){b.onchange=function(){su.pos[+b.dataset.pf].from=b.value;chg();render()}});
  q('[data-pt]').forEach(function(b){b.onchange=function(){su.pos[+b.dataset.pt].to=b.value;chg();render()}});
  q('[data-poscopy]').forEach(function(b){b.onclick=function(){var i=+b.dataset.poscopy,p=su.pos[i];if(p.name===FC&&fcCount(su)>=FCMAX){toast('Front counter: up to '+FCMAX+'.');return}
    su.pos.splice(i+1,0,{id:uid(),name:p.name,from:p.from,to:p.to,people:[]});chg();render();toast('Position copied. Set its time frame if it differs.')}});
  q('[data-posdel]').forEach(function(b){b.onclick=function(){var i=+b.dataset.posdel,p=su.pos[i];if(p.name===FC&&fcCount(su)<=1){toast('Front counter needs at least one.');return}
    if(p.people.length&&S.arm!=='pd'+p.id){S.arm='pd'+p.id;toast('People are placed here. Tap ✕ again to remove the position.');setTimeout(function(){if(S.arm==='pd'+p.id)S.arm=''},4000);return}
    S.arm='';su.pos.splice(i,1);S.sel=null;chg();render()}});
  $('se_add').onclick=function(){var n=$('se_addn').value.trim();if(!n)return;var p=person(n),nm=p?p.name:n,k=p?p.id:'n:'+NK(n);
    if(pool(su).some(function(x){return x.k===k})){toast(nm+' is already in the list.');return}su.add.push({k:k,n:nm});chg();render()};
  $('se_posadd').onclick=function(){var n=$('se_posn').value.trim().slice(0,40);if(!n)return;if(n.toLowerCase()===FC.toLowerCase()){n=FC;if(fcCount(su)>=FCMAX){toast('Front counter: up to '+FCMAX+'.');return}}
    su.pos.push({id:uid(),name:n,from:'',to:'',people:[]});chg();render()};
  $('se_notes').onchange=function(){su.notes=this.value.slice(0,1000);chg()};
  $('se_text').onclick=function(){var t=asText(su);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Copied. Paste it in GroupMe.')},function(){window.prompt('Copy this text:',t)})};
  $('se_tpl').onclick=function(){var b=this,old=tpls(su.side).map(function(t){return t.name}),nm=window.prompt('Template name (for example: Weekday lunch). Using an existing name replaces that template.'+(old.length?'\nYour '+su.side.toUpperCase()+' templates: '+old.join(', '):''),su.part||'');
    if(!nm||!nm.trim())return;b.disabled=true;
    call({op:'sutpl',tpl:{name:nm.trim(),side:su.side,part:su.part,from:su.from,to:su.to,notes:su.notes,pos:su.pos.map(function(p){return{name:p.name,from:p.from,to:p.to}})}}).then(function(){b.disabled=false;toast('Template “'+nm.trim()+'” saved.')},function(e){b.disabled=false;toast(e.message)})};
  $('se_save').onclick=function(){var b=this;if(problems(su).e.length)return;b.disabled=true;b.textContent='Saving…';
    call({op:'setup',setup:su}).then(function(r){su.id=r.id;S.dirty=false;S.date=su.date;toast('Setup saved.');S.view='list';S.cur=null;S.sel=null;render();window.scrollTo(0,0)},function(e){b.disabled=false;b.textContent='Save setup';toast(e.message)})}}
/* ---- Team Members: the setups they are on (view only) ---- */
var MY={at:0,list:null,err:'',busy:false};
function suMine(box){var h='<div class="trhead"><h2 style="margin:0">My setups</h2><p class="small" style="margin:2px 0 0">Where you are placed, and the rest of the setup. Tap Refresh for changes.</p></div>';
  if(MY.err)h+='<div class="card trerr">'+H(MY.err)+'</div>';
  if(!MY.list)h+='<div class="card"><p class="small">'+(MY.busy?'Loading…':'')+'</p></div>';
  else if(!MY.list.length)h+='<div class="card"><p style="margin:0">You are not on a setup yet. Check back closer to your shift.</p></div>';
  else MY.list.forEach(function(su){var me=[];su.pos.forEach(function(p){p.people.forEach(function(x){if(x.me)me.push(p.name+(x.from&&x.to?' ('+rng(x.from,x.to)+')':p.from&&p.to?' ('+rng(p.from,p.to)+')':''))})});
    h+='<div class="card"><h3 style="margin:0 0 2px">'+H(dlabel(su.date))+' · '+(su.side==='foh'?'Front of house':'Back of house')+(su.part?' · '+H(su.part):'')+'</h3><p class="small" style="margin:0 0 10px">'+H(rng(su.from,su.to))+'</p>'+
      '<div class="card mine" style="margin:0 0 10px;padding:10px 14px">You: <b>'+H(me.join(', '))+'</b></div><div class="supos">'+
      su.pos.filter(function(p){return p.people.length}).map(function(p){var isMe=p.people.some(function(x){return x.me});
        return'<div class="card sucard'+(isMe?' mine':'')+'" style="padding:10px 14px!important"><div class="suhead"><b>'+H(p.name)+'</b>'+(p.from&&p.to?'<span class="small">'+H(rng(p.from,p.to))+'</span>':'')+'</div>'+
        p.people.map(function(x){return'<div class="small" style="font-size:15px;margin-top:4px">'+(x.me?'<b>'+H(x.n)+' (you)</b>':H(x.n))+(x.from&&x.to?' · '+H(rng(x.from,x.to)):'')+'</div>'}).join('')+'</div>'}).join('')+'</div>'+
      (su.notes?'<p class="small" style="margin:10px 0 0"><b>Notes:</b> '+H(su.notes)+'</p>':'')+'</div>'});
  h+='<div class="actions" style="margin:4px"><button id="my_ref">Refresh</button></div>';
  box.innerHTML=h;$('my_ref').onclick=function(){MY.at=0;loadMine(box)};
  if(!MY.list||Date.now()-MY.at>60000)loadMine(box)}
function loadMine(box){if(MY.busy)return;MY.busy=true;MY.err='';
  authCall({op:'mysetups',tok:L.tok}).then(function(r){MY.busy=false;if(r&&r.error==='signed_out'){authCheck(r);return}if(!r||!r.ok){MY.err='Could not load setups. Try again.';}else{MY.list=r.setups||[];MY.at=Date.now()}if(!$("v_su").hidden)suMine(box)},
    function(){MY.busy=false;MY.err='Couldn’t reach the server. Check your signal.';if(!$("v_su").hidden)suMine(box)})}

/* cold load straight to #setups: app.js ran go('setups') before this file loaded */
if(typeof view!=='undefined'&&view==='setups')suShow();
})();
