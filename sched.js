/* ===== Schedule: labor scheduling (Dec 29 2026) =====
   Team members: My shifts, open shifts to pick up, swaps, availability, time off, email + phone notifications.
   Managers (level 2+): Build the week (grid, auto-fill, goals for labor % and productivity by week or day), Requests, Settings.
   Directors/admin: forecast sync from CFA Signal (bookmark), like the CEM sync. */
(function(){
var SC={view:'week',day:null,tab:'mine',me:null,wk:null,ws:null,side:'foh',sh:null,dirty:false,ed:null,busy:false,goalEd:false,fcPend:null,err:''};
var SIG_ORIGIN='https://signal-core.signalui.cfahome.com';
var DOW=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function $(i){return document.getElementById(i)}
function H(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(m){return typeof toast==='function'?toast(m):alert(m)}
function lv(){return window.LV?LV():1}
function lbCall(q){return api('POST',{lb:q}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||'Something went wrong.');return r})}
function hm(m){m=Math.round(m);var h=Math.floor(m/60)%24,mm=m%60;return(h%12||12)+(mm?':'+('0'+mm).slice(-2):'')+(h<12?'a':'p')}
function hmL(m){var h=Math.floor(m/60)%24,mm=m%60;return(h%12||12)+':'+('0'+mm).slice(-2)+' '+(h<12?'AM':'PM')}
function rng(s,e){return hm(s)+'–'+hm(e)}
function hrs(s,e){return(e-s)/60}
function f1(n){return(Math.round(n*10)/10).toString()}
function money(n){return'$'+Math.round(n).toLocaleString()}
function addD(ymd,n){var d=new Date(ymd+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function mon(ymd){var d=new Date(ymd+'T12:00:00Z'),w=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-w);return d.toISOString().slice(0,10)}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function dl(ymd){var d=new Date(ymd+'T12:00:00Z');return DOW[(d.getUTCDay()+6)%7]+' '+(d.getUTCMonth()+1)+'/'+d.getUTCDate()}
function dlong(ymd){var d=new Date(ymd+'T12:00:00Z');return d.toLocaleDateString([],{month:'short',day:'numeric',timeZone:'UTC'})}
function dow(ymd){return(new Date(ymd+'T12:00:00Z').getUTCDay()+6)%7}
function uid(){return Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6)}
function tOpts(sel,from,to){var o='';for(var m=from;m<=to;m+=15)o+='<option value="'+m+'"'+(m===sel?' selected':'')+'>'+hmL(m)+'</option>';return o}
function box(){return $('v_sc')}

/* ---------- load ---------- */
function loadMe(){return lbCall({op:'me'}).then(function(r){SC.me=r;SC.err='';render()},function(e){SC.err=e.message;render()})}
function loadWk(w){SC.busy=true;render();return lbCall({op:'wk',wk:w||SC.ws||mon(today())}).then(function(r){takeWk(r)},function(e){SC.busy=false;T(e.message);render()})}
function takeWk(r){SC.busy=false;SC.wk=r;SC.ws=r.wk;SC.sh=JSON.parse(JSON.stringify(r.week.shifts||[]));SC.dirty=false;SC.ed=null;if(r.msg)T(r.msg);render()}
window.scShow=function(){if(!SC.me)loadMe();if(lv()>=2&&SC.tab==='build'&&!SC.wk)loadWk();render()};
if(typeof view!=='undefined'&&view==='sched')setTimeout(function(){window.scShow()},0);
window.scBack=function(){if(SC.ed){SC.ed=null;render();return true}if(SC.goalEd){SC.goalEd=false;render();return true}return false};

/* ---------- jobs (like HotSchedules job codes), colored ---------- */
var JC=['#004f71','#3a7d44','#b35c00','#6b3fa0','#a3133a','#00838f','#5d6d1e','#8a5a00'];
function jobs(){var w=SC.wk,o={};if(!w)return[];Object.keys(w.hs||{}).forEach(function(d){(w.hs[d]||[]).forEach(function(x){var j=String(x.j||'').split(' (')[0];if(j)o[j]=1})});Object.keys(w.hist||{}).forEach(function(d){(w.hist[d]||[]).forEach(function(x){if(x.j)o[x.j]=1})});SC.sh.forEach(function(x){if(x.pos)o[x.pos]=1});return Object.keys(o).sort()}
function jcol(j){if(!j)return'#56606b';var h=0;for(var i=0;i<j.length;i++)h=(h*31+j.charCodeAt(i))>>>0;return JC[h%JC.length]}
/* ---------- people, rules ---------- */
function P(){return(SC.wk&&SC.wk.people)||[]}
function pBy(id){return P().filter(function(p){return p.id===id})[0]}
function sales(d){var f=SC.wk&&SC.wk.fc[d];if(!f)return 0;return f.e!=null&&f.e>0?f.e:f.f}
function goal(d){return(SC.wk&&SC.wk.goals[d])||{lp:20,prod:85}}
function wage(){return Number(SC.wk&&SC.wk.set.wage)||13}
function budget(d){var s=sales(d),g=goal(d);if(!s)return 0;return Math.min(s/g.prod,s*g.lp/100/wage())}
function wageOf(u){var g=SC.wk&&SC.wk.wg;return(g&&Number(g[u]))||wage()}
function dayCost(d){var t=0;SC.sh.forEach(function(x){if(x.d===d)t+=hrs(x.s,x.e)*wageOf(x.u)});return t}
function dayHrs(d,side){var t=0;SC.sh.forEach(function(x){if(x.d===d&&(!side||x.sd===side))t+=hrs(x.s,x.e)});return t}
function wkHrs(u){var t=0;SC.sh.forEach(function(x){if(x.u===u)t+=hrs(x.s,x.e)});return t}
function schoolWeek(){var off=(SC.wk&&SC.wk.set.schoolOff)||[];return off.indexOf(SC.ws)<0}
function summer(d){var m=+d.slice(5,7),dd=+d.slice(8,10);return(m>=6&&m<=8)||(m===9&&dd<=7)}
function avOf(u,d){var a=SC.wk&&SC.wk.av[u];if(!a||!a.d)return null;return a.d[dow(d)]}
function toOf(u,d){return((SC.wk&&SC.wk.to)||[]).filter(function(x){return x.u===u&&(x.st==='ok'||x.st==='pending')&&d>=x.from&&d<=x.to})[0]||null}
/* warnings for one shift (and the week it sits in) */
function warns(x){var w=[],p=pBy(x.u);if(!p)return['This person is not on the team list.'];
  SC.sh.forEach(function(y){if(y!==x&&y.id!==x.id&&y.u===x.u&&y.d===x.d&&y.s<x.e&&x.s<y.e)w.push('Overlaps another shift that day ('+rng(y.s,y.e)+').')});
  var a=avOf(x.u,x.d);if(a&&!a.length)w.push('Not available on '+DOW[dow(x.d)]+'.');else if(a&&a.length&&!a.some(function(r){return r[0]<=x.s&&r[1]>=x.e}))w.push('Outside their availability ('+a.map(function(r){return rng(r[0],r[1])}).join(', ')+').');
  var t=toOf(x.u,x.d);if(t)w.push('Time off '+(t.st==='ok'?'approved':'requested')+(t.s!=null?' '+rng(t.s,t.e):'')+'.');
  var tot=wkHrs(x.u),ot=Number(SC.wk.set.ot)||40;if(tot>ot)w.push(f1(tot)+' hours this week (over '+ot+').');
  var mx=SC.wk.av[x.u]&&SC.wk.av[x.u].max;if(mx&&tot>mx)w.push('Asked for no more than '+mx+' hours a week.');
  var dayH=0,days={};SC.sh.forEach(function(y){if(y.u===x.u){days[y.d]=1;if(y.d===x.d)dayH+=hrs(y.s,y.e)}});
  if(p.mn==='14'){var sw=schoolWeek(),sd=sw&&dow(x.d)<5,late=summer(x.d)?21*60:19*60;
    if(x.s<7*60||x.e>late)w.push('Age 14–15: only 7a to '+(late===1260?'9p':'7p')+'.');
    if(sd&&dayH>3)w.push('Age 14–15: no more than 3 hours on a school day.');else if(dayH>8)w.push('Age 14–15: no more than 8 hours a day.');
    if(sw&&tot>18)w.push('Age 14–15: no more than 18 hours in a school week.');else if(tot>40)w.push('Age 14–15: no more than 40 hours a week.');
    if(Object.keys(days).length>6)w.push('Age 14–15: no more than 6 days a week.')}
  if(p.mn==='16'&&schoolWeek()){var di=dow(x.d);if(di<=3&&x.e>22*60)w.push('Age 16–17 in school: not after 10p on a night before a school day.');if(di<=4&&x.s<5*60)w.push('Age 16–17 in school: not before 5a on a school day.')}
  return w}

/* ---------- render ---------- */
function render(){var b=box();if(!b||b.hidden)return;var y=window.scrollY,h='';
  if(lv()>=2)h+='<div class="sctabs" role="tablist">'+[['mine','My schedule'],['build','Build'],['req','Requests'+(reqCount()?' ('+reqCount()+')':'')],['set','Settings']].map(function(t){return'<button role="tab" class="'+(SC.tab===t[0]?'on':'')+'" data-sct="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>';
  if(SC.fcPend)h+=fcPendHtml();
  if(SC.tab==='mine'||lv()<2)h+=mineHtml();else if(SC.tab==='build')h+=buildHtml();else if(SC.tab==='req')h+=reqHtml();else h+=setHtml();
  if(SC.ed)h+=edHtml();if(SC.goalEd)h+=goalHtml();
  b.innerHTML=h;wire(b);if(!SC.ed&&!SC.goalEd)window.scrollTo(0,y)}
function reqCount(){if(!SC.wk)return 0;return SC.wk.to.filter(function(x){return x.st==='pending'}).length+SC.wk.sw.filter(function(x){return x.st==='pending'}).length}

/* ----- My schedule ----- */
function mineHtml(){var r=SC.me;if(SC.err&&!r)return'<div class="card"><p>'+H(SC.err)+'</p><button id="sc_retry">Try again</button></div>';if(!r)return'<div class="card"><p class="small">Loading your schedule…</p></div>';
  var h='<div class="card"><h3>My shifts</h3>';
  if(!r.shifts.length)h+='<p class="small">'+(r.pubWeeks.length?'No shifts for you in the posted weeks.':'No schedule is posted yet.')+'</p>';
  else h+='<div class="scmy">'+r.shifts.map(function(x){var off=r.sw.filter(function(w){return w.sh===x.id&&(w.st==='open'||w.st==='pending')})[0];
    return'<div class="scrow"><div><b>'+H(dl(x.d))+'</b> <span class="sctime">'+H(rng(x.s,x.e))+'</span> <span class="small">'+f1(hrs(x.s,x.e))+' h'+(x.pos?' · '+H(x.pos):'')+'</span>'+(off?'<div class="small scwait">'+(off.st==='pending'?H(off.tn)+' wants it, waiting for a manager':off.to?'Offered to '+H(nameOf(off.to)):'Posted for pickup')+'</div>':'')+'</div>'+
      (off?'<button class="scmini" data-swc="'+off.id+'">Cancel</button>':'<button class="scmini" data-swo="'+x.id+'">Release / trade</button>')+'</div>'}).join('')+'</div>';
  var tot=0;r.shifts.forEach(function(x){tot+=hrs(x.s,x.e)});if(r.shifts.length)h+='<p class="small" style="margin:8px 0 0">'+f1(tot)+' hours in the posted weeks.</p>';
  h+='</div>';
  if(SC.offer)h+=offerHtml();
  if(r.open.length)h+='<div class="card"><h3>Shift pool</h3>'+r.open.map(function(w){return'<div class="scrow"><div><b>'+H(dl(w.d))+'</b> <span class="sctime">'+H(rng(w.s,w.e))+'</span><div class="small">'+H(w.fn)+(w.to?' asked you to take it':' is giving it away')+'</div></div><button class="scmini scgo" data-swt="'+w.id+'">Take it</button></div>'}).join('')+'<p class="small" style="margin:8px 0 0">A manager approves every pickup.</p></div>';
  var mine=r.sw.filter(function(w){return w.to===r.me.id&&w.from!==r.me.id});if(mine.length)h+='<div class="card"><h3>Shifts you asked for</h3>'+mine.map(function(w){return'<div class="scrow"><div><b>'+H(dl(w.d))+'</b> '+H(rng(w.s,w.e))+' <span class="small">from '+H(w.fn)+'</span></div><span class="scst '+w.st+'">'+stTxt(w.st)+'</span></div>'}).join('')+'</div>';
  h+=avHtml(r)+toHtml(r)+notifHtml(r);return h}
function nameOf(id){var t=(SC.me&&SC.me.team)||[],p=t.filter(function(x){return x.id===id})[0];return p?p.n:'someone'}
function stTxt(s){return{pending:'Waiting',ok:'Approved',no:'Denied',open:'Open',cancel:'Canceled'}[s]||s}
function offerHtml(){var r=SC.me,x=r.shifts.filter(function(s){return s.id===SC.offer})[0];if(!x)return'';
  return'<div class="card scoffer"><h3>Release or trade this shift</h3><p class="small">'+H(dl(x.d)+' '+rng(x.s,x.e))+'</p><label class="small">Who should get it?<select id="sc_oto"><option value="">Anyone (put it in the shift pool)</option>'+r.team.map(function(p){return'<option value="'+H(p.id)+'">'+H(p.n)+'</option>'}).join('')+'</select></label>'+
    '<p class="small">You keep the shift until a manager approves the pickup.</p><div class="scbtns"><button class="primary" id="sc_osend">Send</button><button id="sc_ocx">Cancel</button></div></div>'}
function avHtml(r){var a=r.av||{d:[null,null,null,null,null,null,null]},h='<div class="card"><h3>My availability</h3><p class="small" style="margin:0 0 8px">When you can work each week. Managers see this when they build the schedule.</p><div class="scav">';
  for(var i=0;i<6;i++){var v=a.d?a.d[i]:null,mode=v==null?'any':!v.length?'no':'set',r0=v&&v[0]?v[0]:[360,1320];
    h+='<div class="scavr"><b>'+DOW[i]+'</b><select data-avm="'+i+'"><option value="any"'+(mode==='any'?' selected':'')+'>Any time</option><option value="set"'+(mode==='set'?' selected':'')+'>Only…</option><option value="no"'+(mode==='no'?' selected':'')+'>Not available</option></select>'+
      '<span class="scavt"'+(mode==='set'?'':' hidden')+' id="sc_avt'+i+'"><select data-avf="'+i+'">'+tOpts(r0[0],300,1380)+'</select> to <select data-avt="'+i+'">'+tOpts(r0[1],360,1440)+'</select></span></div>'}
  h+='</div><label class="small">Most hours a week (blank = no limit)<input id="sc_avmax" type="number" min="0" max="60" inputmode="numeric" value="'+(a.max||'')+'"></label><label class="small">Note for managers<input id="sc_avnote" maxlength="300" value="'+H(a.note||'')+'" placeholder="Example: school until 3p on weekdays"></label>'+
    '<button class="primary" id="sc_avsave">Save availability</button>'+(a.upd?'<span class="small" style="margin-left:8px">Saved '+H(new Date(a.upd).toLocaleDateString())+'</span>':'')+'</div>';return h}
function toHtml(r){var h='<div class="card"><h3>Time off</h3><div class="scto"><label class="small">First day<input type="date" id="sc_tof" min="'+today()+'"></label><label class="small">Last day<input type="date" id="sc_tot" min="'+today()+'"></label></div>'+
  '<label class="small scchk"><input type="checkbox" id="sc_topart"> Only part of the day</label><div class="scto" id="sc_toparts" hidden><label class="small">From<select id="sc_tos">'+tOpts(360,300,1380)+'</select></label><label class="small">To<select id="sc_toe">'+tOpts(840,360,1440)+'</select></label></div>'+
  '<label class="small">Reason (optional)<input id="sc_towhy" maxlength="200"></label><button class="primary" id="sc_tosend">Request time off</button>';
  if(r.to.length)h+='<div class="sclist">'+r.to.map(function(x){return'<div class="scrow"><div><b>'+H(dlong(x.from)+(x.to!==x.from?' – '+dlong(x.to):''))+'</b>'+(x.s!=null?' <span class="small">'+H(rng(x.s,x.e))+'</span>':'')+(x.why?'<div class="small">'+H(x.why)+'</div>':'')+'</div><span class="scst '+x.st+'">'+stTxt(x.st)+'</span>'+(x.st==='pending'?'<button class="scmini" data-toc="'+x.id+'">Cancel</button>':'')+'</div>'}).join('')+'</div>';
  return h+'</div>'}
function notifHtml(r){var can='serviceWorker' in navigator&&'PushManager' in window,ios=/iphone|ipad/i.test(navigator.userAgent),inst=window.matchMedia&&matchMedia('(display-mode: standalone)').matches;
  var h='<div class="card"><h3>Notifications</h3><label class="small">Email me when the schedule is posted or changes<input id="sc_em" type="email" inputmode="email" autocomplete="email" value="'+H(r.em||'')+'" placeholder="you@example.com"></label><button id="sc_emsave">Save email</button>';
  h+='<div style="margin-top:12px"><b class="small">Phone notifications</b><p class="small" style="margin:4px 0 8px">'+(r.push?'On for '+r.push+' device'+(r.push>1?'s':'')+'.':'Get an alert on this phone when the schedule is posted, and when a request is approved.')+'</p>';
  if(!can)h+='<p class="small">'+(ios&&!inst?'On iPhone: add the portal to your Home Screen first (Share › Add to Home Screen), open it from there, then come back here.':'This browser can not show notifications.')+'</p>';
  else h+='<button id="sc_push">'+(r.push?'Turn on for this device too':'Turn on notifications')+'</button>';
  return h+'</div></div>'}

/* ----- Build ----- */
function buildHtml(){var w=SC.wk;if(!w)return'<div class="card"><p class="small">Loading the week…</p></div>';
  var days=w.days.slice(0,6).concat(SC.sh.some(function(x){return x.d===w.days[6]})?[w.days[6]]:[]);
  var st=w.week.pub?(SC.dirty||w.week.dirty?'<span class="scchip warn">Changed since posted</span>':'<span class="scchip ok">Posted</span>'):'<span class="scchip">Draft</span>';
  var h='<div class="card scwkbar"><div class="scwknav"><button id="sc_prev" aria-label="Previous week">‹</button><div><b>Week of '+H(dlong(w.wk))+'</b> '+st+'</div><button id="sc_next" aria-label="Next week">›</button></div>'+
    '<div class="scseg" role="group" aria-label="Side">'+['foh','boh','all'].map(function(s){return'<button class="'+(SC.side===s?'on':'')+'" data-scs="'+s+'">'+(s==='all'?'All':s.toUpperCase())+'</button>'}).join('')+'</div>'+
    '<label class="small scchk"><input type="checkbox" id="sc_school"'+(schoolWeek()?'':' checked')+'> No school this week (minor hour limits relax)</label></div>';
  var S=0,Hh=0,B=0;days.forEach(function(d){S+=sales(d);Hh+=dayHrs(d);B+=budget(d)});var lab=0;days.forEach(function(d){lab+=dayCost(d)});var lp=S?lab/S*100:0,pr=Hh?S/Hh:0,gw=w.goalWk||{},gl=gw.lp||w.set.lp,gp=gw.prod||w.set.prod;
  h+='<div class="scsum"><div><span>Proj. sales</span><b>'+(S?money(S):'—')+'</b></div><div><span>Hours</span><b>'+f1(Hh)+'</b>'+(S?'<small>budget '+f1(B)+'</small>':'')+'</div><div class="'+(S?(lp<=gl?'ok':'lo'):'')+'"><span>Labor %</span><b>'+(S?f1(lp)+'%':'—')+'</b><small>goal &lt; '+gl+'%</small></div><div class="'+(S?(pr>=gp?'ok':'lo'):'')+'"><span>SPLH</span><b>'+(S?'$'+f1(pr):'—')+'</b><small>goal $'+gp+'+</small></div><button class="scmini" id="sc_goal">Goals</button></div>';
  if(!S)h+='<p class="small" style="margin:0 0 8px">No forecast for this week yet. '+(lv()>=3?'Sync it from CFA Signal (Settings › Forecast).':'Ask the admin to sync the forecast.')+'</p>';
  h+='<div class="sctools"><div class="scseg" role="group" aria-label="View"><button class="'+(SC.view==='week'?'on':'')+'" data-scv="week">Week</button><button class="'+(SC.view==='day'?'on':'')+'" data-scv="day">Day</button></div><button id="sc_auto">Auto-fill</button><button id="sc_copy"'+(w.prev.length?'':' disabled')+'>Copy last week</button><button id="sc_hs"'+(Object.keys(w.hs).length?'':' disabled')+'>Import HotSchedules</button><button id="sc_clear">Clear</button></div>';
  var has={};SC.sh.forEach(function(x){has[x.u]=1});
  var ppl=P().filter(function(p){return(SC.side==='all'||p.sd===SC.side||SC.sh.some(function(x){return x.u===p.id&&x.sd===SC.side}))&&(SC.who!=='sch'||has[p.id])}).sort(function(a,b){return(has[b.id]?1:0)-(has[a.id]?1:0)||a.n.localeCompare(b.n)});
  h+='<div class="sctools"><div class="scseg" role="group" aria-label="Who"><button class="'+(SC.who!=='sch'?'on':'')+'" data-scw="all">Everyone</button><button class="'+(SC.who==='sch'?'on':'')+'" data-scw="sch">Scheduled only</button></div><input id="sc_find" class="scfind" placeholder="Find a name" value="'+H(SC.find||'')+'"></div>';
  if(SC.find){var fq=SC.find.toLowerCase();ppl=ppl.filter(function(p){return p.n.toLowerCase().indexOf(fq)>=0})}
  if(SC.view==='day')h+=dayHtml(days,ppl);else h+=weekHtml(days,ppl);
  if(!ppl.length)h+='<p class="small">No one on this side yet. People come from the portal sign-in list.</p>';
  h+='<div class="scfoot"><button id="sc_save"'+(SC.dirty?'':' disabled')+'>'+(SC.dirty?'Save draft':'Saved')+'</button><button class="primary" id="sc_pub">'+(w.week.pub?'Post changes':'Post schedule')+'</button>'+(w.week.pub?'<button id="sc_unpub" class="scmini">Unpost</button>':'')+'</div>';
  return h}
/* week grid with HotSchedules-style totals rows under it */
function weekHtml(days,ppl){var w=SC.wk,side=SC.side==='all'?null:SC.side,h='<div class="scgridw"><table class="scgrid"><thead><tr><th class="scname">Employee</th>'+days.map(function(d){return'<th><button class="scdayl" data-scd="'+d+'">'+H(dl(d))+'</button></th>'}).join('')+'<th>Week</th></tr></thead><tbody>';
  ppl.forEach(function(p){var t=wkHrs(p.id),ot=Number(w.set.ot)||40,bad=SC.sh.some(function(x){return x.u===p.id&&warns(x).length});
    h+='<tr><th class="scname"><b>'+H(p.n)+'</b><small>'+(p.mn?(p.mn==='14'?'14–15':'16–17')+' · ':'')+(p.sd==='boh'?'BOH':'FOH')+(bad?' · ⚠':'')+'</small></th>';
    days.forEach(function(d){var mine=SC.sh.filter(function(x){return x.u===p.id&&x.d===d&&(!side||x.sd===side)}).sort(function(a,b){return a.s-b.s}),to=toOf(p.id,d),a=avOf(p.id,d),na=a&&!a.length;
      h+='<td class="'+(to?(to.st==='ok'?'scoff':'scoffp'):na?'scna':'')+'" data-scc="'+H(p.id)+'|'+d+'">'+mine.map(function(x){return'<button class="scchipx'+(warns(x).length?' bad':'')+'" style="--jc:'+jcol(x.pos)+'" data-sce="'+x.id+'">'+H(rng(x.s,x.e))+(x.pos?'<i>'+H(x.pos)+'</i>':'')+'</button>'}).join('')+
        (!mine.length?'<span class="sccellhint">'+(to?(to.st==='ok'?'Time off':'Off?'):na?'Unavailable':'+')+'</span>':'')+'</td>'});
    h+='<td class="scwt'+(t>ot?' lo':'')+'">'+f1(t)+'</td></tr>'});
  var row=function(lbl,fn,tot,cls){return'<tr class="sctot'+(cls?' '+cls:'')+'"><th class="scname">'+lbl+'</th>'+days.map(function(d){return'<td>'+fn(d)+'</td>'}).join('')+'<td>'+tot+'</td></tr>'};
  var S=0,Hh=0,lab=0;days.forEach(function(d){S+=sales(d);Hh+=dayHrs(d);lab+=dayCost(d)});
  var lpC=function(d){var s=sales(d),hh=dayHrs(d);if(!s||!hh)return'—';var v=dayCost(d)/s*100;return'<span class="'+(v<=goal(d).lp?'ok':'lo')+'">'+f1(v)+'%</span>'},prC=function(d){var s=sales(d),hh=dayHrs(d);if(!s||!hh)return'—';var v=s/hh;return'<span class="'+(v>=goal(d).prod?'ok':'lo')+'">$'+f1(v)+'</span>'};
  h+='</tbody><tfoot>'+row('Proj. sales',function(d){return sales(d)?money(sales(d)):'—'},S?money(S):'—')+row('Sched. hours',function(d){return f1(dayHrs(d))+(budget(d)?'<small> / '+f1(budget(d))+'</small>':'')},f1(Hh))+
    row('Labor $',function(d){return dayHrs(d)?money(dayCost(d)):'—'},Hh?money(lab):'—')+row('Labor %',lpC,S&&Hh?f1(lab/S*100)+'%':'—')+row('SPLH',prC,S&&Hh?'$'+f1(S/Hh):'—')+
    row('Goal',function(d){var g=goal(d);return'<small>&lt;'+g.lp+'% · $'+g.prod+(w.goalDay[d]?' ★':'')+'</small>'},'','scg')+'</tfoot></table></div>';
  return h}
/* day view: one bar per shift on a 5a–11p line, and how many people are on each hour (like HotSchedules' day chart) */
function dayHtml(days,ppl){var w=SC.wk,d=SC.day&&days.indexOf(SC.day)>=0?SC.day:(days.indexOf(today())>=0?today():days[0]),side=SC.side==='all'?null:SC.side,A=300,Z=1380,span=Z-A;SC.day=d;
  var h='<div class="scdaynav">'+days.map(function(x){return'<button class="'+(x===d?'on':'')+'" data-scd="'+x+'">'+H(dl(x))+'</button>'}).join('')+'</div>';
  var hours=[];for(var m=A;m<Z;m+=60)hours.push(m);
  var cnt=function(m){var n=0;SC.sh.forEach(function(x){if(x.d===d&&(!side||x.sd===side)&&x.s<m+60&&x.e>m)n++});return n};
  h+='<div class="scgantt"><div class="scgrow2 scghd"><span></span><div class="scgline">'+hours.map(function(m){return'<i style="left:'+((m-A)/span*100)+'%">'+H(hm(m))+'</i>'}).join('')+'</div></div>';
  ppl.forEach(function(p){var mine=SC.sh.filter(function(x){return x.u===p.id&&x.d===d&&(!side||x.sd===side)});var to=toOf(p.id,d);if(!mine.length&&!SC.dayAll)return;
    h+='<div class="scgrow2"><b class="scgn">'+H(p.n.split(' ')[0]+' '+(p.n.split(' ')[1]||'').charAt(0))+'</b><div class="scgline" data-scc="'+H(p.id)+'|'+d+'">'+mine.map(function(x){var l=Math.max(0,(x.s-A)/span*100),wd=Math.max(4,(Math.min(Z,x.e)-Math.max(A,x.s))/span*100);
      return'<button class="scbar'+(warns(x).length?' bad':'')+'" style="left:'+l+'%;width:'+wd+'%;--jc:'+jcol(x.pos)+'" data-sce="'+x.id+'">'+H(rng(x.s,x.e))+(x.pos?' · '+H(x.pos):'')+'</button>'}).join('')+(to?'<span class="scgoff">'+(to.st==='ok'?'Time off':'Off?')+'</span>':'')+'</div></div>'});
  h+='<div class="scgrow2 scgcnt"><b class="scgn">On</b><div class="scgline">'+hours.map(function(m){var n=cnt(m);return'<i style="left:'+((m-A)/span*100)+'%;width:'+(60/span*100)+'%" class="'+(n?'':'z')+'">'+n+'</i>'}).join('')+'</div></div></div>';
  h+='<label class="small scchk"><input type="checkbox" id="sc_dayall"'+(SC.dayAll?' checked':'')+'> Show everyone (tap a row to add a shift)</label>';
  var s=sales(d),hh=dayHrs(d);h+='<p class="small">'+H(dl(d))+': '+(s?money(s)+' projected · ':'')+f1(hh)+' hours'+(s&&hh?' · labor '+f1(dayCost(d)/s*100)+'% · SPLH $'+f1(s/hh):'')+'</p>';
  return h}
function edHtml(){var e=SC.ed,p=pBy(e.u),x=e,w=warns(x),pos=(window.suDbg&&suDbg().S.db&&suDbg().S.db.positions)||[];
  return'<div class="scsheet" role="dialog" aria-modal="true" aria-label="Shift"><div class="scsbg" id="sc_edx2"></div><div class="scsp"><div class="scsh"><div><b>'+H(p?p.n:'')+'</b><div class="small">'+H(dl(x.d))+'</div></div><button class="scx" id="sc_edx" aria-label="Close">✕</button></div>'+
    '<div class="scto"><label class="small">Start<select id="sc_es">'+tOpts(x.s,240,1440)+'</select></label><label class="small">End<select id="sc_ee">'+tOpts(x.e,300,1500)+'</select></label></div>'+
    '<div class="scseg" role="group" aria-label="Side">'+['foh','boh'].map(function(s){return'<button class="'+(x.sd===s?'on':'')+'" data-ess="'+s+'">'+s.toUpperCase()+'</button>'}).join('')+'</div>'+
    '<label class="small">Job<input id="sc_epos" maxlength="40" value="'+H(x.pos||'')+'" list="sc_poslist" placeholder="Example: FOH Team Member"><datalist id="sc_poslist">'+jobs().concat(pos).map(function(n){return'<option value="'+H(n)+'">'}).join('')+'</datalist></label>'+
    '<label class="small">Note (optional)<input id="sc_enote" maxlength="120" value="'+H(x.note||'')+'"></label>'+
    '<p class="small"><b>'+f1(hrs(x.s,x.e))+' hours</b> · '+f1(wkHrs(x.u)+(e.isNew?hrs(x.s,x.e):0))+' this week</p>'+
    (w.length?'<ul class="scwarn">'+w.map(function(t){return'<li>'+H(t)+'</li>'}).join('')+'</ul>':'')+
    '<div class="scbtns"><button class="primary" id="sc_eok">'+(e.isNew?'Add shift':'Done')+'</button>'+(e.isNew?'':'<button id="sc_edel">Delete</button>')+'</div></div></div>'}
function goalHtml(){var w=SC.wk,g=w.goalWk||{};
  return'<div class="scsheet" role="dialog" aria-modal="true" aria-label="Goals"><div class="scsbg" id="sc_gx2"></div><div class="scsp"><div class="scsh"><b>Goals for the week of '+H(dlong(w.wk))+'</b><button class="scx" id="sc_gx" aria-label="Close">✕</button></div>'+
    '<p class="small">Blank = use the store default (labor under '+w.set.lp+'%, productivity $'+w.set.prod+'+). A day goal wins over the week goal.</p>'+
    '<div class="scgrow"><b>This week</b><label class="small">Labor % under<input type="number" step="0.5" id="sc_gwl" value="'+(g.lp||'')+'" placeholder="'+w.set.lp+'"></label><label class="small">Productivity $<input type="number" step="1" id="sc_gwp" value="'+(g.prod||'')+'" placeholder="'+w.set.prod+'"></label><button class="scmini" id="sc_gws">Save</button></div>'+
    w.days.slice(0,6).map(function(d){var y=w.goalDay[d]||{};return'<div class="scgrow"><b>'+H(dl(d))+'</b><label class="small">Labor %<input type="number" step="0.5" data-gdl="'+d+'" value="'+(y.lp||'')+'" placeholder="'+goal(d).lp+'"></label><label class="small">Prod $<input type="number" step="1" data-gdp="'+d+'" value="'+(y.prod||'')+'" placeholder="'+goal(d).prod+'"></label><button class="scmini" data-gds="'+d+'">Save</button></div>'}).join('')+
    '<div class="scgrow"><b>Store default</b><label class="small">Labor %<input type="number" step="0.5" id="sc_gdl" value="'+w.set.lp+'"></label><label class="small">Prod $<input type="number" step="1" id="sc_gdp" value="'+w.set.prod+'"></label><button class="scmini" id="sc_gds">Save</button></div></div></div>'}

/* ----- Requests ----- */
function reqHtml(){var w=SC.wk;if(!w)return'<div class="card"><p class="small">Loading…</p></div>';var nm=function(id){var p=pBy(id);return p?p.n:'?'};
  var to=w.to.filter(function(x){return x.st==='pending'}),sw=w.sw.filter(function(x){return x.st==='pending'}),op=w.sw.filter(function(x){return x.st==='open'});
  var h='<div class="card"><h3>Time off to approve</h3>'+(to.length?to.map(function(x){var clash=SC.sh.filter(function(y){return y.u===x.u&&y.d>=x.from&&y.d<=x.to}).length;
    return'<div class="scrow"><div><b>'+H(x.n||nm(x.u))+'</b> '+H(dlong(x.from)+(x.to!==x.from?' – '+dlong(x.to):''))+(x.s!=null?' '+H(rng(x.s,x.e)):'')+(x.why?'<div class="small">'+H(x.why)+'</div>':'')+(clash?'<div class="small lo">Has '+clash+' shift'+(clash>1?'s':'')+' then in this week</div>':'')+'</div><span class="scbtn2"><button class="scmini scgo" data-tos="'+x.id+'|ok">Approve</button><button class="scmini" data-tos="'+x.id+'|no">Deny</button></span></div>'}).join(''):'<p class="small">Nothing waiting.</p>')+'</div>';
  h+='<div class="card"><h3>Shift pickups to approve</h3>'+(sw.length?sw.map(function(x){return'<div class="scrow"><div><b>'+H(x.tn)+'</b> takes <b>'+H(x.fn)+'</b>’s shift<div class="small">'+H(dl(x.d)+' '+rng(x.s,x.e))+'</div></div><span class="scbtn2"><button class="scmini scgo" data-sws="'+x.id+'|ok">Approve</button><button class="scmini" data-sws="'+x.id+'|no">Deny</button></span></div>'}).join(''):'<p class="small">Nothing waiting.</p>')+'</div>';
  if(op.length)h+='<div class="card"><h3>Posted for pickup</h3>'+op.map(function(x){return'<div class="scrow"><div><b>'+H(x.fn)+'</b> '+H(dl(x.d)+' '+rng(x.s,x.e))+(x.to?'<div class="small">offered to '+H(nm(x.to))+'</div>':'')+'</div><button class="scmini" data-swx="'+x.id+'">Cancel</button></div>'}).join('')+'</div>';
  return h}

/* ----- Settings ----- */
function setHtml(){var w=SC.wk;if(!w)return'<div class="card"><p class="small">Loading…</p></div>';var s=w.set;
  var h='<div class="card"><h3>Labor settings</h3><div class="scto"><label class="small">Average wage $/hour<input type="number" step="0.25" id="sc_swage" value="'+s.wage+'"></label><label class="small">Overtime after (hours/week)<input type="number" id="sc_sot" value="'+s.ot+'"></label></div>'+
    '<label class="small scchk"><input type="checkbox" id="sc_sfeed"'+(s.feed?' checked':'')+'> Setups use the posted schedule (instead of the HotSchedules sync)</label><button class="primary" id="sc_ssave">Save</button>'+
    '<p class="small" style="margin:8px 0 0">'+w.em+' team member'+(w.em===1?' has':'s have')+' an email on file. '+w.nps+' get phone notifications.</p></div>';
  h+='<div class="card"><h3>Minors</h3><p class="small" style="margin:0 0 8px">Mark minors so the schedule warns about hour limits: 14–15 (federal and Alabama limits) and 16–17 in school (no 10p–5a before a school day). Check the rules with HR.</p><div class="scminors">'+
    P().map(function(p){return'<label class="scmr"><span>'+H(p.n)+'</span><select data-mn="'+H(p.id)+'"><option value="">Adult</option><option value="14"'+(p.mn==='14'?' selected':'')+'>14–15</option><option value="16"'+(p.mn==='16'?' selected':'')+'>16–17 in school</option></select><select data-sdp="'+H(p.id)+'"><option value="foh"'+(p.sd==='foh'?' selected':'')+'>FOH</option><option value="boh"'+(p.sd==='boh'?' selected':'')+'>BOH</option></select></label>'}).join('')+'</div><button class="primary" id="sc_msave">Save minors and sides</button></div>';
  if(lv()>=3)h+='<div class="card"><h3>Team data from HotSchedules</h3><p class="small">'+(w.hsAt?'Last synced '+H(new Date(w.hsAt).toLocaleString())+'. '+Object.keys(w.wg||{}).length+' pay rates on file.':'Not synced yet.')+' Brings in availability, max hours, pay rates, emails and time off. Pay rates are seen only by the admin and directors. Others see labor cost from the average wage.</p><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open <a href="https://app.hotschedules.com/" target="_blank" rel="noopener">HotSchedules</a>, signed in.</li><li>Tap your <b>Sync to Portal</b> bookmark, then <b>Team data</b>, then <b>Send to Portal</b>.</li></ol></div>';
  if(lv()>=3)h+='<div class="card"><h3>Forecast</h3><p class="small">'+(Object.keys(w.fc).length?'This week has a forecast for '+Object.keys(w.fc).length+' days.':'No forecast for this week yet.')+'</p><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open <a href="https://signal-core.signalui.cfahome.com/forecasting?product-items=breader&type=sales&granularity=week&view=table" target="_blank" rel="noopener">Forecasting in CFA Signal</a>, signed in, and wait for the numbers.</li><li>Tap your <b>Sync to Portal</b> bookmark, then <b>Send to Portal</b>. It reads this week and the next 2.</li></ol></div>';
  return h}
function fcPendHtml(){var d=SC.fcPend,ks=Object.keys(d).sort();return'<div class="card"><h3>Forecast from CFA Signal</h3><p class="small">'+ks.length+' days: '+H(dlong(ks[0]))+' – '+H(dlong(ks[ks.length-1]))+'</p><button class="primary" id="sc_fcgo">Save forecast</button> <button id="sc_fcx">Discard</button></div>'}

/* ---------- actions ---------- */
function wire(b){var q=function(s){return b.querySelectorAll(s)},on=function(id,f){var e=$(id);if(e)e.onclick=f};
  q('[data-sct]').forEach(function(x){x.onclick=function(){if(SC.dirty&&SC.tab==='build'&&x.dataset.sct!=='build'&&!confirm('Leave without saving this week?'))return;SC.tab=x.dataset.sct;if(SC.tab!=='mine'&&!SC.wk)loadWk();if(SC.tab==='mine')loadMe();render()}});
  on('sc_retry',loadMe);
  /* my schedule */
  q('[data-swo]').forEach(function(x){x.onclick=function(){SC.offer=x.dataset.swo;render()}});
  on('sc_ocx',function(){SC.offer=null;render()});
  on('sc_osend',function(){var to=$('sc_oto').value,id=SC.offer;SC.offer=null;lbCall({op:'sw',offer:id,toU:to}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message);render()})});
  q('[data-swc]').forEach(function(x){x.onclick=function(){lbCall({op:'sw',cancel:x.dataset.swc}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message)})}});
  q('[data-swt]').forEach(function(x){x.onclick=function(){x.disabled=true;lbCall({op:'sw',take:x.dataset.swt}).then(function(r){SC.me=r;T(r.msg);render()},function(e){x.disabled=false;T(e.message)})}});
  q('[data-avm]').forEach(function(x){x.onchange=function(){var t=$('sc_avt'+x.dataset.avm);if(t)t.hidden=x.value!=='set'}});
  on('sc_avsave',function(){var d=[];for(var i=0;i<7;i++){var m=b.querySelector('[data-avm="'+i+'"]');if(!m){d.push(null);continue}
      if(m.value==='any')d.push(null);else if(m.value==='no')d.push([]);else{var f=+b.querySelector('[data-avf="'+i+'"]').value,t=+b.querySelector('[data-avt="'+i+'"]').value;if(t<=f){T(DOW[i]+': the end time is before the start.');return}d.push([[f,t]])}}
    lbCall({op:'av',av:{d:d,max:$('sc_avmax').value,note:$('sc_avnote').value}}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message)})});
  var tp=$('sc_topart');if(tp)tp.onchange=function(){$('sc_toparts').hidden=!tp.checked};
  on('sc_tosend',function(){var f=$('sc_tof').value,t=$('sc_tot').value||f,part=$('sc_topart').checked;if(!f){T('Pick the first day off.');return}
    var o={from:f,to:t,why:$('sc_towhy').value};if(part){o.s=+$('sc_tos').value;o.e=+$('sc_toe').value;if(o.e<=o.s){T('The end time is before the start.');return}}
    lbCall({op:'to',to:o}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message)})});
  q('[data-toc]').forEach(function(x){x.onclick=function(){lbCall({op:'to',cancel:x.dataset.toc}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message)})}});
  on('sc_emsave',function(){lbCall({op:'em',em:$('sc_em').value.trim()}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message)})});
  on('sc_push',pushOn);
  /* build */
  on('sc_prev',function(){if(SC.dirty&&!confirm('Leave this week without saving?'))return;loadWk(addD(SC.ws,-7))});
  on('sc_next',function(){if(SC.dirty&&!confirm('Leave this week without saving?'))return;loadWk(addD(SC.ws,7))});
  q('[data-scs]').forEach(function(x){x.onclick=function(){SC.side=x.dataset.scs;render()}});
  q('[data-scv]').forEach(function(x){x.onclick=function(){SC.view=x.dataset.scv;render()}});
  q('[data-scw]').forEach(function(x){x.onclick=function(){SC.who=x.dataset.scw;render()}});
  var fd=$('sc_find');if(fd)fd.oninput=function(){SC.find=fd.value;clearTimeout(SC._ft);SC._ft=setTimeout(function(){render();var n=$('sc_find');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)};
  q('[data-scd]').forEach(function(x){x.onclick=function(){SC.day=x.dataset.scd;SC.view='day';render()}});
  var da=$('sc_dayall');if(da)da.onchange=function(){SC.dayAll=da.checked;render()};
  var sch=$('sc_school');if(sch)sch.onchange=function(){var off=(SC.wk.set.schoolOff||[]).filter(function(d){return d!==SC.ws});if(sch.checked)off.push(SC.ws);SC.wk.set.schoolOff=off;lbCall({op:'set',wk:SC.ws,set:{schoolOff:off}}).then(function(){T(sch.checked?'Marked: no school this week.':'Marked: school week.');render()},function(e){T(e.message)})};
  q('[data-scc]').forEach(function(td){td.onclick=function(ev){if(ev.target.closest('[data-sce]'))return;var a=td.dataset.scc.split('|'),p=pBy(a[0]),u=usual(a[0],dow(a[1]),p.sd);if(td.classList.contains('scgline')){var rc=td.getBoundingClientRect(),m=300+Math.round((ev.clientX-rc.left)/rc.width*1080/30)*30,ln=u[1]-u[0];u=[Math.max(240,Math.min(1380,m)),Math.min(1500,Math.max(240,m)+ln)]}SC.ed={isNew:true,id:uid(),u:a[0],d:a[1],s:u[0],e:u[1],sd:SC.side==='all'?p.sd:SC.side,pos:'',note:''};render()}});
  q('[data-sce]').forEach(function(x){x.onclick=function(){var s=SC.sh.filter(function(y){return y.id===x.dataset.sce})[0];if(!s)return;SC.ed=Object.assign({isNew:false,ref:s},JSON.parse(JSON.stringify(s)));render()}});
  var es=$('sc_es'),ee=$('sc_ee');if(es)es.onchange=function(){SC.ed.s=+es.value;render()};if(ee)ee.onchange=function(){SC.ed.e=+ee.value;render()};
  q('[data-ess]').forEach(function(x){x.onclick=function(){SC.ed.sd=x.dataset.ess;render()}});
  var epos=$('sc_epos');if(epos)epos.oninput=function(){SC.ed.pos=epos.value};var en=$('sc_enote');if(en)en.oninput=function(){SC.ed.note=en.value};
  on('sc_edx',function(){SC.ed=null;render()});on('sc_edx2',function(){SC.ed=null;render()});
  on('sc_eok',function(){var e=SC.ed;if(e.e<=e.s){T('The end time is before the start.');return}var o={id:e.id,u:e.u,d:e.d,s:e.s,e:e.e,sd:e.sd,pos:(e.pos||'').trim(),note:(e.note||'').trim()};
    if(e.isNew)SC.sh.push(o);else Object.assign(e.ref,o);SC.ed=null;SC.dirty=true;render()});
  on('sc_edel',function(){var e=SC.ed;SC.sh=SC.sh.filter(function(y){return y!==e.ref});SC.ed=null;SC.dirty=true;render()});
  on('sc_save',function(){save()});
  on('sc_pub',function(){var go=function(){var n={};SC.sh.forEach(function(x){n[x.u]=1});if(!confirm((SC.wk.week.pub?'Post the changes':'Post the schedule')+' for the week of '+dlong(SC.ws)+'? '+Object.keys(n).length+' people will see it and get an email or phone alert if they turned those on.'))return;
      lbCall({op:'pub',wk:SC.ws}).then(takeWk,function(e){T(e.message)})};if(SC.dirty)save().then(function(ok){if(ok)go()});else go()});
  on('sc_unpub',function(){if(!confirm('Unpost this week? The team will not see it until you post again.'))return;lbCall({op:'unpub',wk:SC.ws}).then(takeWk,function(e){T(e.message)})});
  on('sc_clear',function(){var n=SC.sh.filter(function(x){return SC.side==='all'||x.sd===SC.side}).length;if(!n){T('Nothing to clear.');return}if(!confirm('Remove '+n+' shift'+(n>1?'s':'')+(SC.side==='all'?'':' ('+SC.side.toUpperCase()+')')+' this week?'))return;SC.sh=SC.sh.filter(function(x){return!(SC.side==='all'||x.sd===SC.side)});SC.dirty=true;render()});
  on('sc_copy',function(){var src=SC.wk.prev.filter(function(x){return SC.side==='all'||x.sd===SC.side});if(!src.length){T('Last week has no shifts'+(SC.side==='all'?'':' on this side')+'.');return}
    var ids={};P().forEach(function(p){ids[p.id]=1});var n=0,skip=0;src.forEach(function(x){var d=addD(x.d,7);if(!ids[x.u]||toOf(x.u,d)){skip++;return}if(SC.sh.some(function(y){return y.u===x.u&&y.d===d&&y.s<x.e&&x.s<y.e}))return;SC.sh.push({id:uid(),u:x.u,d:d,s:x.s,e:x.e,sd:x.sd,pos:x.pos||'',note:''});n++});
    SC.dirty=true;render();T(n+' shifts copied from last week.'+(skip?' '+skip+' skipped (time off or not on the team now).':''))});
  on('sc_hs',importHs);on('sc_auto',autoFill);
  on('sc_goal',function(){SC.goalEd=true;render()});on('sc_gx',function(){SC.goalEd=false;render()});on('sc_gx2',function(){SC.goalEd=false;render()});
  on('sc_gws',function(){goalSave({wkg:SC.ws,lp:$('sc_gwl').value,prod:$('sc_gwp').value})});
  q('[data-gds]').forEach(function(x){x.onclick=function(){var d=x.dataset.gds;goalSave({day:d,lp:b.querySelector('[data-gdl="'+d+'"]').value,prod:b.querySelector('[data-gdp="'+d+'"]').value})}});
  on('sc_gds',function(){goalSave({lp:$('sc_gdl').value,prod:$('sc_gdp').value})});
  /* requests */
  q('[data-tos]').forEach(function(x){x.onclick=function(){var a=x.dataset.tos.split('|');x.disabled=true;keepDraft(lbCall({op:'toset',id:a[0],st:a[1],wk:SC.ws}))}});
  q('[data-sws]').forEach(function(x){x.onclick=function(){var a=x.dataset.sws.split('|');if(SC.dirty&&a[1]==='ok'){T('Save the week first, then approve.');return}x.disabled=true;lbCall({op:'swset',id:a[0],st:a[1],wk:SC.ws}).then(takeWk,function(e){x.disabled=false;T(e.message)})}});
  q('[data-swx]').forEach(function(x){x.onclick=function(){lbCall({op:'sw',cancel:x.dataset.swx}).then(function(){loadWk(SC.ws)},function(e){T(e.message)})}});
  /* settings */
  on('sc_ssave',function(){keepDraft(lbCall({op:'set',wk:SC.ws,set:{wage:$('sc_swage').value,ot:$('sc_sot').value,feed:$('sc_sfeed').checked}}))});
  on('sc_msave',function(){var mn={},sd={};q('[data-mn]').forEach(function(x){mn[x.dataset.mn]=x.value});q('[data-sdp]').forEach(function(x){sd[x.dataset.sdp]=x.value});keepDraft(lbCall({op:'set',wk:SC.ws,set:{minor:mn,side:sd}}))});
  on('sc_fcgo',function(){var d=SC.fcPend;SC.fcPend=null;lbCall({op:'fc',days:d}).then(function(r){T(r.msg);if(SC.wk)loadWk(SC.ws);else render()},function(e){T('Forecast sync failed: '+e.message);render()})});
  on('sc_fcx',function(){SC.fcPend=null;render()})}
/* take server data but keep unsaved edits to the grid */
function keepDraft(p){return p.then(function(r){var keep=SC.dirty?SC.sh:null;SC.wk=r;SC.ws=r.wk;if(keep){SC.sh=keep}else SC.sh=JSON.parse(JSON.stringify(r.week.shifts||[]));SC.dirty=!!keep;if(r.msg)T(r.msg);render()},function(e){T(e.message);render()})}
function goalSave(o){o.op='goal';o.wk=SC.ws;keepDraft(lbCall(o))}
function save(){return lbCall({op:'save',wk:SC.ws,ver:SC.wk.week.ver||'',shifts:SC.sh}).then(function(r){takeWk(r);return true},function(e){T(e.message);return false})}
/* the person's usual shift that weekday (last week, then HotSchedules history), else availability, else 10a–4p */
function usual(u,di,sd){var w=SC.wk,x=w.prev.filter(function(y){return y.u===u&&dow(y.d)===di})[0];if(x)return[x.s,x.e];
  var a=avOf(u,addD(SC.ws,di));if(a&&a.length){var s=a[0][0],e=Math.min(a[0][1],s+6*60);return[s,e]}return sd==='boh'?[600,960]:[600,960]}
function importHs(){var w=SC.wk,byN={};P().forEach(function(p){byN[(p.n||'').toLowerCase().replace(/[^a-z]/g,'')]=p});var n=0,miss={};
  Object.keys(w.hs).forEach(function(d){(w.hs[d]||[]).forEach(function(x){if(SC.side!=='all'&&x.sd!==SC.side)return;var p=byN[String(x.n).toLowerCase().replace(/[^a-z]/g,'')];if(!p){miss[x.n]=1;return}
    if(SC.sh.some(function(y){return y.u===p.id&&y.d===d&&y.s<x.e&&x.s<y.e}))return;SC.sh.push({id:uid(),u:p.id,d:d,s:x.s,e:x.e,sd:x.sd,pos:'',note:''});n++})});
  SC.dirty=true;render();var m=Object.keys(miss);T(n+' shifts imported from HotSchedules.'+(m.length?' Not on the portal list: '+m.slice(0,5).join(', ')+(m.length>5?'…':''):''))}
/* ---------- auto-fill ----------
   Fills each day up to its hour budget (forecast and goals). Without a forecast it copies the usual daily hours.
   Shift times come from this store's own HotSchedules history (the most common shifts for that weekday and side).
   People: same side, available, no time off, under their hour limits and the minor rules; fewest hours first, then ratings. */
function autoFill(){var w=SC.wk,sides=SC.side==='all'?['foh','boh']:[SC.side],added=0,short=[];
  var pats={};Object.keys(w.hist).forEach(function(d){var di=dow(d);(w.hist[d]||[]).forEach(function(x){var k=x.sd+'|'+di+'|'+x.s+'|'+x.e;pats[k]=(pats[k]||0)+1})});
  var nDays={};Object.keys(w.hist).forEach(function(d){nDays[dow(d)]=(nDays[dow(d)]||0)+1});
  var totHist=function(di,sd){var t=0;Object.keys(pats).forEach(function(k){var a=k.split('|');if(a[0]===sd&&+a[1]===di)t+=pats[k]/(nDays[di]||1)*(a[3]-a[2])/60});return t};
  w.days.slice(0,6).forEach(function(d){var di=dow(d),bud=budget(d),histAll=totHist(di,'foh')+totHist(di,'boh');
    sides.forEach(function(sd){var share=histAll?totHist(di,sd)/histAll:(sd==='foh'?0.6:0.4),target=bud?bud*share:totHist(di,sd),have=dayHrs(d,sd);if(target-have<2)return;
      var pl=Object.keys(pats).filter(function(k){var a=k.split('|');return a[0]===sd&&+a[1]===di}).map(function(k){var a=k.split('|');return{s:+a[2],e:+a[3],n:pats[k]/(nDays[di]||1)}}).sort(function(a,b){return b.n-a.n});
      if(!pl.length)pl=sd==='boh'?[{s:330,e:840,n:1},{s:600,e:960,n:1},{s:900,e:1350,n:1}]:[{s:360,e:840,n:1},{s:630,e:960,n:1},{s:960,e:1380,n:1}];
      var used={},guard=0;while(have<target-1&&guard++<80){var best=null;pl.forEach(function(p){var u=used[p.s+'-'+p.e]||0;var sc=p.n-u;if(!best||sc>best.sc)best={p:p,sc:sc}});var sl=best.p;used[sl.s+'-'+sl.e]=(used[sl.s+'-'+sl.e]||0)+1;
        var pick=pickFor(d,sl.s,sl.e,sd);if(!pick){if(short.indexOf(dl(d))<0)short.push(dl(d));if(guard>pl.length*3)break;continue}
        SC.sh.push({id:uid(),u:pick,d:d,s:sl.s,e:sl.e,sd:sd,pos:'',note:''});have+=hrs(sl.s,sl.e);added++}})});
  SC.dirty=true;render();T(added?added+' shifts added. Check the warnings, then Save draft.'+(short.length?' Not enough people free on '+short.join(', ')+'.':''):'Nothing to add: the days are at their hour budget'+(Object.keys(w.fc).length?'':' (no forecast, so it used your usual hours)')+'.')}
function pickFor(d,s,e,sd){var ot=Number(SC.wk.set.ot)||40,best=null;
  P().forEach(function(p){if(p.sd!==sd)return;if(SC.sh.some(function(y){return y.u===p.id&&y.d===d}))return;if(toOf(p.id,d))return;
    var a=avOf(p.id,d);if(a&&(!a.length||!a.some(function(r){return r[0]<=s&&r[1]>=e})))return;
    var t=wkHrs(p.id),mx=(SC.wk.av[p.id]&&SC.wk.av[p.id].max)||ot;if(t+hrs(s,e)>Math.min(mx,ot))return;
    var test={id:'t',u:p.id,d:d,s:s,e:e,sd:sd};SC.sh.push(test);var bad=warns(test).length;SC.sh.pop();if(bad)return;
    var rs=0,rn=0;Object.keys(p.s||{}).forEach(function(k){var v=Number(p.s[k])||0;if(v>0){rs+=v;rn++}});
    var sc=-t*2+(rn?rs/rn:0)+Math.random();if(!best||sc>best.sc)best={id:p.id,sc:sc}});
  return best&&best.id}

/* ---------- phone notifications ---------- */
function b64u(s){var p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function pushOn(){if(!('serviceWorker' in navigator)){T('This browser can not show notifications.');return}
  Notification.requestPermission().then(function(p){if(p!=='granted'){T('Notifications are blocked. Turn them on for this site in your settings.');return}
    return navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(SC.me.vapid)})})}).then(function(sub){var j=sub.toJSON();return lbCall({op:'push',sub:{endpoint:j.endpoint}})}).then(function(r){SC.me=r;T(r.msg);render()})}).catch(function(e){T('Could not turn on notifications: '+(e&&e.message||e))})}

/* ---------- forecast hand-off from the CFA Signal bookmark ---------- */
var HS_ORIGIN='https://app.hotschedules.com';
if(window.opener&&/#sched/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;[SIG_ORIGIN,HS_ORIGIN].forEach(function(o){try{window.opener.postMessage({tt:'ready'},o)}catch(e){}});if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(!e.data)return;
    if(e.origin===SIG_ORIGIN&&e.data.tt==='fc'&&e.data.days){clearInterval(iv);SC.fcPend=e.data.days;if(lv()>=2){SC.tab='set'}render();return}
    if(e.origin===HS_ORIGIN&&e.data.tt==='hsteam'&&e.data.d){clearInterval(iv);var d=e.data.d;(function go(n){if(!SC.wk&&n<60)return setTimeout(function(){go(n+1)},500);
      if(lv()<3){T('Only the admin and directors can sync team data.');return}T('Saving HotSchedules team data…');
      lbCall({op:'hs',wk:SC.ws,d:d}).then(function(r){SC.tab='set';takeWk(r)},function(x){T('Team data sync failed: '+x.message)})})(0)}})}
})();
