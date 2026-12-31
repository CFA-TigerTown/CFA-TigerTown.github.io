/* ===== Org chart (Dec 30 2026, Levi) =====
   Everyone signed in sees the current chart (not the setup iPads).
   Admin and Operator (level 4+) edit it. Directors and up (level 3+) also see the
   prospective chart: suggested moves, adds, removals and role changes, each with who and when. */
(function(){
var O={tiers:null,at:0,by:'',props:[],staff:[],view:'cur',edit:null,busy:false,err:''};
function isTop(t){return t.id==='op'||/operator/i.test(t.name)}
function noSides(t){return isTop(t)||t.id==='ed'||/executive/i.test(t.name)}
var TC=['#1f3a5f','#4a2f7a','#7a1f3d','#0f5e5a','#2f6b3a','#8a4b08','#5a4a10','#3d4652','#5b2a6e','#1d5b84'];
var CSS='#v_org .ogbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;justify-content:space-between}'+
 '#v_org .ogseg{display:inline-flex;border:1px solid var(--line);border-radius:999px;padding:3px;background:var(--bg)}#v_org .ogseg button{border:0;background:none;min-height:40px;padding:0 14px;border-radius:999px;font:inherit;font-weight:800;color:var(--muted);cursor:pointer}#v_org .ogseg button.on{background:var(--card);color:var(--text);box-shadow:0 1px 4px rgba(0,0,0,.12)}'+
 '#v_org .ogmeta{font-size:13px;color:var(--muted);margin:6px 0 0}'+
 '#v_org .ogtier{position:relative;border-radius:18px;background:var(--card);border:1px solid var(--line);padding:12px 14px 14px 18px;margin:0 0 14px;overflow:hidden}'+
 '#v_org .ogtier:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--tc)}'+
 '#v_org .ogth{display:flex;align-items:center;gap:8px;margin:0 0 10px}#v_org .ogth h3{margin:0;font-size:17px;letter-spacing:.01em;color:var(--tc)}#v_org .ogth .ogn{font-size:12px;font-weight:800;color:var(--muted);background:var(--bg);border-radius:999px;padding:2px 8px}#v_org .ogth .ogsp{flex:1}'+
 '#v_org .ogcols{display:grid;grid-template-columns:1fr 1fr;gap:10px}#v_org .ogcol h4{margin:0 0 6px;font-size:12px;font-weight:800;color:var(--muted);text-transform:none}'+
 '#v_org .ogfull{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}'+
 '#v_org .ogp{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:14px;background:var(--bg);border:1.5px solid transparent;margin:0 0 6px;min-width:0}'+
 '#v_org .ogfull .ogp{min-width:220px;justify-content:center}'+
 '#v_org .ogav{flex:0 0 34px;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#fff;background:var(--tc);overflow:hidden}#v_org .ogav img{width:100%;height:100%;object-fit:cover}'+
 '#v_org .ogtx{min-width:0;flex:1}#v_org .ogtx b{display:block;font-size:14.5px;line-height:1.2}#v_org .ogtx small{display:block;font-size:12.5px;color:var(--muted);line-height:1.25}'+
 '#v_org .ogbt{flex:none;border:1px solid var(--line);background:var(--card);border-radius:10px;min-width:36px;min-height:36px;font:inherit;font-weight:800;cursor:pointer;color:var(--text)}'+
 '#v_org .ogprop{background:#fff8e1;border:1.5px dashed #d99a00}#v_org .ogprop .ogav{background:#d99a00}'+
 '#v_org .ogtag{display:inline-block;font-size:11px;font-weight:900;letter-spacing:.02em;border-radius:999px;padding:1px 7px;margin:2px 4px 0 0;background:#ffe08a;color:#5c3d00}'+
 '#v_org .ogwho{display:block;font-size:11.5px;color:#7a5a00;margin-top:2px}'+
 '#v_org .oggone{opacity:.5}#v_org .oggone b{text-decoration:line-through}'+
 '#v_org .ogrem{background:#fdecee;border:1.5px dashed #c62828}#v_org .ogrem .ogtag{background:#f8c7cc;color:#7f1019}'+
 '#v_org .ogacts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#v_org .ogacts button{min-height:34px;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--card);font:inherit;font-size:13px;font-weight:800;cursor:pointer}#v_org .ogacts .ogok{background:#1a7f3c;border-color:#1a7f3c;color:#fff}#v_org .ogvote button[aria-pressed="true"]{background:var(--text);border-color:var(--text);color:var(--card)}'+
 '#v_org .oglegend{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--muted)}#v_org .oglegend span{display:inline-flex;align-items:center;gap:6px}#v_org .oglegend i{display:inline-block;width:18px;height:14px;border-radius:5px}'+
 '#v_org .ogadd{width:100%;min-height:40px;border:1.5px dashed var(--line);border-radius:12px;background:none;font:inherit;font-weight:800;color:var(--muted);cursor:pointer;margin-top:4px}'+
 '#v_org .ogerr{color:var(--bad);font-weight:700}#v_org .ogempty{font-size:13px;color:var(--muted);margin:2px 0 6px}'+
 '#v_org .ogsave{position:sticky;bottom:0;z-index:5;display:flex;gap:8px;padding:10px;background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:0 -4px 18px rgba(0,0,0,.12)}#v_org .ogsave button{flex:1;min-height:48px}'+
 '#ogsh label{display:block;margin:10px 0 0;font-weight:700}#ogsh select,#ogsh input,#ogsh textarea{width:100%}'+
 '@media(max-width:560px){#v_org .ogcols{grid-template-columns:1fr}#v_org .ogfull .ogp{min-width:0;width:100%}}';
function H(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lv(){return window.LV?LV():0}
function canEdit(){return lv()>=4}
function canPro(){return lv()>=3}
function when(t){if(!t)return'';var d=new Date(t);return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+', '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}
function ini(n){var w=String(n||'').trim().split(/\s+/);return((w[0]||'')[0]||'')+((w.length>1?w[w.length-1][0]:'')||'')}
function av(n){var src=window.picOf?window.picOf(n):'';return'<span class="ogav" aria-hidden="true">'+(src?'<img alt="" src="'+H(src)+'">':H(ini(n).toUpperCase()))+'</span>'}
function sideTxt(s){return s==='night'?'Night':s==='both'?'All day':'Day'}
function tierById(T,id){return T.filter(function(t){return t.id===id})[0]}
function findP(T,id){var r=null;T.forEach(function(t){t.people.forEach(function(p){if(p.id===id)r={t:t,p:p}})});return r}
function call(op,extra){var b={op:op};Object.keys(extra||{}).forEach(function(k){b[k]=extra[k]});return api('POST',{tp:b}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||'Something went wrong.');return r})}
function load(){O.busy=true;O.err='';render();return call('orgget').then(function(r){O.tiers=r.tiers||[];O.at=r.at||0;O.by=r.by||'';O.props=r.props||[];O.staff=r.staff||[];O.busy=false;render()},function(e){O.busy=false;O.err=e.message;render()})}

/* agree / disagree. Everyone who can see the prospective chart votes, except on their own suggestion. */
function votes(q){var v=q.votes||{},me=L.me&&L.me.name,yes=[],no=[];Object.keys(v).forEach(function(n){(v[n]==='yes'?yes:no).push(n)});
  var b=function(k,label,list){return q.by===me?'<span class="ogtag">'+label+' '+list.length+'</span>':'<button data-vote="'+H(q.id)+'" data-val="'+k+'" aria-pressed="'+(v[me]===k)+'">'+label+' '+list.length+'</button>'};
  return'<span class="ogacts ogvote">'+b('yes','👍 Agree',yes)+b('no','👎 Disagree',no)+'</span>'+
    (yes.length?'<span class="ogwho">Agree: '+H(yes.join(', '))+'</span>':'')+(no.length?'<span class="ogwho">Disagree: '+H(no.join(', '))+'</span>':'')}

/* one person card. mode: 'cur' | 'prop' | 'gone' | 'rem' | 'edit' */
function card(p,mode,x){x=x||{};var cls='ogp'+(mode==='prop'?' ogprop':mode==='gone'?' oggone':mode==='rem'?' ogrem':'');
  var sub=H(p.r||'')+(p.r?' · ':'')+sideTxt(p.s);
  var extra='';
  if(mode==='prop'||mode==='rem'){var q=x.q;extra='<span class="ogtag">'+(q.k==='add'?'Proposed new':q.k==='remove'?'Proposed removal':q.k==='edit'?'Proposed change':'Proposed move')+'</span>'+
    (q.k==='move'&&x.fromName?'<span class="ogtag">from '+H(x.fromName)+'</span>':'')+
    '<span class="ogwho">Suggested by '+H(q.by)+' · '+H(when(q.at))+'</span>'+(q.note?'<span class="ogwho">“'+H(q.note)+'”</span>':'')+
    votes(q)+'<span class="ogacts">'+(canEdit()?'<button class="ogok" data-apply="'+H(q.id)+'">Apply to chart</button>':'')+((canPro()&&(canEdit()||q.by===(L.me&&L.me.name)))?'<button data-qe="'+H(q.id)+'">Edit</button>':'')+((canEdit()||q.by===(L.me&&L.me.name))?'<button data-drop="'+H(q.id)+'">'+(q.by===(L.me&&L.me.name)?'Take back':'Dismiss')+'</button>':'')+'</span>'}
  if(mode==='gone')extra='<span class="ogtag">moving to '+H(x.toName)+'</span>';
  var btn=mode==='edit'?'<button class="ogbt" data-pe="'+H(p.id)+'" aria-label="Edit '+H(p.n)+'">✎</button>':'';
  return'<div class="'+cls+'">'+av(p.n)+'<span class="ogtx"><b>'+H(p.n)+'</b><small>'+sub+'</small>'+extra+'</span>'+btn+'</div>'}

/* what each tier shows: current people, plus proposals in prospective view */
function tierItems(T,t,pro){var out=[];
  t.people.forEach(function(p){var mv=pro?O.props.filter(function(q){return q.pid===p.id&&(q.k==='move'||q.k==='remove'||q.k==='edit')}):[];
    var m=mv.filter(function(q){return q.k==='move'&&q.to!==t.id})[0],r=mv.filter(function(q){return q.k==='remove'})[0],e=mv.filter(function(q){return q.k==='edit'||(q.k==='move'&&q.to===t.id)})[0];
    if(r)out.push({p:p,mode:'rem',q:r});
    else if(m){var tt=tierById(T,m.to);out.push({p:p,mode:'gone',toName:tt?tt.name:'?'})}
    else if(e)out.push({p:{id:p.id,n:p.n,r:e.r||p.r,s:e.s||p.s},mode:'prop',q:e});
    else out.push({p:p,mode:O.edit?'edit':'cur'})});
  if(pro)O.props.forEach(function(q){if(q.to!==t.id||q.k==='remove'||q.k==='edit')return;var src=q.pid?findP(T,q.pid):null;if(src&&src.t.id===t.id)return;
    out.push({p:{id:q.pid||q.id,n:q.n,r:q.r||(src&&src.p.r)||'',s:q.s||(src&&src.p.s)||'day'},mode:'prop',q:q,fromName:src?src.t.name:''})});
  return out}
function tierHtml(T,t,i,pro){var items=tierItems(T,t,pro),tc=TC[i%TC.length],ed=!!O.edit;
  var col=function(f){var L0=items.filter(function(it){return f(it.p.s)});return L0.length?L0.map(function(it){return card(it.p,it.mode,it)}).join(''):'<p class="ogempty">None</p>'};
  var allBoth=noSides(t)||items.length&&items.every(function(it){return it.p.s==='both'});
  var h='<section class="ogtier" style="--tc:'+tc+'"><div class="ogth"><h3>'+H(t.name)+'</h3><span class="ogn">'+t.people.length+'</span><span class="ogsp"></span>'+
    (ed?'<button class="ogbt" data-tup="'+i+'" aria-label="Move tier up">↑</button><button class="ogbt" data-tdn="'+i+'" aria-label="Move tier down">↓</button><button class="ogbt" data-tren="'+i+'" aria-label="Rename tier">✎</button><button class="ogbt" data-tdel="'+i+'" aria-label="Delete tier">✕</button>':'')+'</div>';
  if(allBoth||!items.length&&i<2)h+='<div class="ogfull">'+items.map(function(it){return card(it.p,it.mode,it)}).join('')+'</div>';
  else{var both=items.filter(function(it){return it.p.s==='both'});if(both.length)h+='<div class="ogfull" style="margin-bottom:8px">'+both.map(function(it){return card(it.p,it.mode,it)}).join('')+'</div>';
    h+='<div class="ogcols"><div class="ogcol"><h4>☀︎ Day</h4>'+col(function(s){return s==='day'})+'</div><div class="ogcol"><h4>☾ Night</h4>'+col(function(s){return s==='night'})+'</div></div>'}
  if(ed)h+='<button class="ogadd" data-tadd="'+i+'">+ Add a person to '+H(t.name)+'</button>';
  return h+'</section>'}
function render(){var box=$('v_org');if(!box||box.hidden)return;
  if(!document.getElementById('ogcss')){var st=document.createElement('style');st.id='ogcss';st.textContent=CSS;document.head.appendChild(st)}
  if(O.view==='pro'&&!canPro())O.view='cur';
  var h='<div class="card"><div class="ogbar"><h2 style="margin:0">Organization chart</h2>'+
    (canPro()?'<span class="ogseg" role="group" aria-label="Which chart"><button class="'+(O.view==='cur'?'on':'')+'" data-v="cur" aria-pressed="'+(O.view==='cur')+'">Current</button><button class="'+(O.view==='pro'?'on':'')+'" data-v="pro" aria-pressed="'+(O.view==='pro')+'">Prospective'+(O.props.length?' ('+O.props.length+')':'')+'</button></span>':'')+'</div>'+
    (O.tiers?'<p class="ogmeta">'+(O.view==='pro'?'Suggested changes from directors and up. Only directors and up can see this.':'Last changed '+H(when(O.at))+(O.by?' by '+H(O.by):''))+'</p>':'')+
    (O.err?'<p class="ogerr">'+H(O.err)+'</p>':'')+
    (O.tiers&&!O.edit?'<div class="actions" style="margin-top:10px">'+(O.view==='cur'&&canEdit()?'<button class="primary" id="og_edit">Edit chart</button>':'')+(O.view==='pro'&&canPro()?'<button class="primary" id="og_sug">+ Suggest a change</button>':'')+'<button id="og_re">Refresh</button></div>':'')+'</div>';
  if(O.busy&&!O.tiers){box.innerHTML=h+'<div class="card"><p class="small">Loading the chart…</p></div>';return}
  if(!O.tiers){box.innerHTML=h;wire(box);return}
  var T=O.edit||O.tiers,pro=O.view==='pro'&&!O.edit;
  h+=T.map(function(t,i){return tierHtml(T,t,i,pro)}).join('');
  if(O.edit)h+='<button class="ogadd" id="og_tadd" style="margin-bottom:14px">+ Add a tier</button><div class="ogsave"><button id="og_cancel">Cancel</button><button class="primary" id="og_save">Save chart</button></div>';
  if(pro){var rem=O.props.filter(function(q){return q.pid&&!findP(T,q.pid)&&q.k!=='add'});if(rem.length)h+='<div class="card"><b>Suggestions for people no longer on the chart</b>'+rem.map(function(q){return card({id:q.id,n:q.n,r:q.r,s:q.s},'prop',{q:q})}).join('')+'</div>';
    h+='<div class="card oglegend"><span><i style="background:#fff8e1;border:1.5px dashed #d99a00"></i>Suggested (move, new or change)</span><span><i style="background:#fdecee;border:1.5px dashed #c62828"></i>Suggested removal</span><span><i style="background:var(--bg);opacity:.5"></i>Where a moving person is now</span></div>'}
  box.innerHTML=h;wire(box)}
function sheet(html,onwire){var old=document.getElementById('ogsh');if(old)old.remove();var d=document.createElement('div');d.className='sush';d.id='ogsh';
  d.innerHTML='<div class="sushbg" data-x></div><div class="sushc" role="dialog">'+html+'</div>';document.body.appendChild(d);
  var close=function(){d.remove()};d.querySelectorAll('[data-x]').forEach(function(b){b.onclick=close});onwire(d,close)}
function tierOpts(T,sel,noTop){return T.filter(function(t){return!noTop||!isTop(t)||t.id===sel}).map(function(t){return'<option value="'+H(t.id)+'"'+(t.id===sel?' selected':'')+'>'+H(t.name)+'</option>'}).join('')}
function sideOpts(sel){return[['day','Day'],['night','Night'],['both','All day']].map(function(o){return'<option value="'+o[0]+'"'+(o[0]===sel?' selected':'')+'>'+o[1]+'</option>'}).join('')}
/* add or edit one person while editing the chart */
function personSheet(ti,pid){var T=O.edit,f=pid?findP(T,pid):null,p=f?f.p:{n:'',r:'',s:'day'},cur=f?f.t.id:T[ti].id;
  sheet('<div class="sushh"><h3>'+(f?'Edit '+H(p.n):'Add a person')+'</h3><button class="sumini shx" data-x aria-label="Close">✕</button></div>'+
    '<label>Name<select id="og_ns"><option value="">Pick a team member</option>'+staffOpts(p.n)+'<option value="__other">Someone not on the list…</option></select></label><label id="og_nl"'+(p.n&&!inStaff(p.n)?'':' hidden')+'>Name<input id="og_n" value="'+H(p.n)+'" autocomplete="off"></label>'+
    '<label>Role (for example “PM · FOH”)<input id="og_r" value="'+H(p.r)+'"></label><label>Tier<select id="og_t">'+tierOpts(T,cur,true)+'</select></label><label>Shift<select id="og_s">'+sideOpts(p.s)+'</select></label>'+
    '<p class="ogerr" id="og_er"></p><div class="actions" style="margin-top:12px">'+(f?'<button id="og_del">Remove from chart</button>':'')+'<button class="primary" id="og_ok">'+(f?'Done':'Add')+'</button></div>',function(d,close){
    var g=function(id){return d.querySelector('#'+id)};if(p.n&&!inStaff(p.n))g('og_ns').value='__other';
    g('og_ns').onchange=function(){var v=g('og_ns').value;g('og_nl').hidden=v!=='__other';if(v&&v!=='__other')g('og_n').value=v;else if(v==='__other'){g('og_n').value='';g('og_n').focus()}};
    g('og_ok').onclick=function(){var n=g('og_n').value.trim();if(!n){g('og_er').textContent='Type a name.';return}var np={id:f?p.id:'n'+Date.now().toString(36),n:n,r:g('og_r').value.trim(),s:g('og_s').value};
      if(f)f.t.people=f.t.people.filter(function(x){return x.id!==p.id});tierById(T,g('og_t').value).people.push(np);close();render()};
    if(g('og_del'))g('og_del').onclick=function(){f.t.people=f.t.people.filter(function(x){return x.id!==p.id});close();render()}})}
function staffList(){var seen={},o=[];(O.staff||[]).concat((O.tiers||[]).reduce(function(a,t){return a.concat(t.people.map(function(p){return p.n}))},[])).forEach(function(n){var k=String(n).toLowerCase();if(n&&!seen[k]){seen[k]=1;o.push(n)}});return o.sort(function(a,b){return a.localeCompare(b)})}
function inStaff(n){var k=String(n||'').toLowerCase();return staffList().some(function(x){return x.toLowerCase()===k})}
function staffOpts(sel){var k=String(sel||'').toLowerCase();return staffList().map(function(n){return'<option value="'+H(n)+'"'+(n.toLowerCase()===k?' selected':'')+'>'+H(n)+'</option>'}).join('')}
function peopleDl(){var seen={},o=[];(O.tiers||[]).forEach(function(t){t.people.forEach(function(p){seen[p.n]=1})});(O.staff||[]).forEach(function(n){if(!seen[n]){seen[n]=1;o.push(n)}});
  try{var P=(window.suDbg&&suDbg().S.db&&suDbg().S.db.people)||[];P.forEach(function(p){if(p.status!=='inactive'&&!seen[p.name]){seen[p.name]=1;o.push(p.name)}})}catch(e){}
  return o.sort().map(function(n){return'<option value="'+H(n)+'">'}).join('')}
/* directors and up: suggest a change */
function suggestSheet(old){old=old&&old.id?old:null;var T=O.tiers,all=[],onc={};T.forEach(function(t){t.people.forEach(function(p){all.push({p:p,t:t});onc[String(p.n).toLowerCase()]=1})});
  var offc=(O.staff||[]).filter(function(n){return!onc[String(n).toLowerCase()]}).sort();
  sheet('<div class="sushh"><h3>'+(old?'Edit suggestion':'Suggest a change')+'</h3><button class="sumini shx" data-x aria-label="Close">✕</button></div><p class="small">Directors and up see '+(old?'the edited':'your')+' suggestion with your name and the time. The Admin or Operator can apply it.'+(old&&Object.keys(old.votes||{}).length?' Saving starts the agree and disagree votes over.':'')+'</p>'+
    '<label>What kind<select id="og_k"><option value="move">Promote or move someone</option><option value="edit">Change someone’s role or shift</option><option value="add">Add someone new to the chart</option><option value="remove">Take someone off the chart</option></select></label>'+
    '<label id="og_pl">Person<select id="og_p"><option value="">Pick a person</option>'+'<optgroup label="On the chart">'+all.map(function(x){return'<option value="'+H(x.p.id)+'">'+H(x.p.n)+' · '+H(x.t.name)+'</option>'}).join('')+'</optgroup>'+(offc.length?'<optgroup label="Not on the chart yet">'+offc.map(function(n){return'<option value="new:'+H(n)+'">'+H(n)+'</option>'}).join('')+'</optgroup>':'')+'</select></label>'+
    '<label id="og_nl" hidden>Or type a name not on the list<input id="og_nn" list="og_dl2" autocomplete="off"></label><datalist id="og_dl2">'+peopleDl()+'</datalist>'+
    '<label id="og_tl">Move to<select id="og_t">'+tierOpts(T,'',true)+'</select></label><label id="og_rl">Role<input id="og_r" placeholder="For example PM · FOH"></label><label id="og_sl">Shift<select id="og_s">'+sideOpts('day')+'</select></label>'+
    '<label>Why (optional)<textarea id="og_note" rows="2" maxlength="300"></textarea></label><p class="ogerr" id="og_er"></p><div class="actions" style="margin-top:12px"><button class="primary" id="og_ok">'+(old?'Save changes':'Suggest')+'</button></div>',function(d,close){
    var g=function(id){return d.querySelector('#'+id)};
    var sync=function(){var k=g('og_k').value;g('og_pl').hidden=false;g('og_nl').hidden=k!=='add';g('og_tl').hidden=k==='remove'||k==='edit';g('og_rl').hidden=k==='remove';g('og_sl').hidden=k==='remove';
      var x=all.filter(function(y){return y.p.id===g('og_p').value})[0];if(x){if(!g('og_r').value)g('og_r').value=x.p.r||'';g('og_s').value=x.p.s||'day';if(k==='edit')g('og_t').value=x.t.id}};
    g('og_k').onchange=sync;g('og_p').onchange=function(){g('og_r').value='';sync()};
    if(old){g('og_k').value=old.k;var has=function(v){return[].some.call(g('og_p').options,function(o){return o.value===v})};
      g('og_p').value=old.pid&&has(old.pid)?old.pid:(old.k==='add'&&has('new:'+old.n)?'new:'+old.n:'')}
    sync();
    if(old){if(old.to&&tierById(T,old.to))g('og_t').value=old.to;g('og_r').value=old.r||'';if(old.s)g('og_s').value=old.s;g('og_note').value=old.note||'';if(old.k==='add'&&!g('og_p').value)g('og_nn').value=old.n}
    g('og_ok').onclick=function(){var k=g('og_k').value,pv=g('og_p').value,x=all.filter(function(y){return y.p.id===pv})[0];if(k==='add'&&!/^new:/.test(pv)&&x&&!g('og_nn').value.trim()){g('og_er').textContent=x.p.n+' is already on the chart. Pick “Promote or move”.';return}if(/^new:/.test(pv)){if(k!=='move'&&k!=='add'){g('og_er').textContent='That person is not on the chart yet. Pick “Promote or move” to add them.';return}k='add';g('og_nn').value=pv.slice(4)}
      if(k!=='add'&&!x){g('og_er').textContent='Pick a person.';return}var n=k==='add'?g('og_nn').value.trim():x.p.n;if(!n){g('og_er').textContent='Type a name.';return}
      var to=k==='edit'?x.t.id:g('og_t').value;if(k==='move'&&x&&to===x.t.id&&g('og_r').value.trim()===(x.p.r||'')&&g('og_s').value===x.p.s){g('og_er').textContent='Pick a different tier, role or shift.';return}
      var note=g('og_note').value.trim();
      /* someone else's suggestion: keep their name on it, since the server stamps whoever saves */
      if(old&&old.by!==(L.me&&L.me.name)&&note.indexOf('First suggested by')<0){var tag='(First suggested by '+old.by+')';note=(note.slice(0,299-tag.length)+' '+tag).trim()}
      var b=this;b.disabled=true;call('orgprop',{prop:{k:k,pid:x?x.p.id:'',n:n,to:to,r:g('og_r').value.trim(),s:g('og_s').value,note:note}}).then(function(r){var list=r.props||[];
        var done=function(props){O.props=props;close();render();toast(old?'Suggestion updated.':'Suggestion added.')};
        /* there is no edit on the server: the new one is saved first, then the old one is removed, so nothing is lost if this stops halfway */
        var had={};O.props.forEach(function(q){had[q.id]=1});
        if(!old||!list.some(function(q){return!had[q.id]})||!list.some(function(q){return q.id===old.id}))return done(list);
        call('orgdrop',{id:old.id}).then(function(d2){done(d2.props||[])},function(){done(list);toast('Saved, but the old suggestion is still there. Take it back by hand.')})},function(e){b.disabled=false;g('og_er').textContent=e.message})}})}
function wire(box){var q=function(s){return box.querySelectorAll(s)},on=function(id,f){var e=box.querySelector('#'+id);if(e)e.onclick=f};
  q('[data-v]').forEach(function(b){b.onclick=function(){O.view=b.dataset.v;render()}});
  on('og_re',function(){load()});
  on('og_edit',function(){O.edit=JSON.parse(JSON.stringify(O.tiers));render()});
  on('og_sug',function(){suggestSheet()});
  q('[data-vote]').forEach(function(b){b.onclick=function(){var v=b.getAttribute('aria-pressed')==='true'?'':b.dataset.val;b.disabled=true;call('orgvote',{id:b.dataset.vote,v:v}).then(function(r){O.props=r.props||[];render()},function(e){b.disabled=false;toast(e.message)})}});
  q('[data-qe]').forEach(function(b){b.onclick=function(){var o=O.props.filter(function(p){return p.id===b.dataset.qe})[0];if(o)suggestSheet(o)}});
  on('og_cancel',function(){if(!confirm('Leave without saving your changes?'))return;O.edit=null;render()});
  on('og_save',function(){var b=this;b.disabled=true;b.textContent='Saving…';call('orgsave',{tiers:O.edit,base:O.at}).then(function(r){O.tiers=r.tiers;O.at=r.at;O.by=r.by;O.props=r.props||O.props;O.edit=null;render();toast('Chart saved. Everyone sees it now.')},function(e){b.disabled=false;b.textContent='Save chart';O.err=e.message;render()})});
  on('og_tadd',function(){var n=prompt('Name of the new tier');if(!n)return;O.edit.push({id:'t'+Date.now().toString(36),name:n.trim().slice(0,40),people:[]});render()});
  q('[data-tadd]').forEach(function(b){b.onclick=function(){personSheet(+b.dataset.tadd,null)}});
  q('[data-pe]').forEach(function(b){b.onclick=function(){personSheet(0,b.dataset.pe)}});
  q('[data-tren]').forEach(function(b){b.onclick=function(){var t=O.edit[+b.dataset.tren],n=prompt('Tier name',t.name);if(n){t.name=n.trim().slice(0,40);render()}}});
  q('[data-tdel]').forEach(function(b){b.onclick=function(){var i=+b.dataset.tdel,t=O.edit[i];if(t.people.length&&!confirm('Delete '+t.name+' and the '+t.people.length+' people in it?'))return;O.edit.splice(i,1);render()}});
  q('[data-tup]').forEach(function(b){b.onclick=function(){var i=+b.dataset.tup;if(i<1)return;var x=O.edit.splice(i,1)[0];O.edit.splice(i-1,0,x);render()}});
  q('[data-tdn]').forEach(function(b){b.onclick=function(){var i=+b.dataset.tdn;if(i>=O.edit.length-1)return;var x=O.edit.splice(i,1)[0];O.edit.splice(i+1,0,x);render()}});
  q('[data-apply]').forEach(function(b){b.onclick=function(){if(!confirm('Apply this suggestion to the current chart? Everyone will see it.'))return;b.disabled=true;call('orgapply',{id:b.dataset.apply}).then(function(r){O.tiers=r.tiers;O.at=r.at;O.by=r.by;O.props=r.props||[];render();toast('Applied to the chart.')},function(e){b.disabled=false;toast(e.message)})}});
  q('[data-drop]').forEach(function(b){b.onclick=function(){b.disabled=true;call('orgdrop',{id:b.dataset.drop}).then(function(r){O.props=r.props||[];render()},function(e){b.disabled=false;toast(e.message)})}})}
window.orgShow=function(){var box=$('v_org');if(!box)return;if(!O.tiers&&!O.busy)load();else render()};
window.addEventListener('tt-pics',function(){render()});
if($('v_org')&&!$('v_org').hidden)window.orgShow();
})();
