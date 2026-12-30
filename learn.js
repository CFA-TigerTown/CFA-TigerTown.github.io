/* ===== Learn: training modules (IPOS first) =====
   Every signed-in team member can open it (not the setup iPads). The module text comes from the
   server after sign-in (written from Pathway, which is confidential, so it is not in this public file).
   Pathway videos open in Pathway with the person's own sign-in. The store video is streamed from
   the server in pieces. The check is graded on the server. */
(function(){
/* iPhone / iPad: Apple blocks the Pathway (Okta) sign-in inside a frame. There each item is a plain link:
   the Pathway app claims every pathway.cfahome.com link, so a tap opens the app (already signed in) on that page. */
var IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var LN={d:null,busy:false,err:'',cur:null,team:false,vurl:{},vbusy:'',ans:{},res:null,sending:false};
function H(s){return esc(s)}
function call(t){return api('POST',{learn:t}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)==='no_access'?'Sign in to use Learn.':((r&&r.error)||'Something went wrong.'));return r})}
function load(){if(LN.busy)return;LN.busy=true;LN.err='';render();
  tpLoad();call({op:'list'}).then(function(r){LN.busy=false;LN.d=r;render();(r.mods||[]).forEach(function(m){if(m.hasVid)video(m)})},function(e){LN.busy=false;LN.err=e.message;render()})}
function fmt(t){var d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+'/'+String(d.getFullYear()).slice(2)}
function best(list,m){var a=list.filter(function(x){return x.m===m});if(!a.length)return null;var p=a.filter(function(x){return x.pass})[0];return p||a[0]}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function fmtYmd(y){if(!y)return'';var a=y.split('-');return (+a[1])+'/'+(+a[2])}
/* status of one assignment: passed only counts if it came after the assignment (re-assign = retrain) */
function aStat(a,res){var r=res.filter(function(x){return x.m===a.m&&(!x.uid||x.uid===a.uid)&&x.at>=a.at});var p=r.filter(function(x){return x.pass})[0];
  var st=p?'passed':r.length?'tried':'new';return{st:st,p:p,best:r.reduce(function(b,x){return Math.max(b,x.score)},0),of:(r[0]||{}).of||0,late:st!=='passed'&&a.due&&a.due<today()}}
var EVN={ipos:'IPOS',dte:'DT Expo',dts:'DT Stuffer',fc:'Front Counter',fcr:'FC Runner'};
function evName(m){return m.ev?'matches the '+(EVN[m.ev]||m.ev.toUpperCase())+' evaluation':'TigerTown training'}
/* answers show in a shuffled order (fixed per question), so the right one is not always in the same place */
function perm(m,i,n){var a=[],k;for(k=0;k<n;k++)a.push(k);var seed=0,str=m.id+'|'+i;for(k=0;k<str.length;k++)seed=(seed*31+str.charCodeAt(k))>>>0;for(k=n-1;k>0;k--){seed=(seed*1103515245+12345)>>>0;var j=seed%(k+1),t=a[k];a[k]=a[j];a[j]=t}return a}
function mod(id){return LN.d&&LN.d.mods.filter(function(m){return m.id===id})[0]}
window.lnShow=function(){if(!LN.d&&!LN.busy)load();else{render();tpLoad()}};
window.lnBack=function(){if(LN.doc){LN.doc=null;render();return true}if(LN.team||LN.cur||LN.or){LN.team=false;LN.or=false;LN.cur=null;LN.res=null;render();scrollTo(0,0);return true}return false};
window.lnOpen=function(id){LN.cur=id;LN.team=false;LN.res=null;LN.ans={};location.hash='learn';if(window.go)go('learn')};

/* ===== My training plan (roadmap) and orientation (Dec 26 2026) ===== */
function tpCall(t){return api('POST',{tp:t}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||'Something went wrong.');return r})}
function tpLoad(){tpCall({op:'mine'}).then(function(r){LN.tp=r;render()},function(){LN.tp=LN.tp||{plans:[],docs:[],pw:[],gkq:[],err:1}})}
function modFor(pos){return LN.d?LN.d.mods.filter(function(m){return m.pos&&String(m.pos).split('|').indexOf(pos)>=0})[0]:null}
function fdt(t){var d=new Date(t);return fmt(t)+' '+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}
function roadmap(){var T=LN.tp;if(!T||!T.plans||!T.plans.length)return'';var h='';
  T.plans.filter(function(pl){return pl.status!=='done'}).concat(T.plans.filter(function(pl){return pl.status==='done'}).slice(0,1)).forEach(function(pl){var st=pl.steps.filter(function(s){return s.pos}),cur=st.filter(function(s){return!s.done})[0],n=st.filter(function(s){return s.done}).length;
    h+='<div class="card lnroad"><div class="lnrh"><span class="lnic">'+IC('route')+'</span><div><b>My training plan</b><div class="small">'+H(pl.title)+' · '+n+' of '+st.length+' positions trained</div></div></div><div class="tproad">'+
      st.map(function(s,i){var now=cur&&s.id===cur.id,m=modFor(s.pos);return'<div class="tpst '+(s.done?'done':now?'now':'')+'"><span class="tpdot">'+(s.done?'✓':i+1)+'</span><div class="tpbody"><b>'+H(s.pos)+'</b>'+(now?' <span class="surate sutn">now</span>':'')+
        '<div class="small">'+(s.done?'Trained · signed off by '+H(s.by||'')+' · '+H(fdt(s.at)):now?'You are learning this now':'Coming up')+'</div>'+
        (m?'<button type="button" class="lnrm" data-lm="'+H(m.id)+'">'+IC('book')+' '+H(m.t)+(best(LN.d.mine||[],m.id)&&best(LN.d.mine||[],m.id).pass?' · ✓ passed':'')+'</button>':'')+'</div></div>'}).join('')+'</div></div>'});
  return h}
var ORK=function(T){if(T.orient&&T.orient.gko)return['gk'];var k=[];(T.pw||[]).forEach(function(_,i){k.push('pw'+i)});(T.docs||[]).forEach(function(d){k.push('doc:'+d.id)});k.push('gk');return k};
function orCard(){var T=LN.tp;if(!T||T.err)return'';var o=T.orient,seen=(o&&o.seen)||{},K=ORK(T),n=K.filter(function(k){return seen[k]}).length;
  return'<button type="button" class="lnmod" id="ln_or"><span class="lnic">'+IC('star')+'</span><span class="lnmt"><b>Orientation and store documents</b><small>'+(o&&o.gko?'Get to know you and your profile picture · handbook and policy to read any time':'Our history, culture and service · employee handbook · attendance policy · get to know you')+'</small></span>'+
    (o?(n>=K.length?'<span class="lnst ok">✓ Done</span>':'<span class="lnst no">'+IC('pin')+' Assigned · '+n+'/'+K.length+'</span>'):'<span class="lnst">Open ›</span>')+'</button>'}
function seenIt(k){var T=LN.tp;if(!T)return;T.orient=T.orient||{seen:{}};T.orient.seen=T.orient.seen||{};if(T.orient.seen[k])return;T.orient.seen[k]=Date.now();tpCall({op:'seen',k:k}).then(function(r){if(LN.tp.orient)LN.tp.orient.seen=r.seen},function(){})}
function renderOr(box){var T=LN.tp,seen=(T.orient&&T.orient.seen)||{},h='<button class="back" type="button" id="ln_back">‹ All modules</button>';
  if(LN.doc){var d=LN.doc;box.innerHTML='<button class="back" type="button" id="ln_back">‹ Orientation</button><div class="card lndoc"><h3>'+H(d.t)+'</h3><div class="lndocb">'+d.html+'</div></div>';$('ln_back').onclick=function(){LN.doc=null;render();scrollTo(0,0)};return}
  var gko=!!(T.orient&&T.orient.gko);
  h+='<div class="card"><h3>Welcome to Chick-fil-A TigerTown</h3><p class="small" style="margin:0">'+(gko?'Tell us about you and add a profile picture. The handbook and attendance policy are below to read any time.':'Start here. Watch the Pathway videos, read the handbook and the attendance policy, then tell us about you. You can come back to the documents at any time.')+'</p></div>';
  h+=picCard();
  var G={};if(gko)G={};else(T.pw||[]).forEach(function(x,i){(G[x.g]=G[x.g]||[]).push({x:x,i:i})});
  (T.pw||[]).forEach(function(){});Object.keys(G).forEach(function(g){h+='<div class="card"><h3>'+H(g)+'</h3><div class="lnlinks">'+G[g].map(function(o){return'<a class="lnlink'+(seen['pw'+o.i]?' seen':'')+'" href="'+H(o.x.u)+'" target="_blank" rel="noopener" data-sk="pw'+o.i+'">'+(seen['pw'+o.i]?'✓ ':IC('play')+' ')+H(o.x.t)+'</a>'}).join('')+'</div></div>'});
  h+='<div class="card"><h3>Store documents'+(gko?' <span class="small">(read any time)</span>':'')+'</h3><div class="lnlinks">'+(T.docs||[]).map(function(d){return'<button type="button" class="lnlink'+(seen['doc:'+d.id]?' seen':'')+'" data-doc="'+H(d.id)+'">'+(seen['doc:'+d.id]?'✓ ':IC('doc')+' ')+H(d.t)+'</button>'}).join('')+'</div><p class="small" id="ln_dmsg"></p></div>';
  var g=T.gk&&T.gk.ans||{};h+='<div class="card"><h3>Get to know you</h3><p class="small" style="margin:0 0 8px">Your leaders will see this on your profile. You can change it later.</p>'+
    (T.gkq||[]).map(function(q){return'<label class="wide" style="margin-top:8px">'+H(q[1])+'<input data-gk="'+H(q[0])+'" value="'+H(g[q[0]]||'')+'" maxlength="400"></label>'}).join('')+
    '<div class="actions" style="margin-top:10px"><button class="primary" type="button" id="ln_gks">'+(T.gk?'Save changes':'Send to my leaders')+'</button></div>'+(T.gk?'<p class="small">Last saved '+H(fdt(T.gk.at))+'</p>':'')+'</div>';
  box.innerHTML=h;wirePic(box,function(){var y=scrollY;renderOr(box);scrollTo(0,y)});$('ln_back').onclick=function(){LN.or=false;render();scrollTo(0,0)};
  box.querySelectorAll('[data-sk]').forEach(function(a){a.addEventListener('click',function(){seenIt(a.dataset.sk);setTimeout(function(){var y=scrollY;renderOr(box);scrollTo(0,y)},300)})});
  box.querySelectorAll('[data-doc]').forEach(function(b){b.onclick=function(){b.disabled=true;$('ln_dmsg').textContent='Opening…';tpCall({op:'doc',id:b.dataset.doc}).then(function(r){LN.doc=r.doc;seenIt('doc:'+r.doc.id);render();scrollTo(0,0)},function(e){b.disabled=false;$('ln_dmsg').textContent=e.message})}});
  $('ln_gks').onclick=function(){var a={},btn=this;box.querySelectorAll('[data-gk]').forEach(function(i){a[i.dataset.gk]=i.value.trim()});btn.disabled=true;btn.textContent='Saving…';
    tpCall({op:'gk',ans:a}).then(function(r){T.gk=r.gk;T.orient=T.orient||{};T.orient.seen=r.seen;toast('Saved. Thank you!');var y=scrollY;renderOr(box);scrollTo(0,y)},function(e){btn.disabled=false;btn.textContent='Send to my leaders';toast(e.message)})}}
/* FOH / BOH split (Dec 26 2026) */
var BOHM={bun:1,bis:1,mini:1,nug:1,fry:1,brd:1,mach:1,reg:1,spc:1,prep:1};
function modSide(m){return m.side||(BOHM[m.id]?'boh':'foh')}
function lnSide(){if(LN.sd)return LN.sd;try{var v=localStorage.getItem('tt_ln_side');if(v==='foh'||v==='boh')return v}catch(e){}return'foh'}
function render(){var box=$('v_ln');if(!box||box.hidden)return;
  if(LN.busy&&!LN.d){box.innerHTML='<div class="card"><p class="empty">Loading…</p></div>';return}
  if(LN.err&&!LN.d){box.innerHTML='<div class="card"><p class="small" style="color:var(--bad)">'+H(LN.err)+'</p><button id="ln_retry">Try again</button></div>';$('ln_retry').onclick=load;return}
  if(!LN.d)return;
  if(LN.team)return renderTeam(box);
  if(LN.or&&LN.tp)return renderOr(box);
  var m=LN.cur&&mod(LN.cur);if(m)return renderMod(box,m);
  var my=(LN.d.myAsg||[]).filter(function(a){return aStat(a,LN.d.mine||[]).st!=='passed'});
  var T=LN.tp||{},hasMine=!!((T.plans&&T.plans.length)||my.length||T.orient);
  var TAB=LN.tab||(hasMine?'mine':'all');
  var h='<div class="sulaybar lntabs"><div class="sulay" role="tablist" aria-label="Learn"><button type="button" role="tab" data-ltab="mine" class="'+(TAB==='mine'?'on':'')+'" aria-selected="'+(TAB==='mine')+'">My training'+(my.length?' <span class="sbadge">'+my.length+'</span>':'')+'</button><button type="button" role="tab" data-ltab="all" class="'+(TAB==='all'?'on':'')+'" aria-selected="'+(TAB==='all')+'">All modules</button></div></div>';
  if(TAB==='mine'){
    h+=roadmap();
    if(my.length)h+='<div class="card"><h3>'+IC('pin')+' Assigned to you</h3><div class="lnlinks" style="margin-top:8px">'+my.map(function(a){var m=mod(a.m),x=aStat(a,LN.d.mine||[]);return m?'<button type="button" class="lnlink" data-lm="'+H(m.id)+'">'+IC('book')+' <span style="flex:1">'+H(m.t)+(a.due?'<br><span class="small'+(x.late?' late':'')+'">due '+fmtYmd(a.due)+(x.late?' (late)':'')+'</span>':'')+'</span><span class="lnst">Start ›</span></button>':''}).join('')+'</div></div>';
    h+=orCard();
    if(!(T.plans&&T.plans.length)&&!my.length)h+='<div class="card"><p class="small" style="margin:0">Nothing is assigned to you right now. Your leaders will add a training plan here. You can look at any module in All modules.</p></div>';
  }else{
    h+='<p class="small" style="margin:0 4px 10px">Training modules for every position. Pathway videos and pages open right in each lesson on a computer. On iPhone and iPad they open in the Pathway app.</p>';
    var SD=lnSide();h+='<div class="sulaybar"><div class="sulay" role="group" aria-label="Show modules for"><button type="button" data-lsd="foh" class="'+(SD==='foh'?'on':'')+'" aria-pressed="'+(SD==='foh')+'">FOH</button><button type="button" data-lsd="boh" class="'+(SD==='boh'?'on':'')+'" aria-pressed="'+(SD==='boh')+'">BOH</button></div><span class="small">'+LN.d.mods.filter(function(m){return modSide(m)===SD}).length+' modules</span></div>';
    LN.d.mods.filter(function(m){return modSide(m)===SD}).forEach(function(m){var b=best(LN.d.mine||[],m.id);
      h+='<button type="button" class="lnmod" data-m="'+H(m.id)+'"><span class="lnic">'+IC('book')+'</span><span class="lnmt"><b>'+H(m.t)+'</b><small>'+m.lessons.length+' lessons · about '+m.mins+' min · '+H(evName(m))+'</small></span>'+
        ((LN.d.myAsg||[]).some(function(a){return a.m===m.id&&aStat(a,LN.d.mine||[]).st!=='passed'})?'<span class="lnst no">'+IC('pin')+' Assigned</span>':b?(b.pass?'<span class="lnst ok">✓ Passed '+fmt(b.at)+'</span>':'<span class="lnst no">'+b.score+'/'+b.of+' · try again</span>'):'<span class="lnst">Start ›</span>')+'</button>'});
  }
  if(LV()>=2&&TAB==='all')h+='<div class="actions" style="margin-top:12px"><button id="ln_team">'+IC('chart')+' Team progress and assign</button></div>';
  box.innerHTML=h;
  box.querySelectorAll('[data-ltab]').forEach(function(b){b.onclick=function(){LN.tab=b.dataset.ltab;render();scrollTo(0,0)}});
  box.querySelectorAll('[data-lsd]').forEach(function(b){b.onclick=function(){LN.sd=b.dataset.lsd;try{localStorage.setItem('tt_ln_side',LN.sd)}catch(e){}render()}});
  var lo=$('ln_or');if(lo)lo.onclick=function(){LN.or=true;render();scrollTo(0,0)};
  box.querySelectorAll('[data-lm]').forEach(function(b){b.onclick=function(){LN.cur=b.dataset.lm;LN.res=null;LN.ans={};render();scrollTo(0,0)}});
  box.querySelectorAll('.lnmod[data-m]').forEach(function(b){b.onclick=function(){LN.cur=b.dataset.m;LN.res=null;LN.ans={};render();scrollTo(0,0)}});
  var t=$('ln_team');if(t)t.onclick=function(){LN.team=true;render();scrollTo(0,0)}}

function renderMod(box,m){var b=best(LN.d.mine||[],m.id),h='<button class="back" type="button" id="ln_back">‹ All modules</button>';
  h+='<div class="card"><h3>'+H(m.t)+'</h3><p class="small" style="margin:0 0 8px">'+H(m.intro)+'</p>'+(b&&b.pass?'<p class="lnpass">✓ You passed on '+fmt(b.at)+' ('+b.score+'/'+b.of+').</p>':'')+'</div>';
  if(m.hasVid){h+='<div class="card"><h4 class="lnh">'+IC('video')+' '+H(m.vidT)+'</h4><div id="ln_vbox">'+(LN.vurl[m.id]?'<video class="lnvid" controls playsinline preload="auto" src="'+LN.vurl[m.id]+'"></video>':'<div class="lnvload"><span>'+IC('video')+'</span><p class="small" id="ln_vmsg">Loading the video…</p><button class="primary" id="ln_vgo" hidden>▶ Load the video</button></div>')+'</div></div>'}
  m.lessons.forEach(function(l,i){
    h+='<div class="card lnles"><h4 class="lnh"><span class="lnn">'+(i+1)+'</span>'+H(l.t)+'</h4>'+(m.ev?'<div class="lncodes">'+l.codes.map(function(c){return'<span>'+H(c)+'</span>'}).join('')+'</div>':'')+'<ul class="lnpts">'+l.pts.map(function(p){return'<li>'+p+'</li>'}).join('')+'</ul>'+
      '<div class="lnlinks">'+l.links.map(function(k,j){var key=i+'_'+j;return(IOS?'<div class="lnpw"><a class="lnpwb ext" href="'+H(k.u)+'" target="_blank" rel="noopener">'+(k.v?IC('play')+' Watch':IC('doc')+' Read')+': '+H(k.t)+'</a></div>':'<div class="lnpw"><button type="button" class="lnpwb" data-pw="'+key+'" data-u="'+H(k.u)+'">'+(k.v?IC('play')+' Watch':IC('doc')+' Read')+': '+H(k.t)+'</button><div class="lnfr" id="lnfr_'+key+'" hidden></div></div>')}).join('')+'</div></div>'});
  h+='<div class="card" id="ln_quiz"><h3>Check: '+m.quiz.length+' questions</h3><p class="small" style="margin:0 0 8px">Get '+m.pass+' of '+m.quiz.length+' right to pass.</p>';
  m.quiz.forEach(function(q,i){var r=LN.res&&LN.res.right?LN.res.right[i]:null;
    h+='<fieldset class="lnq'+(r===true?' ok':r===false?' no':'')+'"><legend>'+(i+1)+'. '+H(q.q)+(r===true?' ✓':r===false?' ✗':'')+'</legend>'+perm(m,i,q.a.length).map(function(j){var a=q.a[j];return'<label><input type="radio" name="lnq'+i+'" value="'+j+'"'+(LN.ans[i]===j?' checked':'')+'> '+H(a)+'</label>'}).join('')+'</fieldset>'});
  if(LN.res)h+='<p class="'+(LN.res.pass?'lnpass':'lnfail')+'">'+(LN.res.pass?'✓ Passed! ':'Not yet. ')+LN.res.score+' of '+LN.res.of+' right.'+(LN.res.pass?'':' Read the lessons again, fix the ✗ answers, then send again.')+'</p>';
  h+='<div class="actions"><button class="primary" id="ln_send"'+(LN.sending?' disabled':'')+'>'+(LN.sending?'Checking…':LN.res?'Send again':'Send my answers')+'</button></div><p class="small" id="ln_qmsg" style="color:var(--bad)"></p></div>';
  box.innerHTML=h;
  $('ln_back').onclick=function(){window.lnBack()};
  var vg=$('ln_vgo');if(vg)vg.onclick=function(){vg.hidden=true;video(m)};if(m.hasVid)video(m);
  /* Pathway opens inside the lesson (nothing is copied). If the frame shows a sign-in or stays blank, "Open in Pathway" always works. */
  box.querySelectorAll('button.lnpwb').forEach(function(b){b.onclick=function(){var fr=$('lnfr_'+b.dataset.pw);if(!fr)return;
    if(!fr.hidden){fr.hidden=true;fr.innerHTML='';b.classList.remove('on');return}
    fr.innerHTML='<iframe src="'+H(b.dataset.u)+'" title="Pathway" loading="lazy" allow="fullscreen; picture-in-picture; autoplay" allowfullscreen></iframe><a href="'+H(b.dataset.u)+'" target="_blank" rel="noopener">Doesn’t load? Open in Pathway ›</a>';fr.hidden=false;b.classList.add('on')}});
  box.querySelectorAll('.lnq input').forEach(function(x){x.onchange=function(){LN.ans[+x.name.slice(3)]=+x.value}});
  $('ln_send').onclick=function(){var miss=[];m.quiz.forEach(function(_,i){if(LN.ans[i]==null)miss.push(i+1)});
    if(miss.length){$('ln_qmsg').textContent='Answer every question first. Missing: '+miss.join(', ')+'.';return}
    LN.sending=true;renderKeep(box,m);
    call({op:'done',m:m.id,ans:m.quiz.map(function(_,i){return LN.ans[i]})}).then(function(r){LN.sending=false;LN.res=r;
      LN.d.mine=[{m:m.id,score:r.score,of:r.of,pass:r.pass,at:Date.now(),name:(L.me&&L.me.name)||''}].concat(LN.d.mine||[]);
      if(LN.d.all)LN.d.all=[{m:m.id,uid:(L.me&&L.me.id)||'',name:(L.me&&L.me.name)||'',score:r.score,of:r.of,pass:r.pass,at:Date.now()}].concat(LN.d.all);
      renderKeep(box,m);if(r.bonus)toast('+'+r.bonus+' Moo Bucks for passing!');var q=$('ln_quiz');if(q)q.scrollIntoView({block:'end'})},function(e){LN.sending=false;renderKeep(box,m);var x=$('ln_qmsg');if(x)x.textContent=e.message})}}
function renderKeep(box,m){var y=window.scrollY;renderMod(box,m);window.scrollTo(0,y)}

/* The store video loads by itself (when Learn opens) and is kept on the device after the first time. */
var VC='tt-learn-v1';
function vidShow(m){var vb=$('ln_vbox');if(vb&&LN.vurl[m.id]&&!vb.querySelector('video'))vb.innerHTML='<video class="lnvid" controls playsinline preload="auto" src="'+LN.vurl[m.id]+'"></video>'}
function vidMsg(t){var x=$('ln_vmsg');if(x)x.textContent=t}
function video(m){if(LN.vurl[m.id]){vidShow(m);return}if(LN.vbusy===m.id)return;LN.vbusy=m.id;var key='/__lnvid/'+m.id,parts=[];
  function done(blob){LN.vbusy='';LN.vurl[m.id]=URL.createObjectURL(blob);vidShow(m)}
  function fail(e){LN.vbusy='';vidMsg((e&&e.message||'Could not load the video.')+' Tap to try again.');var b=$('ln_vgo');if(b)b.hidden=false}
  function net(i){vidMsg('Loading the video… '+(i?Math.round(100*i/parts.n)+'%':''));
    call({op:'vid',m:m.id,i:i}).then(function(r){parts.n=r.n;var s=atob(r.data),u=new Uint8Array(s.length);for(var k=0;k<s.length;k++)u[k]=s.charCodeAt(k);parts.push(u);
      if(i+1<r.n){net(i+1);return}
      var blob=new Blob(parts,{type:r.mime||'video/mp4'});
      try{caches.open(VC).then(function(c){return c.put(key,new Response(blob,{headers:{'Content-Type':r.mime||'video/mp4'}}))}).catch(function(){})}catch(e){}
      done(blob)},fail)}
  try{caches.open(VC).then(function(c){return c.match(key)}).then(function(res){if(res)return res.blob().then(done);net(0)}).catch(function(){net(0)})}catch(e){net(0)}}

function renderTeam(box){var all=LN.d.all||[],asg=LN.d.asg||[],h='<button class="back" type="button" id="ln_back">‹ All modules</button>';
  LN.d.mods.forEach(function(m){
    var mine=asg.filter(function(a){return a.m===m.id}).map(function(a){return{a:a,x:aStat(a,all)}}).sort(function(p,q){var o={new:0,tried:1,passed:2};return (q.x.late?1:0)-(p.x.late?1:0)||o[p.x.st]-o[q.x.st]||p.a.name.localeCompare(q.a.name)});
    var nd=mine.filter(function(r){return r.x.st==='passed'}).length;
    h+='<div class="card"><h3>'+H(m.t)+'</h3><div class="actions"><button class="primary" data-asg="'+H(m.id)+'">＋ Assign to team members</button></div><div id="ln_pick_'+H(m.id)+'"></div>';
    h+='<h4 class="lnh" style="margin-top:12px">Assigned: '+mine.length+(mine.length?' · '+nd+' done':'')+'</h4>'+(mine.length?'<div class="lnteam">'+mine.map(function(r){var a=r.a,x=r.x;
      return'<div><b>'+H(a.name)+'<small>'+(a.due?'Due '+fmtYmd(a.due)+' · ':'')+'by '+H(a.by)+'</small></b><span class="'+(x.st==='passed'?'ok':x.late?'no':'')+'">'+(x.st==='passed'?'✓ Passed '+fmt(x.p.at):x.st==='tried'?'Tried · best '+x.best+'/'+x.of:'Not started')+(x.late?' · late':'')+'</span><button type="button" class="lnrm" data-rm="'+H(a.id)+'" aria-label="Remove">✕</button></div>'}).join('')+'</div>':'<p class="empty">Nobody is assigned yet.</p>');
    var by={};all.filter(function(x){return x.m===m.id}).forEach(function(x){var k=x.uid||x.name,o=by[k]||(by[k]={name:x.name,n:0,pass:null,last:x});o.n++;if(x.pass&&(!o.pass||x.at<o.pass.at))o.pass=x;if(x.at>o.last.at)o.last=x});
    var rows=Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return (a.pass?1:0)-(b.pass?1:0)||a.name.localeCompare(b.name)});
    h+='<details class="lnall"><summary>Everyone who took it ('+rows.length+')</summary>'+(rows.length?'<div class="lnteam">'+rows.map(function(r){return'<div><b>'+H(r.name)+'</b><span class="'+(r.pass?'ok':'no')+'">'+(r.pass?'✓ Passed '+fmt(r.pass.at)+' ('+r.pass.score+'/'+r.pass.of+')':'Best '+r.last.score+'/'+r.last.of+' · '+r.n+' tr'+(r.n>1?'ies':'y'))+'</span></div>'}).join('')+'</div>':'<p class="empty">Nobody has taken it yet.</p>')+'</details></div>'});
  box.innerHTML=h;$('ln_back').onclick=function(){window.lnBack()};
  box.querySelectorAll('[data-asg]').forEach(function(b){b.onclick=function(){picker(b.dataset.asg)}});
  box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Remove?';setTimeout(function(){b.classList.remove('sure');b.textContent='✕'},3000);return}
    b.disabled=true;call({op:'unassign',id:b.dataset.rm}).then(function(r){LN.d.asg=r.asg;toast('Removed.');keepTeam()},function(e){b.disabled=false;toast(e.message)})}})}
function keepTeam(){var y=window.scrollY,box=$('v_ln');renderTeam(box);window.scrollTo(0,y)}
function picker(mid){var el=$('ln_pick_'+mid);if(!el)return;if(el.innerHTML){el.innerHTML='';return}
  var ppl=LN.d.people||[],has={};(LN.d.asg||[]).forEach(function(a){if(a.m===mid)has[a.uid]=1});var sel={};
  var d=new Date();d.setDate(d.getDate()+7);var def=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  el.innerHTML='<div class="lnpick"><div class="row"><label>Due date (optional)<input type="date" id="lnp_due" value="'+def+'"></label><label>Find<input type="search" id="lnp_q" placeholder="Type a name"></label></div>'+
    '<div class="actions" style="margin:8px 0"><button type="button" id="lnp_tm">Select all team members</button><button type="button" id="lnp_none">Clear</button></div><div class="lnplist" id="lnp_list"></div>'+
    '<div class="actions"><button class="primary" id="lnp_go">Assign (0)</button></div><p class="small" id="lnp_msg" style="color:var(--bad)"></p></div>';
  function draw(){var q=$('lnp_q').value.trim().toLowerCase();
    $('lnp_list').innerHTML=ppl.filter(function(p){return !q||p.name.toLowerCase().indexOf(q)>=0}).map(function(p){return'<label class="lnpp"><input type="checkbox" data-u="'+H(p.id)+'"'+(sel[p.id]?' checked':'')+'><span>'+H(p.name)+(p.lvl>1?' <small>'+(p.lvl===2?'Manager':p.lvl===3?'Director':'Admin')+'</small>':'')+(has[p.id]?' <small class="lnhas">already assigned</small>':'')+'</span></label>'}).join('')||'<p class="empty">No match.</p>';
    $('lnp_list').querySelectorAll('input').forEach(function(x){x.onchange=function(){if(x.checked)sel[x.dataset.u]=1;else delete sel[x.dataset.u];cnt()}});cnt()}
  function cnt(){$('lnp_go').textContent='Assign ('+Object.keys(sel).length+')'}
  $('lnp_q').oninput=draw;
  $('lnp_tm').onclick=function(){ppl.forEach(function(p){if(p.lvl===1&&!has[p.id])sel[p.id]=1});draw()};
  $('lnp_none').onclick=function(){sel={};draw()};
  $('lnp_go').onclick=function(){var ids=Object.keys(sel),btn=this;if(!ids.length){$('lnp_msg').textContent='Pick at least one team member.';return}
    btn.disabled=true;btn.textContent='Assigning…';call({op:'assign',m:mid,uids:ids,due:$('lnp_due').value}).then(function(r){LN.d.asg=r.asg;toast('Assigned to '+r.n+'.');keepTeam()},function(e){btn.disabled=false;cnt();$('lnp_msg').textContent=e.message})};
  draw()}

/* link on the IPOS evaluation sheet */
function evLink(){var t=$('evtitle');if(!t||LV()<1)return;var s=window.sh,l=$('ln_evlink');
  if(s&&EVN[s.type]){if(!l){l=document.createElement('button');l.type='button';l.id='ln_evlink';l.className='lnevl';t.parentNode.insertBefore(l,t.nextSibling)}var ty=s.type;l.textContent=EVN[ty]+' training module';l.onclick=function(){window.lnOpen(ty)};l.hidden=false}else if(l)l.hidden=true}
try{new MutationObserver(evLink).observe($('evtitle'),{childList:true,characterData:true,subtree:true})}catch(e){}

var st=document.createElement('style');st.textContent=
'.lnmod{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:0 0 10px;cursor:pointer;color:var(--text)}'+
'.lnic{font-size:28px}.lnmt{flex:1;min-width:0}.lnmt b{display:block;font-size:16px}.lnmt small{color:var(--muted);font-size:13px}'+
'.lnst{font-size:13px;font-weight:700;color:var(--accent);white-space:nowrap}.lnst.ok{color:var(--ok)}.lnst.no{color:var(--bad)}'+
'.lnh{margin:0 0 8px;font-size:16px;display:flex;align-items:center;gap:8px}.lnn{display:inline-flex;width:26px;height:26px;border-radius:99px;background:#c8102e;color:#fff;align-items:center;justify-content:center;font-size:14px;flex:none}'+
'.lncodes{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 6px}.lncodes span{font-size:11px;background:var(--nabg);color:var(--na);border-radius:6px;padding:2px 6px}'+
'.lnpts{margin:0 0 8px;padding-left:20px;line-height:1.45}.lnpts li{margin:4px 0}'+
'.lnlinks{display:flex;flex-direction:column;gap:6px}.lnlinks a{display:block;background:#fff4f5;border:1px solid #f3c6cf;color:#8a0f25;border-radius:10px;padding:9px 11px;font-weight:700;font-size:14px;text-decoration:none}'+
'a.lnpwb{text-decoration:none}.lnpwb{display:block;box-sizing:border-box;width:100%;text-align:left;background:#fff4f5;border:1px solid #f3c6cf;color:#8a0f25;border-radius:10px;padding:9px 11px;font-weight:700;font-size:14px;cursor:pointer}.lnpwb.on{border-radius:10px 10px 0 0}.lnpwb:after{content:" ▾";float:right}.lnpwb.on:after{content:" ▴"}.lnpwb.ext:after{content:" ›"}'+
'.lnfr{border:1px solid #f3c6cf;border-top:0;border-radius:0 0 10px 10px;overflow:hidden;background:#fff}.lnfr iframe{display:block;width:100%;height:72vh;border:0}.lnfr a{display:block;padding:8px 11px;font-size:13px;color:#8a0f25;font-weight:700;text-decoration:none;border-top:1px solid #f3c6cf}'+
'.lnvload{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;aspect-ratio:3/2;max-height:60vh;background:#1b1310;color:#fff;border-radius:12px}.lnvload span{font-size:34px}.lnvload p{color:#e8dcd5!important;margin:0}'+
'.lnvid{width:100%;max-height:70vh;border-radius:12px;background:#000}'+
'.lnq{border:1px solid var(--line);border-radius:12px;margin:0 0 10px;padding:8px 12px}.lnq legend{font-weight:700;padding:0 4px}.lnq label{display:flex;gap:8px;align-items:flex-start;padding:6px 0;font-weight:400}'+
'.lnq label{display:flex!important;flex-direction:row!important;text-align:left!important;justify-content:flex-start!important;align-items:center;gap:12px;margin:6px 0!important;padding:12px!important;border:1.5px solid var(--line);border-radius:12px;background:var(--card);cursor:pointer;font-size:16px;line-height:1.3;color:var(--text)}'+
'.lnq label:has(input:checked){border-color:#c8102e;background:#fff4f5;font-weight:700}'+
'.lnq input[type=radio]{-webkit-appearance:radio!important;appearance:auto!important;width:22px!important;height:22px!important;min-height:0!important;margin:0!important;padding:0!important;flex:none;accent-color:#c8102e;border:0!important;box-shadow:none!important;background:none!important}'+
'.lnq.ok{border-color:var(--ok);background:var(--okbg)}.lnq.no{border-color:var(--bad);background:var(--badbg)}'+
'.lnpass{color:var(--ok);font-weight:700;margin:8px 0}.lnfail{color:var(--bad);font-weight:700;margin:8px 0}'+
'.lnteam div{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);font-size:14px}.lnteam .ok{color:var(--ok)}.lnteam .no{color:var(--bad)}'+
'.lnasgme{border:1.5px solid #c8102e;background:#fff4f5}.lnasgme div{margin-top:4px;font-size:14px}.lnasgme .late,.lnteam .late{color:var(--bad);font-weight:700}'+
'.lnteam div{align-items:center}.lnteam b small{display:block;font-weight:400;color:var(--muted);font-size:12px}.lnrm{flex:none;min-height:0;padding:4px 9px;border-radius:8px;font-size:13px}.lnrm.sure{background:var(--bad);color:#fff}'+
'.lnpick{margin-top:10px;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}.lnplist{max-height:320px;overflow:auto;border:1px solid var(--line);border-radius:10px;background:var(--card)}'+
'.lnpp{flex-direction:row!important;align-items:center;gap:10px!important;padding:9px 10px;border-bottom:1px solid var(--line);color:var(--text)!important;font-size:15px!important}.lnpp input{-webkit-appearance:checkbox!important;appearance:auto!important;width:20px!important;height:20px!important;min-height:0!important;padding:0!important;margin:0!important;flex:none}.lnpp small{color:var(--muted)}.lnpp .lnhas{color:var(--ok)}'+
'.lnall{margin-top:12px}.lnall summary{cursor:pointer;font-weight:700;color:var(--muted)}'+
'.lntbl{width:100%;border-collapse:collapse;font-size:14px;margin:4px 0}.lntbl th,.lntbl td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}.lntbl th{background:var(--nabg)}'+
'.lnpts li:has(.lntbl){list-style:none;margin-left:-20px}'+
'.lnevl{display:block;margin:4px 0 10px;background:#fff4f5;border:1.5px solid #f3c6cf;color:#8a0f25;border-radius:10px;padding:8px 12px;font-weight:700;cursor:pointer}';
document.head.appendChild(st);
/* the app may open straight on Learn (#learn) before this file loaded */
if($('v_ln')&&!$('v_ln').hidden)window.lnShow();

/* ===== Profile pictures (Dec 30 2026): send one; it shows after the admin approves it. window.picOf(name) -> image or '' ===== */
var PIC={pics:null,mine:null,busy:false,at:0,byName:{}};
function picNK(n){return String(n||'').toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim()}
function picLoad(force){if(PIC.busy||(!force&&PIC.pics&&Date.now()-PIC.at<300000))return Promise.resolve();if(!(window.L&&L.me))return Promise.resolve();PIC.busy=true;
  return tpCall({op:'pics'}).then(function(r){PIC.busy=false;PIC.pics=r.pics||{};PIC.mine=r.mine;PIC.nq=r.nq||0;PIC.at=Date.now();PIC.byName={};Object.keys(PIC.pics).forEach(function(u){var e=PIC.pics[u];PIC.byName[picNK(e.n)]=e.img;var w=picNK(e.n).split(' ');if(w.length>2)PIC.byName[w[0]+' '+w[w.length-1]]=e.img});
    try{document.dispatchEvent(new CustomEvent('tt-pics'))}catch(e){}},function(){PIC.busy=false})}
window.picLoad=picLoad;
window.picOf=function(n){if(!PIC.pics){picLoad();return''}var k=picNK(n);if(PIC.byName[k])return PIC.byName[k];var w=k.split(' ');return w.length>1?(PIC.byName[w[0]+' '+w[w.length-1]]||''):''};
window.picNq=function(){return PIC.nq||0};
function myPic(){var me=window.L&&L.me;if(!me||!PIC.pics)return'';return PIC.pics[me.id]?PIC.pics[me.id].img:''}
function picCard(){if(!PIC.pics){picLoad().then(function(){if(LN.or)render()});return''}var cur=myPic(),pend=PIC.mine;
  return'<div class="card lnpic"><h3>Profile picture</h3><div class="lnpicrow"><span class="lnpicav">'+(pend?'<img src="'+pend.img+'" alt="Your new picture, waiting for approval">':cur?'<img src="'+cur+'" alt="Your profile picture">':'<span>'+H(String((L.me&&L.me.name)||'?').split(/\s+/).map(function(w){return w[0]||''}).slice(0,2).join(''))+'</span>')+'</span>'+
    '<div><p class="small" style="margin:0 0 8px">'+(pend?'Waiting for approval. It shows once the admin approves it.':cur?'This is on your profile, schedule and setups.':'Add a clear photo of your face. It shows after the admin approves it.')+'</p>'+
    '<label class="lnpicbtn">'+(cur||pend?'Choose a new picture':'Add a picture')+'<input type="file" accept="image/*" id="ln_pic" hidden></label>'+(cur||pend?' <button type="button" class="lnpicx" id="ln_picx">Remove</button>':'')+'</div></div></div>'}
function picShrink(file){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=rej;fr.onload=function(){var im=new Image();im.onerror=function(){rej(new Error('That file is not a picture.'))};im.onload=function(){var S=192,c=document.createElement('canvas');c.width=S;c.height=S;var x=c.getContext('2d'),m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);res(c.toDataURL('image/jpeg',0.82))};im.src=fr.result};fr.readAsDataURL(file)})}
function wirePic(box,redraw){var f=box.querySelector('#ln_pic');if(f)f.onchange=function(){var file=f.files&&f.files[0];if(!file)return;toast('Sending your picture…');
    picShrink(file).then(function(img){return tpCall({op:'picset',img:img}).then(function(){PIC.mine={pend:true,img:img,at:Date.now()};toast('Sent. It shows after the admin approves it.');redraw()})}).catch(function(e){toast(e.message||'That picture did not work.')})};
  var x=box.querySelector('#ln_picx');if(x)x.onclick=function(){if(!confirm('Remove your profile picture?'))return;tpCall({op:'picdel'}).then(function(){var me=L.me&&L.me.id;if(PIC.pics&&me)delete PIC.pics[me];PIC.mine=null;picLoad(true);toast('Removed.');redraw()},function(e){toast(e.message)})}}
window.ttPicCard=picCard;window.ttWirePic=wirePic;
/* admin: approve or reject pictures (level 4 only) */
window.picReview=function(el){if(!el)return;if(!(window.LV&&LV()===4)){el.innerHTML='';return}el.innerHTML='<p class="small">Loading…</p>';
  tpCall({op:'picq'}).then(function(r){var q=r.q||[];if(!q.length){el.innerHTML='<p class="small">No pictures waiting.</p>';return}
    el.innerHTML='<div class="lnpicq">'+q.map(function(e){return'<div class="lnpicqi"><img src="'+e.img+'" alt="Picture from '+H(e.n)+'"><b>'+H(e.n)+'</b><small>'+(e.had?'Replaces their current picture':'New')+'</small><div class="row"><button type="button" class="primary" data-pok="'+H(e.id)+'">Approve</button><button type="button" data-pno="'+H(e.id)+'">Reject</button></div></div>'}).join('')+'</div>';
    el.querySelectorAll('[data-pok],[data-pno]').forEach(function(b){b.onclick=function(){var ok=!!b.dataset.pok,id=b.dataset.pok||b.dataset.pno;b.disabled=true;tpCall({op:'picok',id:id,ok:ok}).then(function(r2){PIC.nq=r2.n;toast(ok?'Approved.':'Rejected.');picLoad(true);window.picReview(el)},function(e2){b.disabled=false;toast(e2.message)})}})},function(e){el.innerHTML='<p class="small">'+H(e.message)+'</p>'})};
document.addEventListener('tt-signin',function(){picLoad(true)});setTimeout(function(){picLoad()},1500);
})();
