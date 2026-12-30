/* ===== Admin (level 4 only): people, access levels, clock-in numbers, sign-ins =====
   Every action is checked on the server too (Training.gs auAdmin_). */
(function(){
var POS_ORIGIN='https://tmua.cfahome.com';
var A={pos:null,posRes:null,users:null,log:[],sess:{},q:'',lvl:'',busy:false,err:'',arm:'',edit:'',tool:'',locked:false,fails:0,msg:''};
var LVN={1:'Team Member',2:'Manager',3:'Director',4:'Admin',5:'Operator'};
var LVD={1:'Setups they are on (view only)',2:'Everything except Secret Shopper',3:'Everything, including Secret Shopper',4:'Everything + this Admin tab + scheduling',5:'Same as Admin'};
function H(s){return esc(s)}
function call(o){o.tok=L.tok;return authCall(o).then(function(r){if(r&&r.error==='signed_out'){authCheck(r);throw new Error('Signed out.')}if(!r||!r.ok)throw new Error((r&&r.error)==='no_access'?'Only the admin can do this.':(r&&r.error)||'Something went wrong.');
  if(r.users)A.users=r.users;if(r.log)A.log=r.log;return r})}
function load(){if(A.busy)return;A.busy=true;A.err='';render();
  Promise.all([call({op:'users'}),call({op:'sessions'})]).then(function(rs){A.busy=false;A.locked=!!rs[0].locked;A.fails=rs[0].fails||0;A.sess=rs[1].sessions||{};render()},function(e){A.busy=false;A.err=e.message;render()})}
function ago(t){if(!t)return'never';var m=Math.round((Date.now()-t)/60000);if(m<1)return'just now';if(m<60)return m+' min ago';var h=Math.round(m/60);if(h<48)return h+' h ago';return Math.round(h/24)+' days ago'}
window.adShow=function(){if(!window.LV||LV()<4){$('v_ad').innerHTML=A.pos?'<div class="card">Sign in as the admin to finish the POS sync.</div>':'';return}if(A.pos)return doPos();render();if(!A.users)load()};
/* POS sync hand-off: the Sync to Portal bookmark on Manage POS Details opens this page and sends the list. */
if(window.opener&&/#admin/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;try{window.opener.postMessage({tt:'ready'},POS_ORIGIN)}catch(e){}if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(e.origin!==POS_ORIGIN||!e.data||e.data.tt!=='pos'||!Array.isArray(e.data.rows))return;clearInterval(iv);A.pos=e.data.rows;if(typeof view!=='undefined'&&view==='admin')adShow()})}
function doPos(){var rows=A.pos;A.pos=null;var box=$('v_ad');box.innerHTML='<div class="card"><h3>POS sync…</h3><p class="small">Checking '+rows.length+' people from Manage POS Details.</p></div>';
  call({op:'syncpos',rows:rows.map(function(r){return[String(r[0]).slice(0,80),String(r[1]).slice(0,40),String(r[2]).replace(/\D/g,'').slice(0,8)]})}).then(function(r){A.posRes=r;A.tool='pos';render();load()},function(e){A.err='POS sync failed: '+e.message;render()})}
function renderPos(box){var r=A.posRes||{},li=function(a){return a&&a.length?'<ul class="small" style="margin:4px 0 0;padding-left:20px">'+a.map(function(x){return'<li>'+H(typeof x==='string'?x:x.name+(x.group?' ('+x.group+')':''))+'</li>'}).join('')+'</ul>':'<p class="small" style="margin:2px 0 0">None.</p>'};
  var h=back()+'<div class="card"><h3>POS sync</h3><p class="small" style="margin:0 0 8px">'+(r.total||0)+' people on the POS list.</p>'+
    '<b>New hires added ('+(r.added||[]).length+')</b>'+li(r.added)+(r.trAdded?'<p class="small" style="margin:4px 0 0">'+r.trAdded+' new Training profile'+(r.trAdded===1?'':'s')+' made.</p>':'')+
    '<div style="margin-top:12px"><b>New clock-in number ('+(r.reset||[]).length+')</b>'+li(r.reset)+'</div>'+
    '<div style="margin-top:12px"><b>Job changed ('+(r.moved||[]).length+')</b>'+li(r.moved)+'</div>'+
    '<div style="margin-top:12px"><b>Not on the POS list anymore ('+(r.gone||[]).length+')</b>'+li(r.gone)+
    ((r.gone||[]).length?'<div class="actions" style="margin-top:8px"><button id="ap_off" class="'+(A.arm==='off'?'danger':'')+'">'+(A.arm==='off'?'Tap again to turn off '+r.gone.length:'Turn off their access')+'</button></div>':'')+'</div>'+
    ((r.skipped||[]).length?'<p class="small" style="margin-top:10px;color:#a86b00">Skipped (no usable number): '+H(r.skipped.join(', '))+'</p>':'')+'</div>';
  box.innerHTML=h;wireBack();var b=$('ap_off');if(b)b.onclick=function(){if(A.arm!=='off')return arm('off');A.arm='';b.disabled=true;
    call({op:'bulkoff',ids:r.gone.map(function(x){return x.id})}).then(function(x){A.posRes.gone=[];done('Access turned off for '+x.n+' people.')},function(e){b.disabled=false;toast(e.message)})}}
function render(){var box=$('v_ad');if(!box||box.hidden)return;
  if(A.tool==='add')return renderAdd(box);if(A.tool==='import')return renderImport(box);if(A.tool==='log')return renderLog(box);if(A.tool==='pos')return renderPos(box);
  var U=A.users||[],act=U.filter(function(u){return u.active}),by={1:0,2:0,3:0,4:0,5:0};act.forEach(function(u){by[u.lvl]++});
  var on=Object.keys(A.sess).length;
  var h='<div class="trhead"><h2 style="margin:0">Admin</h2><p class="small" style="margin:2px 0 0">Who can sign in, and what they can see.</p></div>';
  if(A.err)h+='<div class="card trerr">'+H(A.err)+' <button id="ad_retry">Try again</button></div>';
  if(A.msg)h+='<div class="card" style="border-left:6px solid var(--ok)">'+H(A.msg)+'</div>';
  if(LV()===4)h+='<div class="card"><h3>Profile pictures to approve</h3><div id="ad_pics"></div></div>';
  h+='<div id="ad_brk"></div><div id="ad_sync"></div>';
  if(A.locked)h+='<div class="card trwarn"><b>Sign-in is paused.</b> Too many wrong clock-in numbers in 15 minutes. <button id="ad_unlock">Clear the pause now</button></div>';
  h+='<div class="kpis trk"><div class="kpi"><div class="v">'+act.length+'</div><div class="l">People with access</div></div><div class="kpi"><div class="v">'+on+'</div><div class="l">Signed in now</div></div><div class="kpi"><div class="v">'+(by[2]+by[3]+by[4])+'</div><div class="l">Leaders</div></div></div>';
  h+='<div class="card"><div class="actions"><button class="primary" id="ad_add">+ Add person</button><button id="ad_imp">Load clock-in report</button><button id="ad_log">Sign-in activity</button><button id="ad_all" class="'+(A.arm==='all'?'danger':'')+'">'+(A.arm==='all'?'Tap again: sign everyone out':'Sign everyone out')+'</button></div>'+
    '<p class="small" style="margin:10px 0 0"><b>Sync new hires:</b> on a computer, open <a href="https://tmua.cfahome.com/pos-details" target="_blank" rel="noopener">Manage POS Details</a> and click your <b>Sync to Portal</b> bookmark (the same one you use on HotSchedules). Then click <b>Send to Portal</b>. Don’t have it? <a href="#" id="ad_bm" draggable="true">Drag this to your bookmarks bar</a>. On a phone: <a href="#" id="ad_bmc">copy the bookmark code</a>.</p>'+
    '<p class="small" style="margin:10px 0 0"><b>Setup iPads:</b> on the FOH or BOH iPad, sign in as yourself, open Admin and tap one button. The iPad then shows only that side’s setups, can make and change them, and stays signed in. You are signed out of that iPad.</p>'+
    '<div class="row" style="margin-top:6px"><label>FOH iPad clock-in number<input id="ad_kn_foh" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label><button id="ad_ks_foh">Save</button>'+
    '<label>BOH iPad clock-in number<input id="ad_kn_boh" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label><button id="ad_ks_boh">Save</button></div>'+
    '<p class="small" style="margin:4px 0 0">With a number set, anyone can sign an iPad in at the sign-in screen with it. It opens only that side’s setups.</p>'+
    '<div class="actions" style="margin-top:6px"><button id="ad_kfoh" class="'+(A.arm==='kfoh'?'danger':'')+'">'+(A.arm==='kfoh'?'Tap again: make this the FOH iPad':'Make this device the FOH iPad')+'</button><button id="ad_kboh" class="'+(A.arm==='kboh'?'danger':'')+'">'+(A.arm==='kboh'?'Tap again: make this the BOH iPad':'Make this device the BOH iPad')+'</button></div>'+
    '<p class="small" style="margin:10px 0 0">Levels: '+[1,2,3,4,5].map(function(l){return'<b>'+LVN[l]+'</b> ('+by[l]+') = '+LVD[l]}).join(' · ')+'. <b>Scheduling</b> (Build, requests, schedule reports) is for the Admin and Operator, plus anyone with the Scheduling box checked.</p></div>';
  h+='<div class="card"><div class="row"><label class="wide">Search<input id="ad_q" value="'+H(A.q)+'" placeholder="Name"></label><label>Level<select id="ad_lv"><option value="">All</option>'+[5,4,3,2,1].map(function(l){return'<option value="'+l+'"'+(A.lvl==l?' selected':'')+'>'+LVN[l]+'</option>'}).join('')+'<option value="off"'+(A.lvl==='off'?' selected':'')+'>Access off</option></select></label></div>';
  if(!A.users)h+='<p class="small">'+(A.busy?'Loading…':'')+'</p>';
  else{var q=A.q.toLowerCase(),list=U.filter(function(u){return(!q||(u.name+' '+u.nick).toLowerCase().indexOf(q)>=0)&&(A.lvl===''||(A.lvl==='off'?!u.active:(u.active&&String(u.lvl)===A.lvl)))}).sort(function(a,b){return b.lvl-a.lvl||a.name.localeCompare(b.name)});
    h+='<p class="small" style="margin:8px 0 0">'+list.length+' shown</p><div>'+list.map(row).join('')+'</div>'}
  h+='</div>';box.innerHTML=h;wire(box);if(window.suRulesCard)suRulesCard($('ad_brk'));if(window.suSyncCard)suSyncCard($('ad_sync'));if(window.picReview)picReview($('ad_pics'))}
function row(u){var me=L.me&&u.id===L.me.id,ed=A.edit===u.id,s=A.sess[u.id]||0;
  return'<div class="adrow'+(u.active?'':' adoff')+'"><div class="adname"><b>'+H(u.name)+'</b>'+(u.nick?' <span class="small">('+H(u.nick)+')</span>':'')+(me?' <span class="adlvl">you</span>':'')+
    '<small>'+H(u.group||'—')+' · last sign-in '+H(ago(u.last))+(s?' · signed in on '+s+' device'+(s>1?'s':''):'')+(u.active?'':' · <b>access off</b>')+'</small></div>'+
    '<select data-lvl="'+H(u.id)+'"'+(me?' disabled':'')+'>'+[1,2,3,4,5].map(function(l){return'<option value="'+l+'"'+(u.lvl===l?' selected':'')+'>'+LVN[l]+'</option>'}).join('')+'</select>'+(u.ks?'':'<label class="adsch" title="Can build schedules"><input type="checkbox" data-sch="'+H(u.id)+'"'+(u.lvl>=4||u.sch?' checked':'')+(u.lvl>=4?' disabled':'')+'> Scheduling</label>')+
    '<div class="adacts">'+(ed?'<input data-num="'+H(u.id)+'" type="password" inputmode="numeric" maxlength="8" placeholder="New clock-in number" style="width:190px;min-height:34px"><button data-numsave="'+H(u.id)+'" class="primary">Save number</button><button data-numx="1">Cancel</button>':
      '<button data-numed="'+H(u.id)+'">Change clock-in number</button>'+(me?'':'<button data-act="'+H(u.id)+'">'+(u.active?'Turn access off':'Turn access on')+'</button>')+(s&&!me?'<button data-so="'+H(u.id)+'">Sign out</button>':'')+
      (me?'':'<button data-rm="'+H(u.id)+'" class="'+(A.arm==='rm'+u.id?'danger':'')+'">'+(A.arm==='rm'+u.id?'Tap again to remove':'Remove')+'</button>'))+'</div></div>'}
function arm(k){A.arm=k;render();setTimeout(function(){if(A.arm===k){A.arm='';render()}},4000)}
function done(m){A.msg=m;toast(m);render();setTimeout(function(){if(A.msg===m){A.msg='';render()}},6000)}
function wire(box){var on=function(id,f){var e=$(id);if(e)e.onclick=f};
  var bmc="javascript:(function(){var s=document.createElement('script');s.src='https://cfa-tigertown.github.io/hs-sync.js?'+Date.now();document.body.appendChild(s)})()";
  var ab=$('ad_bm');if(ab){ab.href=bmc;ab.onclick=function(e){e.preventDefault();toast('Drag this link to your bookmarks bar.')}}
  on('ad_bmc',function(e){e.preventDefault();(navigator.clipboard?navigator.clipboard.writeText(bmc):Promise.reject()).then(function(){toast('Copied. Edit a bookmark and paste it as the address.')},function(){window.prompt('Copy this bookmark code:',bmc)})});
  ['foh','boh'].forEach(function(sd){on('ad_ks_'+sd,function(){var n=($('ad_kn_'+sd).value||'').replace(/\D/g,'');if(n.length<4){toast('Enter 4 to 8 digits.');return}
    call({op:'kiosknum',side:sd,num:n}).then(function(r){$('ad_kn_'+sd).value='';done(r.msg||'Saved.')},function(e){A.err=e.message;render()})})});
  ['foh','boh'].forEach(function(sd){on('ad_k'+sd,function(){if(A.arm!=='k'+sd){arm('k'+sd);return}A.arm='';
    call({op:'kiosk',side:sd}).then(function(r){signIn(r.me,r.tok,'');location.hash='#setups';location.reload()},function(e){A.err=e.message;render()})})});
  on('ad_retry',load);on('ad_add',function(){A.tool='add';render()});on('ad_imp',function(){A.tool='import';render()});on('ad_log',function(){A.tool='log';render()});
  on('ad_unlock',function(){call({op:'unlock'}).then(function(){A.locked=false;done('Sign-in pause cleared.')},function(e){toast(e.message)})});
  on('ad_all',function(){if(A.arm!=='all')return arm('all');A.arm='';call({op:'signout',id:'*'}).then(function(r){A.sess={};done('Signed out everyone else ('+r.n+' sessions). They sign in again with their clock-in number.');load()},function(e){toast(e.message)})});
  var qi=$('ad_q');if(qi)qi.oninput=function(){A.q=this.value;var p=this.selectionStart;render();var n=$('ad_q');n.focus();try{n.setSelectionRange(p,p)}catch(e){}};
  var lv=$('ad_lv');if(lv)lv.onchange=function(){A.lvl=this.value;render()};
  box.querySelectorAll('[data-sch]').forEach(function(c){c.onchange=function(){var id=c.dataset.sch,u=find(id),on=c.checked;call({op:'user',user:{id:id,sch:on}}).then(function(){done(u.name+(on?' can now build schedules.':' can no longer build schedules.')+' It applies the next time their app opens.')},function(e){toast(e.message);render()})}});
  box.querySelectorAll('[data-lvl]').forEach(function(s){s.onchange=function(){var id=s.dataset.lvl,l=+s.value,u=find(id);call({op:'user',user:{id:id,lvl:l}}).then(function(){done(u.name+' is now '+LVN[l]+'. It applies the next time their app opens.')},function(e){toast(e.message);render()})}});
  box.querySelectorAll('[data-numed]').forEach(function(b){b.onclick=function(){A.edit=b.dataset.numed;render();var i=box.querySelector('[data-num]');if(i)i.focus()}});
  box.querySelectorAll('[data-numx]').forEach(function(b){b.onclick=function(){A.edit='';render()}});
  box.querySelectorAll('[data-numsave]').forEach(function(b){b.onclick=function(){var id=b.dataset.numsave,v=box.querySelector('[data-num]').value.replace(/\D/g,''),u=find(id);if(v.length<4){toast('4 to 8 digits.');return}
    b.disabled=true;call({op:'user',user:{id:id,num:v}}).then(function(){A.edit='';done('New clock-in number saved for '+u.name+'. Their other devices were signed out.')},function(e){b.disabled=false;toast(e.message)})}});
  box.querySelectorAll('[data-act]').forEach(function(b){b.onclick=function(){var u=find(b.dataset.act);call({op:'user',user:{id:u.id,active:!u.active}}).then(function(){done(u.name+(u.active?': access on.':': access off. They were signed out.'))},function(e){toast(e.message)})}});
  box.querySelectorAll('[data-so]').forEach(function(b){b.onclick=function(){var u=find(b.dataset.so);call({op:'signout',id:u.id}).then(function(){delete A.sess[u.id];done(u.name+' was signed out.')},function(e){toast(e.message)})}});
  box.querySelectorAll('[data-rm]').forEach(function(b){b.onclick=function(){var id=b.dataset.rm,u=find(id);if(A.arm!=='rm'+id)return arm('rm'+id);A.arm='';call({op:'remove',id:id}).then(function(){done(u.name+' was removed.')},function(e){toast(e.message)})}})}
function find(id){return(A.users||[]).filter(function(u){return u.id===id})[0]||{}}
function back(){return'<div class="trsecthead"><span></span><button class="back" id="ad_back">‹ Admin</button></div>'}
function wireBack(){$('ad_back').onclick=function(){A.tool='';render()}}
function renderAdd(box){box.innerHTML=back()+'<div class="card"><h3>Add person</h3><label>Full name<input id="aa_n" placeholder="First Last"></label><div class="row"><label>Job<select id="aa_g"><option>Cashier</option><option>Team Member</option><option>Team Leader</option><option>Manager</option></select></label><label>Level<select id="aa_l">'+[1,2,3].map(function(l){return'<option value="'+l+'">'+LVN[l]+'</option>'}).join('')+'</select></label></div>'+
  '<label>Clock-in number<input id="aa_num" type="password" inputmode="numeric" maxlength="8"></label><p class="small" id="aa_err" style="color:var(--bad)"></p><div class="actions"><button class="primary" id="aa_go">Add</button></div></div>';wireBack();
  $('aa_g').onchange=function(){$('aa_l').value=/Manager|Leader/.test(this.value)?'2':'1'};
  $('aa_go').onclick=function(){var b=this,n=$('aa_n').value.trim(),num=$('aa_num').value.replace(/\D/g,'');if(!n||num.length<4){$('aa_err').textContent='Enter the name and a 4 to 8 digit clock-in number.';return}
    b.disabled=true;call({op:'user',user:{name:n,group:$('aa_g').value,num:num,lvl:+$('aa_l').value}}).then(function(){A.tool='';done(n+' can sign in now.')},function(e){b.disabled=false;$('aa_err').textContent=e.message})}}
/* Paste the text of the clock-in PIN report from Team Member User Administration (POS > Manage POS Details > Export PDF) (Full Name, Employee Group, Clock-In PIN). New people are added; existing people get their number and job updated. */
function parse(t){var out=[];String(t).split(/\r?\n/).forEach(function(l){var m=l.match(/^\s*(.+?)\s+(Team Leader|Manager|Cashier|Team Member)\s+(\d{4,8})\s*$/);if(m)out.push([m[1].trim(),m[2],m[3]])});return out}
function renderImport(box){box.innerHTML=back()+'<div class="card"><h3>Load clock-in report</h3><p class="small" style="margin:0 0 8px"><b>Faster:</b> on a computer, open Team Member User Administration → POS → <b>Manage POS Details</b> and click your <b>Sync to Portal</b> bookmark. It reads every page and adds new hires.</p><p class="small" style="margin:0 0 8px">Or: in Team Member User Administration → POS → Manage POS Details, tap <b>Export PDF</b>. Open the PDF, select all the text, copy it, and paste it here. New people are added as Team Member or Manager (by job). Existing people get their new number. Nobody is removed.</p>'+
  '<textarea id="ai_t" rows="8" placeholder="Waters, Levi   Manager   123456"></textarea><p class="small" id="ai_p"></p><div class="actions"><button class="primary" id="ai_go" disabled>Load</button></div></div>';wireBack();
  var rows=[];$('ai_t').oninput=function(){rows=parse(this.value);$('ai_p').textContent=rows.length?rows.length+' people found.':'No rows found yet.';$('ai_go').disabled=!rows.length};
  $('ai_go').onclick=function(){var b=this;b.disabled=true;call({op:'import',rows:rows}).then(function(r){A.tool='';done('Clock-in report: '+r.added+' added, '+r.updated+' updated'+(r.skipped.length?', skipped: '+r.skipped.join('; '):'')+'.')},function(e){b.disabled=false;toast(e.message)})}}
function renderLog(box){var h=back()+'<div class="card"><h3>Sign-in activity</h3>'+(A.fails?'<p class="small">Wrong clock-in numbers in the last 15 minutes: <b>'+A.fails+'</b></p>':'')+'<div class="trlog">'+
  (A.log.length?A.log.map(function(x){return'<div><b>'+H(x.by)+'</b> · '+H(x.m)+'<br><span class="small">'+H(new Date(x.t).toLocaleString([], {month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'}))+'</span></div>'}).join(''):'<p class="small">Nothing yet.</p>')+'</div></div>';box.innerHTML=h;wireBack()}
if(typeof view!=='undefined'&&view==='admin')setTimeout(function(){adShow()},0);
})();
