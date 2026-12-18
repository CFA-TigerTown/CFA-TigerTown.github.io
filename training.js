/* ===== Training menu: crew profiles, 0-10 position ratings, training plans =====
   Data lives in the backend (Training.gs) in one store-owned file. The GroupMe Skills Bot
   uses the same data. Manager password required. A copy is kept on this device for quick
   viewing; it is removed when Manager view is locked. */
(function(){
var TRK='tt_training_v1',TR={db:null,at:0,q:'',pos:'',show:'active',cur:null,edit:null,dirty:false,busy:false,err:'',tool:''};
try{var c=JSON.parse(localStorage.getItem(TRK)||'null');if(c&&c.db){TR.db=c.db;TR.at=c.at||0}}catch(e){}
function trSaveLocal(){try{localStorage.setItem(TRK,JSON.stringify({db:TR.db,at:TR.at}))}catch(e){}}
window.trClear=function(){TR.db=null;TR.cur=null;TR.edit=null;try{localStorage.removeItem(TRK)}catch(e){}};
function H(s){return esc(s)}
function byName(){return String(L.trBy||'').trim()}
var LEG=['No experience','Very limited exposure','Beginner – needs close supervision','Basic familiarity','Can perform with guidance','Competent with occasional help','Solid intermediate skills','Proficient / reliable','Advanced – works independently','Highly skilled','Expert / can train others'];
function lvl(v){v=Number(v)||0;return v<=0?'z':v<=4?'lo':v<=7?'mid':'hi'}
function trained(p){return TR.db.positions.filter(function(x){return Number(p.s[x])>0})}
function fmtD(t){if(!t)return'';var d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+'/'+String(d.getFullYear()).slice(2)}
function fmtYmd(s){if(!s)return'';var a=String(s).split('-');return a.length===3?(+a[1])+'/'+(+a[2])+'/'+a[0].slice(2):s}
function todayYmd(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function planPct(pl){var n=pl.steps.length;if(!n)return pl.status==='done'?100:0;return Math.round(100*pl.steps.filter(function(s){return s.done}).length/n)}
function uid(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4)}

/* ---- evaluations linked to people ----
   Each person-evaluation (IPOS, DT Expo, Front Counter, FC Runner, Secret Shopper) is matched to a profile:
   1) a link a manager set (Match evaluations), else 2) exact full name, else 3) close full-name spelling,
   else 4) a first name only one person has (flagged "check"). */
function NK(s){return String(s||'').toLowerCase().replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim()}
function lev(a,b){var m=[],i,j;for(j=0;j<=b.length;j++)m[j]=j;for(i=1;i<=a.length;i++){var p=m[0];m[0]=i;for(j=1;j<=b.length;j++){var t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]}
function evalList(){var S=window.L&&L.sheets||{};return Object.keys(S).map(function(k){return S[k]}).filter(function(s){return s&&EVALS[s.type]&&EVALS[s.type].person&&String(s.member||'').trim()})}
function fulls(p){var n=NK(p.name),w=n.split(' '),a=[n];if(p.nick&&w.length>1)a.push(NK(p.nick)+' '+w[w.length-1]);return a}
function firsts(p){var a=[NK(p.name).split(' ')[0]];if(p.nick)a.push(NK(p.nick));return a}
function autoMatch(name){var k=NK(name),ppl=TR.db.people;if(!k)return null;
  var ex=ppl.filter(function(p){return fulls(p).indexOf(k)>=0});if(ex.length===1)return{p:ex[0],how:'name'};
  if(k.indexOf(' ')>0){var cl=ppl.filter(function(p){return fulls(p).some(function(f){return lev(f,k)<=2})});if(cl.length===1)return{p:cl[0],how:'spelling'};return null}
  var fn=ppl.filter(function(p){return firsts(p).indexOf(k)>=0});if(fn.length===1)return{p:fn[0],how:'first'};return null}
function resolve(s){var lk=TR.db.links||{};if(Object.prototype.hasOwnProperty.call(lk,s.id))return lk[s.id]?{pid:lk[s.id],how:'set'}:{pid:'',how:'none'};
  var m=autoMatch(s.member);return m?{pid:m.p.id,how:m.how}:{pid:null,how:'?'}}
function evalsFor(pid){return evalList().filter(function(s){return resolve(s).pid===pid}).sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''))})}
function evRow(s){var r=score(s),how=resolve(s).how;return'<button type="button" class="trev" data-ev="'+H(s.id)+'"><span><b>'+H(EV(s.type).short)+'</b> · '+H(fmtDate(s.date))+(s.part?' · '+H(s.part):'')+'<small>'+(s.by?'By '+H(s.by):'')+(TR.edit&&fulls(TR.edit).indexOf(NK(s.member))<0?' · written as “'+H(s.member)+'”':'')+(how==='first'?' · <b class="trchk">matched by first name, check</b>':'')+'</small></span><span class="trevpct '+(r.pct==null?'':r.pct>=90?'hi':r.pct>=75?'mid':'lo')+'">'+(r.pct==null?'–':r.pct+'%')+'</span></button>'}

/* ---- server ---- */
function call(tr){if(!syncOn())return Promise.reject(new Error('This device isn’t connected. Open the pinned GroupMe link first.'));
  tr.by=byName();return api('POST',{tr:tr,mp:L.mpw}).then(function(r){if(!r||!r.ok){var e=r&&r.error;if(e==='bad_mgr'){mgrLock(true);throw new Error('Manager password changed. Unlock again.')}throw new Error(e==='bad_key'?(window.LV&&LV()?'Sign-in problem. Sign out, then sign in again.':'Wrong access key. Open the pinned GroupMe link again.'):(e||'Something went wrong.'))}
    if(r.db){TR.db=r.db;TR.at=Date.now();trSaveLocal()}return r})}
function load(quiet){if(TR.busy)return;TR.busy=true;TR.err='';if(!quiet)render();
  call({op:'get'}).then(function(){TR.busy=false;render()},function(e){TR.busy=false;TR.err=e.message;render()})}

/* ---- view entry ---- */
window.trShow=function(){var box=$('v_tr');if(!L.mpw){box.innerHTML='<div class="card"><h3>Training</h3><p class="small" style="margin:0 0 10px">Training is for managers. Unlock with the manager password.</p><div class="row"><label class="wide">Manager password<input id="tr_pw" type="password" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="primary" id="tr_pwgo">Unlock</button></div><p class="small" id="tr_pwerr" style="color:var(--bad)"></p></div>';
    $('tr_pwgo').onclick=function(){var pw=$('tr_pw').value.trim(),btn=this;if(!pw)return;joinThen('mp='+encodeURIComponent(pw),$('tr_pwerr'),btn,function(){pwCheck('action=mpw&mp='+encodeURIComponent(pw),$('tr_pwerr'),btn,function(r){if(!(r&&r.ok&&r.mgr))return false;L.mpw=pw;lsave();trShow();return true})})};
    $('tr_pw').addEventListener('keydown',function(e){if(e.key==='Enter')$('tr_pwgo').click()});return}
  render();if(!TR.db||Date.now()-TR.at>30000)load(!!TR.db)};

function render(){var box=$('v_tr');if(!box||box.hidden||!L.mpw)return;
  if(TR.cur)return renderProfile(box);
  if(TR.tool==='positions')return renderPositions(box);
  if(TR.tool==='import')return renderImport(box);
  if(TR.tool==='log')return renderLog(box);
  if(TR.tool==='match')return renderMatch(box);
  renderList(box)}

/* ---- list ---- */
function renderList(box){var db=TR.db,h='';
  h+='<div class="trhead"><div><div class="evtitle" style="margin:0">Training</div><div class="small" style="margin:2px 0 0">Crew profiles, position ratings and training plans. The GroupMe Skills Bot uses the same list.</div></div></div>';
  if(TR.err)h+='<div class="card trerr">'+H(TR.err)+' <button type="button" id="tr_retry">Try again</button></div>';
  if(!db){box.innerHTML=h+'<div class="card"><p class="empty">'+(TR.busy?'Loading…':'No training data yet.')+'</p></div>';bind();return}
  var ppl=db.people.filter(function(p){return TR.show==='all'||(TR.show==='inactive'?p.status==='inactive':p.status!=='inactive')});
  var q=TR.q.trim().toLowerCase();if(q)ppl=ppl.filter(function(p){return (p.name+' '+(p.nick||'')+' '+p.role).toLowerCase().indexOf(q)>=0});
  if(TR.pos)ppl=ppl.filter(function(p){return TR.pos.charAt(0)==='!'?!(Number(p.s[TR.pos.slice(1)])>0):Number(p.s[TR.pos])>0});
  ppl.sort(function(a,b){return a.name.toLowerCase()<b.name.toLowerCase()?-1:1});
  var act=db.people.filter(function(p){return p.status!=='inactive'}),plans=0;act.forEach(function(p){plans+=p.plans.filter(function(x){return x.status!=='done'}).length});
  h+='<div class="kpis trk"><div class="kpi"><div class="v">'+act.length+'</div><div class="l">Active crew</div></div><div class="kpi"><div class="v">'+db.positions.length+'</div><div class="l">Positions</div></div><div class="kpi"><div class="v">'+plans+'</div><div class="l">Open training plans</div></div></div>';
  h+='<div class="card"><div class="row"><label class="wide">Search<input id="tr_q" type="search" placeholder="Name or role" value="'+H(TR.q)+'" autocomplete="off"></label>'+
    '<label>Position<select id="tr_pos"><option value="">All positions</option>'+db.positions.map(function(x){return'<option value="'+H(x)+'"'+(TR.pos===x?' selected':'')+'>Trained: '+H(x)+'</option>'}).join('')+db.positions.map(function(x){return'<option value="!'+H(x)+'"'+(TR.pos==='!'+x?' selected':'')+'>Not trained: '+H(x)+'</option>'}).join('')+'</select></label>'+
    '<label>Show<select id="tr_show"><option value="active"'+(TR.show==='active'?' selected':'')+'>Active</option><option value="inactive"'+(TR.show==='inactive'?' selected':'')+'>Inactive</option><option value="all"'+(TR.show==='all'?' selected':'')+'>Everyone</option></select></label></div>'+
    '<div class="actions" style="margin-top:12px"><button class="primary" type="button" id="tr_add">+ Add person</button><button type="button" id="tr_t_pos">Positions</button><button type="button" id="tr_t_imp">Import spreadsheet</button><button type="button" id="tr_t_match">Match evaluations</button><button type="button" id="tr_t_log">Activity</button><button type="button" id="tr_ref">'+(TR.busy?'Refreshing…':'Refresh')+'</button></div></div>';
  h+='<div class="small" style="margin:0 6px 8px">'+ppl.length+' '+(ppl.length===1?'person':'people')+(TR.at?' · updated '+new Date(TR.at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'')+'</div>';
  if(!ppl.length)h+='<div class="card"><p class="empty">'+(db.people.length?'Nobody matches.':'No one yet. Tap Import spreadsheet to bring in the crew, or + Add person.')+'</p></div>';
  var EVC={},unm=0;evalList().forEach(function(s){var r=resolve(s);if(r.pid)EVC[r.pid]=(EVC[r.pid]||0)+1;else if(r.pid===null)unm++});
  if(unm)h+='<div class="card trwarn"><b>'+unm+' evaluation'+(unm>1?'s':'')+'</b> could not be matched to a person. <button type="button" id="tr_t_match2">Match evaluations</button></div>';
  h+='<div class="trlist">'+ppl.map(function(p){var t=trained(p).length,op=p.plans.filter(function(x){return x.status!=='done'}),pl=op[0];
    var ne=EVC[p.id]||0;return'<button type="button" class="trrow" data-p="'+H(p.id)+'"><span class="trav">'+H(initials(p.name))+'</span><span class="trmain"><b>'+H(dname(p))+'</b><span>'+H(p.role||'Team Member')+(p.status==='inactive'?' · inactive':'')+(ne?' · '+ne+' eval'+(ne>1?'s':''):'')+'</span>'+
      '<span class="trbar" title="Positions trained"><i style="width:'+(db.positions.length?Math.round(100*t/db.positions.length):0)+'%"></i></span></span><span class="trside"><b>'+t+'/'+db.positions.length+'</b><span>trained</span>'+(pl?'<span class="trplan">'+op.length+' plan'+(op.length>1?'s':'')+' · '+planPct(pl)+'%</span>':'')+'</span></button>'}).join('')+'</div>';
  box.innerHTML=h;bind();
  var qi=$('tr_q');qi.oninput=function(){TR.q=this.value;var pos=this.selectionStart;renderList(box);var n=$('tr_q');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}};
  $('tr_pos').onchange=function(){TR.pos=this.value;render()};$('tr_show').onchange=function(){TR.show=this.value;render()};
  $('tr_add').onclick=function(){openProfile(null)};$('tr_t_pos').onclick=function(){TR.tool='positions';render();scrollTo(0,0)};
  $('tr_t_imp').onclick=function(){TR.tool='import';render();scrollTo(0,0)};$('tr_t_log').onclick=function(){TR.tool='log';render();scrollTo(0,0)};
  $('tr_t_match').onclick=function(){TR.tool='match';render();scrollTo(0,0)};var m2=$('tr_t_match2');if(m2)m2.onclick=$('tr_t_match').onclick;$('tr_ref').onclick=function(){load(true)};
  box.querySelectorAll('.trrow').forEach(function(b){b.onclick=function(){openProfile(b.dataset.p)}})}
function dname(p){var f=String(p.name||'').split(/\s+/)[0];return p.nick&&NK(p.nick)!==NK(f)?p.name+' (“'+p.nick+'”)':p.name}
function initials(n){return String(n||'?').trim().split(/\s+/).map(function(w){return w.charAt(0)}).slice(0,2).join('').toUpperCase()}
function bind(){var r=$('tr_retry');if(r)r.onclick=function(){load()}}

/* ---- profile ---- */
function openProfile(id){var p=id?TR.db.people.filter(function(x){return x.id===id})[0]:null;
  TR.cur=id||'new';TR.edit=p?JSON.parse(JSON.stringify(p)):{id:'',name:'',nick:'',role:'',hire:'',phone:'',status:'active',notes:'',s:{},plans:[]};
  TR.db.positions.forEach(function(x){if(TR.edit.s[x]===undefined)TR.edit.s[x]=0});TR.dirty=false;render();scrollTo(0,0)}
function closeProfile(){if(TR.dirty&&!confirm('Leave without saving your changes?'))return;TR.cur=null;TR.edit=null;TR.dirty=false;render();scrollTo(0,0)}
function renderProfile(box){var p=TR.edit,db=TR.db,isNew=!p.id,h='';
  h+='<button class="back" type="button" id="tr_back">‹ All crew</button>';
  h+='<div class="card trprof"><div class="trprofhead"><span class="trav big">'+H(initials(p.name||'?'))+'</span><div><div class="evtitle" style="margin:0">'+H(p.name?dname(p):'New person')+'</div><div class="small" style="margin:2px 0 0">'+H(p.role||'Team Member')+(p.hire?' · hired '+fmtYmd(p.hire):'')+(p.status==='inactive'?' · inactive':'')+'</div></div></div>'+
    (isNew?'':'<div class="trstats"><div><b>'+trained(p).length+'</b><span>positions trained</span></div><div><b>'+p.plans.filter(function(x){return x.status!=='done'}).length+'</b><span>open plans</span></div><div><b>'+(p.upd?fmtD(p.upd):'–')+'</b><span>last change</span></div></div>')+'</div>';
  h+='<div class="card"><h3>Details</h3><div class="row"><label class="wide">Full name<input data-f="name" value="'+H(p.name)+'" autocomplete="off" autocapitalize="words"></label><label>Goes by<input data-f="nick" value="'+H(p.nick||'')+'" placeholder="Nickname, if any" autocomplete="off"></label><label>Role<input data-f="role" list="tr_roles" value="'+H(p.role)+'" placeholder="Team Member" autocomplete="off"></label></div>'+
    '<datalist id="tr_roles"><option>Team Member</option><option>Trainer</option><option>Team Leader</option><option>Senior Manager</option><option>Manager</option><option>Director</option></datalist>'+
    '<div class="row" style="margin-top:10px"><label>Hire date<input data-f="hire" type="date" value="'+H(p.hire)+'"></label><label>Phone<input data-f="phone" type="tel" value="'+H(p.phone)+'" autocomplete="off"></label><label>Status<select data-f="status"><option value="active"'+(p.status!=='inactive'?' selected':'')+'>Active</option><option value="inactive"'+(p.status==='inactive'?' selected':'')+'>Inactive (hidden from the bot)</option></select></label></div>'+
    '<label class="wide" style="margin-top:10px">Manager notes<textarea data-f="notes" placeholder="Strengths, goals, things to work on">'+H(p.notes)+'</textarea></label></div>';
  h+='<div class="card"><div class="trsecthead"><h3 style="margin:0">Position ratings</h3><button type="button" class="back" id="tr_leg">0–10 guide</button></div><p class="small" style="margin:4px 0 10px">0 = not trained. 1–10 = trained (10 = can train others).</p><div class="trgrid">'+
    db.positions.map(function(x){var v=Number(p.s[x])||0,un=v>0&&p.u&&p.u[x];return'<label class="trpos '+(un?'unr':lvl(v))+'"><span>'+H(x)+'</span><select data-s="'+H(x)+'">'+LEG.map(function(m,i){return(i===1?'<option value="t"'+(un?' selected':'')+'>✓ Trained · not rated</option>':'')+'<option value="'+i+'"'+(i===v&&!un?' selected':'')+'>'+i+(i===0?' · not trained':'')+'</option>'}).join('')+'</select></label>'}).join('')+'</div></div>';
  if(!isNew){var EVS=evalsFor(p.id);h+='<div class="card"><div class="trsecthead"><h3 style="margin:0">Evaluations ('+EVS.length+')</h3></div>'+(EVS.length?'<div class="trevs">'+EVS.map(evRow).join('')+'</div>':'<p class="small" style="margin:8px 0 0">No evaluations yet. IPOS, Drive-Thru Expo, Front Counter, FC Runner and Secret Shopper evals of this person show here.</p>')+'</div>'}
  h+='<div class="card"><div class="trsecthead"><h3 style="margin:0">Training plans</h3><button type="button" id="tr_np">+ New plan</button></div>';
  if(!p.plans.length)h+='<p class="small" style="margin:8px 0 0">No plans yet. A plan is a list of steps with due dates. Checking off a step that names a position marks that position trained.</p>';
  p.plans.forEach(function(pl,pi){var pct=planPct(pl),od=pl.due&&pl.status!=='done'&&pl.due<todayYmd();
    h+='<div class="trplancard'+(pl.status==='done'?' done':'')+'"><div class="row"><label class="wide">Plan<input data-pl="'+pi+'" data-k="title" value="'+H(pl.title)+'" placeholder="For example: DT Expo certification"></label><label>Due<input data-pl="'+pi+'" data-k="due" type="date" value="'+H(pl.due)+'"></label></div>'+
      '<div class="trpbar"><i style="width:'+pct+'%"></i></div><div class="small" style="margin:4px 0 8px">'+pct+'% done'+(pl.steps.length?' · '+pl.steps.filter(function(s){return s.done}).length+' of '+pl.steps.length+' steps':'')+(od?' · <b style="color:var(--bad)">past due</b>':'')+(pl.by?' · made by '+H(pl.by):'')+(pl.created?' '+fmtD(pl.created):'')+'</div>'+
      '<div class="trsteps">'+pl.steps.map(function(st,si){return'<div class="trstep'+(st.done?' on':'')+'"><input type="checkbox" data-st="'+pi+':'+si+'"'+(st.done?' checked':'')+' aria-label="Done"><div class="trstepmain"><input data-sp="'+pi+':'+si+'" data-k="t" value="'+H(st.t)+'" placeholder="What to do"><div class="trstepmeta"><select data-sp="'+pi+':'+si+'" data-k="pos"><option value="">No position</option>'+db.positions.map(function(x){return'<option'+(st.pos===x?' selected':'')+'>'+H(x)+'</option>'}).join('')+'</select><input data-sp="'+pi+':'+si+'" data-k="due" type="date" value="'+H(st.due)+'">'+(st.done?'<span class="small">✓ '+H(st.by||'')+' '+fmtD(st.at)+'</span>':'')+'</div></div><button type="button" class="trx" data-sx="'+pi+':'+si+'" aria-label="Remove step">✕</button></div>'}).join('')+'</div>'+
      '<div class="actions" style="margin-top:8px"><button type="button" data-sadd="'+pi+'">+ Step</button><button type="button" data-sfill="'+pi+'">+ Steps for untrained positions</button><button type="button" data-pdone="'+pi+'">'+(pl.status==='done'?'Reopen plan':'Mark plan done')+'</button><button type="button" class="danger" data-pdel="'+pi+'">Delete plan</button></div>'+
      '<label class="wide" style="margin-top:8px">Plan notes<textarea data-pl="'+pi+'" data-k="notes" placeholder="Optional">'+H(pl.notes||'')+'</textarea></label></div>'});
  h+='</div>';
  h+='<div class="trsave">'+(byName()?'<div class="small" style="margin:0 0 8px">Saving as <b>'+H(byName())+'</b> · <button type="button" class="back" id="tr_byx" style="min-height:0;font-size:13px">change</button><input id="tr_by" type="hidden" value="'+H(byName())+'"></div>':'<div class="row"><label class="wide">Your name (for the change log)<input id="tr_by" value="" autocomplete="name" placeholder="First and last name"></label></div>')+
    '<div class="actions" style="margin-top:10px"><button class="primary" type="button" id="tr_sv">'+(isNew?'Add person':'Save changes')+'</button><button type="button" id="tr_cx">Cancel</button>'+(isNew?'':'<button type="button" class="danger" id="tr_rm">Delete person</button>')+'</div><p class="small" id="tr_msg" style="margin:8px 0 0">'+(TR.dirty?'You have unsaved changes.':'')+'</p></div>';
  box.innerHTML=h;
  function mark(){TR.dirty=true;var m=$('tr_msg');if(m)m.textContent='You have unsaved changes.'}
  $('tr_back').onclick=closeProfile;$('tr_cx').onclick=closeProfile;
  box.querySelectorAll('[data-ev]').forEach(function(el){el.onclick=function(){if(TR.dirty&&!confirm('Leave without saving your changes?'))return;TR.dirty=false;if(pick(el.dataset.ev)!==false){location.hash='';go('sheet')}}});
  $('tr_leg').onclick=function(){alertBox('Rating guide (0–10)',LEG.map(function(m,i){return i+' – '+m}).join('\n'))};
  box.querySelectorAll('[data-f]').forEach(function(el){el.oninput=el.onchange=function(){p[el.dataset.f]=el.value;mark()}});
  box.querySelectorAll('[data-s]').forEach(function(el){el.onchange=function(){var k=el.dataset.s;p.u=p.u||{};if(el.value==='t'){if(!(Number(p.s[k])>0))p.s[k]=3;p.u[k]=1;el.parentNode.className='trpos unr'}else{p.s[k]=Number(el.value);delete p.u[k];el.parentNode.className='trpos '+lvl(el.value)}mark()}});
  box.querySelectorAll('[data-pl]').forEach(function(el){el.oninput=el.onchange=function(){p.plans[+el.dataset.pl][el.dataset.k]=el.value;mark()}});
  box.querySelectorAll('[data-sp]').forEach(function(el){el.oninput=el.onchange=function(){var a=el.dataset.sp.split(':');p.plans[+a[0]].steps[+a[1]][el.dataset.k]=el.value;mark()}});
  box.querySelectorAll('[data-st]').forEach(function(el){el.onchange=function(){var a=el.dataset.st.split(':'),st=p.plans[+a[0]].steps[+a[1]];
    if(el.checked&&!byName()){el.checked=false;toast('Enter your name at the bottom first.');$('tr_by').focus();return}
    st.done=el.checked?1:0;st.at=el.checked?Date.now():0;st.by=el.checked?byName():'';
    if(el.checked&&st.pos&&!(Number(p.s[st.pos])>0)){p.s[st.pos]=3;p.u=p.u||{};p.u[st.pos]=1;toast(st.pos+' marked trained (not rated yet). Add a rating when you can.')}
    var pl=p.plans[+a[0]];if(pl.steps.length&&pl.steps.every(function(s){return s.done}))pl.status='done';else if(!el.checked)pl.status='active';mark();rer()}});
  box.querySelectorAll('[data-sx]').forEach(function(el){el.onclick=function(){var a=el.dataset.sx.split(':');p.plans[+a[0]].steps.splice(+a[1],1);mark();rer()}});
  box.querySelectorAll('[data-sadd]').forEach(function(el){el.onclick=function(){p.plans[+el.dataset.sadd].steps.push({id:uid(),t:'',pos:'',due:'',done:0,at:0,by:''});mark();rer(function(){var x=box.querySelectorAll('[data-sp^="'+el.dataset.sadd+':"][data-k="t"]');if(x.length)x[x.length-1].focus()})}});
  box.querySelectorAll('[data-sfill]').forEach(function(el){el.onclick=function(){var pl=p.plans[+el.dataset.sfill],have={};pl.steps.forEach(function(s){if(s.pos)have[s.pos]=1});
    var add=db.positions.filter(function(x){return !(Number(p.s[x])>0)&&!have[x]});if(!add.length){toast('No untrained positions left to add.');return}
    add.forEach(function(x){pl.steps.push({id:uid(),t:'Train on '+x,pos:x,due:pl.due||'',done:0,at:0,by:''})});pl.status='active';mark();rer();toast('Added '+add.length+' step'+(add.length>1?'s':'')+'.')}});
  box.querySelectorAll('[data-pdone]').forEach(function(el){el.onclick=function(){var pl=p.plans[+el.dataset.pdone];pl.status=pl.status==='done'?'active':'done';mark();rer()}});
  box.querySelectorAll('[data-pdel]').forEach(function(el){el.onclick=function(){if(!confirm('Delete this plan?'))return;p.plans.splice(+el.dataset.pdel,1);mark();rer()}});
  $('tr_np').onclick=function(){p.plans.unshift({id:uid(),title:'',due:'',status:'active',notes:'',by:byName(),created:Date.now(),steps:[]});mark();rer(function(){var x=box.querySelector('[data-pl="0"][data-k="title"]');if(x)x.focus()})};
  $('tr_by').oninput=function(){L.trBy=this.value.trim();lsave()};
  var bx=$('tr_byx');if(bx)bx.onclick=function(){var n=prompt('Your name (for the change log):',byName());if(n&&n.trim()){L.trBy=n.trim();lsave();rer()}};
  $('tr_sv').onclick=function(){var btn=this;if(!String(p.name||'').trim()){toast('Enter the full name.');box.querySelector('[data-f="name"]').focus();return}
    if(!byName()){toast('Enter your name at the bottom first.');$('tr_by').focus();return}
    p.plans.forEach(function(pl){if(!pl.by)pl.by=byName();if(!pl.title)pl.title='Training plan'});
    btn.disabled=true;btn.textContent='Saving…';
    call({op:'person',person:Object.assign({},p,{u:p.u||{}})}).then(function(r){TR.dirty=false;TR.cur=r.id;TR.edit=JSON.parse(JSON.stringify(TR.db.people.filter(function(x){return x.id===r.id})[0]));toast('Saved.');render()},
      function(e){btn.disabled=false;btn.textContent=isNew?'Add person':'Save changes';toast(e.message)})};
  var rm=$('tr_rm');if(rm)rm.onclick=function(){if(!confirm('Delete '+p.name+' and all of their training history? To keep the history, set Status to Inactive instead.'))return;
    call({op:'remove',id:p.id}).then(function(){TR.dirty=false;TR.cur=null;TR.edit=null;toast('Deleted.');render()},function(e){toast(e.message)})};
  function rer(after){var y=window.scrollY;renderProfile(box);window.scrollTo(0,y);if(after)after()}}
function alertBox(t,body){var m=document.createElement('div');m.className='hmodal';m.innerHTML='<div class="hcard"><div class="hhead"><h3>'+H(t)+'</h3><button class="hx" type="button" aria-label="Close">✕</button></div><pre class="trpre">'+H(body)+'</pre></div>';
  document.body.appendChild(m);m.onclick=function(e){if(e.target===m||e.target.closest('.hx'))m.remove()}}

/* ---- positions ---- */
function renderPositions(box){var db=TR.db,list=db.positions.map(function(x){return{o:x,n:x}}),h='';
  h+='<button class="back" type="button" id="tr_back">‹ All crew</button><div class="card"><h3>Positions</h3><p class="small" style="margin:0 0 10px">Rename, reorder, add or remove positions. Removing one deletes everyone’s rating for it. The GroupMe bot uses these names.</p><div id="tr_pl"></div>'+
    '<div class="actions" style="margin-top:10px"><button type="button" id="tr_padd">+ Position</button></div></div><div class="trsave"><div class="actions"><button class="primary" type="button" id="tr_psv">Save positions</button><button type="button" id="tr_pcx">Cancel</button></div></div>';
  box.innerHTML=h;
  function draw(){$('tr_pl').innerHTML=list.map(function(x,i){return'<div class="trposrow"><input data-i="'+i+'" value="'+H(x.n)+'" placeholder="Position name"><button type="button" data-up="'+i+'" aria-label="Move up"'+(i?'':' disabled')+'>↑</button><button type="button" data-dn="'+i+'" aria-label="Move down"'+(i<list.length-1?'':' disabled')+'>↓</button><button type="button" class="trx" data-rm="'+i+'" aria-label="Remove">✕</button></div>'}).join('');
    $('tr_pl').querySelectorAll('[data-i]').forEach(function(el){el.oninput=function(){list[+el.dataset.i].n=el.value}});
    $('tr_pl').querySelectorAll('[data-up]').forEach(function(el){el.onclick=function(){var i=+el.dataset.up;list.splice(i-1,0,list.splice(i,1)[0]);draw()}});
    $('tr_pl').querySelectorAll('[data-dn]').forEach(function(el){el.onclick=function(){var i=+el.dataset.dn;list.splice(i+1,0,list.splice(i,1)[0]);draw()}});
    $('tr_pl').querySelectorAll('[data-rm]').forEach(function(el){el.onclick=function(){var x=list[+el.dataset.rm];if(x.o&&!confirm('Remove '+x.o+'? Everyone’s rating for it is deleted when you save.'))return;list.splice(+el.dataset.rm,1);draw()}})}
  draw();
  $('tr_padd').onclick=function(){list.push({o:'',n:''});draw();var x=$('tr_pl').querySelectorAll('input');x[x.length-1].focus()};
  $('tr_back').onclick=$('tr_pcx').onclick=function(){TR.tool='';render()};
  $('tr_psv').onclick=function(){var btn=this,ren={},names=list.map(function(x){return x.n.trim()}).filter(String);
    list.forEach(function(x){if(x.o&&x.n.trim()&&x.o!==x.n.trim())ren[x.o]=x.n.trim()});
    if(!byName()){var n=prompt('Your name (for the change log):','');if(!n)return;L.trBy=n.trim();lsave()}
    btn.disabled=true;call({op:'positions',positions:names,renames:ren}).then(function(){toast('Positions saved.');TR.tool='';render()},function(e){btn.disabled=false;toast(e.message)})}}

/* ---- import ---- */
function renderImport(box){var h='<button class="back" type="button" id="tr_back">‹ All crew</button><div class="card"><h3>Import spreadsheet</h3>'+
  '<p class="small" style="margin:0 0 10px">Use the Skills Bot spreadsheet (<b>Skills_Matrix.xlsx</b>) or a CSV with the same layout: names in the first column, one column per position, ratings 0–10. People are matched by name. New people and new positions are added. Blank cells change nothing.</p>'+
  '<input type="file" id="tr_file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"><div id="tr_prev"></div></div>';
  box.innerHTML=h;$('tr_back').onclick=function(){TR.tool='';render()};
  $('tr_file').onchange=function(){var f=this.files[0];if(!f)return;$('tr_prev').innerHTML='<p class="small">Reading…</p>';
    readTable(f).then(function(t){if(!t.length||t[0].length<2)throw new Error('No position columns found.');
      var head=t[0].map(function(x){return String(x==null?'':x).trim()}),rows=t.slice(1).filter(function(r){return r[0]!=null&&String(r[0]).trim()});
      var exist={};TR.db.people.forEach(function(p){exist[p.name.toLowerCase().replace(/[^a-z0-9]/g,'')]=1});
      var nNew=rows.filter(function(r){return !exist[String(r[0]).toLowerCase().replace(/[^a-z0-9]/g,'')]}).length,newPos=head.slice(1).filter(function(x){return x&&TR.db.positions.indexOf(x)<0});
      $('tr_prev').innerHTML='<p style="margin:12px 0 6px"><b>'+rows.length+'</b> people found: <b>'+nNew+'</b> new, <b>'+(rows.length-nNew)+'</b> to update.'+(newPos.length?' New positions: '+H(newPos.join(', '))+'.':'')+'</p><div class="scroll"><table><tr>'+head.slice(0,6).map(function(x){return'<th>'+H(x)+'</th>'}).join('')+(head.length>6?'<th>…</th>':'')+'</tr>'+
        rows.slice(0,5).map(function(r){return'<tr>'+head.slice(0,6).map(function(x,i){return'<td>'+H(r[i]==null?'':r[i])+'</td>'}).join('')+(head.length>6?'<td>…</td>':'')+'</tr>'}).join('')+'</table></div>'+
        '<div class="actions" style="margin-top:12px"><button class="primary" type="button" id="tr_imgo">Import '+rows.length+' people</button></div>';
      $('tr_imgo').onclick=function(){var btn=this;if(!byName()){var n=prompt('Your name (for the change log):','');if(!n)return;L.trBy=n.trim();lsave()}
        btn.disabled=true;btn.textContent='Importing…';
        call({op:'import',headers:head,rows:rows.map(function(r){return head.map(function(_,i){return r[i]==null?'':r[i]})})}).then(function(r){toast('Imported: '+r.added+' added, '+r.updated+' updated.');TR.tool='';render()},function(e){btn.disabled=false;btn.textContent='Try again';toast(e.message)})}})
    ['catch'](function(e){$('tr_prev').innerHTML='<p class="small" style="color:var(--bad)">'+H(e.message||'Could not read that file.')+'</p>'})}}
function readTable(f){var csv=/\.csv$/i.test(f.name)||f.type==='text/csv';
  return (csv?f.text().then(parseCsv):f.arrayBuffer().then(parseXlsx))}
function parseCsv(t){var rows=[],row=[],cur='',q=false;t=t.replace(/^\uFEFF/,'');
  for(var i=0;i<t.length;i++){var ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
    else if(ch==='"')q=true;else if(ch===','){row.push(cur);cur=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}else cur+=ch}
  if(cur||row.length){row.push(cur);rows.push(row)}return rows.filter(function(r){return r.some(function(x){return String(x).trim()})})}
/* Minimal .xlsx reader: first worksheet (or "Skills Matrix"), shared strings and numbers. */
function parseXlsx(buf){var z=new Uint8Array(buf),dv=new DataView(buf),files={},p=0,eocd=-1;
  for(var i=z.length-22;i>=0&&i>z.length-70000;i--)if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}
  if(eocd<0)return Promise.reject(new Error('That file isn’t a valid .xlsx.'));
  var n=dv.getUint16(eocd+10,true),off=dv.getUint32(eocd+16,true),jobs=[];
  for(var k=0;k<n;k++){var m=dv.getUint16(off+10,true),cs=dv.getUint32(off+20,true),nl=dv.getUint16(off+28,true),el=dv.getUint16(off+30,true),cl=dv.getUint16(off+32,true),lo=dv.getUint32(off+42,true);
    var name=new TextDecoder().decode(z.slice(off+46,off+46+nl));off+=46+nl+el+cl;
    if(!/^xl\/(sharedStrings\.xml|workbook\.xml|_rels\/workbook\.xml\.rels|worksheets\/sheet\d+\.xml)$/.test(name))continue;
    (function(name,m,cs,lo){var ln=dv.getUint16(lo+26,true),le=dv.getUint16(lo+28,true),s=lo+30+ln+le,data=z.slice(s,s+cs);
      jobs.push((m===8?(window.DecompressionStream?new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():Promise.reject(new Error('This browser can’t read .xlsx. Save it as CSV and try again.'))):Promise.resolve(data.buffer)).then(function(b){files[name]=new TextDecoder().decode(b)}))})(name,m,cs,lo)}
  return Promise.all(jobs).then(function(){var P=new DOMParser(),ss=[];
    if(files['xl/sharedStrings.xml']){var sd=P.parseFromString(files['xl/sharedStrings.xml'],'application/xml');[].forEach.call(sd.getElementsByTagName('si'),function(si){ss.push([].map.call(si.getElementsByTagName('t'),function(t){return t.textContent}).join(''))})}
    var target='xl/worksheets/sheet1.xml';try{var wb=P.parseFromString(files['xl/workbook.xml'],'application/xml'),sheets=wb.getElementsByTagName('sheet'),pick=sheets[0];
      [].forEach.call(sheets,function(s){if(s.getAttribute('name')==='Skills Matrix')pick=s});var rid=pick.getAttribute('r:id')||pick.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
      var rel=P.parseFromString(files['xl/_rels/workbook.xml.rels'],'application/xml');[].forEach.call(rel.getElementsByTagName('Relationship'),function(r){if(r.getAttribute('Id')===rid)target='xl/'+r.getAttribute('Target').replace(/^\/?xl\//,'')})}catch(e){}
    if(!files[target])throw new Error('No worksheet found in that file.');
    var sd2=P.parseFromString(files[target],'application/xml'),out=[];
    [].forEach.call(sd2.getElementsByTagName('row'),function(r){var ri=(+r.getAttribute('r')||out.length+1)-1,row=[];
      [].forEach.call(r.getElementsByTagName('c'),function(c){var ref=c.getAttribute('r')||'',col=0,mm=ref.match(/^[A-Z]+/);if(mm)for(var j=0;j<mm[0].length;j++)col=col*26+mm[0].charCodeAt(j)-64;col=col?col-1:row.length;
        var t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0],val=v?v.textContent:'';if(t==='s')val=ss[+val]||'';else if(t==='inlineStr'){var is=c.getElementsByTagName('t')[0];val=is?is.textContent:''}else if(val!==''&&!isNaN(+val))val=+val;row[col]=val});
      out[ri]=row});
    return out.filter(Boolean)})}

/* ---- match evaluations to people ---- */
function renderMatch(box){var groups={},ppl=TR.db.people.slice().sort(function(a,b){return a.name.toLowerCase()<b.name.toLowerCase()?-1:1});
  evalList().forEach(function(s){var r=resolve(s),k=s.member.trim();if(r.how==='name'||r.how==='set'&&NK((TR.db.people.filter(function(p){return p.id===r.pid})[0]||{}).name)===NK(k))return;
    var g=groups[k]||(groups[k]={name:k,ids:[],how:r.how,pid:r.pid,types:{}});g.ids.push(s.id);g.types[EV(s.type).short]=1;if(r.how==='set'||r.how==='none'){g.how=r.how;g.pid=r.pid}});
  var G=Object.keys(groups).map(function(k){return groups[k]}),ord={'?':0,first:1,spelling:2,set:3,none:4};G.sort(function(a,b){return ord[a.how]-ord[b.how]||a.name.localeCompare(b.name)});
  var lbl={'?':'<b style="color:var(--bad)">Needs a match</b>',first:'Matched by first name, check',spelling:'Matched by close spelling, check',set:'Matched by a manager',none:'Marked not on the list'};
  var h='<button class="back" type="button" id="tr_back">‹ All crew</button><div class="card"><h3>Match evaluations</h3><p class="small" style="margin:0 0 10px">Evaluations list the team member by the name the evaluator typed. Exact full names match on their own. Pick the right person for the rest. Secret shoppers often only see a first name.</p>'+
    (G.length?G.map(function(g,i){return'<div class="trmatch"><div><b>“'+H(g.name)+'”</b> <span class="small">· '+g.ids.length+' eval'+(g.ids.length>1?'s':'')+' · '+H(Object.keys(g.types).join(', '))+'</span><div class="small">'+lbl[g.how]+'</div></div><select data-g="'+i+'"><option value="?"'+(g.pid===null?' selected':'')+'>Choose a person…</option>'+ppl.map(function(p){return'<option value="'+H(p.id)+'"'+(g.pid===p.id?' selected':'')+'>'+H(dname(p))+(p.status==='inactive'?' (inactive)':'')+'</option>'}).join('')+'<option value=""'+(g.pid===''?' selected':'')+'>Not on the list / unknown</option></select></div>'}).join(''):'<p class="empty">Every evaluation is matched by full name.</p>')+
    '</div><div class="trsave"><div class="actions"><button class="primary" type="button" id="tr_msv">Save matches</button><button type="button" id="tr_mcx">Cancel</button></div></div>';
  box.innerHTML=h;$('tr_back').onclick=$('tr_mcx').onclick=function(){TR.tool='';render()};
  $('tr_msv').onclick=function(){var btn=this,links={},n=0;box.querySelectorAll('[data-g]').forEach(function(el){var g=G[+el.dataset.g],v=el.value;if(v==='?')return;
      if(v===g.pid&&(g.how==='set'||g.how==='none'))return;g.ids.forEach(function(id){links[id]=v;n++})});
    if(!n){toast('No changes.');return}
    if(!byName()){var nm=prompt('Your name (for the change log):','');if(!nm)return;L.trBy=nm.trim();lsave()}
    btn.disabled=true;call({op:'link',links:links}).then(function(){toast('Saved '+n+' match'+(n>1?'es':'')+'.');render()},function(e){btn.disabled=false;toast(e.message)})}}

/* ---- activity ---- */
function renderLog(box){var lg=(TR.db&&TR.db.log)||[];box.innerHTML='<button class="back" type="button" id="tr_back">‹ All crew</button><div class="card"><h3>Activity</h3>'+(lg.length?'<div class="trlog">'+lg.slice(0,150).map(function(x){return'<div><span class="small">'+fmtD(x.t)+' '+new Date(x.t).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'</span> <b>'+H(x.by)+'</b> '+H(x.m)+'</div>'}).join('')+'</div>':'<p class="empty">No changes yet.</p>')+'</div>';
  $('tr_back').onclick=function(){TR.tool='';render()}}

if(typeof view!=='undefined'&&view==='training')setTimeout(function(){trShow()},0);
window.trBack=function(){if(TR.cur){closeProfile();return true}if(TR.tool){TR.tool='';render();return true}return false};
})();
(function(){var st=document.createElement('style');st.textContent='.trpos.unr{border-style:dashed;border-color:#2f7fbf;background:rgba(47,127,191,.05)}';document.head.appendChild(st)})();
