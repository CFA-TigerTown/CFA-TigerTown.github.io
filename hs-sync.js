/* HotSchedules -> Digital Operations Portal week sync.
   Loaded by the "Sync to Portal" bookmark on the HotSchedules Scheduling (week) page.
   1) Reads every row while this tab stays visible (HotSchedules only draws rows that are on screen).
   2) Shows what it found. 3) "Send to Portal" opens the portal and hands the week over (postMessage).
   Nothing is sent anywhere else. */
(function(){
var P='https://cfa-tigertown.github.io/';
var old=document.getElementById('tths');if(old)old.remove();
var ui=document.createElement('div');ui.id='tths';
ui.style.cssText='position:fixed;right:20px;top:70px;z-index:2147483647;width:340px;background:#fff;border:3px solid #dd0033;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);font:15px/1.4 -apple-system,Segoe UI,Arial,sans-serif;color:#222;padding:16px';
document.body.appendChild(ui);
function show(h){ui.innerHTML='<div style="font-weight:800;color:#dd0033;margin-bottom:6px">Sync to Portal</div>'+h+'<div style="text-align:right;margin-top:10px"><a href="#" id="tthsx" style="color:#777;font-size:13px">Close</a></div>';
  document.getElementById('tthsx').onclick=function(e){e.preventDefault();ui.remove()}}
function btn(id,t){return'<button id="'+id+'" style="margin-top:10px;width:100%;padding:12px;border:0;border-radius:10px;background:#dd0033;color:#fff;font-weight:800;font-size:16px;cursor:pointer">'+t+'</button>'}
var box=document.querySelector('.classic-week-view'),hm=location.hash.match(/(\d{4})-(\d\d)-(\d\d)/);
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
})();
