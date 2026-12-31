/* ===== Schedule: labor scheduling (Dec 29 2026) =====
   Team members: My shifts, open shifts to pick up, swaps, availability, time off, email + phone notifications.
   Managers (level 2+): Build the week (grid, auto-fill, goals for labor % and productivity by week or day), Requests, Settings.
   Directors/admin: forecast sync from CFA Signal (bookmark), like the CEM sync. */
(function(){
var SC={grp:'all',view:'week',day:null,tab:'mine',me:null,wk:null,ws:null,side:'foh',sh:null,dirty:false,ed:null,busy:false,goalEd:false,fcPend:null,err:''};
var SIG_ORIGIN='https://signal-core.signalui.cfahome.com';
var DOW=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],DOWL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function $(i){return document.getElementById(i)}
function H(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(m){return typeof toast==='function'?toast(m):alert(m)}
function lv(){return window.LV?LV():1}
function cs(){return window.SCH?SCH():lv()>=4}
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
function takeWk(r){SC.undo=[];SC._snap=null;SC.busy=false;if(!SC.wk&&cs()&&!SC.taskSeen){SC.taskSeen=1;var off=false;try{off=localStorage.getItem('ttTasksOff')==='1'||sessionStorage.getItem('ttTasks')==='1'}catch(e){}if(!off)SC.tasks=true}SC.wk=r;SC.ws=r.wk;SC.sh=JSON.parse(JSON.stringify(r.week.shifts||[]));SC.dirty=false;SC.ed=null;if(r.msg)T(r.msg);render()}
document.addEventListener('tt-pics',function(){try{render()}catch(e){}});
window.scShow=function(){if(!SC.me)loadMe();if(cs()&&!SC.wk&&!SC.busy)loadWk();render()};
if(typeof view!=='undefined'&&view==='sched')setTimeout(function(){window.scShow()},0);
window.scBack=function(){if(SC.rEd){SC.rEd=null;render();return true}if(SC.prof&&!SC.ed){SC.prof=null;render();return true}if(SC.ed){SC.ed=null;render();return true}if(SC.goalEd){SC.goalEd=false;render();return true}return false};

/* ---------- jobs (like HotSchedules job codes), colored ---------- */
var JC=['#004f71','#3a7d44','#b35c00','#6b3fa0','#a3133a','#00838f','#5d6d1e','#8a5a00'];
function jobs(){var w=SC.wk,o={};if(!w)return[];Object.keys(w.hs||{}).forEach(function(d){(w.hs[d]||[]).forEach(function(x){var j=String(x.j||'').split(' (')[0];if(j)o[j]=1})});Object.keys(w.hist||{}).forEach(function(d){(w.hist[d]||[]).forEach(function(x){if(x.j)o[x.j]=1})});SC.sh.forEach(function(x){if(x.pos)o[x.pos]=1});return Object.keys(o).sort()}
function jcol(j){if(!j)return'#56606b';var h=0;for(var i=0;i<j.length;i++)h=(h*31+j.charCodeAt(i))>>>0;return JC[h%JC.length]}
/* ---------- people, rules ---------- */
function P(){return(SC.wk&&SC.wk.people)||[]}
function pBy(id){return P().filter(function(p){return p.id===id})[0]}
/* HotSchedules schedules (groups): every job belongs to one. A shift's group comes from its job, else the person's home group. */
var GRPS=['Leadership','Front of House','Back of House','Training','Marketing','Delivery','Beyond the Restaurant','Other'];
function jgOf(pos){var g=SC.wk&&SC.wk.jg;return(g&&pos&&g[pos])||''}
function homeG(u){var p=pBy(u);return p?(p.g||(p.sd==='boh'?'Back of House':'Front of House')):'Front of House'}
function gOf(x){return jgOf(x.pos)||homeG(x.u)}
function inView(x){return SC.grp==='all'||gOf(x)===SC.grp}
var GCOL={'Leadership':'#a8790a','Front of House':'#c8102e','Back of House':'#1f5f8b','Training':'#2e7d32','Marketing':'#8e44ad','Delivery':'#d35400','Beyond the Restaurant':'#546070','Other':'#6b7280'};
function gcol(g){return GCOL[g]||'#6b7280'}
function grpShort(g){return{'Front of House':'FOH','Back of House':'BOH','Beyond the Restaurant':'Beyond'}[g]||g}
function sdOfG(g,pos){return g==='Back of House'||/\bBOH\b/i.test(pos||'')?'boh':'foh'}
function jobFor(u,g){var p=pBy(u),jb=(p&&p.jb)||[];return jb.filter(function(j){return jgOf(j)===g})[0]||''}
function grpList(){var o={};P().forEach(function(p){o[homeG(p.id)]=1});(SC.sh||[]).forEach(function(x){o[gOf(x)]=1});return GRPS.filter(function(g){return o[g]}).concat(Object.keys(o).filter(function(g){return GRPS.indexOf(g)<0}))}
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
function render(){var b=box();if(!b||b.hidden)return;if(SC.sh){var cur=JSON.stringify(SC.sh);if(SC._snap!=null&&cur!==SC._snap&&SC._snapWk===SC.ws&&!SC._undoing){SC.undo=(SC.undo||[]).concat([SC._snap]).slice(-40)}SC._snap=cur;SC._snapWk=SC.ws;SC._undoing=false}var y=window.scrollY,h='';
  if(!cs()&&lv()>=2)h+='<div class="sctabs" role="tablist">'+[['mine','☺','My week'],['ros','☰','Roster']].map(function(t){return'<button role="tab" class="'+(SC.tab===t[0]||(t[0]==='mine'&&SC.tab!=='ros')?'on':'')+'" data-sct="'+t[0]+'"><i aria-hidden="true">'+t[1]+'</i>'+t[2]+'</button>'}).join('')+'</div>';
  if(cs())h+='<div class="sctabs" role="tablist">'+[['mine','☺','My week'],['ros','☰','Roster'],['build','▦','Build'],['req','✉','Requests',reqCount()],['rep','≡','Reports'],['ann','✦','Announce'],['set','⚙','Settings']].map(function(t){return'<button role="tab" class="'+(SC.tab===t[0]?'on':'')+'" data-sct="'+t[0]+'"><i aria-hidden="true">'+t[1]+'</i>'+t[2]+(t[3]?'<b class="scbadge">'+t[3]+'</b>':'')+'</button>'}).join('')+'<button id="sc_tasks" class="sctkbtn" title="Tasks">To-do'+(SC.wk&&taskList().length?'<b class="scbadge">'+taskList().length+'</b>':'')+'</button></div>';
  if(SC.fcPend)h+=fcPendHtml();
  if(SC.tab==='ros'&&(cs()||lv()>=2))h+=rosHtml();else if(SC.tab==='mine'||!cs())h+=mineHtml();else if(SC.tab==='build')h+=buildHtml();else if(SC.tab==='req')h+=reqHtml();else if(SC.tab==='rep')h+=repHtml();else if(SC.tab==='ann')h+=annHtml();else h+=setHtml();
  if(SC.tasks&&SC.wk)h+=tasksHtml();if(SC.prof)h+=profHtml();if(SC.ed)h+=edHtml();if(SC.goalEd)h+=goalHtml();if(SC.rEd&&SC.tab==='ros')h+=rEdHtml();
  var ps=document.querySelector('.scprof .scsp'),py=ps?ps.scrollTop:0;
  b.innerHTML=h;wire(b);wireProf(b);wireDrag(b);wireRep(b);wireLv(b);wireRos(b);if(SC.prof){var ps2=document.querySelector('.scprof .scsp');if(ps2)ps2.scrollTop=py}if(!SC.ed&&!SC.goalEd)window.scrollTo(0,y)}
function reqCount(){if(!SC.wk)return 0;return SC.wk.to.filter(function(x){return x.st==='pending'}).length+(SC.wk.avr||[]).length+SC.wk.sw.filter(function(x){return x.st==='pending'}).length}

/* ----- My schedule ----- */
function mineHtml(){var r=SC.me;if(SC.err&&!r)return'<div class="card"><p>'+H(SC.err)+'</p><button id="sc_retry">Try again</button></div>';if(!r)return'<div class="card"><p class="small">Loading your schedule…</p></div>';
  if(r.gate&&r.gate.length){var g=r.gate[0];return'<div class="card scann"><span class="scchip warn">Announcement</span><h3>'+H(g.title)+'</h3><div class="scannb">'+H(g.body).replace(/\n/g,'<br>')+'</div><p class="small">From '+H(g.by)+' · '+H(new Date(g.at).toLocaleDateString())+'</p><button class="primary" data-ack="'+g.id+'">I read this</button>'+(r.gate.length>1?'<p class="small">'+(r.gate.length-1)+' more after this one.</p>':'')+'<p class="small">Your schedule opens after you read '+(r.gate.length>1?'these':'this')+'.</p></div>'}
  var h=myTop(r)+'<div class="card"><h3>My shifts</h3>';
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
function myTop(r){var nx=r.shifts[0],t=today(),h='';if(!setupDone()){var st=setupSteps(),dn=st.filter(function(x){return x.done}).length;h+='<button class="scsucard" data-suopen="1"><b>Get set up</b><span>'+dn+' of '+st.length+' done · Home Screen app, alerts, email</span><i>›</i></button>'}h+='<div class="schero">';
  if(nx){var dd=Math.round((Date.parse(nx.d)-Date.parse(t))/864e5),when=dd===0?'Today':dd===1?'Tomorrow':'In '+dd+' days';
    h+='<div class="scherol"><small>Next shift · '+when+'</small><b>'+H(dl(nx.d))+'</b><span>'+H(rng(nx.s,nx.e))+(nx.pos?' · '+H(nx.pos):'')+'</span></div>'}
  else h+='<div class="scherol"><small>Next shift</small><b>None posted yet</b><span>You will get an email or alert when it is posted.</span></div>';
  var tot=0;r.shifts.forEach(function(x){if(x.d<addD(mon(t),7))tot+=hrs(x.s,x.e)});h+='<div class="scheror"><b>'+f1(tot)+'</b><small>hours this week</small></div></div>';
  h+='<div class="scribbon" aria-label="Next 7 days">';for(var i=0;i<7;i++){var d=addD(t,i),m=r.shifts.filter(function(x){return x.d===d}),to=r.to.filter(function(x){return x.st==='ok'&&d>=x.from&&d<=x.to})[0];
    h+='<div class="scrib'+(m.length?' on':to?' off':'')+(i===0?' today':'')+'"><small>'+DOW[dow(d)]+'</small><b>'+(+d.slice(8))+'</b><span>'+(m.length?m.map(function(x){return H(hm(x.s))}).join(', '):to?'Off':'—')+'</span></div>'}
  h+='</div><div class="scqa"><button data-qa="sc_tocard">Request time off</button><button data-qa="sc_avcard">Change availability</button><button data-qa="sc_ntcard">Notifications</button>'+(r.shifts.length?'<button id="sc_ics">Add shifts to my calendar</button>':'')+'</div>';
  return h}
function nameOf(id){var t=(SC.me&&SC.me.team)||[],p=t.filter(function(x){return x.id===id})[0];return p?p.n:'someone'}
function stTxt(s){return{pending:'Waiting',ok:'Approved',no:'Denied',open:'Open',cancel:'Canceled'}[s]||s}
function offerHtml(){var r=SC.me,x=r.shifts.filter(function(s){return s.id===SC.offer})[0];if(!x)return'';
  return'<div class="card scoffer"><h3>Release or trade this shift</h3><p class="small">'+H(dl(x.d)+' '+rng(x.s,x.e))+'</p><label class="small">Who should get it?<select id="sc_oto"><option value="">Anyone (put it in the shift pool)</option>'+r.team.map(function(p){return'<option value="'+H(p.id)+'">'+H(p.n)+'</option>'}).join('')+'</select></label>'+
    '<p class="small">You keep the shift until a manager approves the pickup.</p><div class="scbtns"><button class="primary" id="sc_osend">Send</button><button id="sc_ocx">Cancel</button></div></div>'}
/* availability editor (same one for "My availability" and a manager editing someone's profile): up to 3 time ranges a day */
function avBlank(){return{d:[null,null,null,null,null,null,null],max:0,note:''}}
function avCopy(a){a=a||avBlank();return{d:(a.d||[]).slice(0,7).map(function(v){return v==null?null:v.map(function(r){return[r[0],r[1]]})}).concat([null,null,null,null,null,null,null]).slice(0,7),max:a.max||0,note:a.note||''}}
function avRows(st){var h='';for(var i=0;i<6;i++){var v=st.d[i],mode=v==null?'any':!v.length?'no':'set';
    h+='<div class="scavr'+(mode==='no'?' na':'')+'"><b>'+DOW[i]+'</b><select data-avm="'+i+'" aria-label="'+DOW[i]+'"><option value="any"'+(mode==='any'?' selected':'')+'>Any time</option><option value="set"'+(mode==='set'?' selected':'')+'>Only these times</option><option value="no"'+(mode==='no'?' selected':'')+'>Not available</option></select>';
    if(mode==='set')h+='<span class="scavts">'+v.map(function(r,k){return'<span class="scavt"><select data-avf="'+i+'|'+k+'" aria-label="From">'+tOpts(r[0],240,1425)+'</select><span>to</span><select data-avt="'+i+'|'+k+'" aria-label="To">'+tOpts(r[1],255,1440)+'</select>'+(v.length>1?'<button type="button" class="scavx" data-avx="'+i+'|'+k+'" aria-label="Remove this time">✕</button>':'')+'</span>'}).join('')+(v.length<3?'<button type="button" class="scavadd" data-ava="'+i+'">+ Add a time</button>':'')+'</span>';
    h+='</div>'}return h}
function avMount(el,st){if(!el)return;el.innerHTML=avRows(st);var g=function(x){var a=x.split('|');return[+a[0],+a[1]]};
  el.querySelectorAll('[data-avm]').forEach(function(x){x.onchange=function(){var i=+x.dataset.avm;st.d[i]=x.value==='any'?null:x.value==='no'?[]:[[360,840]];avMount(el,st)}});
  el.querySelectorAll('[data-avf]').forEach(function(x){x.onchange=function(){var a=g(x.dataset.avf);st.d[a[0]][a[1]][0]=+x.value}});
  el.querySelectorAll('[data-avt]').forEach(function(x){x.onchange=function(){var a=g(x.dataset.avt);st.d[a[0]][a[1]][1]=+x.value}});
  el.querySelectorAll('[data-avx]').forEach(function(x){x.onclick=function(){var a=g(x.dataset.avx);st.d[a[0]].splice(a[1],1);avMount(el,st)}});
  el.querySelectorAll('[data-ava]').forEach(function(x){x.onclick=function(){var i=+x.dataset.ava,v=st.d[i],l=v[v.length-1],s0=Math.min(1380,(l?l[1]:600)+120);v.push([s0,Math.min(1440,s0+300)]);avMount(el,st)}})}
function avCheck(st){for(var i=0;i<7;i++){var v=st.d[i];if(!v)continue;for(var k=0;k<v.length;k++)if(v[k][1]<=v[k][0])return DOW[i]+': the end time is before the start.'}return''}
function avSum(a){if(!a||!a.d)return'Any time';var o=[];for(var i=0;i<6;i++){var v=a.d[i];if(v==null)continue;o.push(DOW[i]+' '+(v.length?v.map(function(r){return rng(r[0],r[1])}).join(', '):'off'))}return o.length?o.join(' · '):'Any time'}
/* My availability (Levi, Dec 30 2026): the current availability shows first, greyed out. "Request a change" opens the editor.
   After a request, tabs show Current and each future one, marked Waiting for approval or Approved. A denied request has no tab. */
function avFut(r){var td=today();return(r.avr||[]).filter(function(x){return x.st==='pending'||(x.st==='ok'&&x.eff&&x.eff>td)}).sort(function(a,b){return(a.eff||'')<(b.eff||'')?-1:1})}
function avHtml(r){var F=avFut(r);if(SC.avTab&&SC.avTab!=='cur'&&!F.some(function(x){return x.id===SC.avTab}))SC.avTab='cur';var tab=SC.avTab||'cur',ed=!!SC.avEd;
  var h='<div class="card" id="sc_avcard"><h3>My availability</h3><div class="scavnote"><p><b>Availability is when you are able to work, not when you want to work.</b> Limited availability often means fewer hours on the schedule.</p><p>A manager approves every change. Please ask for a change no more than once a quarter, unless something serious comes up.</p>'+
    (ed?'':'<button type="button" class="scavreq" id="sc_avreq">Request a change</button>')+'</div>';
  if(ed){if(!SC.avMe)SC.avMe=avCopy(r.av);var a=SC.avMe;
    return h+'<p class="small" style="margin:0 0 6px"><b>New availability</b> · change what you need, then send it.</p><div class="scav" id="sc_avbox"></div>'+
      '<label class="small">Most hours a week (blank = no limit)<input id="sc_avmax" type="number" min="0" max="60" inputmode="numeric" value="'+(a.max||'')+'"></label><label class="small">Note for managers<input id="sc_avnote" maxlength="300" value="'+H(a.note||'')+'" placeholder="Example: school until 3p on weekdays"></label>'+
      '<label class="small">Starts on<input type="date" id="sc_aveff" min="'+today()+'" value="'+today()+'"></label><div class="actions"><button id="sc_avcx">Cancel</button><button class="primary" id="sc_avsave">Send for approval</button></div></div>'}
  if(F.length)h+='<div class="scavtabs" role="tablist"><button role="tab" class="'+(tab==='cur'?'on':'')+'" aria-selected="'+(tab==='cur')+'" data-avtab="cur">Current</button>'+F.map(function(x){return'<button role="tab" class="'+(tab===x.id?'on':'')+'" aria-selected="'+(tab===x.id)+'" data-avtab="'+H(x.id)+'">From '+H(dlong(x.eff))+' <span class="scst '+x.st+'">'+(x.st==='pending'?'Waiting for approval':'Approved')+'</span></button>'}).join('')+'</div>';
  var x=tab==='cur'?null:F.filter(function(y){return y.id===tab})[0],av=x?x.av:r.av;
  h+=(x?'<p class="small" style="margin:0 0 6px">'+(x.st==='pending'?'<b>Waiting for approval.</b> Asked '+H(dlong(new Date(x.at).toISOString().slice(0,10)))+'. ':'<b>Approved.</b> ')+'Starts '+H(dlong(x.eff))+'.</p>':'<p class="small" style="margin:0 0 6px">This is the availability the schedule uses now.</p>')+
    '<div class="scav scavro" id="sc_avbox" aria-disabled="true"></div><p class="small">Most hours a week: '+(av&&av.max?H(av.max)+' h':'no limit')+(av&&av.note?' · Note: '+H(av.note):'')+'</p>'+
    (x&&x.st==='pending'?'<button class="scmini" data-avc="'+H(x.id)+'">Cancel this request</button>':'');
  var dn=(r.avr||[]).filter(function(y){return y.st==='no'&&(y.eff||'')>=today()});if(dn.length)h+=dn.map(function(y){return'<p class="small" style="color:#c0142d;margin:8px 0 0"><b>Your change starting '+H(dlong(y.eff))+' was denied'+(y.by?' by '+H(y.by):'')+'.</b>'+(y.dwhy?' Reason: '+H(y.dwhy):'')+'</p>'}).join('');
  return h+'</div>'}

/* deny: ask for an optional reason first (Levi, Dec 30 2026). The team member gets it by email and in the app. */
function askWhy(what,cb){var old=document.getElementById('scwhy');if(old)old.remove();var d=document.createElement('div');d.className='sush';d.id='scwhy';
  d.innerHTML='<div class="sushbg" data-x></div><div class="sushc" role="dialog" aria-label="Deny request"><div class="sushh"><h3>Deny '+H(what)+'</h3><button class="sumini shx" data-x aria-label="Close">✕</button></div><label class="small">Reason (optional). They get it by email and see it in the app.<textarea id="scwhy_t" rows="3" maxlength="300" style="width:100%"></textarea></label><div class="actions" style="margin-top:10px"><button data-x>Cancel</button><button class="primary" id="scwhy_ok" style="background:#c0142d;border-color:#c0142d">Deny</button></div></div>';
  document.body.appendChild(d);var close=function(){d.remove()};d.querySelectorAll('[data-x]').forEach(function(b){b.onclick=close});d.querySelector('#scwhy_ok').onclick=function(){var w=d.querySelector('#scwhy_t').value.trim();close();cb(w)}}
function toHtml(r){var h='<div class="card" id="sc_tocard"><h3>Time off</h3><div class="scto"><label class="small">First day<input type="date" id="sc_tof" min="'+today()+'"></label><label class="small">Last day<input type="date" id="sc_tot" min="'+today()+'"></label></div>'+
  '<label class="small scchk"><input type="checkbox" id="sc_topart"> Only part of the day</label><div class="scto" id="sc_toparts" hidden><label class="small">From<select id="sc_tos">'+tOpts(360,300,1380)+'</select></label><label class="small">To<select id="sc_toe">'+tOpts(840,360,1440)+'</select></label></div>'+
  '<label class="small">Reason (optional)<input id="sc_towhy" maxlength="200"></label><button class="primary" id="sc_tosend">Request time off</button>';
  var tl=(r.to||[]).filter(function(x){return x.st!=='cancel'&&(x.to||x.from)>=today()}).sort(function(a,b){return a.from<b.from?-1:1});
  h+='<h4 class="small" style="margin:14px 0 6px">My requests</h4>';if(!tl.length)h+='<p class="small">No upcoming requests.</p>';
  if(tl.length)h+='<div class="sclist">'+tl.map(function(x){return'<div class="scrow"><div><b>'+H(dlong(x.from)+(x.to!==x.from?' – '+dlong(x.to):''))+'</b>'+(x.s!=null?' <span class="small">'+H(rng(x.s,x.e))+'</span>':'')+(x.why?'<div class="small">'+H(x.why)+'</div>':'')+(x.st==='no'?'<div class="small" style="color:#c0142d"><b>Denied'+(x.by?' by '+H(x.by):'')+'.</b>'+(x.dwhy?' Reason: '+H(x.dwhy):'')+'</div>':x.st==='ok'&&x.by?'<div class="small">Approved by '+H(x.by)+'</div>':'')+'</div><span class="scst '+x.st+'">'+stTxt(x.st)+'</span>'+(x.st==='pending'?'<button class="scmini" data-toc="'+x.id+'">Cancel</button>':'')+'</div>'}).join('')+'</div>';
  return h+'</div>'}
function notifHtml(r){var can='serviceWorker' in navigator&&'PushManager' in window,ios=/iphone|ipad/i.test(navigator.userAgent),inst=window.matchMedia&&matchMedia('(display-mode: standalone)').matches;
  var h='<div class="card" id="sc_ntcard"><h3>Notifications</h3><label class="small">Email me when the schedule is posted or changes (from your HotSchedules profile unless you change it)<input id="sc_em" type="email" inputmode="email" autocomplete="email" value="'+H(r.em||'')+'" placeholder="you@example.com"></label><button id="sc_emsave">Save email</button>';
  h+='<div style="margin-top:12px"><b class="small">Phone notifications</b><p class="small" style="margin:4px 0 8px">'+(r.push?'On for '+r.push+' device'+(r.push>1?'s':'')+'.':'Get an alert on this phone when the schedule is posted, and when a request is approved.')+'</p>';
  if(!can)h+='<p class="small">'+(ios&&!inst?'On iPhone: add the portal to your Home Screen first (Share › Add to Home Screen), open it from there, then come back here.':'This browser can not show notifications.')+'</p>';
  else h+='<button id="sc_push">'+(r.push?'Turn on for this device too':'Turn on notifications')+'</button>';
  return h+'</div></div>'}

/* ----- Build ----- */
function buildHtml(){var w=SC.wk;if(!w)return'<div class="card"><p class="small">Loading the week…</p></div>';
  var days=w.days.slice(0,6).concat(SC.sh.some(function(x){return x.d===w.days[6]})?[w.days[6]]:[]);
  var st=w.week.pub?(SC.dirty||w.week.dirty?'<span class="scchip warn">Changed since posted</span>':'<span class="scchip ok">Posted</span>'):'<span class="scchip">Draft</span>';
  var h='<div class="schs"><div class="card scwkbar"><div class="scwknav"><button id="sc_prev" aria-label="Previous week">‹</button><div><b>Week of '+H(dlong(w.wk))+'</b> '+st+'</div><button id="sc_next" aria-label="Next week">›</button></div>'+
    '<div class="scseg scgseg" role="group" aria-label="Schedule">'+['all'].concat(grpList()).map(function(s){return'<button class="'+(SC.grp===s?'on':'')+'" data-scg="'+H(s)+'">'+(s==='all'?'All':H(grpShort(s)))+'</button>'}).join('')+'</div>'+
    '<label class="small scchk"><input type="checkbox" id="sc_school"'+(schoolWeek()?'':' checked')+'> No school this week (minor hour limits relax)</label></div>';
  var S=0,Hh=0,B=0;days.forEach(function(d){S+=sales(d);Hh+=dayHrs(d);B+=budget(d)});var lab=0;days.forEach(function(d){lab+=dayCost(d)});var lp=S?lab/S*100:0,pr=Hh?S/Hh:0,gw=w.goalWk||{},gl=gw.lp||w.set.lp,gp=gw.prod||w.set.prod;
  h+='<div class="scsum"><div><span>Proj. sales</span><b>'+(S?money(S):'—')+'</b></div><div><span>Hours</span><b>'+f1(Hh)+'</b>'+(S?'<small>budget '+f1(B)+'</small>':'')+'</div><div class="'+(S?(lp<=gl?'ok':'lo'):'')+'"><span>Labor %</span><b>'+(S?f1(lp)+'%':'—')+'</b><small>goal &lt; '+gl+'%</small></div><div class="'+(S?(pr>=gp?'ok':'lo'):'')+'"><span>SPLH</span><b>'+(S?'$'+f1(pr):'—')+'</b><small>goal $'+gp+'+</small></div><button class="scmini" id="sc_goal">Goals</button></div>';
  if(!S)h+='<p class="small" style="margin:0 0 8px">No forecast for this week yet. '+((cs()&&lv()>=3)?'Sync it from CFA Signal (Settings › Forecast).':'Ask the admin to sync the forecast.')+'</p>';
  h+='<div class="sctools"><div class="scseg" role="group" aria-label="View"><button class="'+(SC.view==='week'?'on':'')+'" data-scv="week">Week</button><button class="'+(SC.view==='day'?'on':'')+'" data-scv="day">Day</button></div><details class="scmenu" id="sc_tools"><summary>Tools ▾</summary><div class="scmenul" role="menu">'+
    '<button role="menuitem" id="sc_auto">Auto-fill this week</button><button role="menuitem" id="sc_copy"'+(w.prev.length?'':' disabled')+'>Copy last week</button>'+
    '<div class="scmenur"><span>Copy from</span><select id="sc_cpwk">'+[2,3,4,5,6].map(function(n){var k=addD(w.wk,-7*n);return'<option value="'+k+'">'+H(dlong(k))+'</option>'}).join('')+'</select><button id="sc_cpgo" class="scmini">Copy</button></div>'+
    '<button role="menuitem" id="sc_hs"'+(Object.keys(w.hs).length?'':' disabled')+'>Import from HotSchedules</button><hr>'+
    '<button role="menuitem" id="sc_print">Print this week</button><button role="menuitem" id="sc_csv">Export this week (CSV)</button><button role="menuitem" id="sc_torep">Reports…</button><hr>'+
    '<button role="menuitem" id="sc_clear" class="lo">Clear '+(SC.grp==='all'?'all shifts':H(grpShort(SC.grp))+' shifts')+'</button></div></details><button id="sc_print2" class="scdesk">Print</button></div>';
  var has={};SC.sh.forEach(function(x){has[x.u]=1});
  var ppl=P().filter(function(p){return(SC.grp==='all'||homeG(p.id)===SC.grp||SC.sh.some(function(x){return x.u===p.id&&inView(x)}))&&(SC.who!=='sch'||has[p.id])}).sort(function(a,b){return(has[b.id]?1:0)-(has[a.id]?1:0)||a.n.localeCompare(b.n)});
  h+='<div class="sctools"><div class="scseg" role="group" aria-label="Who"><button class="'+(SC.who!=='sch'?'on':'')+'" data-scw="all">Everyone</button><button class="'+(SC.who==='sch'?'on':'')+'" data-scw="sch">Scheduled only</button></div><input id="sc_find" class="scfind" placeholder="Find a name" value="'+H(SC.find||'')+'"></div>';
  if(SC.find){var fq=SC.find.toLowerCase();ppl=ppl.filter(function(p){return p.n.toLowerCase().indexOf(fq)>=0})}
  if(SC.view==='day')h+=dayHtml(days,ppl);else h+=weekHtml(days,ppl);
  if(!ppl.length)h+='<p class="small">No one on this side yet. People come from the portal sign-in list.</p>';
  h+='<div class="scfoot">'+((SC.undo||[]).length?'<button id="sc_undo" class="scmini" title="Undo (Ctrl+Z)">↶ Undo</button><span class="scchg">'+SC.undo.length+' change'+(SC.undo.length>1?'s':'')+'</span>':'<span class="scchg sckeys">Keys: ← → week · W / D view · Ctrl+Z undo · Ctrl+S save</span>')+'<button id="sc_save"'+(SC.dirty?'':' disabled')+'>'+(SC.dirty?'Save draft':'Saved')+'</button><button class="primary" id="sc_pub">'+(w.week.pub?'Post changes':'Post schedule')+'</button>'+(w.week.pub?'<button id="sc_unpub" class="scmini">Unpost</button>':'')+'</div></div>';
  return h}
/* week grid, laid out like the HotSchedules week view: people grouped by side, hours by each name, daily hours and labor in the day headers,
   unavailable and time off shaded in the cells. Click a name for the profile. On a computer, drag a shift to move it (hold Ctrl to copy). */
function weekHtml(days,ppl){var w=SC.wk,ot=Number(w.set.ot)||40;
  var vh=function(d){var t=0;SC.sh.forEach(function(x){if(x.d===d&&inView(x))t+=hrs(x.s,x.e)});return t};
  var dh=function(d){var s=sales(d),hh=vh(d),lp=s&&dayHrs(d)?dayCost(d)/s*100:0;return'<th class="scdh'+(d===today()?' now':'')+'">'+spark(d)+'<button class="scdayl" data-scd="'+d+'" title="Open the day view"><b>'+DOW[dow(d)]+'</b> '+H(dl(d).split(' ')[1])+'</button><small>'+f1(hh)+' h'+(s?' · <span class="'+(lp&&lp<=goal(d).lp?'ok':lp?'lo':'')+'">'+(lp?f1(lp)+'%':'—')+'</span>':'')+'</small></th>'};
  var h='<div class="scgridw"><table class="scgrid"><thead><tr><th class="scname">Employee <small>'+ppl.length+'</small></th>'+days.map(dh).join('')+'<th class="scwt">Hours</th></tr></thead><tbody>';
  (SC.grp==='all'?grpList():[SC.grp]).forEach(function(g){
    var gp=ppl.filter(function(p){return homeG(p.id)===g||SC.sh.some(function(x){return x.u===p.id&&gOf(x)===g})});if(!gp.length)return;var gh=0;SC.sh.forEach(function(x){if(gOf(x)===g&&gp.some(function(p){return p.id===x.u}))gh+=hrs(x.s,x.e)});
    gp.sort(function(a,b){var ha=SC.sh.some(function(x){return x.u===a.id&&gOf(x)===g}),hb=SC.sh.some(function(x){return x.u===b.id&&gOf(x)===g});return(hb?1:0)-(ha?1:0)||a.n.localeCompare(b.n)});
    h+='<tr class="scgrp" style="--gc:'+gcol(g)+'"><th class="scname"><i class="scgdot"></i>'+H(g)+'</th><td colspan="'+(days.length+1)+'">'+gp.length+' people · '+f1(gh)+' hours</td></tr>';
    gp.forEach(function(p){var t=wkHrs(p.id),avw=w.av[p.id],mx=avw&&avw.max,bad=SC.sh.some(function(x){return x.u===p.id&&warns(x).length}),away=homeG(p.id)!==g;
      h+='<tr><th class="scname"><button class="scpn" data-scp="'+H(p.id)+'" title="Open profile: availability, time off, info">'+H(p.n)+'</button><small>'+(p.lvl===0?'no sign-in · ':'')+(p.mn?(p.mn==='14'?'14–15':'16–17')+' · ':'')+H(away?'home: '+grpShort(homeG(p.id)):(p.sd==='boh'?'BOH':'FOH'))+(mx?' · max '+mx:'')+(bad?' · <span class="lo">⚠</span>':'')+'</small></th>';
      days.forEach(function(d){var mine=SC.sh.filter(function(x){return x.u===p.id&&x.d===d&&gOf(x)===g}).sort(function(a,b){return a.s-b.s}),to=toOf(p.id,d),a=avOf(p.id,d),na=a&&!a.length;
        h+='<td class="'+(to?(to.st==='ok'?'scoff':'scoffp'):na?'scna':'')+'" data-scc="'+H(p.id)+'|'+d+'|'+H(g)+'">'+mine.map(function(x){return'<button class="scchipx'+(warns(x).length?' bad':'')+'" draggable="true" style="--jc:'+gcol(gOf(x))+'" data-sce="'+x.id+'" title="'+H(rng(x.s,x.e)+' · '+f1(hrs(x.s,x.e))+' h'+(x.pos?' · '+x.pos:'')+(x.note?' · '+x.note:''))+'">'+H(rng(x.s,x.e))+(x.pos?'<i>'+H(x.pos)+'</i>':'')+'</button>'}).join('')+
          (to?'<span class="sccellnote">'+(to.st==='ok'?'Time off':'Requested off')+(to.s!=null?' '+H(rng(to.s,to.e)):'')+'</span>':na?'<span class="sccellnote">Unavailable</span>':a&&a.length?'<span class="sccellnote av">Avail. '+H(a.map(function(r){return rng(r[0],r[1])}).join(', '))+'</span>':'')+
          '<span class="scadd" aria-hidden="true">+</span></td>'});
      h+='<td class="scwt'+(t>ot||(mx&&t>mx)?' lo':'')+'">'+f1(t)+'</td></tr>'})});
  var row=function(lbl,fn,tot,cls){return'<tr class="sctot'+(cls?' '+cls:'')+'"><th class="scname">'+lbl+'</th>'+days.map(function(d){return'<td>'+fn(d)+'</td>'}).join('')+'<td>'+tot+'</td></tr>'};
  var S=0,Hh=0,lab=0;days.forEach(function(d){S+=sales(d);Hh+=dayHrs(d);lab+=dayCost(d)});
  var lpC=function(d){var s=sales(d),hh=dayHrs(d);if(!s||!hh)return'—';var v=dayCost(d)/s*100;return'<span class="'+(v<=goal(d).lp?'ok':'lo')+'">'+f1(v)+'%</span>'},prC=function(d){var s=sales(d),hh=dayHrs(d);if(!s||!hh)return'—';var v=s/hh;return'<span class="'+(v>=goal(d).prod?'ok':'lo')+'">$'+f1(v)+'</span>'};
  h+='</tbody><tfoot>'+row('Proj. sales',function(d){return sales(d)?money(sales(d)):'—'},S?money(S):'—')+row('Sched. hours',function(d){return f1(dayHrs(d))+(budget(d)?'<small> / '+f1(budget(d))+'</small>':'')},f1(Hh))+
    row('Labor $',function(d){return dayHrs(d)?money(dayCost(d)):'—'},Hh?money(lab):'—')+row('Labor %',lpC,S&&Hh?f1(lab/S*100)+'%':'—')+row('SPLH',prC,S&&Hh?'$'+f1(S/Hh):'—')+
    row('Goal',function(d){var g=goal(d);return'<small>&lt;'+g.lp+'% · $'+g.prod+(w.goalDay[d]?' ★':'')+'</small>'},'','scg')+'</tfoot></table></div>';
  return h+laborChart(days)}
/* tiny headcount-by-hour bars (5a–11p) in each day header */
function spark(d){var c=[],mx=1;for(var m=300;m<1380;m+=60){var n=0;SC.sh.forEach(function(x){if(x.d===d&&inView(x)&&x.s<m+60&&x.e>m)n++});c.push(n);mx=Math.max(mx,n)}
  return'<span class="scspark" aria-hidden="true" title="People on by hour, 5a–11p">'+c.map(function(n){return'<i style="height:'+Math.round(n/mx*100)+'%"></i>'}).join('')+'</span>'}
/* Labor volume chart (like HotSchedules): people on the clock every 15 minutes vs forecast sales, with the people needed to hit the productivity goal */
function laborChart(days){var A=20,Z=92,per=Z-A,N=days.length*per,pts=[],mc=1,ms=1,hasQ=false;
  days.forEach(function(d,di){var f=SC.wk.fc[d]||{},q=f.q,qa=f.qa,g=goal(d),qs=q?q.reduce(function(a,b){return a+b},0):0,bud=budget(d);for(var i=A;i<Z;i++){var m=i*15,c=0;SC.sh.forEach(function(x){if(x.d===d&&inView(x)&&x.s<=m&&x.e>m)c++});
    var sv=q?q[i]:null,av=qa?qa[i]:null,nd=null;if(q)hasQ=true;pts.push({d:d,m:m,c:c,s:sv,a:av,n:nd});mc=Math.max(mc,c,nd||0);ms=Math.max(ms,sv||0,av||0)}});
  mc=Math.ceil(mc/4)*4;ms=Math.ceil(ms/250)*250;var W=N,Hh=100,X=function(k){return k+0.5},Yc=function(v){return Hh-v/mc*Hh},Ys=function(v){return Hh-v/ms*Hh};
  var step=function(key,yf){var p='';pts.forEach(function(o,k){if(o[key]==null){return}var y=yf(o[key]).toFixed(2);p+=(p&&pts[k-1]&&pts[k-1][key]!=null&&k%per?'H'+k+'V'+y:'M'+k+' '+y)});return p};
  var line=function(key,yf){var p='';pts.forEach(function(o,k){if(o[key]==null)return;var y=yf(o[key]).toFixed(2);p+=(p&&pts[k-1]&&pts[k-1][key]!=null&&k%per?'L':'M')+X(k)+' '+y});return p};
  var h='<div class="card sclv"><div class="sclvh"><h3>Labor volume</h3><span class="sclvk"><i class="k1"></i>Scheduled'+(SC.grp!=='all'?' ('+H(grpShort(SC.grp))+')':'')+' <i class="k2"></i>Forecast sales <i class="k3"></i>Actual sales'+'</span></div>';
  if(!hasQ)h+='<p class="small">No 15-minute forecast yet. '+((cs()&&lv()>=3)?'Sync it from CFA Signal: open Forecasting, tap the <b>Sync to Portal</b> bookmark, then Send.':'Ask the admin to sync the forecast.')+'</p>';
  h+='<div class="sclvw"><div class="sclvy l">'+[mc,mc/2,0].map(function(v){return'<span>'+v+'</span>'}).join('')+'</div><div class="sclvp" data-lv="1"><svg viewBox="0 0 '+W+' '+Hh+'" preserveAspectRatio="none" aria-hidden="true">'+
    days.map(function(d,i){return'<line x1="'+i*per+'" x2="'+i*per+'" y1="0" y2="'+Hh+'" class="dv"/>'}).join('')+'<line x1="0" x2="'+W+'" y1="'+Hh/2+'" y2="'+Hh/2+'" class="hz"/>'+
    '<path class="s1" d="'+step('c',Yc)+'"/>'+'<path class="s2" d="'+line('s',Ys)+'"/><path class="s3" d="'+line('a',Ys)+'"/></svg>'+
    '<div class="sclvx">'+days.map(function(d,i){return'<span style="left:'+(i/days.length*100)+'%;width:'+(100/days.length)+'%"><b>'+H(dl(d))+'</b><small>5a · 2p · 11p</small></span>'}).join('')+'</div><div class="sclvc" hidden></div><div class="sclvt" hidden></div></div><div class="sclvy r">'+['$'+ms,'$'+ms/2,'$0'].map(function(v){return'<span>'+v+'</span>'}).join('')+'</div></div></div>';
  SC._lv={pts:pts,per:per};return h}
function wireLv(b){var el=b.querySelector('[data-lv]');if(!el||!SC._lv)return;var tip=el.querySelector('.sclvt'),cur=el.querySelector('.sclvc'),L=SC._lv;
  el.onmousemove=function(ev){var r=el.getBoundingClientRect(),k=Math.max(0,Math.min(L.pts.length-1,Math.floor((ev.clientX-r.left)/r.width*L.pts.length))),o=L.pts[k];
    cur.hidden=false;cur.style.left=((k+0.5)/L.pts.length*100)+'%';tip.hidden=false;tip.style.left=Math.min(r.width-190,Math.max(0,ev.clientX-r.left+12))+'px';
    tip.innerHTML='<b>'+H(dl(o.d))+' '+H(hmL(o.m))+'</b><div>Scheduled: <b>'+o.c+'</b></div>'+(o.n!=null?'<div>Ideal: <b>'+f1(o.n)+'</b></div>':'')+(o.s!=null?'<div>Forecast sales: <b>$'+Math.round(o.s)+'</b></div>':'')+(o.a!=null?'<div>Actual sales: <b>$'+Math.round(o.a)+'</b></div>':'')+(o.s&&o.c?'<div>SPLH: <b>$'+f1(o.s*4/o.c)+'</b></div>':'')};
  el.onmouseleave=function(){tip.hidden=true;cur.hidden=true}}
/* drag a shift to another cell: move it (Ctrl / Alt / Cmd = copy) */
function wireDrag(b){var drag=null;
  b.querySelectorAll('.scgrid [data-sce]').forEach(function(x){x.ondragstart=function(ev){drag=x.dataset.sce;try{ev.dataTransfer.setData('text/plain',drag);ev.dataTransfer.effectAllowed='copyMove'}catch(e){}x.classList.add('drag')};x.ondragend=function(){x.classList.remove('drag');b.querySelectorAll('.dropok').forEach(function(t){t.classList.remove('dropok')})}});
  b.querySelectorAll('.scgrid td[data-scc]').forEach(function(td){td.ondragover=function(ev){if(!drag)return;ev.preventDefault();td.classList.add('dropok')};td.ondragleave=function(){td.classList.remove('dropok')};
    td.ondrop=function(ev){ev.preventDefault();td.classList.remove('dropok');var id=drag;drag=null;var x=SC.sh.filter(function(y){return y.id===id})[0];if(!x)return;var a=td.dataset.scc.split('|'),cp=ev.ctrlKey||ev.altKey||ev.metaKey;
      var tg=a[2]||gOf(x);if(!cp&&x.u===a[0]&&x.d===a[1]&&gOf(x)===tg)return;var p=pBy(a[0]),pos=gOf(x)===tg?(x.pos||''):jobFor(a[0],tg),o={id:cp?uid():x.id,u:a[0],d:a[1],s:x.s,e:x.e,sd:sdOfG(tg,pos),pos:pos,note:x.note||''};
      if(cp)SC.sh.push(o);else Object.assign(x,o);SC.dirty=true;render();var ws=warns(cp?o:x);T((cp?'Copied to ':'Moved to ')+(p?p.n.split(' ')[0]:'')+' '+dl(a[1])+'.'+(ws.length?' ⚠ '+ws[0]:''))}})}
/* day view: one bar per shift on a 5a–11p line, and how many people are on each hour (like HotSchedules' day chart) */
function dayHtml(days,ppl){var w=SC.wk,d=SC.day&&days.indexOf(SC.day)>=0?SC.day:(days.indexOf(today())>=0?today():days[0]),side=null,A=300,Z=1380,span=Z-A;SC.day=d;
  var h='<div class="scdaynav">'+days.map(function(x){return'<button class="'+(x===d?'on':'')+'" data-scd="'+x+'">'+H(dl(x))+'</button>'}).join('')+'</div>';
  var hours=[];for(var m=A;m<Z;m+=60)hours.push(m);
  var cnt=function(m){var n=0;SC.sh.forEach(function(x){if(x.d===d&&inView(x)&&x.s<m+60&&x.e>m)n++});return n};
  h+='<div class="scgantt"><div class="scgrow2 scghd"><span></span><div class="scgline">'+hours.map(function(m){return'<i style="left:'+((m-A)/span*100)+'%">'+H(hm(m))+'</i>'}).join('')+'</div></div>';
  ppl.forEach(function(p){var mine=SC.sh.filter(function(x){return x.u===p.id&&x.d===d&&inView(x)}).sort(function(a,b){return a.s-b.s});var to=toOf(p.id,d);if(!mine.length&&!SC.dayAll)return;
    h+='<div class="scgrow2"><button class="scgn scpn" data-scp="'+H(p.id)+'">'+H(p.n.split(' ')[0]+' '+(p.n.split(' ')[1]||'').charAt(0))+'</button><div class="scgline" data-scc="'+H(p.id)+'|'+d+'">'+mine.map(function(x){var l=Math.max(0,(x.s-A)/span*100),wd=Math.max(4,(Math.min(Z,x.e)-Math.max(A,x.s))/span*100);
      return'<button class="scbar'+(warns(x).length?' bad':'')+'" style="left:'+l+'%;width:'+wd+'%;--jc:'+gcol(gOf(x))+'" data-sce="'+x.id+'">'+H(rng(x.s,x.e))+(x.pos?' · '+H(x.pos):'')+'</button>'}).join('')+(to?'<span class="scgoff">'+(to.st==='ok'?'Time off':'Off?')+'</span>':'')+'</div></div>'});
  h+='<div class="scgrow2 scgcnt"><b class="scgn">On</b><div class="scgline">'+hours.map(function(m){var n=cnt(m);return'<i style="left:'+((m-A)/span*100)+'%;width:'+(60/span*100)+'%" class="'+(n?'':'z')+'">'+n+'</i>'}).join('')+'</div></div></div>';
  h+='<label class="small scchk"><input type="checkbox" id="sc_dayall"'+(SC.dayAll?' checked':'')+'> Show everyone (tap a row to add a shift)</label>';
  var s=sales(d),hh=dayHrs(d);h+='<p class="small">'+H(dl(d))+': '+(s?money(s)+' projected · ':'')+f1(hh)+' hours'+(s&&hh?' · labor '+f1(dayCost(d)/s*100)+'% · SPLH $'+f1(s/hh):'')+'</p>';
  return h+laborChart([d])}
function edHtml(){var e=SC.ed,p=pBy(e.u),x=e,w=warns(x),pos=(window.suDbg&&suDbg().S.db&&suDbg().S.db.positions)||[];
  return'<div class="scsheet" role="dialog" aria-modal="true" aria-label="Shift"><div class="scsbg" id="sc_edx2"></div><div class="scsp"><div class="scsh"><div><b>'+H(p?p.n:'')+'</b><div class="small">'+H(dl(x.d))+'</div></div><button class="scx" id="sc_edx" aria-label="Close">✕</button></div>'+
    '<div class="scpre" aria-label="Usual shifts">'+presets(x).map(function(p){return'<button class="'+(p[0]===x.s&&p[1]===x.e?'on':'')+'" data-epre="'+p[0]+'|'+p[1]+'">'+H(rng(p[0],p[1]))+'</button>'}).join('')+'</div><div class="scto"><label class="small">Start<select id="sc_es">'+tOpts(x.s,240,1440)+'</select></label><label class="small">End<select id="sc_ee">'+tOpts(x.e,300,1500)+'</select></label></div>'+
    '<div class="scseg" role="group" aria-label="Side">'+['foh','boh'].map(function(s){return'<button class="'+(x.sd===s?'on':'')+'" data-ess="'+s+'">'+s.toUpperCase()+'</button>'}).join('')+'</div>'+
    '<label class="small">Job<input id="sc_epos" maxlength="40" value="'+H(x.pos||'')+'" list="sc_poslist" placeholder="Example: FOH Team Member"><datalist id="sc_poslist">'+Object.keys((SC.wk&&SC.wk.jg)||{}).concat(jobs()).concat(pos).filter(function(n,i,a){return a.indexOf(n)===i}).map(function(n){return'<option value="'+H(n)+'">'+(jgOf(n)?H(jgOf(n)):'')+'</option>'}).join('')+'</datalist></label>'+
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
  var h=calHtml()+'<div class="card"><h3>Time off to approve</h3>'+(to.length?to.map(function(x){var clash=SC.sh.filter(function(y){return y.u===x.u&&y.d>=x.from&&y.d<=x.to}).length;
    return'<div class="scrow"><div><button class="scpn" data-scp="'+H(x.u)+'">'+H(x.n||nm(x.u))+'</button> '+H(dlong(x.from)+(x.to!==x.from?' – '+dlong(x.to):''))+(x.s!=null?' '+H(rng(x.s,x.e)):'')+(x.why?'<div class="small">'+H(x.why)+'</div>':'')+(clash?'<div class="small lo">Has '+clash+' shift'+(clash>1?'s':'')+' then in this week</div>':'')+'</div><span class="scbtn2"><button class="scmini scgo" data-tos="'+x.id+'|ok">Approve</button><button class="scmini" data-tos="'+x.id+'|no">Deny</button></span></div>'}).join(''):'<p class="small">Nothing waiting.</p>')+'</div>';
  var avr=w.avr||[];h+='<div class="card"><h3>Availability to approve</h3>'+(avr.length?avr.map(function(x){return'<div class="scrow"><div><button class="scpn" data-scp="'+H(x.u)+'">'+H(x.n||nm(x.u))+'</button> <span class="small">starts '+H(dlong(x.eff))+'</span><div class="small"><b>New:</b> '+H(avSum(x.av))+(x.av.max?' · max '+x.av.max+' h':'')+'</div><div class="small"><b>Now:</b> '+H(avSum(w.av[x.u]))+'</div>'+(x.why?'<div class="small">'+H(x.why)+'</div>':'')+'</div><span class="scbtn2"><button class="scmini scgo" data-avs="'+x.id+'|ok">Approve</button><button class="scmini" data-avs="'+x.id+'|no">Deny</button></span></div>'}).join(''):'<p class="small">Nothing waiting.</p>')+'</div>';
  h+='<div class="card"><h3>Shift pickups to approve</h3>'+(sw.length?sw.map(function(x){return'<div class="scrow"><div><b>'+H(x.tn)+'</b> takes <b>'+H(x.fn)+'</b>’s shift<div class="small">'+H(dl(x.d)+' '+rng(x.s,x.e))+'</div></div><span class="scbtn2"><button class="scmini scgo" data-sws="'+x.id+'|ok">Approve</button><button class="scmini" data-sws="'+x.id+'|no">Deny</button></span></div>'}).join(''):'<p class="small">Nothing waiting.</p>')+'</div>';
  if(op.length)h+='<div class="card"><h3>Posted for pickup</h3>'+op.map(function(x){return'<div class="scrow"><div><b>'+H(x.fn)+'</b> '+H(dl(x.d)+' '+rng(x.s,x.e))+(x.to?'<div class="small">offered to '+H(nm(x.to))+'</div>':'')+'</div><button class="scmini" data-swx="'+x.id+'">Cancel</button></div>'}).join('')+'</div>';
  return h}

/* ----- Settings ----- */
function setHtml(){var w=SC.wk;if(!w)return'<div class="card"><p class="small">Loading…</p></div>';var s=w.set;
  var h='<div class="card"><h3>Labor settings</h3><div class="scto"><label class="small">Average wage $/hour<input type="number" step="0.25" id="sc_swage" value="'+s.wage+'"></label><label class="small">Overtime after (hours/week)<input type="number" id="sc_sot" value="'+s.ot+'"></label></div>'+
    '<label class="small scchk"><input type="checkbox" id="sc_sfeed"'+(s.feed?' checked':'')+'> Setups use the posted schedule (instead of the HotSchedules sync)</label><button class="primary" id="sc_ssave">Save</button>'+
    '<p class="small" style="margin:8px 0 0">'+w.em+' team member'+(w.em===1?' has':'s have')+' an email on file. '+w.nps+' get phone notifications.</p></div>';
  h+='<div class="card"><h3>Minors</h3><p class="small" style="margin:0 0 8px">Mark minors so the schedule warns about hour limits: 14–15 (federal and Alabama limits) and 16–17 in school (no 10p–5a before a school day). Check the rules with HR.</p><div class="scminors">'+
    P().map(function(p){return'<label class="scmr"><button type="button" class="scpn" data-scp="'+H(p.id)+'">'+H(p.n)+'</button><select data-mn="'+H(p.id)+'"><option value="">Adult</option><option value="14"'+(p.mn==='14'?' selected':'')+'>14–15</option><option value="16"'+(p.mn==='16'?' selected':'')+'>16–17 in school</option></select><select data-sdp="'+H(p.id)+'"><option value="foh"'+(p.sd==='foh'?' selected':'')+'>FOH</option><option value="boh"'+(p.sd==='boh'?' selected':'')+'>BOH</option></select></label>'}).join('')+'</div><button class="primary" id="sc_msave">Save minors and sides</button></div>';
  if((cs()&&lv()>=3))h+='<div class="card"><h3>Team data from HotSchedules</h3><p class="small">'+(w.hsAt?'Last synced '+H(new Date(w.hsAt).toLocaleString())+'. '+Object.keys(w.wg||{}).length+' pay rates on file.':'Not synced yet.')+' Brings in availability, max hours, pay rates, emails and time off. Pay rates are seen only by the admin and directors. Others see labor cost from the average wage.</p><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open <a href="https://app.hotschedules.com/" target="_blank" rel="noopener">HotSchedules</a>, signed in.</li><li>Tap your <b>Sync to Portal</b> bookmark, then <b>Team data</b>, then <b>Send to Portal</b>.</li></ol></div>';
  if((cs()&&lv()>=3))h+='<div class="card"><h3>Forecast</h3><p class="small">'+(Object.keys(w.fc).length?'This week has a forecast for '+Object.keys(w.fc).length+' days.':'No forecast for this week yet.')+'</p><ol class="small" style="margin:6px 0 0;padding-left:20px;line-height:1.6"><li>Open <a href="https://signal-core.signalui.cfahome.com/forecasting?product-items=breader&type=sales&granularity=week&view=table" target="_blank" rel="noopener">Forecasting in CFA Signal</a>, signed in, and wait for the numbers.</li><li>Tap your <b>Sync to Portal</b> bookmark, then <b>Send to Portal</b>. It reads this week and the next 2.</li></ol></div>';
  return h}
function fcPendHtml(){var d=SC.fcPend,ks=Object.keys(d).sort();return'<div class="card"><h3>Forecast from CFA Signal</h3><p class="small">'+ks.length+' days: '+H(dlong(ks[0]))+' – '+H(dlong(ks[ks.length-1]))+'</p><button class="primary" id="sc_fcgo">Save forecast</button> <button id="sc_fcx">Discard</button></div>'}

/* ---------- actions ---------- */
function wire(b){var q=function(s){return b.querySelectorAll(s)},on=function(id,f){var e=$(id);if(e)e.onclick=f};
  q('[data-sct]').forEach(function(x){x.onclick=function(){if(SC.dirty&&SC.tab==='build'&&x.dataset.sct!=='build'&&!confirm('Leave without saving this week?'))return;SC.tab=x.dataset.sct;if(SC.tab==='ros'){loadRos(SC.rd||today());render();return}if(SC.tab!=='mine'&&!SC.wk)loadWk();if(SC.tab==='mine')loadMe();render()}});
  on('sc_retry',loadMe);
  /* my schedule */
  q('[data-swo]').forEach(function(x){x.onclick=function(){SC.offer=x.dataset.swo;render()}});
  on('sc_ocx',function(){SC.offer=null;render()});
  on('sc_osend',function(){var to=$('sc_oto').value,id=SC.offer;SC.offer=null;lbCall({op:'sw',offer:id,toU:to}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message);render()})});
  q('[data-swc]').forEach(function(x){x.onclick=function(){lbCall({op:'sw',cancel:x.dataset.swc}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message)})}});
  q('[data-swt]').forEach(function(x){x.onclick=function(){x.disabled=true;lbCall({op:'sw',take:x.dataset.swt}).then(function(r){SC.me=r;T(r.msg);render()},function(e){x.disabled=false;T(e.message)})}});
  (function(){var bx=$('sc_avbox');if(!bx)return;if(SC.avEd){avMount(bx,SC.avMe||avBlank());return}
    var r0=SC.me||{},F=avFut(r0),x=SC.avTab&&SC.avTab!=='cur'?F.filter(function(y){return y.id===SC.avTab})[0]:null;avMount(bx,avCopy(x?x.av:r0.av));
    bx.querySelectorAll('select,button').forEach(function(e){if(e.tagName==='BUTTON')e.remove();else e.disabled=true})})();
  on('sc_avreq',function(){SC.avEd=true;SC.avMe=null;render()});
  on('sc_avcx',function(){SC.avEd=false;SC.avMe=null;render()});
  q('[data-avtab]').forEach(function(x){x.onclick=function(){SC.avTab=x.dataset.avtab;render()}});
  on('sc_avsave',function(){var st=SC.avMe,e=avCheck(st);if(e){T(e);return}st.max=$('sc_avmax').value;st.note=$('sc_avnote').value;
    lbCall({op:'av',eff:($('sc_aveff')||{}).value,av:{d:st.d,max:st.max,note:st.note}}).then(function(r){SC.me=r;SC.avMe=null;SC.avEd=false;var F=avFut(r);SC.avTab=F.length?F[F.length-1].id:'cur';T(r.msg);render()},function(e){T(e.message)})});
  q('[data-avc]').forEach(function(x){x.onclick=function(){lbCall({op:'avc',id:x.dataset.avc}).then(function(r){SC.me=r;T(r.msg);render()},function(e){T(e.message)})}});
  q('[data-ack]').forEach(function(x){x.onclick=function(){x.disabled=true;lbCall({op:'ack',id:x.dataset.ack}).then(function(r){SC.me=r;T(r.msg);render()},function(e){x.disabled=false;T(e.message)})}});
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
  q('[data-scg]').forEach(function(x){x.onclick=function(){SC.grp=x.dataset.scg;SC.side=SC.grp==='Back of House'?'boh':SC.grp==='Front of House'?'foh':'all';render()}});
  q('[data-scv]').forEach(function(x){x.onclick=function(){SC.view=x.dataset.scv;render()}});
  q('[data-scw]').forEach(function(x){x.onclick=function(){SC.who=x.dataset.scw;render()}});
  var fd=$('sc_find');if(fd)fd.oninput=function(){SC.find=fd.value;clearTimeout(SC._ft);SC._ft=setTimeout(function(){render();var n=$('sc_find');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)};
  q('[data-scd]').forEach(function(x){x.onclick=function(){SC.day=x.dataset.scd;SC.view='day';render()}});
  var da=$('sc_dayall');if(da)da.onchange=function(){SC.dayAll=da.checked;render()};
  var sch=$('sc_school');if(sch)sch.onchange=function(){var off=(SC.wk.set.schoolOff||[]).filter(function(d){return d!==SC.ws});if(sch.checked)off.push(SC.ws);SC.wk.set.schoolOff=off;lbCall({op:'set',wk:SC.ws,set:{schoolOff:off}}).then(function(){T(sch.checked?'Marked: no school this week.':'Marked: school week.');render()},function(e){T(e.message)})};
  q('[data-scc]').forEach(function(td){td.onclick=function(ev){if(ev.target.closest('[data-sce]'))return;var a=td.dataset.scc.split('|'),p=pBy(a[0]),u=usual(a[0],dow(a[1]),p.sd);if(td.classList.contains('scgline')){var rc=td.getBoundingClientRect(),m=300+Math.round((ev.clientX-rc.left)/rc.width*1080/30)*30,ln=u[1]-u[0];u=[Math.max(240,Math.min(1380,m)),Math.min(1500,Math.max(240,m)+ln)]}var tg=a[2]||(SC.grp!=='all'?SC.grp:homeG(a[0])),pj=jobFor(a[0],tg);SC.ed={isNew:true,id:uid(),u:a[0],d:a[1],s:u[0],e:u[1],sd:sdOfG(tg,pj)||p.sd,pos:pj,note:''};render()}});
  q('[data-sce]').forEach(function(x){x.onclick=function(){var s=SC.sh.filter(function(y){return y.id===x.dataset.sce})[0];if(!s)return;SC.ed=Object.assign({isNew:false,ref:s},JSON.parse(JSON.stringify(s)));render()}});
  var es=$('sc_es'),ee=$('sc_ee');if(es)es.onchange=function(){SC.ed.s=+es.value;render()};if(ee)ee.onchange=function(){SC.ed.e=+ee.value;render()};
  q('[data-ess]').forEach(function(x){x.onclick=function(){SC.ed.sd=x.dataset.ess;render()}});
  var epos=$('sc_epos');if(epos)epos.oninput=function(){SC.ed.pos=epos.value;var g=jgOf(epos.value.trim());if(g)SC.ed.sd=sdOfG(g,epos.value)};var en=$('sc_enote');if(en)en.oninput=function(){SC.ed.note=en.value};
  on('sc_edx',function(){SC.ed=null;render()});on('sc_edx2',function(){SC.ed=null;render()});
  on('sc_eok',function(){var e=SC.ed;if(e.e<=e.s){T('The end time is before the start.');return}var o={id:e.id,u:e.u,d:e.d,s:e.s,e:e.e,sd:e.sd,pos:(e.pos||'').trim(),note:(e.note||'').trim()};
    if(e.isNew)SC.sh.push(o);else Object.assign(e.ref,o);SC.ed=null;SC.dirty=true;render()});
  on('sc_edel',function(){var e=SC.ed;SC.sh=SC.sh.filter(function(y){return y!==e.ref});SC.ed=null;SC.dirty=true;render()});
  on('sc_save',function(){save()});
  on('sc_pub',function(){var go=function(){var n={};SC.sh.forEach(function(x){n[x.u]=1});if(!confirm((SC.wk.week.pub?'Post the changes':'Post the schedule')+' for the week of '+dlong(SC.ws)+'? '+Object.keys(n).length+' people will see it and get an email or phone alert if they turned those on.'))return;
      lbCall({op:'pub',wk:SC.ws}).then(takeWk,function(e){T(e.message)})};if(SC.dirty)save().then(function(ok){if(ok)go()});else go()});
  on('sc_unpub',function(){if(!confirm('Unpost this week? The team will not see it until you post again.'))return;lbCall({op:'unpub',wk:SC.ws}).then(takeWk,function(e){T(e.message)})});
  on('sc_clear',function(){var n=SC.sh.filter(inView).length;if(!n){T('Nothing to clear.');return}if(!confirm('Remove '+n+' shift'+(n>1?'s':'')+(SC.grp==='all'?'':' ('+grpShort(SC.grp)+')')+' this week?'))return;SC.sh=SC.sh.filter(function(x){return!inView(x)});SC.dirty=true;render()});
  on('sc_copy',function(){var src=SC.wk.prev.filter(inView);if(!src.length){T('Last week has no shifts'+(SC.side==='all'?'':' on this side')+'.');return}
    var ids={};P().forEach(function(p){ids[p.id]=1});var n=0,skip=0;src.forEach(function(x){var d=addD(x.d,7);if(!ids[x.u]||toOf(x.u,d)){skip++;return}if(SC.sh.some(function(y){return y.u===x.u&&y.d===d&&y.s<x.e&&x.s<y.e}))return;SC.sh.push({id:uid(),u:x.u,d:d,s:x.s,e:x.e,sd:x.sd,pos:x.pos||'',note:''});n++});
    SC.dirty=true;render();T(n+' shifts copied from last week.'+(skip?' '+skip+' skipped (time off or not on the team now).':''))});
  on('sc_hs',importHs);on('sc_auto',autoFill);
  var tl=$('sc_tools');if(tl)tl.querySelectorAll('button[role=menuitem]').forEach(function(x){x.addEventListener('click',function(){tl.open=false})});
  on('sc_cpgo',function(){var src=$('sc_cpwk').value,dl7=Math.round((Date.parse(SC.ws)-Date.parse(src))/864e5);lbCall({op:'wk',wk:src}).then(function(r){
    var ids={};P().forEach(function(p){ids[p.id]=1});var n=0,skip=0;(r.week.shifts||[]).filter(inView).forEach(function(x){var d=addD(x.d,dl7);if(!ids[x.u]||toOf(x.u,d)){skip++;return}if(SC.sh.some(function(y){return y.u===x.u&&y.d===d&&y.s<x.e&&x.s<y.e}))return;SC.sh.push({id:uid(),u:x.u,d:d,s:x.s,e:x.e,sd:x.sd,pos:x.pos||'',note:''});n++});
    if(tl)tl.open=false;SC.dirty=SC.dirty||n>0;render();T(n+' shifts copied from the week of '+dlong(src)+'.'+(skip?' '+skip+' skipped (time off or not on the team now).':''))},function(e){T(e.message)})});
  on('sc_print',printWeek);on('sc_print2',printWeek);on('sc_csv',function(){var w=SC.wk,rows=[['Name','Side','Day','Date','Start','End','Hours','Job','Note']];SC.sh.slice().sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:a.s-b.s}).forEach(function(x){var p=pBy(x.u);rows.push([p?p.n:'',x.sd.toUpperCase(),DOW[dow(x.d)],x.d,hmL(x.s),hmL(x.e),f1(hrs(x.s,x.e)),x.pos||'',x.note||''])});csvDl('schedule-week-'+w.wk+'.csv',rows)});
  on('sc_torep',function(){SC.tab='rep';render()});
  on('sc_undo',scUndo);
  q('[data-epre]').forEach(function(x){x.onclick=function(){var a=x.dataset.epre.split('|');SC.ed.s=+a[0];SC.ed.e=+a[1];render()}});
  q('[data-qa]').forEach(function(x){x.onclick=function(){var el=$(x.dataset.qa);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('scflash');setTimeout(function(){el.classList.remove('scflash')},1200)}}});
  on('sc_ics',icsDl);
  q('[data-suopen]').forEach(function(x){x.onclick=window.scSetup});
  var tkc=function(){SC.tasks=false;try{sessionStorage.setItem('ttTasks','1');localStorage.setItem('ttTasksOff',$('sc_tkon')&&!$('sc_tkon').checked?'1':'0')}catch(e){}};
  on('sc_tkx',function(){tkc();render()});on('sc_tkx2',function(){tkc();render()});on('sc_tkok',function(){tkc();render()});
  q('[data-tk]').forEach(function(x){x.onclick=function(){var k=x.dataset.tk;tkc();if(k.indexOf('wk:')===0){SC.tab='build';if(k.slice(3)!==SC.ws){loadWk(k.slice(3));return}}else if(k.indexOf('rep:')===0){SC.tab='rep';SC.rep=SC.rep||null;repHtml();SC.rep.id=k.slice(4);runRep();return}else SC.tab=k;render()}});
  on('sc_tasks',function(){SC.tasks=true;render()});
  on('sc_ago',function(){var t=$('sc_at').value.trim(),bd=$('sc_ab').value.trim();if(!t||!bd){T('Add a title and a message.');return}if(!confirm('Post this announcement? Everyone must read it before they can see their schedule.'))return;keepDraft(lbCall({op:'ann',wk:SC.ws,title:t,body:bd}))});
  q('[data-aend]').forEach(function(x){x.onclick=function(){if(!confirm('End this announcement? The team will see their schedules again.'))return;keepDraft(lbCall({op:'ann',wk:SC.ws,end:x.dataset.aend}))}});
  on('sc_goal',function(){SC.goalEd=true;render()});on('sc_gx',function(){SC.goalEd=false;render()});on('sc_gx2',function(){SC.goalEd=false;render()});
  on('sc_gws',function(){goalSave({wkg:SC.ws,lp:$('sc_gwl').value,prod:$('sc_gwp').value})});
  q('[data-gds]').forEach(function(x){x.onclick=function(){var d=x.dataset.gds;goalSave({day:d,lp:b.querySelector('[data-gdl="'+d+'"]').value,prod:b.querySelector('[data-gdp="'+d+'"]').value})}});
  on('sc_gds',function(){goalSave({lp:$('sc_gdl').value,prod:$('sc_gdp').value})});
  /* requests */
  q('[data-tos]').forEach(function(x){x.onclick=function(){var a=x.dataset.tos.split('|'),go=function(w){x.disabled=true;if(SC.cal)SC.cal.key=null;keepDraft(lbCall({op:'toset',id:a[0],st:a[1],why:w||'',wk:SC.ws}))};if(a[1]==='no')askWhy('time off',go);else go('')}});
  q('[data-calv]').forEach(function(x){x.onclick=function(){SC.cal.view=x.dataset.calv;render()}});
  q('[data-cals]').forEach(function(x){x.onclick=function(){SC.cal.st=x.dataset.cals;render()}});
  q('[data-calm]').forEach(function(x){x.onclick=function(){var C=SC.cal,n=+x.dataset.calm;if(C.view==='week')C.at=addD(mon(C.at),7*n);else{var d=new Date(C.at+'T12:00:00Z');d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);C.at=d.toISOString().slice(0,10)}render()}});
  q('[data-calt]').forEach(function(x){x.onclick=function(){SC.cal.at=today();render()}});
  var cg=$('sc_calgo');if(cg)cg.onchange=function(){if(cg.value){SC.cal.at=cg.value;render()}};
  q('[data-calnext]').forEach(function(x){x.onclick=function(){var C=SC.cal,r=calRange(),pend=((SC.wk&&SC.wk.to)||[]).filter(function(t){return t.st==='pending'}).sort(function(a,b){return a.from<b.from?-1:1}),nx=pend.filter(function(t){return t.from>r[1]})[0]||pend[0];if(!nx)return;C.view='week';C.at=nx.from<today()?today():nx.from;render()}});
  q('[data-cald]').forEach(function(x){x.onclick=function(){SC.cal.view='week';SC.cal.at=x.dataset.cald;render()}});
  q('[data-avs]').forEach(function(x){x.onclick=function(){var a=x.dataset.avs.split('|'),go=function(w){x.disabled=true;keepDraft(lbCall({op:'avset',id:a[0],st:a[1],why:w||'',wk:SC.ws}))};if(a[1]==='no')askWhy('availability change',go);else go('')}});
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
  Object.keys(w.hs).forEach(function(d){(w.hs[d]||[]).forEach(function(x){var jn=String(x.j||'').split(' (')[0];if(SC.grp!=='all'&&(x.g||jgOf(jn)||(x.sd==='boh'?'Back of House':'Front of House'))!==SC.grp)return;var p=byN[String(x.n).toLowerCase().replace(/[^a-z]/g,'')];if(!p){miss[x.n]=1;return}
    if(SC.sh.some(function(y){return y.u===p.id&&y.d===d&&y.s<x.e&&x.s<y.e}))return;SC.sh.push({id:uid(),u:p.id,d:d,s:x.s,e:x.e,sd:x.sd,pos:jn,note:''});n++})});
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



/* ---------- time off calendar (like HotSchedules Manage Time Off › Calendar): week or month, who is off each day ---------- */
function calRange(){var C=SC.cal;if(C.view==='week'){var a=mon(C.at);return[a,addD(a,6)]}var d=new Date(C.at+'T12:00:00Z');d.setUTCDate(1);var a2=mon(d.toISOString().slice(0,10)),e=new Date(d);e.setUTCMonth(e.getUTCMonth()+1);e.setUTCDate(0);return[a2,addD(mon(e.toISOString().slice(0,10)),6)]}
function calLoad(){var C=SC.cal,r=calRange();C.busy=true;lbCall({op:'rep',from:r[0],to:r[1]}).then(function(x){C.busy=false;C.data=x;C.key=r.join();render()},function(e){C.busy=false;T(e.message);render()})}
function calHtml(){var C=SC.cal||(SC.cal={view:'week',at:SC.ws||mon(today()),data:null,st:'all'}),r=calRange();if(C.key!==r.join()&&!C.busy)setTimeout(calLoad,0);
  var D=C.data&&C.key===r.join()?C.data:null,days=[];for(var d=r[0];d<=r[1];d=addD(d,1))days.push(d);
  var mo=new Date(C.at+'T12:00:00Z').toLocaleDateString([],{month:'long',year:'numeric',timeZone:'UTC'});
  var h='<div class="card sccal"><div class="sccalh"><h3>Time off calendar</h3><div class="scseg" role="group" aria-label="Calendar view"><button class="'+(C.view==='week'?'on':'')+'" data-calv="week">Week</button><button class="'+(C.view==='month'?'on':'')+'" data-calv="month">Month</button></div>'+
    '<div class="scseg" role="group" aria-label="Status">'+[['all','All'],['ok','Approved'],['pending','Waiting']].map(function(x){return'<button class="'+(C.st===x[0]?'on':'')+'" data-cals="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'+
    '<div class="scwknav"><button data-calm="-1" aria-label="Back">«</button><b>'+(C.view==='week'?H(dl(r[0])+' – '+dl(r[1])):H(mo))+'</b><button data-calm="1" aria-label="Next">»</button></div><button class="scmini" data-calt="1">Today</button><input type="date" id="sc_calgo" aria-label="Go to date" value="'+C.at+'">'+
    (function(){var pend=((SC.wk&&SC.wk.to)||[]).filter(function(x){return x.st==='pending'}).sort(function(a,b){return a.from<b.from?-1:1});return'<button class="sccalpend" data-calnext="1"'+(pend.length?'':' disabled')+'>Waiting requests: '+pend.length+(pend.length?' · Next ›':'')+'</button>'})()+'</div>';
  if(!D)return h+'<p class="small">Loading…</p></div>';
  if(C.view==='week'){var nm2={};D.people.forEach(function(p){nm2[p.id]=p});var tw=D.tos.filter(function(x){return(x.st==='ok'||x.st==='pending')&&(C.st==='all'||x.st===C.st)&&x.to>=days[0]&&x.from<=days[6]});
    var byU={};tw.forEach(function(x){(byU[x.u]=byU[x.u]||[]).push(x)});var us=Object.keys(byU).sort(function(a,b){var fa=byU[a].map(function(x){return x.from}).sort()[0],fb=byU[b].map(function(x){return x.from}).sort()[0];return fa<fb?-1:fa>fb?1:((nm2[a]||{}).n||'').localeCompare((nm2[b]||{}).n||'')});
    h+='<div class="scgridw sctow"><table class="sctot2"><thead><tr><th>Name</th>'+days.map(function(d){return'<th class="'+(d===today()?'now':'')+'">'+H(dl(d))+'</th>'}).join('')+'</tr></thead><tbody>';
    if(!us.length)h+='<tr><td colspan="8" class="small">No time off this week.</td></tr>';
    us.forEach(function(u){var p=nm2[u]||{n:(byU[u][0].n||'?')},a=D.av[u],i=0;h+='<tr><th><button class="scpn" data-scp="'+H(u)+'">'+H(p.n)+'</button></th>';
      while(i<7){var d=days[i],x=byU[u].filter(function(t){return d>=t.from&&d<=t.to})[0];
        if(x){var n=1;while(i+n<7&&days[i+n]<=x.to)n++;h+='<td colspan="'+n+'" class="tob '+x.st+'" data-scp="'+H(u)+'" title="'+H((x.why||'')+(x.s!=null?' '+rng(x.s,x.e):''))+'">'+(x.st==='ok'?'Approved':'Waiting')+(x.s!=null?' <small>'+H(rng(x.s,x.e))+'</small>':'')+(x.why?' <small>'+H(x.why)+'</small>':'')+'</td>';i+=n;continue}
        var v=a&&a.d?a.d[dow(d)]:null;h+='<td class="'+(v==null?'':!v.length?'una':'part')+'">'+(v==null?'':!v.length?'':'Partially Available')+'</td>';i++}
      h+='</tr>'});
    return h+'</tbody></table></div><p class="small"><span class="sccalp ok">Approved</span> <span class="sccalp pending">Waiting</span> Gray: unavailable. Click a name or a bar for the profile.</p></div>'}
  var nm={};D.people.forEach(function(p){nm[p.id]=p});var tos=D.tos.filter(function(x){return(x.st==='ok'||x.st==='pending')&&(C.st==='all'||x.st===C.st)});
  var mth=new Date(C.at+'T12:00:00Z').getUTCMonth();
  h+='<div class="sccalg'+(C.view==='month'?' m':'')+'">'+DOW.map(function(x){return'<div class="sccald">'+x+'</div>'}).join('')+days.map(function(d){var off=tos.filter(function(x){return d>=x.from&&d<=x.to}).sort(function(a,b){return(a.st===b.st?0:a.st==='ok'?-1:1)||((nm[a.u]||{}).n||'').localeCompare((nm[b.u]||{}).n||'')});
    var dim=C.view==='month'&&new Date(d+'T12:00:00Z').getUTCMonth()!==mth;
    return'<div class="sccalc'+(dim?' dim':'')+(d===today()?' now':'')+'"><div class="sccaln"><b>'+(+d.slice(8))+'</b>'+(off.length?'<span>'+off.length+' off</span>':'')+'</div>'+off.slice(0,C.view==='month'?4:40).map(function(x){var p=nm[x.u]||{n:x.n||'?'};return'<button class="sccalp '+x.st+'" data-scp="'+H(x.u)+'" title="'+H(p.n+(x.s!=null?' '+rng(x.s,x.e):' all day')+(x.why?' · '+x.why:'')+(x.st==='pending'?' (waiting)':''))+'">'+H(p.n)+(x.s!=null?' <small>'+H(rng(x.s,x.e))+'</small>':'')+'</button>'}).join('')+(C.view==='month'&&off.length>4?'<button class="sccalmore" data-cald="'+d+'">+'+(off.length-4)+' more</button>':'')+'</div>'}).join('')+'</div>';
  return h+'<p class="small"><span class="sccalp ok">Approved</span> <span class="sccalp pending">Waiting</span> Click a name for the profile.</p></div>'}
function scUndo(){if(!SC.undo||!SC.undo.length)return;var prev=SC.undo.pop();SC._undoing=true;SC.sh=JSON.parse(prev);SC._snap=prev;SC.dirty=true;SC.ed=null;render();T('Undone.')}
/* keyboard shortcuts on a computer (Build tab) */
document.addEventListener('keydown',function(ev){var b=box();if(!b||b.hidden||SC.tab!=='build'||!cs()||!SC.wk)return;var t=ev.target,typing=t&&(/input|select|textarea/i.test(t.tagName)||t.isContentEditable);
  if((ev.ctrlKey||ev.metaKey)&&!ev.shiftKey&&(ev.key==='z'||ev.key==='Z')&&!typing){ev.preventDefault();scUndo();return}
  if((ev.ctrlKey||ev.metaKey)&&(ev.key==='s'||ev.key==='S')){ev.preventDefault();if(SC.dirty)save();return}
  if(typing||ev.ctrlKey||ev.metaKey||ev.altKey||SC.ed||SC.prof||SC.goalEd||SC.tasks)return;
  if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){if(SC.dirty&&!confirm('Leave this week without saving?'))return;loadWk(addD(SC.ws,ev.key==='ArrowLeft'?-7:7))}
  else if(ev.key==='w'||ev.key==='W'){SC.view='week';render()}else if(ev.key==='d'||ev.key==='D'){SC.view='day';render()}});
/* my shifts as a calendar file (works with iPhone, Google and Outlook calendars) */
function icsDl(){var r=SC.me;if(!r||!r.shifts.length){T('No posted shifts to add.');return}var f=function(d,m){return d.replace(/-/g,'')+'T'+('0'+Math.floor(m/60)%24).slice(-2)+('0'+m%60).slice(-2)+'00'};
  var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TigerTown//Schedule//EN','CALSCALE:GREGORIAN'];r.shifts.forEach(function(x){var e=x.e>=1440?f(addD(x.d,1),x.e-1440):f(x.d,x.e);L.push('BEGIN:VEVENT','UID:'+x.id+'@cfa-tigertown','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+f(x.d,x.s),'DTEND:'+e,'SUMMARY:Chick-fil-A shift'+(x.pos?' – '+x.pos:''),'LOCATION:Chick-fil-A TigerTown','END:VEVENT')});L.push('END:VCALENDAR');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'}));a.download='my-shifts.ics';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
/* the usual shift times for this weekday and side, from this store's own history */
function presets(x){var c={},di=dow(x.d);Object.keys(SC.wk.hist||{}).forEach(function(d){if(dow(d)!==di)return;(SC.wk.hist[d]||[]).forEach(function(y){if(y.sd!==x.sd)return;var k=y.s+'|'+y.e;c[k]=(c[k]||0)+1})});
  var ks=Object.keys(c).sort(function(a,b){return c[b]-c[a]}).slice(0,4);if(!ks.length)ks=['360|840','630|960','960|1380'];return ks.map(function(k){var a=k.split('|');return[+a[0],+a[1]]}).sort(function(a,b){return a[0]-b[0]})}
/* ---------- Tasks: what needs the scheduler's attention (shown when Schedule opens, like HotSchedules) ---------- */
function taskList(){var w=SC.wk,t=[],nxt=addD(mon(today()),7);if(!w)return t;
  var sw=w.sw.filter(function(x){return x.st==='pending'}).length,op=w.sw.filter(function(x){return x.st==='open'}).length;
  if(sw||op)t.push([sw+op,(sw?sw+' shift pickup'+(sw>1?'s':'')+' to approve':'')+(sw&&op?', ':'')+(op?op+' shift'+(op>1?'s':'')+' posted for pickup':''),'req']);
  var to=w.to.filter(function(x){return x.st==='pending'}).length;if(to)t.push([to,'Employees with a pending time off request.','req']);
  var av=(w.avr||[]).length;if(av)t.push([av,'Employees with an availability change to approve.','req']);
  var nj=P().filter(function(p){return!(p.jb&&p.jb.length)}).length;if(nj)t.push([nj,'Employees without job codes (they come from HotSchedules).','rep:team']);
  if(!w.nextFc)t.push(['!','No sales forecast for next week yet. Sync it from CFA Signal.','set']);
  if(!w.nextPub)t.push(['!','Next week ('+dlong(nxt)+') is not posted yet'+(w.nextN?' ('+w.nextN+' shifts in the draft)':'')+'.','wk:'+nxt]);
  var bad=(SC.sh||[]).filter(function(x){return warns(x).length}).length;if(bad)t.push([bad,'Shifts with warnings in the week of '+dlong(w.wk)+'.','wk:'+w.wk]);
  var act=(w.ann||[]).filter(function(a){return!a.end});act.forEach(function(a){t.push([a.n+'/'+(w.nPeople||'?'),'have read the announcement “'+a.title+'”.','ann'])});
  return t}
function tasksHtml(){var t=taskList(),off=false;try{off=localStorage.getItem('ttTasksOff')==='1'}catch(e){}
  var hr=new Date().getHours(),nm=((SC.me&&SC.me.me&&SC.me.me.name)||'').split(' ')[0];
  return'<div class="scsheet sctasks" role="dialog" aria-modal="true" aria-label="Tasks"><div class="scsbg" id="sc_tkx2"></div><div class="scsp"><div class="sctkh"><div><small>'+(hr<12?'Good morning':hr<17?'Good afternoon':'Good evening')+(nm?', '+H(nm):'')+'</small><b>Tasks</b></div><button class="scx" id="sc_tkx" aria-label="Close">✕</button></div>'+
    (t.length?'<div class="sctkl">'+t.map(function(x){var n=typeof x[0]==='number'&&x[0]>9?'9+':x[0];return'<button class="sctk" data-tk="'+H(x[2])+'"><span class="sctkn">'+H(n)+'</span><span>'+H(x[1])+'</span></button>'}).join('')+'</div>':'<p>Nothing needs you right now.</p>')+
    '<div class="sctkf"><label class="small scchk"><input type="checkbox" id="sc_tkon"'+(off?'':' checked')+'> Show this task list when Schedule opens</label><button class="primary" id="sc_tkok">Got it</button></div></div></div>'}
/* ---------- announcements: the team must read an active one before they can see their schedule ---------- */
function annHtml(){var w=SC.wk;if(!w)return'<div class="card"><p class="small">Loading…</p></div>';var A=w.ann||[],act=A.filter(function(a){return!a.end});
  var h='<div class="card"><h3>New announcement</h3><p class="small">While an announcement is active, team members see it first. Their schedule (in the portal and by email) opens only after they tap <b>I read this</b>. Schedule emails say the schedule is ready and to read the announcement in the portal.</p>'+
    '<label class="small">Title<input id="sc_at" maxlength="120" placeholder="Example: Holiday hours"></label><label class="small">Message<textarea id="sc_ab" rows="5" maxlength="3000"></textarea></label><button class="primary" id="sc_ago">Post announcement</button></div>';
  h+='<div class="card"><h3>Announcements</h3>'+(A.length?A.map(function(a){return'<div class="scrow"><div><b>'+H(a.title)+'</b> <span class="scst '+(a.end?'':'pending')+'">'+(a.end?'Ended':'Active')+'</span><div class="small">'+H(a.body).slice(0,160)+(a.body.length>160?'…':'')+'</div><div class="small">'+H(a.by)+' · '+H(new Date(a.at).toLocaleString())+' · read by '+a.n+' of '+(w.nPeople||'?')+'</div></div>'+(a.end?'':'<button class="scmini" data-aend="'+a.id+'">End</button>')+'</div>'}).join(''):'<p class="small">None yet.</p>')+'</div>';
  return h}
/* ---------- print + CSV helpers ---------- */
function csvDl(name,rows){var t=rows.map(function(r){return r.map(function(c){c=String(c==null?'':c);return/[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(',')}).join('\r\n'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+t],{type:'text/csv'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
function printHtml(title,body){var w=window.open('','_blank');if(!w){T('Pop-up blocked. Allow pop-ups for this site to print.');return}
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+H(title)+'</title><style>body{font:12px/1.35 -apple-system,Segoe UI,Arial,sans-serif;margin:18px;color:#111}h1{font-size:18px;margin:0 0 2px}p{margin:0 0 10px;color:#555}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}tr.g th,tr.g td{background:#ddd;font-weight:700}.off{background:#f6dede}.na{background:#eee;color:#777}small{color:#555}@page{size:landscape;margin:10mm}</style></head><body><h1>'+H(title)+'</h1><p>Chick-fil-A TigerTown · printed '+H(new Date().toLocaleString())+'</p>'+body+'<script>setTimeout(function(){print()},300)<\/script></body></html>');w.document.close()}
function printWeek(){var w=SC.wk,days=w.days.slice(0,6).concat(SC.sh.some(function(x){return x.d===w.days[6]})?[w.days[6]]:[]),side=null,has={};SC.sh.forEach(function(x){if(inView(x))has[x.u]=1});
  var ppl=P().filter(function(p){return has[p.id]}),b='<table><tr><th>Name</th>'+days.map(function(d){return'<th>'+H(dl(d))+'</th>'}).join('')+'<th>Hours</th></tr>';
  (SC.grp==='all'?grpList():[SC.grp]).forEach(function(sd){var gp=ppl.filter(function(p){return SC.sh.some(function(x){return x.u===p.id&&gOf(x)===sd})});if(!gp.length)return;b+='<tr class="g"><td colspan="'+(days.length+2)+'">'+H(sd)+'</td></tr>';
    gp.forEach(function(p){b+='<tr><td><b>'+H(p.n)+'</b></td>'+days.map(function(d){var m=SC.sh.filter(function(x){return x.u===p.id&&x.d===d&&gOf(x)===sd}),to=toOf(p.id,d);return'<td class="'+(to&&to.st==='ok'?'off':'')+'">'+m.map(function(x){return H(rng(x.s,x.e))+(x.pos?'<br><small>'+H(x.pos)+'</small>':'')}).join('<br>')+(to&&to.st==='ok'&&!m.length?'<small>Time off</small>':'')+'</td>'}).join('')+'<td>'+f1(wkHrs(p.id))+'</td></tr>'})});
  b+='<tr class="g"><td>Hours</td>'+days.map(function(d){return'<td>'+f1(dayHrs(d,side))+'</td>'}).join('')+'<td></td></tr></table>';
  printHtml('Schedule – week of '+dlong(w.wk)+(SC.grp!=='all'?' ('+SC.grp+')':''),b)}

/* ---------- Reports (like the HotSchedules report list) ---------- */
var REPS=[['avail','Availability Report','Who can work when, for each day of the week.'],['timeoff','Time Off & Request Report','Time off by date, with status.'],['sched','Schedule Report','Every shift by day, in start-time order.'],
  ['roster','Weekly Roster','Names down the side, days across. Good to print.'],['hours','Employee Hours Report','Hours each person is scheduled, overtime and max-hour flags.'],['labor','Labor Report','Sales forecast vs hours, labor % and productivity by day.'],
  ['offered','Offered Shifts Report','Shifts given away, traded and picked up.'],['skills','Skill Levels Report','Position ratings for each person.'],['team','Team List','Name, side, minor status, email and max hours.']];
function repHtml(){var R=SC.rep||(SC.rep={id:null,from:SC.ws||mon(today()),to:addD(SC.ws||mon(today()),6),side:'all',q:'',st:'all',data:null});
  var h='<div class="screp"><div class="card screpnav"><h3>Reports</h3>'+REPS.map(function(r){return'<button class="'+(R.id===r[0]?'on':'')+'" data-rep="'+r[0]+'"><b>'+r[1]+'</b><small>'+r[2]+'</small></button>'}).join('')+'</div><div class="screpbody">';
  if(!R.id)return h+'<div class="card"><p class="small">Pick a report.</p></div></div></div>';
  var meta=REPS.filter(function(r){return r[0]===R.id})[0],needRange=['timeoff','sched','hours','labor','offered','roster'].indexOf(R.id)>=0;
  h+='<div class="card"><div class="screph"><h3>'+meta[1]+'</h3><span><button id="sc_rprint">Print</button><button id="sc_rcsv">CSV</button></span></div><div class="screpf">'+
    (needRange?'<label class="small">From<input type="date" id="sc_rf" value="'+R.from+'"></label><label class="small">To<input type="date" id="sc_rt" value="'+R.to+'"></label>':'')+
    '<label class="small">Side<select id="sc_rs"><option value="all">All</option><option value="foh"'+(R.side==='foh'?' selected':'')+'>FOH</option><option value="boh"'+(R.side==='boh'?' selected':'')+'>BOH</option></select></label>'+
    (R.id==='timeoff'||R.id==='offered'?'<label class="small">Status<select id="sc_rst"><option value="all">All</option><option value="pending"'+(R.st==='pending'?' selected':'')+'>Waiting</option><option value="ok"'+(R.st==='ok'?' selected':'')+'>Approved</option><option value="no"'+(R.st==='no'?' selected':'')+'>Denied</option>'+(R.id==='offered'?'<option value="open"'+(R.st==='open'?' selected':'')+'>Open</option>':'')+'</select></label>':'')+
    '<label class="small">Name<input id="sc_rq" value="'+H(R.q)+'" placeholder="All"></label><button class="primary" id="sc_rgo">Run</button></div>';
  if(SC.dirty&&['sched','roster','hours','labor'].indexOf(R.id)>=0)h+='<p class="small lo">The week you are building has unsaved changes. Reports use saved shifts.</p>';
  if(!R.data)return h+'<p class="small">'+(R.busy?'Loading…':'Set the filters, then Run.')+'</p></div></div></div>';
  var t=repTable();R.last=t;
  h+='<p class="small">'+t.note+'</p><div class="scgridw screpw"><table class="screpT"><thead><tr>'+t.head.map(function(c){return'<th>'+H(c)+'</th>'}).join('')+'</tr></thead><tbody>'+(t.rows.length?t.rows.map(function(r){return'<tr'+(r.cls?' class="'+r.cls+'"':'')+'>'+r.c.map(function(c,i){return'<td'+(r.tc&&r.tc[i]?' class="'+r.tc[i]+'"':'')+'>'+H(c)+'</td>'}).join('')+'</tr>'}).join(''):'<tr><td colspan="'+t.head.length+'">Nothing to show.</td></tr>')+'</tbody></table></div></div></div></div>';
  return h}
function repTable(){var R=SC.rep,D=R.data,ppl=D.people.filter(function(p){return(R.side==='all'||p.sd===R.side)&&(!R.q||p.n.toLowerCase().indexOf(R.q.toLowerCase())>=0)}),byId={};D.people.forEach(function(p){byId[p.id]=p});
  var ok=function(u){var p=byId[u];return p&&(R.side==='all'||p.sd===R.side)&&(!R.q||p.n.toLowerCase().indexOf(R.q.toLowerCase())>=0)},nm=function(u){return byId[u]?byId[u].n:'?'},range=dlong(D.from)+' – '+dlong(D.to);
  var days=[];for(var d=D.from;d<=D.to;d=addD(d,1))days.push(d);
  var sh=D.shifts.filter(function(x){return ok(x.u)&&(R.side==='all'||x.sd===R.side)});
  var wage=function(u){return(D.wg&&D.wg[u])||Number(D.set.wage)||13};
  if(R.id==='avail'){var rows=ppl.map(function(p){var a=D.av[p.id];return{c:[p.n,p.sd.toUpperCase()].concat([0,1,2,3,4,5].map(function(i){var v=a&&a.d?a.d[i]:null;return v==null?'Available all day':!v.length?'Unavailable all day':'Partially: '+v.map(function(r){return rng(r[0],r[1])}).join(', ')})).concat([a&&a.max?a.max:'',a?(a.src==='hs'?'HotSchedules':'Portal'):'Not set']),
      tc:[0,0].concat([0,1,2,3,4,5].map(function(i){var v=a&&a.d?a.d[i]:null;return v==null?'':!v.length?'na':'part'}))}});
    var full=[0,1,2,3,4,5].map(function(i){return ppl.filter(function(p){var a=D.av[p.id];return!a||!a.d||a.d[i]==null}).length});
    return{head:['Name','Side','Mon','Tue','Wed','Thu','Fri','Sat','Max hrs','Source'],rows:rows,note:ppl.length+' people. Available all day: '+full.map(function(n,i){return DOW[i]+' '+n}).join(', ')+'.'}}
  if(R.id==='timeoff'){var tos=D.tos.filter(function(x){return ok(x.u)&&(R.st==='all'||x.st===R.st)}).sort(function(a,b){return a.from<b.from?-1:a.from>b.from?1:0});
    return{head:['Dates','Time','Name','Side','Reason','Status','Approved by','Source'],rows:tos.map(function(x){return{c:[dlong(x.from)+(x.to!==x.from?' – '+dlong(x.to):''),x.s!=null?rng(x.s,x.e):'All day',nm(x.u),(byId[x.u]||{}).sd==='boh'?'BOH':'FOH',x.why||'',stTxt(x.st),x.by||'',x.src==='hs'?'HotSchedules':'Portal'],tc:[0,0,0,0,0,x.st]}}),note:range+': '+tos.length+' requests ('+tos.filter(function(x){return x.st==='pending'}).length+' waiting).'}}
  if(R.id==='sched'){var rows=[];days.forEach(function(d){var m=sh.filter(function(x){return x.d===d}).sort(function(a,b){return a.s-b.s||a.e-b.e});if(!m.length)return;var hh=0;m.forEach(function(x){hh+=hrs(x.s,x.e)});rows.push({cls:'g',c:[dl(d),m.length+' shifts',f1(hh)+' hours','','','']});
      m.forEach(function(x){rows.push({c:['',hmL(x.s)+' – '+hmL(x.e),nm(x.u),x.sd.toUpperCase(),x.pos||'',f1(hrs(x.s,x.e))+(x.pub?'':' (draft)')]})})});
    return{head:['Day','Time','Name','Side','Job','Hours'],rows:rows,note:range+': '+sh.length+' shifts.'}}
  if(R.id==='roster'){var rd=days.slice(0,14),rows=ppl.filter(function(p){return sh.some(function(x){return x.u===p.id})}).map(function(p){var t=0;return{c:[p.n].concat(rd.map(function(d){var m=sh.filter(function(x){return x.u===p.id&&x.d===d}).sort(function(a,b){return a.s-b.s});m.forEach(function(x){t+=hrs(x.s,x.e)});var to=D.tos.filter(function(x){return x.u===p.id&&x.st==='ok'&&d>=x.from&&d<=x.to})[0];return m.length?m.map(function(x){return rng(x.s,x.e)}).join(', '):to?'Off':''})).concat([f1(t)])}});
    return{head:['Name'].concat(rd.map(dl)).concat(['Hours']),rows:rows,note:range+(days.length>14?' (first 14 days)':'')+': '+rows.length+' people scheduled.'}}
  if(R.id==='hours'){var ot=Number(D.set.ot)||40,rows=ppl.map(function(p){var t=0,c=0,n=0,dd={};sh.forEach(function(x){if(x.u===p.id){var hh=hrs(x.s,x.e);t+=hh;c+=hh*wage(p.id);n++;dd[x.d]=1}});var mx=D.av[p.id]&&D.av[p.id].max;
      return{t:t,c:[p.n,p.sd.toUpperCase(),n,Object.keys(dd).length,f1(t),mx||'',D.wg?'$'+Math.round(c):'',(days.length<=7&&t>ot?'Over '+ot+' ':'')+(mx&&days.length<=7&&t>mx?'Over max':'')],tc:[0,0,0,0,0,0,0,'lo']}}).filter(function(r){return r.t>0}).sort(function(a,b){return b.t-a.t});
    var tot=0;rows.forEach(function(r){tot+=r.t});return{head:['Name','Side','Shifts','Days','Hours','Max hrs',D.wg?'Labor $':'','Flags'],rows:rows,note:range+': '+rows.length+' people, '+f1(tot)+' hours.'+(days.length>7?' Overtime flags show only for a 7-day range.':'')}}
  if(R.id==='labor'){var TS=0,TH=0,TC=0,rows=days.map(function(d){var f=D.fc[d],sv=f?(f.e!=null&&f.e>0?f.e:f.f):0,hh=0,c=0;sh.forEach(function(x){if(x.d===d){hh+=hrs(x.s,x.e);c+=hrs(x.s,x.e)*wage(x.u)}});TS+=sv;TH+=hh;TC+=c;var g=D.goals[d]||{lp:20,prod:85},lp=sv&&hh?c/sv*100:0,pr=hh?sv/hh:0;
      return{c:[dl(d),sv?money(sv):'—',f&&f.a?money(f.a):'',f1(hh),money(c),lp?f1(lp)+'%':'—',pr?'$'+f1(pr):'—','< '+g.lp+'% · $'+g.prod],tc:[0,0,0,0,0,lp?(lp<=g.lp?'ok':'lo'):'',pr?(pr>=g.prod?'ok':'lo'):'']}}).filter(function(r,i){return dow(days[i])<6||r.c[3]!=='0'});
    rows.push({cls:'g',c:['Total',TS?money(TS):'—','',f1(TH),money(TC),TS&&TH?f1(TC/TS*100)+'%':'—',TH?'$'+f1(TS/TH):'—','']});
    return{head:['Day','Proj. sales','Actual sales','Hours','Labor $','Labor %','SPLH','Goal'],rows:rows,note:range+'. Labor $ uses '+(D.wg?'each person’s pay rate':'the average wage $'+D.set.wage)+'.'}}
  if(R.id==='offered'){var sw=D.sws.filter(function(x){return ok(x.from)&&(R.st==='all'||x.st===R.st)}).sort(function(a,b){return a.d<b.d?-1:1});
    return{head:['Shift','Time','Given by','Taken by','Offered to','Status'],rows:sw.map(function(x){return{c:[dl(x.d),rng(x.s,x.e),x.fn||nm(x.from),x.tn||'',x.to&&!x.tn?nm(x.to):'',stTxt(x.st)],tc:[0,0,0,0,0,x.st]}}),note:range+': '+sw.length+' shifts.'}}
  if(R.id==='skills'){var pos={};ppl.forEach(function(p){Object.keys(p.s||{}).forEach(function(k){pos[k]=1})});var cols=Object.keys(pos).sort();
    return{head:['Name','Side'].concat(cols),rows:ppl.map(function(p){return{c:[p.n,p.sd.toUpperCase()].concat(cols.map(function(k){var v=(p.s||{})[k];return v==null||v===''?'':v}))}}),note:ppl.length+' people, '+cols.length+' positions. Ratings 0–10 from Training.'}}
  return{head:['Name','Side','Minor','Email','Max hrs','Level'],rows:ppl.map(function(p){var a=D.av[p.id];return{c:[p.n,p.sd.toUpperCase(),p.mn?(p.mn==='14'?'14–15':'16–17'):'',(D.em||{})[p.id]||'',a&&a.max?a.max:'',['','Team member','Manager','Director','Admin'][p.lvl]||p.lvl]}}),note:ppl.length+' people.'}}
function wireRep(b){var R=SC.rep;if(!R)return;b.querySelectorAll('[data-rep]').forEach(function(x){x.onclick=function(){R.id=x.dataset.rep;if(R.data)render();else runRep()}});
  var on=function(id,f){var e=$(id);if(e)e.onclick=f};
  on('sc_rgo',function(){var f=$('sc_rf'),t=$('sc_rt');if(f){R.from=f.value||R.from;R.to=(t&&t.value)||R.to}R.side=$('sc_rs').value;R.q=$('sc_rq').value.trim();var st=$('sc_rst');if(st)R.st=st.value;runRep()});
  on('sc_rcsv',function(){var t=R.last;if(!t)return;csvDl(R.id+'-'+R.from+'.csv',[t.head].concat(t.rows.map(function(r){return r.c})))});
  on('sc_rprint',function(){var t=R.last;if(!t)return;var m=REPS.filter(function(r){return r[0]===R.id})[0];printHtml(m[1],'<p>'+H(t.note)+'</p><table><tr>'+t.head.map(function(c){return'<th>'+H(c)+'</th>'}).join('')+'</tr>'+t.rows.map(function(r){return'<tr class="'+(r.cls||'')+'">'+r.c.map(function(c,i){return'<td class="'+(r.tc&&r.tc[i]==='na'?'na':'')+'">'+H(c)+'</td>'}).join('')+'</tr>'}).join('')+'</table>')})}
function runRep(){var R=SC.rep;R.busy=true;R.data=null;render();lbCall({op:'rep',from:R.from,to:R.to}).then(function(r){R.busy=false;R.data=r;R.from=r.from;R.to=r.to;render()},function(e){R.busy=false;T(e.message);render()})}
/* ---------- person profile (click a name): availability, time off, info, shifts ---------- */
function openProf(u,tab){SC.prof={u:u,tab:tab||'av',data:null,av:null};render();
  lbCall({op:'pget',u:u}).then(function(r){if(!SC.prof||SC.prof.u!==u)return;SC.prof.data=r;SC.prof.av=avCopy(r.av);render()},function(e){T(e.message);SC.prof=null;render()})}
function profTake(r,msg){var pr=SC.prof;if(r.person&&pr){pr.data=r.person;pr.av=avCopy(r.person.av)}
  if(r.week){var keep=SC.dirty?SC.sh:null;SC.wk=r;SC.ws=r.wk;SC.sh=keep||JSON.parse(JSON.stringify(r.week.shifts||[]));SC.dirty=!!keep}
  T(msg||r.msg||'Saved.');render()}
function profHtml(){var pr=SC.prof,d=pr.data,p=pBy(pr.u)||(d&&d.p)||{n:''},t=SC.sh?wkHrs(pr.u):0;
  var h='<div class="scsheet scprof" role="dialog" aria-modal="true" aria-label="'+H(p.n)+'"><div class="scsbg" id="sc_px2"></div><div class="scsp wide">';
  h+='<div class="scsh"><div class="scph"><span class="scav0">'+H((p.n||'?').split(' ').map(function(x){return x.charAt(0)}).slice(0,2).join(''))+'</span><div><b>'+H(p.n)+'</b><div class="small">'+(p.sd==='boh'?'BOH':'FOH')+(p.mn?' · minor '+(p.mn==='14'?'14–15':'16–17'):'')+(SC.sh?' · '+f1(t)+' hours this week':'')+(d&&d.av&&d.av.max?' · max '+d.av.max:'')+'</div></div></div><button class="scx" id="sc_px" aria-label="Close">✕</button></div>';
  h+='<div class="scptabs" role="tablist">'+[['av','Availability'],['to','Time off'+(d?' ('+d.to.filter(function(x){return x.st==='pending'}).length+' pending)':'')],['info','Info'],['sh','Shifts']].map(function(x){return'<button role="tab" class="'+(pr.tab===x[0]?'on':'')+'" data-spt="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
  if(!d)return h+'<p class="small">Loading…</p></div></div>';
  if(pr.tab==='av'){var a=pr.av,src=d.av?(d.av.src==='hs'?'From HotSchedules':'Set'+(d.av.by?' by '+H(d.av.by):' by '+H(p.n.split(' ')[0])))+(d.av.upd?' on '+H(new Date(d.av.upd).toLocaleDateString()):''):'Not set yet (any time).';
    var pq=(d.avr||[]).filter(function(x){return x.st==='pending'})[0];if(pq)h+='<div class="scpbox"><b class="small">Waiting for approval (starts '+H(dlong(pq.eff))+')</b><div class="small">'+H(avSum(pq.av))+(pq.av.max?' · max '+pq.av.max+' h':'')+'</div><span class="scbtn2" style="margin-top:6px"><button class="scmini scgo" data-pavs="'+pq.id+'|ok">Approve</button><button class="scmini" data-pavs="'+pq.id+'|no">Deny</button></span></div>';
    h+='<p class="small" style="margin:0 0 8px">'+src+'</p><div class="scav" id="sc_pavbox"></div><div class="scto"><label class="small">Most hours a week (blank = no limit)<input id="sc_pmax" type="number" min="0" max="60" value="'+(a.max||'')+'"></label><label class="small">Note<input id="sc_pnote" maxlength="300" value="'+H(a.note||'')+'"></label></div><div class="scbtns"><button class="primary" id="sc_pavs">Save availability</button></div>'}
  else if(pr.tab==='to'){h+='<div class="scpbox"><b class="small">Add time off (approved)</b><div class="scto"><label class="small">First day<input type="date" id="sc_ptf"></label><label class="small">Last day<input type="date" id="sc_ptt"></label></div>'+
      '<label class="small scchk"><input type="checkbox" id="sc_ptp"> Only part of the day</label><div class="scto" id="sc_ptps" hidden><label class="small">From<select id="sc_pts">'+tOpts(360,240,1425)+'</select></label><label class="small">To<select id="sc_pte">'+tOpts(840,255,1440)+'</select></label></div>'+
      '<label class="small">Reason (optional)<input id="sc_ptw" maxlength="200"></label><button class="primary" id="sc_pta">Add time off</button></div>';
    h+=d.to.length?'<div class="sclist">'+d.to.slice().sort(function(a,b){return a.from<b.from?1:-1}).map(function(x){return'<div class="scrow"><div><b>'+H(dlong(x.from)+(x.to!==x.from?' – '+dlong(x.to):''))+'</b>'+(x.s!=null?' <span class="small">'+H(rng(x.s,x.e))+'</span>':'')+(x.why?'<div class="small">'+H(x.why)+'</div>':'')+(x.src==='hs'?'<div class="small">From HotSchedules</div>':'')+'</div><span class="scst '+x.st+'">'+stTxt(x.st)+'</span>'+(x.st==='pending'?'<span class="scbtn2"><button class="scmini scgo" data-pts="'+x.id+'|ok">Approve</button><button class="scmini" data-pts="'+x.id+'|no">Deny</button></span>':'')+'</div>'}).join('')+'</div>':'<p class="small">No time off on file.</p>'}
  else if(pr.tab==='info'){h+='<div class="scto"><label class="small">Email (schedule emails)<input id="sc_pem" type="email" value="'+H(d.em)+'"></label><label class="small">Home schedule<select id="sc_pg">'+GRPS.map(function(g){return'<option'+((d.p.g||'')===g?' selected':'')+'>'+H(g)+'</option>'}).join('')+'</select></label><label class="small">Side<select id="sc_psd"><option value="foh"'+(d.p.sd==='foh'?' selected':'')+'>FOH</option><option value="boh"'+(d.p.sd==='boh'?' selected':'')+'>BOH</option></select></label>'+
      '<label class="small">Minor<select id="sc_pmn"><option value="">Adult</option><option value="14"'+(d.p.mn==='14'?' selected':'')+'>14–15</option><option value="16"'+(d.p.mn==='16'?' selected':'')+'>16–17 in school</option></select></label>'+
      (d.wg!==undefined?'<label class="small">Pay rate $/hour (admin and directors only)<input id="sc_pwg" type="number" step="0.01" value="'+(d.wg||'')+'"></label>':'')+'</div>'+
      (d.p.lvl===0?'<p class="small lo">No portal sign-in yet. This person comes from HotSchedules. They get schedule emails if an email is on file. Add them in Admin so they can sign in.</p>':'')+(d.p.jb&&d.p.jb.length?'<p class="small">HotSchedules jobs: '+H(d.p.jb.join(', '))+'</p>':'')+'<p class="small">Phone notifications: '+(d.push?'on ('+d.push+' device'+(d.push>1?'s':'')+')':'off')+'.</p><div class="scbtns"><button class="primary" id="sc_pis">Save info</button></div>'}
  else{h+=d.shifts.length?'<div class="sclist">'+d.shifts.map(function(x){return'<div class="scrow"><div><b>'+H(dl(x.d))+'</b> <span class="sctime">'+H(rng(x.s,x.e))+'</span>'+(x.pos?' <span class="small">'+H(x.pos)+'</span>':'')+'</div><span class="scst'+(x.pub?' ok':'')+'">'+(x.pub?'Posted':'Draft')+'</span></div>'}).join('')+'</div><p class="small">Saved shifts for the next 4 weeks. Unsaved changes on the grid are not here yet.</p>':'<p class="small">No saved shifts in the next 4 weeks.</p>'}
  return h+'</div></div>'}
function wireProf(b){var pr=SC.prof;b.querySelectorAll('[data-scp]').forEach(function(x){x.onclick=function(ev){ev.stopPropagation();openProf(x.dataset.scp)}});if(!pr)return;
  var on=function(id,f){var e=$(id);if(e)e.onclick=f},close=function(){SC.prof=null;render()};
  on('sc_px',close);on('sc_px2',close);
  b.querySelectorAll('[data-spt]').forEach(function(x){x.onclick=function(){pr.tab=x.dataset.spt;render()}});
  if(pr.av)avMount($('sc_pavbox'),pr.av);
  var call=function(q,btn){if(btn)btn.disabled=true;q.u=pr.u;q.wk=SC.ws;lbCall(q).then(function(r){profTake(r)},function(e){if(btn)btn.disabled=false;T(e.message)})};
  on('sc_pavs',function(){var st=pr.av,e=avCheck(st);if(e){T(e);return}call({op:'pset',av:{d:st.d,max:$('sc_pmax').value,note:$('sc_pnote').value}},$('sc_pavs'))});
  b.querySelectorAll('[data-pavs]').forEach(function(x){x.onclick=function(){var a=x.dataset.pavs.split('|');var go=function(w){x.disabled=true;lbCall({op:'avset',id:a[0],st:a[1],why:w||'',wk:SC.ws,prof:1}).then(function(r){profTake(r)},function(e){x.disabled=false;T(e.message)})};if(a[1]==='no')askWhy('availability change',go);else go('')}});
  var pp=$('sc_ptp');if(pp)pp.onchange=function(){$('sc_ptps').hidden=!pp.checked};
  on('sc_pta',function(){var f=$('sc_ptf').value,t=$('sc_ptt').value||f;if(!f){T('Pick the first day off.');return}var o={from:f,to:t,why:$('sc_ptw').value};if($('sc_ptp').checked){o.s=+$('sc_pts').value;o.e=+$('sc_pte').value;if(o.e<=o.s){T('The end time is before the start.');return}}call({op:'toadd',to:o},$('sc_pta'))});
  b.querySelectorAll('[data-pts]').forEach(function(x){x.onclick=function(){var a=x.dataset.pts.split('|');var go=function(w){x.disabled=true;lbCall({op:'toset',id:a[0],st:a[1],why:w||'',wk:SC.ws}).then(function(r){var keep=SC.dirty?SC.sh:null;SC.wk=r;SC.sh=keep||JSON.parse(JSON.stringify(r.week.shifts||[]));SC.dirty=!!keep;return lbCall({op:'pget',u:pr.u}).then(function(p2){pr.data=p2;T(r.msg);render()})},function(e){x.disabled=false;T(e.message)})};if(a[1]==='no')askWhy('time off',go);else go('')}});
  on('sc_pis',function(){var q={op:'pset',em:$('sc_pem').value.trim(),sd:$('sc_psd').value,g:$('sc_pg').value,mn:$('sc_pmn').value};var w=$('sc_pwg');if(w)q.wg=w.value;call(q,$('sc_pis'))})}
/* ---------- first-run setup: Home Screen app, schedule alerts, schedule email (shown after sign-in until done) ---------- */
function isStandalone(){return(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
function isPhone(){return/iphone|ipad|android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function isIOS(){return/iphone|ipad/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function checkPushHere(){if(!('serviceWorker' in navigator)||!('PushManager' in window)||!navigator.serviceWorker.getRegistration)return Promise.resolve(false);return navigator.serviceWorker.getRegistration().then(function(reg){return reg&&reg.pushManager?reg.pushManager.getSubscription():null}).then(function(sb){SC.pushHere=!!sb;return SC.pushHere}).catch(function(){return false})}
function setupSteps(){var r=SC.me||{},ph=isPhone(),st=[];
  if(ph)st.push({k:'home',done:isStandalone(),t:'Put the portal on your Home Screen',d:isStandalone()?'Done. You are using the Home Screen app.':'It opens like an app. Alerts on iPhone only work from the Home Screen app.'});
  var canPush='serviceWorker' in navigator&&'PushManager' in window,blocked=isIOS()&&!isStandalone();
  st.push({k:'push',done:!!SC.pushHere,t:'Turn on schedule alerts',d:SC.pushHere?'Done. This device gets an alert when your schedule is posted or changes.':blocked?'First do step 1, then open the portal from the Home Screen icon.':!canPush?'This browser can not show alerts. Email still works.':'Get an alert when your schedule is posted or changes.',blocked:blocked||!canPush});
  st.push({k:'em',done:!!r.em,t:'Check your schedule email',d:r.em?'Your schedule goes to this email. Change it if it is wrong.':'Add the email where you want your schedule.'});return st}
function setupDone(){return setupSteps().every(function(x){return x.done})}
function setupHtml(){var st=setupSteps(),n=st.filter(function(x){return x.done}).length,r=SC.me||{};
  return'<div class="scsheet scsetup" role="dialog" aria-modal="true" aria-label="Get set up"><div class="scsbg" data-sux="1"></div><div class="scsp"><div class="scsuh"><div><small>'+n+' of '+st.length+' done</small><b>Get set up</b></div><button class="scx" data-sux="1" aria-label="Close">✕</button></div>'+
    '<div class="scsubar"><i style="width:'+Math.round(n/st.length*100)+'%"></i></div><ol class="scsul">'+st.map(function(x,i){return'<li class="'+(x.done?'done':'')+'"><span class="scsun">'+(x.done?'✓':i+1)+'</span><div><b>'+x.t+'</b><p class="small">'+x.d+'</p>'+
      (x.k==='home'&&!x.done?'<button class="primary" data-suh="1">Show me how</button>':'')+
      (x.k==='push'&&!x.done&&!x.blocked?'<button class="primary" data-sup="1">Turn on alerts</button>':'')+
      (x.k==='em'?'<div class="scsuem"><input type="email" id="sc_suem" inputmode="email" autocomplete="email" value="'+H(r.em||'')+'" placeholder="you@example.com"><button data-sue="1">'+(r.em?'Save':'Use this email')+'</button></div>':'')+'</div></li>'}).join('')+'</ol>'+
    '<div class="scbtns"><button data-sux="1">'+(n===st.length?'All set':'Remind me later')+'</button></div></div></div>'}
function setupShow(){var el=document.getElementById('scsetupw');if(!el){el=document.createElement('div');el.id='scsetupw';document.body.appendChild(el)}el.innerHTML=setupHtml();
  el.querySelectorAll('[data-sux]').forEach(function(x){x.onclick=function(){try{sessionStorage.setItem('ttSetupLater','1')}catch(e){}el.innerHTML=''}});
  el.querySelectorAll('[data-suh]').forEach(function(x){x.onclick=function(){if(window.installGuide)window.installGuide();else T('In Safari: Share › Add to Home Screen. In Chrome: menu › Add to Home screen.')}});
  el.querySelectorAll('[data-sup]').forEach(function(x){x.onclick=pushOn});
  el.querySelectorAll('[data-sue]').forEach(function(x){x.onclick=function(){var v=document.getElementById('sc_suem').value.trim();lbCall({op:'em',em:v}).then(function(r){SC.me=r;T(r.msg);render();setupShow()},function(e){T(e.message)})}})}
function setupRefresh(){var el=document.getElementById('scsetupw');if(el&&el.innerHTML)setupShow()}
window.scSetup=function(){checkPushHere().then(function(){if(SC.me)setupShow();else lbCall({op:'me'}).then(function(r){SC.me=r;setupShow()},function(){})})};
(function watch(n){if(n>90)return;if(window.LV&&LV()>=1&&!SC.suChecked&&document.getElementById('v_login')&&document.getElementById('v_login').hidden!==false){SC.suChecked=1;
    var later=false;try{later=sessionStorage.getItem('ttSetupLater')==='1'}catch(e){}
    lbCall({op:'me'}).then(function(r){SC.me=SC.me||r;return checkPushHere().then(function(){if(!later&&!setupDone())setupShow()})},function(){});return}
  setTimeout(function(){watch(n+1)},2000)})(0);
/* ---------- phone notifications ---------- */
function b64u(s){var p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/')),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function pushOn(){if(!('serviceWorker' in navigator)){T('This browser can not show notifications.');return}
  Notification.requestPermission().then(function(p){if(p!=='granted'){T('Notifications are blocked. Turn them on for this site in your settings.');return}
    return navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(SC.me.vapid)})})}).then(function(sub){var j=sub.toJSON();return lbCall({op:'push',sub:{endpoint:j.endpoint}})}).then(function(r){SC.me=r;SC.pushHere=true;T(r.msg);render();setupRefresh()})}).catch(function(e){T('Could not turn on notifications: '+(e&&e.message||e))})}

/* ---------- forecast hand-off from the CFA Signal bookmark ---------- */
var HS_ORIGIN='https://app.hotschedules.com';
if(window.opener&&/#sched/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;[SIG_ORIGIN,HS_ORIGIN].forEach(function(o){try{window.opener.postMessage({tt:'ready'},o)}catch(e){}});if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(!e.data)return;
    if(e.origin===SIG_ORIGIN&&e.data.tt==='fc'&&e.data.days){clearInterval(iv);SC.fcPend=e.data.days;if(cs()){SC.tab='set'}render();return}
    if(e.origin===HS_ORIGIN&&e.data.tt==='hsteam'&&e.data.d){clearInterval(iv);var d=e.data.d;(function go(n){if(!SC.wk&&n<60)return setTimeout(function(){go(n+1)},500);
      if(!(cs()&&lv()>=3)){T('Only the admin and directors can sync team data.');return}T('Saving HotSchedules team data…');
      lbCall({op:'hs',wk:SC.ws,d:d}).then(function(r){SC.tab='set';takeWk(r)},function(x){T('Team data sync failed: '+x.message)})})(0)}})}

/* ----- Roster: who works on one day (leaders see it; schedulers can tap a shift to change it) ----- */
function loadRos(d){SC.rd=d;SC.rBusy=true;return lbCall({op:'roster',d:d}).then(function(r){SC.rBusy=false;if(r.d===SC.rd){SC.ros=r;if(r.msg)T(r.msg)}render()},function(e){SC.rBusy=false;SC.rErr=e.message;render()})}
function rosHtml(){var d=SC.rd||today(),r=SC.ros&&SC.ros.d===d?SC.ros:null,td=today(),q=(SC.rq||'').toLowerCase();
  var h='<div class="card scros"><div class="srhead"><button class="srnav" data-rd="-1" aria-label="Previous day">‹</button><div class="srdate"><b>'+H(DOWL[dow(d)]+', '+dlong(d))+'</b>'+(d===td?'<span class="srtoday">Today</span>':'<button class="srgo" data-rgo="1">Go to today</button>')+'</div><button class="srnav" data-rd="1" aria-label="Next day">›</button></div>'+
    '<input id="sr_q" class="srq" type="search" placeholder="Find a name" value="'+H(SC.rq||'')+'" autocomplete="off">';
  if(!r){h+='<p class="small">'+(SC.rErr&&!SC.rBusy?H(SC.rErr):'Loading the roster…')+'</p></div>';return h}
  var rows=r.rows.filter(function(x){return!q||x.n.toLowerCase().indexOf(q)>=0});
  if(!r.rows.length)return h+'<p class="small">No one is on the schedule for this day yet.</p></div>';
  var hrs=r.rows.reduce(function(a,x){return a+(x.e-x.s)/60},0),now=new Date(),nm=now.getHours()*60+now.getMinutes(),on=d===td?r.rows.filter(function(x){return x.s<=nm&&nm<x.e}).length:-1;
  h+='<div class="srsum"><span><b>'+r.rows.length+'</b> shifts</span><span><b>'+(Math.round(hrs*10)/10)+'</b> hours</span>'+(on>=0?'<span><b>'+on+'</b> working now</span>':'')+'</div>';
  if(r.src==='draft')h+='<p class="srnote">This day is in a draft week. The team does not see it yet.</p>';
  if(r.src==='hs')h+='<p class="srnote">From HotSchedules. Build this week in the portal to change shifts here.</p>';
  else if(!r.can&&cs())h+='';
  else if(r.can)h+='<p class="srnote">Tap a shift to change the time or job, or to delete it.</p>';
  var gs={};rows.forEach(function(x){(gs[x.g]=gs[x.g]||[]).push(x)});
  GRPS.concat(Object.keys(gs).filter(function(g){return GRPS.indexOf(g)<0})).forEach(function(g){var L2=gs[g];if(!L2)return;
    h+='<section class="srgrp" style="--gc:'+gcol(g)+'"><h4>'+H(g)+'<small>'+L2.length+'</small></h4>'+L2.map(function(x){var live=d===td&&x.s<=nm&&nm<x.e;
      return'<'+(r.can?'button':'div')+' class="srrow'+(live?' live':'')+'"'+(r.can?' data-rsh="'+H(x.id)+'"':'')+'><span class="srav" aria-hidden="true">'+(window.picOf&&picOf(x.n)?'<img src="'+picOf(x.n)+'" alt="">':H(x.n.split(' ').map(function(w){return w[0]||''}).slice(0,2).join('')))+'</span><span class="srmain"><b>'+H(x.n)+'</b><span class="srtime">'+H(hmL(x.s)+' – '+hmL(x.e))+'</span><small>'+H(x.pos||(x.sd==='boh'?'BOH':'FOH'))+'</small></span><span class="srright"><b>'+(Math.round((x.e-x.s)/6)/10)+'h</b>'+(x.wh!=null?'<small>'+(Math.round(x.wh*10)/10)+'h week</small>':'')+(live?'<em>On now</em>':'')+'</span></'+(r.can?'button':'div')+'>'}).join('')+'</section>'});
  if(!rows.length)h+='<p class="small">No one matches “'+H(SC.rq)+'”.</p>';
  return h+'</div>'}
function rEdHtml(){var r=SC.ros,x=r&&r.rows.filter(function(y){return y.id===SC.rEd})[0];if(!x)return'';var e=SC.rEdV||(SC.rEdV={s:x.s,e:x.e,sd:x.sd,pos:x.pos});
  return'<div class="scsheet" role="dialog" aria-modal="true" aria-label="Change shift"><div class="scsbg" id="sr_x2"></div><div class="scsp"><div class="scsh"><div><b>'+H(x.n)+'</b><div class="small">'+H(dl(r.d))+'</div></div><button class="scx" id="sr_x" aria-label="Close">✕</button></div>'+
    '<div class="scto"><label class="small">Start<select id="sr_s">'+tOpts(e.s,240,1440)+'</select></label><label class="small">End<select id="sr_e">'+tOpts(e.e,300,1500)+'</select></label></div>'+
    '<div class="scseg" role="group" aria-label="Side">'+['foh','boh'].map(function(s){return'<button class="'+(e.sd===s?'on':'')+'" data-rss="'+s+'">'+s.toUpperCase()+'</button>'}).join('')+'</div>'+
    '<label class="small">Job<input id="sr_pos" maxlength="40" value="'+H(e.pos||'')+'" list="sr_poslist" placeholder="Example: BOH General"><datalist id="sr_poslist">'+(r.jobs||[]).map(function(n){return'<option value="'+H(n)+'">'}).join('')+'</datalist></label>'+
    '<p class="small">'+H(Math.round((e.e-e.s)/6)/10+' hours')+'</p>'+
    '<div class="row"><button class="primary" id="sr_save">Save shift</button><button class="danger" id="sr_del">'+(SC.rDel?'Tap again to delete':'Delete shift')+'</button></div></div></div>'}
function wireRos(b){if(SC.tab!=='ros')return;var q=function(s){return b.querySelectorAll(s)};
  q('[data-rd]').forEach(function(x){x.onclick=function(){SC.rEd=null;loadRos(addD(SC.rd||today(),Number(x.dataset.rd)));render()}});
  q('[data-rgo]').forEach(function(x){x.onclick=function(){loadRos(today());render()}});
  var qi=$('sr_q');if(qi)qi.oninput=function(){SC.rq=qi.value;var p=qi.selectionStart;render();var n=$('sr_q');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}};
  q('[data-rsh]').forEach(function(x){x.onclick=function(){SC.rEd=x.dataset.rsh;SC.rEdV=null;SC.rDel=false;render()}});
  var close=function(){SC.rEd=null;SC.rEdV=null;SC.rDel=false;render()};['sr_x','sr_x2'].forEach(function(id){var e=$(id);if(e)e.onclick=close});
  var keep=function(){var e=SC.rEdV;if(!e)return;var a=$('sr_s'),z=$('sr_e'),p=$('sr_pos');if(a)e.s=Number(a.value);if(z)e.e=Number(z.value);if(p)e.pos=p.value};
  ['sr_s','sr_e'].forEach(function(id){var e=$(id);if(e)e.onchange=function(){keep();render()}});
  q('[data-rss]').forEach(function(x){x.onclick=function(){keep();SC.rEdV.sd=x.dataset.rss;render()}});
  var sv=$('sr_save');if(sv)sv.onclick=function(){keep();var e=SC.rEdV;if(e.e<=e.s){T('The end time must be after the start time.');return}send({op:'rsh',id:SC.rEd,s:e.s,e:e.e,sd:e.sd,pos:e.pos})};
  var dl2=$('sr_del');if(dl2)dl2.onclick=function(){if(!SC.rDel){SC.rDel=true;render();return}send({op:'rsh',id:SC.rEd,del:1})};
  function send(o){var btn=$('sr_save');if(btn)btn.disabled=true;lbCall(o).then(function(r){SC.ros=r;SC.rd=r.d;SC.rEd=null;SC.rEdV=null;SC.rDel=false;if(r.msg)T(r.msg);if(SC.wk&&!SC.dirty&&mon(r.d)===SC.ws)loadWk(SC.ws);else render()},function(e){T(e.message);if(btn)btn.disabled=false})}}
})();
