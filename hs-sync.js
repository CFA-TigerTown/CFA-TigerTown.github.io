/* HotSchedules -> Digital Operations Portal week sync.
   Loaded by the "Sync to Portal" bookmark on the HotSchedules Scheduling (week) page.
   1) Reads every row while this tab stays visible (HotSchedules only draws rows that are on screen).
   2) Shows what it found. 3) "Send to Portal" opens the portal and hands the week over (postMessage).
   Nothing is sent anywhere else. */
(function(){
var P='https://cfa-tigertown.github.io/';
var old=document.getElementById('tths');if(old)old.remove();
var ui=document.createElement('div');ui.id='tths';
ui.style.cssText='position:fixed;right:10px;top:70px;z-index:2147483647;width:340px;max-width:calc(100vw - 20px);box-sizing:border-box;background:#fff;border:3px solid #dd0033;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);font:15px/1.4 -apple-system,Segoe UI,Arial,sans-serif;color:#222;padding:16px';
document.body.appendChild(ui);
function show(h){ui.innerHTML='<div style="font-weight:800;color:#dd0033;margin-bottom:6px">Sync to Portal</div>'+h+'<div style="text-align:right;margin-top:10px"><a href="#" id="tthsx" style="color:#777;font-size:13px">Close</a></div>';
  document.getElementById('tthsx').onclick=function(e){e.preventDefault();ui.remove()}}
function btn(id,t){return'<button id="'+id+'" style="margin-top:10px;width:100%;padding:12px;border:0;border-radius:10px;background:#dd0033;color:#fff;font-weight:800;font-size:16px;cursor:pointer">'+t+'</button>'}
if(/(^|\.)tmua\.cfahome\.com$/.test(location.hostname))return posSync();
if(/^report\.opshub\.cfahome\.com$/.test(location.hostname))return opsSync();
if(/(^|\.)smg\.com$/.test(location.hostname))return cemSync();
if(/^analytics\.cfahome\.com$/.test(location.hostname))return dashSync();
if(/^analytics-bi\.trueview\.ecosure\.com$/.test(location.hostname))return qivSync();
if(/^signal-core\.signalui\.cfahome\.com$/.test(location.hostname))return sigSync();
if(!/(^|\.)hotschedules\.com$/.test(location.hostname)){show('Open one of these, then tap the bookmark: HotSchedules (schedule), OpsHub (EcoSure SAFE and Smart Shop reports), Analytics Hub (Smart Shop dashboard), TrueView (QIV results), SMG 360 (CEM) or Team Member User Administration (Manage POS Details).');return}
var box=document.querySelector('.classic-week-view'),hm=location.hash.match(/(\d{4})-(\d\d)-(\d\d)/);
if(!window.__ttGrid&&!window.__ttPick){show('What do you want to send?'+btn('ttpks','Schedule (this week and next)')+btn('ttpkt','Team data (availability, pay rates, time off)'));
  document.getElementById('ttpks').onclick=function(){window.__ttPick=1;var s=document.createElement('script');s.src=P+'hs-sync.js?'+Date.now();document.body.appendChild(s)};
  document.getElementById('ttpkt').onclick=function(){teamSync()};return}
window.__ttPick=0;
if(!window.__ttGrid){apiSync(function(){if(!box||!hm){show('Could not read the schedule. Sign in to HotSchedules again, then tap the bookmark again.');return}window.__ttGrid=1;var s=document.createElement('script');s.src=P+'hs-sync.js?'+Date.now();document.body.appendChild(s)});return}
window.__ttGrid=0;
if(!box||!hm){show('Open HotSchedules → <b>Scheduling</b> (week view) first. Then click the bookmark again.');return}
var w0=new Date(+hm[1],+hm[2]-1,+hm[3]);
function Y(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function L(d){return(d.getMonth()+1)+'/'+d.getDate()}
function M(t){var m=String(t).match(/(\d{1,2}):(\d\d)\s*([ap])/i);if(!m)return null;var h=+m[1]%12;if(/p/i.test(m[3]))h+=12;return h*60+ +m[2]}
var seen={},days={},keys=[],rowsSeen=new WeakSet(),nSeen=0;
for(var i=0;i<7;i++){var d=new Date(w0);d.setDate(d.getDate()+i);keys.push(Y(d));days[Y(d)]=[]}
var we=new Date(w0);we.setDate(we.getDate()+6);var label=L(w0)+'–'+L(we);
function grab(){document.querySelectorAll('tr[data-schedule-id]').forEach(function(tr,ri){var ne=tr.querySelector('.employee-name');if(!ne)return;var n=ne.textContent.trim();if(!n)return;
  if(!rowsSeen.has(tr)){rowsSeen.add(tr);nSeen++}
  tr.querySelectorAll('td.day-cell').forEach(function(c,i){if(i>6)return;c.querySelectorAll('div.shift[data-id]').forEach(function(s){var id=s.getAttribute('data-id');if(seen[id])return;
    var q=function(x){var e=s.querySelector(x);return e?e.textContent:''};var a=M(q('.inTime')),b=M(q('.outTime'));if(a==null||b==null)return;seen[id]=1;if(b<=a)b+=1440;
    var j=q('.job').trim(),sc=q('.schedule-title').trim();days[keys[i]].push({n:n,j:j+(sc?' ('+sc+')':''),s:a,e:b,sd:/BOH/i.test(j)?'boh':'foh'})})})})}
var total=document.querySelectorAll('tr[data-schedule-id]:not(.subheader-row)').length; /* section header rows are not people */
show('Reading the week of '+label+'…<br><small>Keep this tab open and on screen.</small><div id="tthsp" style="height:8px;background:#eee;border-radius:8px;margin-top:10px;overflow:hidden"><i style="display:block;height:100%;width:0;background:#dd0033"></i></div>');
var y0=box.scrollTop,y=0,step=Math.max(150,box.clientHeight*0.5),pass=0;
function bar(){var b=document.querySelector('#tthsp i');if(b)b.style.width=Math.min(100,Math.round(100*y/Math.max(1,box.scrollHeight)))+'%'}
function tick(){box.scrollTop=y;bar();setTimeout(function(){grab();y+=step;if(y<=box.scrollHeight+step)tick();else done()},document.hidden?600:250)}
function done(){grab();var got=nSeen;
  /* second pass if some rows never drew (slow computer or tab was hidden) */
  if(got<total&&pass<1){pass++;y=0;step=Math.max(120,box.clientHeight*0.35);return tick()}
  box.scrollTop=y0;var n=0,f=0;keys.forEach(function(k){n+=days[k].length;days[k].forEach(function(x){if(x.sd==='foh')f++})});
  var miss=total-got,rows=keys.map(function(k,i){var d=new Date(w0);d.setDate(d.getDate()+i);return'<tr><td>'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i]+' '+L(d)+'</td><td style="text-align:right">'+days[k].length+'</td></tr>'}).join('');
  show('Week of '+label+': <b>'+n+' shifts</b> ('+f+' FOH, '+(n-f)+' BOH).'+
    '<table style="width:100%;font-size:13px;margin-top:6px">'+rows+'</table>'+
    (miss>0?'<div style="color:#b00;font-size:13px;margin-top:6px">'+miss+' rows did not load. Scroll the schedule to the bottom once, then click the bookmark again.</div>':'')+
    btn('tthsgo','Send to Portal'));
  document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#setups','_blank');
    if(!w){show('Pop-up blocked. Allow pop-ups for app.hotschedules.com, then click the bookmark again.');return}
    var data={tt:'hs',week:keys[0],days:days,n:n},sent=false;
    var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);
      show('Sent '+n+' shifts to the portal ✓<br><small>Check the portal tab. You can close this.</small>')};
    window.addEventListener('message',lis);show('Opening the portal…');
    setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are unlocked as a manager in the portal, then click the bookmark again.')},30000)}}
tick();

/* ---- HotSchedules, any page (works on a phone): read 2 weeks of shifts from HotSchedules' own data feed.
   Starts on the week open in Scheduling, or this week. Only our store's shifts. Falls back to the grid if the feed fails. ---- */
/* Team data: availability (approved, in effect now), max hours, pay rate (primary job), email, side, time off (pending + approved).
   Birth dates, addresses and other HR fields are NOT read or sent. */
function teamSync(){
  var get=function(u){return fetch(u,{credentials:'include',headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})};
  var Y=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  var t0=new Date();t0.setHours(0,0,0,0);var today=Y(t0),a=new Date(t0),b=new Date(t0);a.setDate(a.getDate()-14);b.setDate(b.getDate()+180);
  show('Reading team data from HotSchedules…<br><small>Keep this tab open.</small>');
  Promise.all([get('/hs/spring/client/employee/?active=true'),get('/hs/spring/client/jobs/'),get('/hs/spring/client/employee-jobs'),
    get('/hs/rest-session/availability-calendar/?start='+today+'&end='+today+'&byWeek=false&reportContext=true'),
    get('/hs/rest-session/timeoff/range/?start='+Y(a)+'&end='+Y(b)),get('/hs/rest-session/timeoff/range/status?start='+Y(a)+'&end='+Y(b)),
    get('/hs/spring/scheduling/bootstrap').catch(function(){return{}}),
    (function(){var s0=new Date(t0);s0.setDate(s0.getDate()-28);var s1=new Date(t0);s1.setDate(s1.getDate()+14);return get('/hs/spring/scheduling/shift/?start='+encodeURIComponent(Y(s0)+'T00:00')+'&end='+encodeURIComponent(Y(s1)+'T00:00')).catch(function(){return[]})})()]).then(function(r){
    var SN={},JG={},JN={};((r[6]&&r[6].schedules)||[]).forEach(function(x){if(!x.disabled)SN[x.id]=x.name});
    (r[1]||[]).forEach(function(x){JN[x.id]=x.jobName||'';var g=SN[x.defaultScheduleId];if(!x.disabled&&g&&!/^xx/i.test(g)&&x.jobName)JG[x.jobName]=g});
    var GC={},JC={},SD={};(r[7]||[]).forEach(function(x){if(x.scheduled===false)return;var jn=JN[x.jobId],g=JG[jn];if(!g)return;var c=GC[x.ownerId]=GC[x.ownerId]||{};c[g]=(c[g]||0)+(+x.duration||0);var cj=JC[x.ownerId]=JC[x.ownerId]||{};cj[jn]=(cj[jn]||0)+(+x.duration||0);var sk=g==='Back of House'||/\bBOH\b/i.test(jn)?'b':g==='Front of House'||/\bFOH\b/i.test(jn)?'f':'';if(sk){var so=SD[x.ownerId]=SD[x.ownerId]||{f:0,b:0};so[sk]+=+x.duration||0}});
    var top=function(o){var b=null;Object.keys(o||{}).forEach(function(k){if(!b||o[k]>o[b])b=k});return b};
    var J={},EJ={},AV={},people=[],to=[],nRate=0,nAv=0;(r[1]||[]).forEach(function(x){J[x.id]=x.jobName||''});
    (r[2]||[]).forEach(function(x){(EJ[x.employeeId]=EJ[x.employeeId]||[]).push(x)});
    (r[3]||[]).forEach(function(c){if(c.approvalStatus!==1||String(c.effectiveDate)>today)return;var o=AV[c.employeeId];if(!o||(c.current&&!o.current)||(!!c.current===!!o.current&&String(c.effectiveDate)>String(o.effectiveDate)))AV[c.employeeId]=c});
    var mm=function(t){var m=String(t||'').match(/^(\d\d):(\d\d)/);return m?+m[1]*60+ +m[2]:0};
    var avOf=function(c){var d=[null,null,null,null,null,null,null];for(var wd=1;wd<=7;wd++){var bl=(c.ranges||[]).filter(function(x){return x.weekDay===wd}).map(function(x){var s=mm(x.startTime),e=mm(x.endTime);if(e<=s)e=1440;return[s,e]}).sort(function(p,q){return p[0]-q[0]});
        if(!bl.length)continue;var free=[],cur=0;bl.forEach(function(x){if(x[0]>cur)free.push([cur,x[0]]);cur=Math.max(cur,x[1])});if(cur<1440)free.push([cur,1440]);
        free=free.filter(function(x){return x[1]-x[0]>=60});d[wd-1]=free.slice(0,3).map(function(x){return[x[0],Math.min(x[1],1439)]})}
      var th=c.threshold||{};return{d:d,max:th.hoursInWeekMax>0?th.hoursInWeekMax:0,at:Date.parse(c.approvalDate||c.submitDate||'')||0}};
    /* minor bracket from the birth date, worked out here in the browser (Dec 30 2026). Only '14' (14-15) or '16' (16-17) or '' (adult/unknown) is sent; the birth date itself never leaves this page. */
    var mnOf=function(bd){if(typeof bd!=='number'||!isFinite(bd))return null;var b=new Date(bd),y=t0.getFullYear()-b.getUTCFullYear();if(t0.getMonth()<b.getUTCMonth()||(t0.getMonth()===b.getUTCMonth()&&t0.getDate()<b.getUTCDate()))y--;if(y<0||y>100)return null;return y<16?'14':y<18?'16':''};var nMn={'14':0,'16':0};
    var ids={};(r[0]||[]).forEach(function(e){ids[e.id]=1;var mn=mnOf(e.birthDate);if(mn)nMn[mn]++;var jobs=EJ[e.id]||[],pj=jobs.filter(function(x){return x.primary})[0]||jobs[0],rate=pj&&pj.payRate>0?pj.payRate:0;
      if(!rate)jobs.forEach(function(x){if(x.payRate>rate)rate=x.payRate});if(rate)nRate++;
      var jn=J[e.primaryJobId]||(pj?J[pj.jobId]:'')||'',sd=/\bBOH\b|back of house/i.test(jn)?'boh':/\bFOH\b|front of house/i.test(jn)?'foh':'';
      var c=AV[e.id],av=c?avOf(c):null;if(av)nAv++;
      var mj=(EJ[e.id]||[]).map(function(x){return JN[x.jobId]}).filter(function(n){return n&&JG[n]}),grp=top(GC[e.id])||(mj.length?JG[mj[0]]:''),tj=top(JC[e.id])||mj.filter(function(n){return JG[n]===grp})[0]||'';
      /* FOH or BOH: hours worked on each side in the last 4 weeks (Leadership shifts count by their job name, like "BOH - Shift Leader"), else the jobs they hold */
      var so=SD[e.id],jf=mj.filter(function(n){return JG[n]==='Front of House'||/\bFOH\b/i.test(n)}).length,jbk=mj.filter(function(n){return JG[n]==='Back of House'||/\bBOH\b/i.test(n)}).length;
      var sd2=so&&(so.f||so.b)?(so.b>so.f?'boh':'foh'):jbk||jf?(jbk>jf?'boh':'foh'):(grp==='Back of House'?'boh':grp?'foh':sd);
      people.push({id:e.id,fn:e.firstname||'',ln:e.lastname||'',nk:e.nickname||'',full:e.displayFullName||'',em:e.email||'',wg:rate,sd:sd2,grp:grp,jobs:mj.slice(0,12),av:av,mn:mn})});
    var ST={};(r[5]||[]).forEach(function(x){var o=ST[x.timeoffRangeId];if(!o||String(x.statusDate)>String(o.statusDate))ST[x.timeoffRangeId]=x});
    (r[4]||[]).forEach(function(t){if(!ids[t.employeeId])return;var st=ST[t.id]?ST[t.id].status:'Pending';if(/cancel/i.test(st))return;
      var s0=String(t.startDateTime||''),e0=String(t.endDateTime||''),fd=s0.slice(0,10),ed=e0.slice(0,10),sm=mm(s0.slice(11)),em=mm(e0.slice(11)),part=null;
      if(!fd)return;if(em===0&&ed>fd){var x=new Date(ed+'T12:00:00');x.setDate(x.getDate()-1);ed=Y(x)}else if(fd===ed&&(sm||em))part=[sm,em||1440];
      if(!ed||ed<fd)ed=fd;if(ed<today&&!/approv/i.test(st))return;to.push({id:t.id,e:t.employeeId,from:fd,to:ed,s:part?part[0]:null,e2:part?part[1]:null,st:/approv/i.test(st)?'ok':/den|reject/i.test(st)?'no':'pending',why:t.note||'',at:Date.parse(t.createDate||'')||0})});
    var tos=to;
    var pend=tos.filter(function(t){return t.st==='pending'}).length,ok=tos.filter(function(t){return t.st==='ok'}).length;
    var gc={};people.forEach(function(p){var g=p.grp||'No group';gc[g]=(gc[g]||0)+1});
    show('<b>'+people.length+' people</b><br>'+nAv+' with availability · '+nRate+' pay rates<br>Time off: '+ok+' approved, '+pend+' pending<br>Minors: '+nMn['14']+' age 14-15 · '+nMn['16']+' age 16-17<br><small>'+Object.keys(gc).sort().map(function(g){return g+' '+gc[g]}).join(' · ')+'</small>'+btn('tthsgo','Send to Portal'));
    document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#sched','_blank');
      if(!w){show('Pop-up blocked. Allow pop-ups for HotSchedules, then tap the bookmark again.');return}
      var data={tt:'hsteam',d:{people:people,to:tos,jg:JG}},sent=false;
      var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);
        show('Sent team data to the portal ✓<br><small>Check the portal tab. You can close this.</small>')};
      window.addEventListener('message',lis);show('Opening the portal…');
      setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as the admin or a director, then tap the bookmark again.')},30000)}
  }).catch(function(e){show('Could not read team data ('+(e&&e.message||e)+'). Sign in to HotSchedules again, then tap the bookmark again.')})}
function apiSync(fallback){
  var hm2=location.hash.match(/week\/(\d{4})-(\d\d)-(\d\d)/),d0;
  if(hm2)d0=new Date(+hm2[1],+hm2[2]-1,+hm2[3]);else{d0=new Date();d0.setHours(0,0,0,0);d0.setDate(d0.getDate()-d0.getDay())}
  var Y=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  var L=function(d){return(d.getMonth()+1)+'/'+d.getDate()};
  var keys=[];for(var i=0;i<14;i++){var d=new Date(d0);d.setDate(d.getDate()+i);keys.push(Y(d))}
  var dEnd=new Date(d0);dEnd.setDate(dEnd.getDate()+14);
  show('Reading the schedule for '+L(d0)+'–'+L(new Date(dEnd-864e5))+'…');
  var get=function(u){return fetch(u,{credentials:'include',headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})};
  Promise.all([get('/hs/spring/client/employee/?active=true'),get('/hs/spring/client/jobs/'),get('/hs/spring/client/roles/'),
    get('/hs/spring/scheduling/shift/?start='+encodeURIComponent(keys[0]+'T00:00')+'&end='+encodeURIComponent(Y(dEnd)+'T00:00'))]).then(function(r){
    var E={},J={},R={},cc={},own=0;(r[0]||[]).forEach(function(e){E[e.id]=e});(r[1]||[]).forEach(function(x){J[x.id]=x.jobName||''});(r[2]||[]).forEach(function(x){R[x.id]=x.roleName||''});
    var sh=(r[3]||[]).filter(function(s){return s&&E[s.ownerId]&&s.scheduled!==false});
    sh.forEach(function(s){cc[s.clientId]=(cc[s.clientId]||0)+1});Object.keys(cc).forEach(function(k){if(!own||cc[k]>cc[own])own=k});
    var days={};keys.forEach(function(k){days[k]=[]});var n=0,f=0;
    sh.forEach(function(s){if(String(s.clientId)!==String(own)||!days[s.startDate])return;var t=String(s.startTime||'').match(/^(\d\d):(\d\d)/);if(!t)return;
      var a=+t[1]*60+ +t[2],b=a+(+s.duration||0);if(b<=a)return;var e=E[s.ownerId],nm=(e.displayFullName||((e.nickname||e.firstname||'')+' '+(e.lastname||''))).trim();
      var j=J[s.jobId]||'',ro=R[s.roleId]||'',sd=/BOH/i.test(j)?'boh':/FOH|leadership|leader/i.test(j)?'foh':/back of house/i.test(ro)?'boh':'foh';
      days[s.startDate].push({n:nm,j:j+(ro?' ('+ro+')':''),s:a,e:b,sd:sd});n++;if(sd==='foh')f++});
    if(!n){fallback();return}
    var rows=keys.map(function(k,i){var d=new Date(d0);d.setDate(d.getDate()+i);return'<tr><td>'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+' '+L(d)+'</td><td style="text-align:right">'+days[k].length+'</td></tr>'}).join('');
    show(L(d0)+'–'+L(new Date(dEnd-864e5))+': <b>'+n+' shifts</b> ('+f+' FOH, '+(n-f)+' BOH).<div style="max-height:40vh;overflow:auto"><table style="width:100%;font-size:13px;margin-top:6px">'+rows+'</table></div>'+btn('tthsgo','Send to Portal'));
    document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#setups','_blank');
      if(!w){show('Pop-up blocked. Allow pop-ups for HotSchedules, then tap the bookmark again.');return}
      var data={tt:'hs',week:keys[0],days:days,n:n},sent=false;
      var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);
        show('Sent '+n+' shifts to the portal ✓<br><small>Check the portal tab. You can close this.</small>')};
      window.addEventListener('message',lis);show('Opening the portal…');
      setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as a manager, then tap the bookmark again.')},30000)}
  }).catch(function(){fallback()})}

/* ---- SMG 360 (CEM dashboard): every score tile on the open dashboard: name, date range, current %, comparisons. ---- */
function cemParse(text){var L=String(text).replace(/\t/g,'\n').split('\n').map(function(x){return x.replace(/\s+/g,' ').trim()}).filter(String),tiles=[],seen={};
  var pct=function(x){var m=String(x).match(/^([+\-−]?\d+(?:\.\d+)?)\s*%$/);return m?parseFloat(m[1].replace('−','-')):null};
  var rng=/^\d{1,2}\/\d{1,2}\/\d{2,4}\s*-\s*\d{1,2}\/\d{1,2}\/\d{2,4}$/;
  for(var i=0;i<L.length;i++){if(L[i]!=='Comparisons')continue;
    var big=pct(L[i-1]),name=L[i-2]||'',range='';if(big==null||!name||pct(name)!=null)continue;
    for(var k=i-2;k>=Math.max(0,i-8);k--){if(rng.test(L[k])){range=L[k];break}}
    var cmp=[],j=i+1;while(j+1<L.length&&cmp.length<6){var v=pct(L[j+1]);if(v==null||pct(L[j])!=null)break;cmp.push({label:L[j],v:v});j+=2}
    var key=name+'|'+range;if(seen[key])continue;seen[key]=1;tiles.push({name:name,range:range,cur:big,cmp:cmp})}
  return tiles}
/* ---- SMG Comment Explorer (Dec 30 2026): guest comments with date, time, survey, OSAT, tags and "Celebration" call-outs ---- */
function cmtParse(text){var L=String(text).split('\n').map(function(x){return x.replace(/\s+/g,' ').trim()}).filter(String),out=[],cur=null,mode='',day='';
  var now=new Date(),ymd=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)},MO={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
  var dayOf=function(x){if(x==='Today')return ymd(now);if(x==='Yesterday'){var y=new Date(now);y.setDate(y.getDate()-1);return ymd(y)}
    var m=x.match(/^(?:[A-Z][a-z]+day, )?([A-Z][a-z]{2}) (\d{1,2})(?:, (\d{4}))?$/);if(!m||MO[m[1]]==null)return null;var yr=m[3]?+m[3]:now.getFullYear(),d=new Date(yr,MO[m[1]],+m[2]);if(!m[3]&&d>now)d.setFullYear(yr-1);return ymd(d)};
  var sum='',si=L.indexOf('What customers are saying');if(si>=0&&L[si+1])sum=L[si+1];
  var st=L.indexOf('Sort');for(var i=st>=0?st+1:0;i<L.length;i++){var x=L[i],dd=dayOf(x);
    if(dd){day=dd;continue}
    if(/^\d{5} - /.test(x)){cur={d:day,tm:'',sv:'',os:null,cat:false,txt:'',tags:[],cel:'',ctags:[]};out.push(cur);mode='tm';continue}
    if(!cur)continue;
    if(mode==='tm'&&/^\d{1,2}:\d{2} [AP]M$/.test(x)){cur.tm=x;mode='';continue}
    if(/CEM$/.test(x)&&!cur.sv){cur.sv=x;cur.cat=/Catering/.test(x);continue}
    var om=x.match(/^(Catering )?OSAT = (\d+)$/);if(om){cur.os=+om[2];if(om[1])cur.cat=true;mode='txt';continue}
    if(x==='Celebration'){mode='cel';continue}
    if(mode==='txt'){cur.txt=x;mode='tag';continue}
    if(mode==='cel'){cur.cel=x;mode='ctag';continue}
    if(/^\+\d+$/.test(x))continue;
    if(mode==='ctag')cur.ctags.push(x);else if(mode==='tag')cur.tags.push(x)}
  return{cmts:out.filter(function(c){return c.d&&(c.txt||c.cel)}),sum:sum}}
function cmtScroll(doc,done){var n=0,last=-1,same=0;var sc=function(){return[doc.scrollingElement].concat([].slice.call(doc.querySelectorAll('*')).filter(function(e){return e.scrollHeight>e.clientHeight+100&&/auto|scroll/.test(getComputedStyle(e).overflowY)}))};
  (function step(){var c=(doc.body.innerText.match(/\n\d{5} - /g)||[]).length;if(c===last)same++;else{same=0;last=c}
    if(same>=6||++n>80)return done();sc().forEach(function(e){try{e.scrollTop=e.scrollHeight}catch(x){}});if(n%5===0)show('Reading guest comments… '+c+' so far');setTimeout(step,400)})()}
function cmtLoad(cb){if(/\/i\/comments/.test(location.pathname)){cmtScroll(document,function(){cb(cmtParse(document.body.innerText))});return}
  var f=document.createElement('iframe');f.src='/i/comments';f.style.cssText='position:fixed;left:-3000px;top:0;width:1200px;height:900px;border:0';document.body.appendChild(f);
  var t0=Date.now(),fin=false,end=function(r){if(fin)return;fin=true;try{f.remove()}catch(x){}cb(r)};
  (function wait(){var d=null;try{d=f.contentDocument}catch(x){}
    if(d&&d.body&&/\n\d{5} - /.test(d.body.innerText))return cmtScroll(d,function(){end(cmtParse(d.body.innerText))});
    if(Date.now()-t0>45000)return end({cmts:[],sum:'',err:1});setTimeout(wait,700)})()}
function cemSync(){if(/\/i\/comments/.test(location.pathname)){show('Reading guest comments…<br><small>Keep this tab open.</small>');return cmtLoad(function(C){if(!C.cmts.length){show('No comments found. Wait for Comment Explorer to load, then tap the bookmark again.');return}cemSend([],C)})}
  show('Reading the CEM dashboard…<br><small>Keep this tab open.</small>');
  var sc=[document.scrollingElement].concat([].slice.call(document.querySelectorAll('*')).filter(function(e){return e.scrollHeight>e.clientHeight+100&&/auto|scroll/.test(getComputedStyle(e).overflowY)}));
  var n=0;(function step(){sc.forEach(function(e){try{e.scrollTop=e.scrollTop+Math.max(300,e.clientHeight*0.8)}catch(x){}});if(++n<12)return setTimeout(step,250);
    setTimeout(function(){sc.forEach(function(e){try{e.scrollTop=0}catch(x){}});var tiles=cemParse(document.body.innerText);
      if(!tiles.length){show('No score tiles found. Open the CEM dashboard in SMG 360, wait for it to load, then tap the bookmark again.');return}
      show('Read '+tiles.length+' CEM scores. Now reading guest comments…<br><small>Keep this tab open.</small>');cmtLoad(function(C){cemSend(tiles,C)})},800)})()}
function cemSend(tiles,C){C=C||{cmts:[],sum:''};
      
      show((tiles.length?'<b>'+tiles.length+' CEM scores</b>'+(tiles[0].range?' for '+tiles[0].range:'')+' and ':'')+'<b>'+C.cmts.length+' guest comments</b>'+(C.err?' (comments did not load)':'')+'.<div style="font-size:13px;margin-top:6px;max-height:35vh;overflow:auto">'+tiles.map(function(t){return t.name+': <b>'+t.cur+'%</b>'}).join('<br>')+'</div>'+btn('tthsgo','Send to Portal'));
      document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#manager','_blank');
        if(!w){show('Pop-up blocked. Allow pop-ups for SMG, then tap the bookmark again.');return}
        var data={tt:'cem',tiles:tiles,cmts:C.cmts,sum:C.sum,url:location.href.split('?')[0]},sent=false;
        var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);
          show('Sent '+(tiles.length?tiles.length+' CEM scores and ':'')+C.cmts.length+' comments to the portal ✓<br><small>Check the portal tab. You can close this.</small>')};
        window.addEventListener('message',lis);show('Opening the portal…');
        setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as the admin or a director, then tap the bookmark again.')},30000)}}

/* ---- CFA Signal sales forecast (Dec 29 2026). Reads the Week table (Forecasted, Edited, Actual) for this week and the next 2. ---- */
function sigSync(){
  if(window.__ttSigTable){window.__ttSigTable=0;return sigTable()}
  var loc=(document.body.innerText.match(/\b0\d{4}\b/)||[])[0]||'01445',d0=new Date();d0.setHours(0,0,0,0);d0.setDate(d0.getDate()-((d0.getDay()+6)%7)-7);
  var Y=function(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},end=new Date(d0);end.setDate(end.getDate()+63);var now=new Date();now.setDate(now.getDate()+1);
  var post=function(u,b){return fetch('/forecasting/api/forecast/'+u,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})};
  show('Reading the 15-minute forecast from CFA Signal…<br><small>Keep this tab open.</small>');
  Promise.all([post('forecasts',{locationId:loc,startDate:Y(d0)+'T00:00:00',endDate:Y(end)+'T00:15:01',granularity:'QUARTERHOUR',forecastType:'sales'}),
    (function(){var ps=[],t=new Date(d0);while(t<now){var a=Y(t),b2=new Date(t);b2.setDate(b2.getDate()+1);ps.push(post('actuals',{locationId:loc,startDateTime:a+'T00:00:00',endDateTime:Y(b2)+'T00:00:01',granularity:'QUARTERHOUR',forecastType:'sales'}).catch(function(){return null}));t=b2}
      return Promise.all(ps).then(function(rs){var ds={};rs.forEach(function(x){if(x&&x.dollarSales)Object.keys(x.dollarSales).forEach(function(k){ds[k]=x.dollarSales[k]})});return{dollarSales:ds}})})()]).then(function(r){
    var all={},slot=function(t){var m=String(t).match(/T(\d\d):(\d\d)/);return m?(+m[1]*4+Math.floor(+m[2]/15)):-1};
    var day=function(d){return all[d]=all[d]||{f:0,e:0,a:null,q:new Array(96).fill(0),qa:null}};
    ((r[0]&&r[0].forecast&&r[0].forecast.forecasts)||[]).forEach(function(x){var d=String(x.dateTime).slice(0,10),i=slot(x.dateTime);if(i<0)return;var v=day(d);v.f+=x.totalUsageForecastRaw||0;v.e+=x.totalUsageForecast||0;v.q[i]+=x.totalUsageForecast||0});
    var ds=(r[1]&&r[1].dollarSales)||{};Object.keys(ds).forEach(function(k){var a=(ds[k]||[]).filter(function(y){return y.lookBackYears===0})[0];if(!a||a.total==null)return;var d=k.slice(0,10),i=slot(k);if(i<0)return;var v=day(d);if(!v.qa)v.qa=new Array(96).fill(0);v.qa[i]+=a.total;v.a=(v.a||0)+a.total});
    var ks=Object.keys(all).filter(function(d){return all[d].f>0||all[d].a}).sort();if(!ks.length)throw new Error('empty');
    var out={};ks.forEach(function(d){var v=all[d],ed=Math.abs(v.e-v.f)>1;out[d]={f:Math.round(v.f*100)/100,e:ed?Math.round(v.e*100)/100:null,a:v.a==null?null:Math.round(v.a*100)/100,q:v.q.map(function(n){return Math.round(n)}),qa:v.qa?v.qa.map(function(n){return Math.round(n)}):null}});
    show('<b>15-minute forecast for '+ks.length+' days</b><div style="font-size:13px;margin-top:6px;max-height:35vh;overflow:auto">'+ks.map(function(d){var v=out[d];return d+': <b>$'+Math.round(v.e!=null?v.e:v.f).toLocaleString()+'</b>'+(v.e!=null?' (edited)':'')+(v.a!=null?' · actual $'+Math.round(v.a).toLocaleString():'')}).join('<br>')+'</div>'+btn('tthsgo','Send to Portal'));
    document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#sched','_blank');if(!w){show('Pop-up blocked. Allow pop-ups for CFA Signal, then tap the bookmark again.');return}
      var data={tt:'fc',days:out},sent=false;
      var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);show('Sent the forecast to the portal ✓<br><small>Tap <b>Save forecast</b> in the portal tab. You can close this.</small>')};
      window.addEventListener('message',lis);show('Opening the portal…');
      setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as the admin or a director, then tap the bookmark again.')},30000)}
  }).catch(function(){sigTable()})}
function sigTable(){
  if(!/\/forecasting/.test(location.pathname)){show('Open Forecasting › Sales in CFA Signal, then tap the bookmark again.');return}
  var MO={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
  function btns(){return[].slice.call(document.querySelectorAll('button'))}
  function rangeBtn(){return btns().filter(function(b){return/^[A-Z][a-z]{2} \d{1,2} - [A-Z][a-z]{2} \d{1,2}, \d{4}$/.test(b.textContent.trim())})[0]}
  function num(t){if(!t||/^-$/.test(t))return null;var v=Number(String(t).replace(/[$,]/g,''));return isFinite(v)?v:null}
  function read(){var rb=rangeBtn();if(!rb)return null;var rt=rb.textContent.trim(),yE=+rt.slice(-4),mE=MO[rt.split(' - ')[1].slice(0,3)];
    var L=document.querySelector('main')?document.querySelector('main').innerText:document.body.innerText;L=L.split('\n').map(function(x){return x.trim()}).filter(String);
    var hd=[];L.forEach(function(x,i){var m=x.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), ([A-Z][a-z]{2}) (\d{1,2})$/);if(m)hd.push({i:i,mo:MO[m[2]],d:+m[3]})});if(!hd.length)return null;
    var n=hd.length,row=function(lbl){var i=L.indexOf(lbl,hd[n-1].i);if(i<0)return[];return L.slice(i+1,i+1+n)};
    var F=row('Forecasted'),E=row('Edited'),A=row('Actual'),out={};
    hd.forEach(function(h,k){var y=h.mo>mE?yE-1:yE,ds=y+'-'+String(h.mo).padStart(2,'0')+'-'+String(h.d).padStart(2,'0');var f=num(F[k]);if(f==null)return;out[ds]={f:f,e:num(E[k]),a:num(A[k])}});
    return{range:rt,days:out}}
  function wait(prev,cb,t){t=t||0;var rb=rangeBtn(),r=read();if(rb&&rb.textContent.trim()!==prev&&r&&Object.keys(r.days).length)return cb(r);if(t>40)return cb(null);setTimeout(function(){wait(prev,cb,t+1)},300)}
  function next(){var bs=btns(),i=bs.indexOf(rangeBtn());return i>=0?bs[i+1]:null}
  function prev(){var bs=btns(),i=bs.indexOf(rangeBtn());return i>0?bs[i-1]:null}
  var first=read();if(!first||!Object.keys(first.days).length){show('No forecast table found. In Forecasting › Sales pick <b>Week</b> and the table view (grid icon), wait for the numbers, then tap the bookmark again.');return}
  var all=Object.assign({},first.days),got=[first.range],steps=0;show('Reading '+first.range+'…<br><small>Keep this tab open.</small>');
  (function more(){if(steps>=2)return back(steps);var nb=next(),cur=rangeBtn().textContent.trim();if(!nb)return back(steps);nb.click();steps++;
    wait(cur,function(r){if(r){Object.assign(all,r.days);got.push(r.range);show('Reading '+r.range+'…<br><small>Keep this tab open.</small>');more()}else back(steps)})})();
  function back(n){var k=0;(function go(){if(k>=n)return done();var pb=prev();if(!pb)return done();var cur=rangeBtn().textContent.trim();pb.click();k++;wait(cur,function(){go()})})()}
  function done(){var ks=Object.keys(all).sort(),tot=0;ks.forEach(function(d){var v=all[d];tot+=v.e!=null&&v.e>0?v.e:v.f});
    show('<b>Forecast for '+ks.length+' days</b> ('+got.join(', ')+').<div style="font-size:13px;margin-top:6px;max-height:35vh;overflow:auto">'+ks.map(function(d){var v=all[d];return d+': <b>$'+Math.round(v.e!=null&&v.e>0?v.e:v.f).toLocaleString()+'</b>'+(v.e!=null&&v.e>0?' (edited)':'')}).join('<br>')+'</div>'+btn('tthsgo','Send to Portal'));
    document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#sched','_blank');if(!w){show('Pop-up blocked. Allow pop-ups for CFA Signal, then tap the bookmark again.');return}
      var data={tt:'fc',days:all},sent=false;
      var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);show('Sent the forecast to the portal ✓<br><small>Tap <b>Save forecast</b> in the portal tab. You can close this.</small>')};
      window.addEventListener('message',lis);show('Opening the portal…');
      setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as the admin or a director, then tap the bookmark again.')},30000)}}}

/* ---- Analytics Hub Smart Shop dashboard (analytics.cfahome.com). It is a Tableau view: the Tableau page API
   reads the data behind every chart on every dashboard tab (Overview, Fast And Accurate, 2MS, Standards, Leaderboard). ---- */
function dashSync(){var v=document.querySelector('tableau-viz');
  if(!v||!v.workbook){show('Open the Smart Shop dashboard on Analytics Hub, wait for it to load, then tap the bookmark again.');return}
  var wb=v.workbook,start=wb.activeSheet&&wb.activeSheet.name,tabs=wb.publishedSheetsInfo.map(function(s){return s.name}),sheets=[],skip=/RLS|Threshold|Bubble|Mobile|Histogram|Statistical/i,dropc=/Evaluation Id|INDEX\(\)|Calc: Sort By/i,i=0;
  if(tabs.indexOf('Overview')>0){tabs.splice(tabs.indexOf('Overview'),1);tabs.unshift('Overview')}
  function readTab(sh,tab){var ws=sh.worksheets||[];return ws.reduce(function(p,w){return p.then(function(){if(skip.test(w.name))return;
      return w.getSummaryDataAsync({maxRows:1000}).then(function(t){var keep=[];t.columns.forEach(function(c,k){if(!dropc.test(c.fieldName)&&c.fieldName.trim())keep.push(k)});
        sheets.push({tab:tab,name:w.name,cols:keep.map(function(k){return t.columns[k].fieldName}),rows:t.data.slice(0,700).map(function(r){return keep.map(function(k){return String(r[k].formattedValue)})})})},function(){})})},Promise.resolve())}
  function next(){if(i>=tabs.length)return finish();var tab=tabs[i++];show('Reading dashboard tab '+i+' of '+tabs.length+': '+tab+'…<br><small>Keep this tab open.</small>');
    (wb.activeSheet.name===tab?Promise.resolve(wb.activeSheet):wb.activateSheetAsync(tab)).then(function(sh){return readTab(sh,tab)}).then(next,next)}
  function finish(){if(start&&wb.activeSheet.name!==start)wb.activateSheetAsync(start).catch(function(){});
    var month='';sheets.forEach(function(s){if(!month&&/Performance Score Box/.test(s.name)&&s.rows[0])s.cols.forEach(function(c,k){if(/MONTH\(/.test(c))month=s.rows[0][k]})});
    if(!sheets.length){show('Could not read the dashboard. Wait for it to load, then tap the bookmark again.');return}
    var data={tt:'ssdash',dash:{month:month,tabs:tabs,sheets:sheets}},kb=Math.round(JSON.stringify(data).length/1024);
    show('<b>Smart Shop dashboard</b>'+(month?' through '+month:'')+': '+tabs.length+' tabs, '+sheets.length+' charts and tables ('+kb+' KB).'+btn('tthsgo','Send to Portal'));
    document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#manager','_blank');
      if(!w){show('Pop-up blocked. Allow pop-ups for Analytics Hub, then tap the bookmark again.');return}
      var sent=false,lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);
        show('Sent the Smart Shop dashboard to the portal ✓<br><small>Check the portal tab. You can close this.</small>')};
      window.addEventListener('message',lis);show('Opening the portal…');
      setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as the admin or a director, then tap the bookmark again.')},30000)}}
  next()}

/* ---- OpsHub (report.opshub.cfahome.com): EcoSure SAFE + Smart Shop reports from the last 12 months.
   For each report: date, daypart, round, counts by area, and every non-compliant item (code, question, answer). ---- */
function opsSync(){
  var get=function(u){return fetch(u,{credentials:'include',headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})};
  var loc=(location.pathname.match(/\/(\d{5})\//)||[])[1]||'01445',cut=new Date(Date.now()-365*864e5).toISOString();
  var base='/api/v3/assessments/summaries?sort=inspectionTimestamp&sort=desc&locationNumbers='+loc+'&states=PUBLISHED&styles=LIVE&';
  show('Finding EcoSure SAFE and Smart Shop reports…');
  Promise.all([get(base+'programs=SAFE&size=20'),get(base+'programs=SMARTSHOP&size=60')]).then(function(rs){
    var list=[];rs.forEach(function(r){(r.content||[]).forEach(function(a){var gi=a.generalInfo||{},nm=((a.questionnaire||{}).displayName||{}).en||'';
      if(String(gi.inspectionTimestamp||a.submittedTimestamp||'')<cut)return;if(/feedback/i.test(nm))return;list.push(a.assessmentId)})});
    if(!list.length){show('No reports found from the last 12 months. Make sure you are signed in to OpsHub, then tap the bookmark again.');return}
    var out=[],i=0,busy=0,failed=0;
    var scores=[],y3=new Date(Date.now()-3*365*864e5).toISOString().slice(0,10),end=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
    get('/api/v3/assessments/safe/locations/locationNumber/scores?locationNumber='+loc+'&startDate='+y3+'&endDate='+end).then(function(s){(Array.isArray(s)?s:[]).forEach(function(x){scores.push({round:x.round,lvl:x.performanceLevel,perfect:!!x.isPerfect,date:x.inspectionTimestamp})})},function(){});
    function safeExtra(r){return Promise.all([get('/api/v3/assessments/safe/assessmentId/risk-level-counts?assessmentId='+r.id).catch(function(){return null}),get('/api/v3/assessments/safe/id/history?assessmentId='+r.id).catch(function(){return null})]).then(function(x){
      var rc=x[0],h=x[1];if(rc){r.risk={};['immediate','high','medium','low'].forEach(function(k){var v=rc[k]||{};r.risk[k]={n:+v['new']||0,r:+v.repeat||0}})}
      if(h){r.lvl=h.performance&&h.performance.performanceLevel;r.raw=h.performance&&h.performance.rawScore;r.prevLvl=h.previousPerformance&&h.previousPerformance.performanceLevel;r.tot=h.totalResponses;
        r.top=(h.topResponses||[]).slice(0,10).map(function(t){return{code:t.internalId,risk:t.riskLevel,q:txt(t.questionText),cat:txt(t.categoryText)}})}})}
    function one(id){return get('/api/v3/assessment?id='+id).then(function(a){var c=compact(a);out.push(c);if(c.prog==='SAFE')return safeExtra(c)},function(){failed++})}
    function next(){if(i>=list.length){if(!busy)done();return}var id=list[i++];busy++;show('Reading report '+Math.min(i,list.length)+' of '+list.length+'…<br><small>Keep this tab open.</small>');
      one(id).then(function(){busy--;next()})}
    for(var k=0;k<3;k++)next();
    function done(){if(done.x)return;done.x=1;out.sort(function(a,b){return String(b.date).localeCompare(String(a.date))});
      var safe=out.filter(function(r){return r.prog==='SAFE'}).length,ss=out.length-safe;
      show('<b>'+out.length+' reports</b>: '+safe+' EcoSure SAFE, '+ss+' Smart Shop (last 12 months).'+(failed?'<div style="color:#b00;font-size:13px;margin-top:6px">'+failed+' could not be read.</div>':'')+
        '<div style="font-size:13px;margin-top:6px">Newest: '+(out[0]?(out[0].prog==='SAFE'?'SAFE ':'Smart Shop ')+String(out[0].date).slice(0,10):'')+'</div>'+btn('tthsgo','Send to Portal'));
      document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#manager','_blank');
        if(!w){show('Pop-up blocked. Allow pop-ups for OpsHub, then tap the bookmark again.');return}
        var data={tt:'ops',reports:out,n:out.length,scores:scores},sent=false;
        var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);
          show('Sent '+out.length+' reports to the portal ✓<br><small>Check the portal tab. You can close this.</small>')};
        window.addEventListener('message',lis);show('Opening the portal…');
        setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as the admin or a director, then tap the bookmark again.')},30000)}}
  }).catch(function(){show('Could not read OpsHub. Make sure you are signed in, then tap the bookmark again.')});
  function txt(o){return o&&typeof o==='object'?(o.en||''):String(o||'')}
  function compact(a){var M={},OP={};
    (function walk(o,cat,d){if(!o||typeof o!=='object'||d>60)return;if(Array.isArray(o)){o.forEach(function(x){walk(x,cat,d+1)});return}
      if(o.elementType==='CATEGORY'&&o.category)cat=txt(o.category.displayName)||cat;
      if(o.assessmentElementId&&o.elementType)M[o.assessmentElementId]={q:o.question,cat:cat};
      if(o.optionId&&o.text)OP[o.optionId]=txt(o.text);
      for(var k in o)walk(o[k],cat,d+1)})(a.elements,'',0);
    var n={c:0,nc:0,i:0},cats={},f=[];
    Object.keys(a.responses||{}).forEach(function(k){var r=a.responses[k],m=M[r.assessmentElementId]||{},cat=(m.cat||'').trim(),s=r.complianceStatus;
      if(s==='COMPLIANT')n.c++;else if(s==='NONCOMPLIANT')n.nc++;else n.i++;
      if(s==='COMPLIANT'||s==='NONCOMPLIANT'){cats[cat]=cats[cat]||{name:cat,c:0,nc:0};cats[cat][s==='COMPLIANT'?'c':'nc']++}
      if(s==='NONCOMPLIANT'&&m.q){var ans=(r.multipleChoiceResponses||[]).map(function(x){return(OP[x.multipleChoiceOptionId]||'')+(x.textEntry?' ('+x.textEntry+')':'')}).filter(String).join('; ');
        if(r.notes||r.comment)ans+=(ans?' · ':'')+String(r.notes||r.comment);
        f.push({code:m.q.internalId||'',q:txt(m.q.questionText),a:ans,cat:cat,risk:m.q.riskLevel||''})}});
    f.sort(function(x,y){return String(x.code).localeCompare(String(y.code),undefined,{numeric:true})});
    var gi=a.generalInfo||{},prog=((a.program||{}).internalId==='SAFE')?'SAFE':'SMARTSHOP';
    return{id:a.assessmentId,prog:prog,name:txt((a.questionnaire||{}).displayName),date:gi.inspectionTimestamp||a.submittedTimestamp||'',part:gi.dayPart||'',round:gi.round||'',temp:gi.temperatureRange||'',
      n:n,cats:Object.keys(cats).map(function(k){return cats[k]}),f:f}}
}

/* ---- Team Member User Administration > Manage POS Details: name, employee group, clock-in number.
   The list shows 50 at a time, so this reads a page, clicks Next, and repeats until the last page. ---- */
function posSync(){
  if(!/pos-details/.test(location.pathname)){show('Open <b>POS → Manage POS Details</b> first, then click the bookmark again.');return}
  var nextBtn=function(){return document.querySelector('button[aria-label="Go to next page"]')};
  var firstBtn=function(){return document.querySelector('button[aria-label="Go to first page"]')};
  var total=function(){var m=(document.body.innerText.match(/\d+\s*[–-]\s*\d+\s+of\s+(\d+)/)||[]);return m[1]?+m[1]:0};
  if(!document.querySelector('tbody tr')||!total()){show('Pick the store (01445) and wait for the list to load, then click the bookmark again.');return}
  var got={},rows=[],sig='',tries=0;
  function read(){var s='';document.querySelectorAll('tbody tr').forEach(function(tr){var td=tr.querySelectorAll('td');if(td.length<4)return;
    var n=td[1].textContent.trim(),g=td[2].textContent.trim(),p=td[3].textContent.replace(/\D/g,'');s+=p+',';if(!n||p.length<4||got[p])return;got[p]=1;rows.push([n,g,p])});return s}
  function bar(){show('Reading the POS list… '+rows.length+' of '+total()+'<br><small>Keep this tab open and on screen.</small>')}
  function step(){var s=read();bar();var nb=nextBtn();if(!nb||nb.disabled){finish();return}
    sig=s;nb.click();tries=0;wait()}
  function wait(){setTimeout(function(){var s='';document.querySelectorAll('tbody tr').forEach(function(tr){var td=tr.querySelectorAll('td');if(td.length>3)s+=td[3].textContent.replace(/\D/g,'')+','});
    if(s&&s!==sig)return step();if(++tries>40){show('The next page did not load. Click the bookmark again.');return}wait()},250)}
  function finish(){var T=total(),miss=T-rows.length,f=firstBtn();if(f&&!f.disabled)f.click();
    var g={};rows.forEach(function(r){g[r[1]]=(g[r[1]]||0)+1});
    show('POS list: <b>'+rows.length+' people</b>'+(T?' (the page says '+T+')':'')+'.<div style="font-size:13px;margin-top:6px">'+Object.keys(g).map(function(k){return k+': '+g[k]}).join(' · ')+'</div>'+
      (miss>0?'<div style="color:#b00;font-size:13px;margin-top:6px">'+miss+' were not read. Click the bookmark again.</div>':'')+
      '<div style="font-size:13px;margin-top:6px">New hires are added to the portal. Nobody is removed.</div>'+btn('tthsgo','Send to Portal'));
    document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#admin','_blank');
      if(!w){show('Pop-up blocked. Allow pop-ups for tmua.cfahome.com, then click the bookmark again.');return}
      var data={tt:'pos',rows:rows,n:rows.length},sent=false;
      var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);
        show('Sent '+rows.length+' people to the portal ✓<br><small>Check the portal tab for new hires. You can close this.</small>')};
      window.addEventListener('message',lis);show('Opening the portal…');
      setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as the admin, then click the bookmark again.')},30000)}}
  var f=firstBtn();if(f&&!f.disabled){f.click();setTimeout(step,1200)}else step()}

/* ---- TrueView (EcoSure) "Restaurant QIV Results" Power BI report: every Quality Improvement Visit.
   For each quarter it filters the report, reads the score, touchpoints, missed standards and comments, then puts the filters back. ---- */
function qivSync(){
  var sl=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  var el=[].slice.call(document.querySelectorAll('iframe')).map(function(f){var e=f;while(e&&!e.powerBiEmbed)e=e.parentElement;return e}).filter(Boolean)[0];
  if(!el){show('Open <b>Restaurant QIV Results</b> and wait for the report to load, then tap the bookmark again.');return}
  var rep=el.powerBiEmbed,pages,started=rep,active=null;
  function csv(t){var R=[],r=[],c='',q=false;for(var i=0;i<t.length;i++){var ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}
      else if(ch==='"')q=true;else if(ch===','){r.push(c);c=''}else if(ch==='\n'){r.push(c);R.push(r);r=[];c=''}else if(ch!=='\r')c+=ch}
    if(c||r.length){r.push(c);R.push(r)}
    var h=(R.shift()||[]).map(function(x){return x.replace(/^\ufeff/,'').trim()});
    return{h:h,rows:R.filter(function(x){return x.length===h.length}).map(function(x){var o={};h.forEach(function(k,i){o[k]=x[i].trim()});return o})}}
  function page(n){var p=pages.filter(function(x){return x.displayName===n})[0];if(!p)throw new Error('The report has no "'+n+'" page.');return p}
  async function tables(p){var vs=await p.getVisuals(),out=[];for(var i=0;i<vs.length;i++){if(!/table|matrix|pivot|chart|card/i.test(vs[i].type))continue;
      try{var d=(await vs[i].exportData(0,5000)).data;out.push({title:vs[i].title,type:vs[i].type,raw:d,t:csv(d)})}catch(e){}}return out}
  async function steady(p){var prev=null,now,sig;for(var i=0;i<8;i++){await sl(i?2500:5000);now=await tables(p);sig=now.map(function(v){return v.raw}).join('|');if(now.length&&sig===prev)return now;prev=sig}throw new Error('The report kept changing. Try again.')}
  function has(list,cols){return list.filter(function(v){return cols.every(function(c){return v.t.h.indexOf(c)>=0})})[0]}
  async function filtered(name,q){var p=page(name);await p.setActive();await sl(2500);var was=await p.getFilters();
    var keep=was.filter(function(f){return !(f.target&&f.target.column==='RoundName')});
    try{await p.setFilters(keep.concat([{$schema:'http://powerbi.com/product/schema#basic',filterType:1,target:{table:'tv FCT_Evaluation_CFA',column:'RoundName'},operator:'In',values:[q]}]));return await steady(p)}
    finally{await p.setFilters(was)}}
  (async function(){
    show('Reading the list of visits…<br><small>Keep this tab open and on screen.</small>');
    pages=await rep.getPages();active=pages.filter(function(p){return p.isActive})[0];
    var a=page('Restaurant Report Archive');await a.setActive();var arch=has(await steady(a),['Visit Quarter','Inspection ID']);
    if(!arch||!arch.t.rows.length)throw new Error('No visits found in the report archive.');
    var visits=arch.t.rows.map(function(r){return{id:r['Inspection ID'],q:r['Visit Quarter'],date:String(r['Visit Date']).slice(0,10)}}).filter(function(v){return v.id&&v.q});
    var byQ={};visits.forEach(function(v){(byQ[v.q]=byQ[v.q]||[]).push(v)});
    var Q=Object.keys(byQ).sort(),out=[],skipped=[];
    for(var i=0;i<Q.length;i++){var q=Q[i];if(byQ[q].length>1){skipped.push(q);continue} /* two visits in one quarter cannot be told apart by the quarter filter */
      var v=byQ[q][0];show('Reading '+q+' ('+(i+1)+' of '+Q.length+')…<br><small>Keep this tab open and on screen.</small>');
      var sc=await filtered('Standards Compliance',q),dt=await filtered('Detail Report',q);
      var std=has(sc,['Standard #','Standard Name','# Compliance','# Measured']),tp=has(sc,['Touchpoint','Compliance(%)']),pre=has(sc,['Standard #','Predefined Comments']),det=has(dt,['Standard #','Comments']),card=dt.filter(function(x){return /overall score/i.test(x.title+' '+x.t.h.join(' '))})[0];
      if(!std||!std.t.rows.length)throw new Error('Could not read the standards for '+q+'.');
      var sm=card&&card.raw.split('\n').slice(1).join(' ').match(/\d+(\.\d+)?/);
      v.score=sm?sm[0]+'%':'';
      v.tps=tp?tp.t.rows.map(function(r){return[r.Touchpoint,String(r['Compliance(%)']).replace(/\s/g,'')]}):[];
      v.miss=std.t.rows.map(function(r){return{code:r['Standard #'],name:r['Standard Name'],got:+r['# Compliance']||0,of:+r['# Measured']||0}}).filter(function(m){return m.got<m.of});
      v.miss.forEach(function(m){var notes=[];function add(x){x=String(x||'').replace(/^PL[\w.]+\s*[–-]\s*/,'').trim();if(x&&notes.indexOf(x)<0)notes.push(x)}
        (pre?pre.t.rows:[]).forEach(function(r){if(r['Standard #']===m.code)add(r['Predefined Comments'])});
        (det?det.t.rows:[]).forEach(function(r){if(r['Standard #']!==m.code)return;add(r.Comments);if(!m.tp)m.tp=[r.Touchpoint,r['Sub-Touchpoint']].filter(Boolean).join(' · ')});
        m.notes=notes.slice(0,8)});
      out.push(v)}
    if(active)await active.setActive();
    if(!out.length)throw new Error('No visits could be read.');
    out.sort(function(x,y){return y.date.localeCompare(x.date)});
    show('<b>'+out.length+' Quality Improvement Visits</b><div style="font-size:13px;margin-top:6px">'+out.map(function(v){return v.q+' · '+v.date+' · '+(v.score||'no score')+' · '+v.miss.length+' missed'}).join('<br>')+'</div>'+
      (skipped.length?'<div style="color:#b00;font-size:13px;margin-top:6px">Skipped (two visits in one quarter): '+skipped.join(', ')+'</div>':'')+btn('tthsgo','Send to Portal'));
    document.getElementById('tthsgo').onclick=function(){var w=window.open(P+'#manager','_blank');
      if(!w){show('Pop-up blocked. Allow pop-ups for TrueView, then tap the bookmark again.');return}
      var data={tt:'qiv',visits:out},sent=false;
      var lis=function(e){if(e.origin+'/'!==P||!e.data||e.data.tt!=='ready'||sent)return;sent=true;w.postMessage(data,P.slice(0,-1));window.removeEventListener('message',lis);
        show('Sent '+out.length+' visits to the portal ✓<br><small>Check the portal tab. You can close this.</small>')};
      window.addEventListener('message',lis);show('Opening the portal…');
      setTimeout(function(){if(!sent)show('The portal did not answer. Make sure you are signed in to the portal as the admin or a director, then tap the bookmark again.')},30000)}
  })().catch(function(e){if(active)active.setActive();show('Could not read the QIV report: '+String(e&&(e.message||e.detailedMessage)||e).replace(/</g,'&lt;'))})
}
})();
