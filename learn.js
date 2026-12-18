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
  call({op:'list'}).then(function(r){LN.busy=false;LN.d=r;render()},function(e){LN.busy=false;LN.err=e.message;render()})}
function fmt(t){var d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+'/'+String(d.getFullYear()).slice(2)}
function best(list,m){var a=list.filter(function(x){return x.m===m});if(!a.length)return null;var p=a.filter(function(x){return x.pass})[0];return p||a[0]}
function mod(id){return LN.d&&LN.d.mods.filter(function(m){return m.id===id})[0]}
window.lnShow=function(){if(!LN.d&&!LN.busy)load();else render()};
window.lnBack=function(){if(LN.team||LN.cur){LN.team=false;LN.cur=null;LN.res=null;render();scrollTo(0,0);return true}return false};
window.lnOpen=function(id){LN.cur=id;LN.team=false;LN.res=null;LN.ans={};location.hash='learn';if(window.go)go('learn')};

function render(){var box=$('v_ln');if(!box||box.hidden)return;
  if(LN.busy&&!LN.d){box.innerHTML='<div class="card"><p class="empty">Loading…</p></div>';return}
  if(LN.err&&!LN.d){box.innerHTML='<div class="card"><p class="small" style="color:var(--bad)">'+H(LN.err)+'</p><button id="ln_retry">Try again</button></div>';$('ln_retry').onclick=load;return}
  if(!LN.d)return;
  if(LN.team)return renderTeam(box);
  var m=LN.cur&&mod(LN.cur);if(m)return renderMod(box,m);
  var h='<div class="card"><h3>Learn</h3><p class="small" style="margin:0">Training modules that match our evaluations. Pathway videos and pages open right in each lesson on a computer. On iPhone and iPad they open in the Pathway app.</p></div>';
  LN.d.mods.forEach(function(m){var b=best(LN.d.mine||[],m.id);
    h+='<button type="button" class="lnmod" data-m="'+H(m.id)+'"><span class="lnic">📘</span><span class="lnmt"><b>'+H(m.t)+'</b><small>'+m.lessons.length+' lessons · about '+m.mins+' min · matches the '+H(m.ev.toUpperCase())+' evaluation</small></span>'+
      (b?(b.pass?'<span class="lnst ok">✓ Passed '+fmt(b.at)+'</span>':'<span class="lnst no">'+b.score+'/'+b.of+' · try again</span>'):'<span class="lnst">Start ›</span>')+'</button>'});
  if(LV()>=2)h+='<div class="actions" style="margin-top:12px"><button id="ln_team">📊 Team progress</button></div>';
  box.innerHTML=h;
  box.querySelectorAll('.lnmod').forEach(function(b){b.onclick=function(){LN.cur=b.dataset.m;LN.res=null;LN.ans={};render();scrollTo(0,0)}});
  var t=$('ln_team');if(t)t.onclick=function(){LN.team=true;render();scrollTo(0,0)}}

function renderMod(box,m){var b=best(LN.d.mine||[],m.id),h='<button class="back" type="button" id="ln_back">‹ All modules</button>';
  h+='<div class="card"><h3>'+H(m.t)+'</h3><p class="small" style="margin:0 0 8px">'+H(m.intro)+'</p>'+(b&&b.pass?'<p class="lnpass">✓ You passed on '+fmt(b.at)+' ('+b.score+'/'+b.of+').</p>':'')+'</div>';
  if(m.hasVid){h+='<div class="card"><h4 class="lnh">🎥 '+H(m.vidT)+'</h4><div id="ln_vbox">'+(LN.vurl[m.id]?'<video class="lnvid" controls playsinline preload="metadata" src="'+LN.vurl[m.id]+'"></video>':'<button class="primary" id="ln_vgo">▶ Watch the TigerTown video</button><p class="small" id="ln_vmsg"></p>')+'</div></div>'}
  m.lessons.forEach(function(l,i){
    h+='<div class="card lnles"><h4 class="lnh"><span class="lnn">'+(i+1)+'</span>'+H(l.t)+'</h4><div class="lncodes">'+l.codes.map(function(c){return'<span>'+H(c)+'</span>'}).join('')+'</div><ul class="lnpts">'+l.pts.map(function(p){return'<li>'+p+'</li>'}).join('')+'</ul>'+
      '<div class="lnlinks">'+l.links.map(function(k,j){var key=i+'_'+j;return(IOS?'<div class="lnpw"><a class="lnpwb ext" href="'+H(k.u)+'" target="_blank" rel="noopener">'+(k.v?'🎬 Watch':'📄 Read')+': '+H(k.t)+'</a></div>':'<div class="lnpw"><button type="button" class="lnpwb" data-pw="'+key+'" data-u="'+H(k.u)+'">'+(k.v?'🎬 Watch':'📄 Read')+': '+H(k.t)+'</button><div class="lnfr" id="lnfr_'+key+'" hidden></div></div>')}).join('')+'</div></div>'});
  h+='<div class="card" id="ln_quiz"><h3>Check: '+m.quiz.length+' questions</h3><p class="small" style="margin:0 0 8px">Get '+m.pass+' of '+m.quiz.length+' right to pass.</p>';
  m.quiz.forEach(function(q,i){var r=LN.res&&LN.res.right?LN.res.right[i]:null;
    h+='<fieldset class="lnq'+(r===true?' ok':r===false?' no':'')+'"><legend>'+(i+1)+'. '+H(q.q)+(r===true?' ✓':r===false?' ✗':'')+'</legend>'+q.a.map(function(a,j){return'<label><input type="radio" name="lnq'+i+'" value="'+j+'"'+(LN.ans[i]===j?' checked':'')+'> '+H(a)+'</label>'}).join('')+'</fieldset>'});
  if(LN.res)h+='<p class="'+(LN.res.pass?'lnpass':'lnfail')+'">'+(LN.res.pass?'✓ Passed! ':'Not yet. ')+LN.res.score+' of '+LN.res.of+' right.'+(LN.res.pass?'':' Read the lessons again, fix the ✗ answers, then send again.')+'</p>';
  h+='<div class="actions"><button class="primary" id="ln_send"'+(LN.sending?' disabled':'')+'>'+(LN.sending?'Checking…':LN.res?'Send again':'Send my answers')+'</button></div><p class="small" id="ln_qmsg" style="color:var(--bad)"></p></div>';
  box.innerHTML=h;
  $('ln_back').onclick=function(){window.lnBack()};
  var vg=$('ln_vgo');if(vg)vg.onclick=function(){video(m)};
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
      renderKeep(box,m);var q=$('ln_quiz');if(q)q.scrollIntoView({block:'end'})},function(e){LN.sending=false;renderKeep(box,m);var x=$('ln_qmsg');if(x)x.textContent=e.message})}}
function renderKeep(box,m){var y=window.scrollY;renderMod(box,m);window.scrollTo(0,y)}

function video(m){if(LN.vbusy)return;LN.vbusy=m.id;var msg=$('ln_vmsg'),btn=$('ln_vgo'),parts=[];if(btn)btn.disabled=true;
  function step(i){if(msg)msg.textContent='Loading the video… '+(i?Math.round(100*i/parts.n)+'%':'');
    call({op:'vid',m:m.id,i:i}).then(function(r){parts.n=r.n;var s=atob(r.data),u=new Uint8Array(s.length);for(var k=0;k<s.length;k++)u[k]=s.charCodeAt(k);parts.push(u);
      if(i+1<r.n){step(i+1);return}
      LN.vbusy='';LN.vurl[m.id]=URL.createObjectURL(new Blob(parts,{type:r.mime||'video/mp4'}));
      var vb=$('ln_vbox');if(vb){vb.innerHTML='<video class="lnvid" controls playsinline autoplay src="'+LN.vurl[m.id]+'"></video>'}},
    function(e){LN.vbusy='';if(btn)btn.disabled=false;if(msg)msg.textContent=e.message+' Tap to try again.'})}
  step(0)}

function renderTeam(box){var all=LN.d.all||[],h='<button class="back" type="button" id="ln_back">‹ All modules</button>';
  LN.d.mods.forEach(function(m){var by={};all.filter(function(x){return x.m===m.id}).forEach(function(x){var k=x.uid||x.name,o=by[k]||(by[k]={name:x.name,n:0,pass:null,last:x});o.n++;if(x.pass&&(!o.pass||x.at<o.pass.at))o.pass=x;if(x.at>o.last.at)o.last=x});
    var rows=Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return (a.pass?1:0)-(b.pass?1:0)||a.name.localeCompare(b.name)});
    var np=rows.filter(function(r){return r.pass}).length;
    h+='<div class="card"><h3>'+H(m.t)+'</h3><p class="small" style="margin:0 0 8px">'+np+' passed · '+(rows.length-np)+' tried, not passed yet</p>'+
      (rows.length?'<div class="lnteam">'+rows.map(function(r){return'<div><b>'+H(r.name)+'</b><span class="'+(r.pass?'ok':'no')+'">'+(r.pass?'✓ Passed '+fmt(r.pass.at)+' ('+r.pass.score+'/'+r.pass.of+')':'Best '+r.last.score+'/'+r.last.of+' · '+r.n+' tr'+(r.n>1?'ies':'y'))+'</span></div>'}).join('')+'</div>':'<p class="empty">Nobody has taken it yet.</p>')+'</div>'});
  box.innerHTML=h;$('ln_back').onclick=function(){window.lnBack()}}

/* link on the IPOS evaluation sheet */
function evLink(){var t=$('evtitle');if(!t||LV()<1)return;var s=window.sh,l=$('ln_evlink');
  if(s&&s.type==='ipos'){if(!l){l=document.createElement('button');l.type='button';l.id='ln_evlink';l.className='lnevl';l.textContent='📘 IPOS training module';l.onclick=function(){window.lnOpen('ipos')};t.parentNode.insertBefore(l,t.nextSibling)}l.hidden=false}else if(l)l.hidden=true}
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
'.lnvid{width:100%;max-height:70vh;border-radius:12px;background:#000}'+
'.lnq{border:1px solid var(--line);border-radius:12px;margin:0 0 10px;padding:8px 12px}.lnq legend{font-weight:700;padding:0 4px}.lnq label{display:flex;gap:8px;align-items:flex-start;padding:6px 0;font-weight:400}'+
'.lnq.ok{border-color:var(--ok);background:var(--okbg)}.lnq.no{border-color:var(--bad);background:var(--badbg)}'+
'.lnpass{color:var(--ok);font-weight:700;margin:8px 0}.lnfail{color:var(--bad);font-weight:700;margin:8px 0}'+
'.lnteam div{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid var(--line);font-size:14px}.lnteam .ok{color:var(--ok)}.lnteam .no{color:var(--bad)}'+
'.lnevl{display:block;margin:4px 0 10px;background:#fff4f5;border:1.5px solid #f3c6cf;color:#8a0f25;border-radius:10px;padding:8px 12px;font-weight:700;cursor:pointer}';
document.head.appendChild(st);
})();
