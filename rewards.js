/* ===== Moo Bucks: recognition and reward store =====
   Everyone signed in (not the setup iPads): balance, store, my rewards, recognition received.
   Leaders (lvl 2+): send Moo Bucks with a note, deliver rewards, gift a reward, history.
   Directors and admin (lvl 3+): store items and who delivers rewards. Balances live on the server. */
(function(){
var MB={d:null,busy:false,err:'',view:'home',sure:'',hist:{who:'',from:'',to:'',item:''},send:{uid:'',amt:0,q:''},gift:{uid:'',item:'',q:''},edit:null};
var COIN='<span class="mbc" aria-hidden="true">'+IC('coin')+'</span>';
function H(s){return esc(s)}
function call(t){return api('POST',{rw:t}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)==='no_access'?'Sign in to use Moo Bucks.':((r&&r.error)||'Something went wrong.'));return r})}
function load(quiet){if(MB.busy)return;MB.busy=true;MB.err='';if(!quiet)render();call({op:'get'}).then(function(r){MB.busy=false;MB.d=r;render();badge()},function(e){MB.busy=false;MB.err=e.message;render()})}
function fmt(t){var d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+'/'+d.getFullYear()}
function ymd(t){var d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function ini(n){return String(n||'?').trim().split(/\s+/).map(function(w){return w.charAt(0)}).slice(0,2).join('').toUpperCase()}
function av(n){var h=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;var c=['#e2513c','#2f7fbf','#1f7a4d','#c8102e','#7a4fb5','#d88a00','#16838c'][h%7];return'<span class="mbav" style="background:'+c+'">'+H(ini(n))+'</span>'}
function lead(){return MB.d&&MB.d.lead}
function img(it){return it&&it.img?'<img src="'+H(it.img)+'" alt="">':'<span class="mbnoimg">'+IC('gift')+'</span>'}
function itemById(id){return (MB.d.cat||[]).filter(function(c){return c.id===id})[0]}
function sure(key,btn,label){if(MB.sure!==key){MB.sure=key;btn.textContent=label||'Tap again to confirm';btn.classList.add('sure');setTimeout(function(){if(MB.sure===key){MB.sure='';render()}},3500);return false}MB.sure='';return true}
function badge(){var t=$('t_mb');if(!t)return;var L=lead(),n=L?L.red.filter(function(r){return r.status==='pending'}).length:0;t.innerHTML='Moo Bucks'+(n?' <span class="mbbadge">'+n+'</span>':'')}
window.mbShow=function(){if(!MB.d&&!MB.busy)load();else{render();load(true)}};
window.mbBack=function(){if(MB.view!=='home'){MB.view='home';render();scrollTo(0,0);return true}return false};
function go(v){MB.view=v;MB.sure='';render();scrollTo(0,0)}

function render(){var box=$('v_mb');if(!box||box.hidden)return;
  if(MB.busy&&!MB.d){box.innerHTML='<div class="card"><p class="empty">Loading…</p></div>';return}
  if(MB.err&&!MB.d){box.innerHTML='<div class="card"><p class="small" style="color:var(--bad)">'+H(MB.err)+'</p><button id="mb_retry">Try again</button></div>';$('mb_retry').onclick=function(){load()};return}
  if(!MB.d)return;
  var f={home:home,send:send,rewards:rewards,hist:hist,gift:gift,settings:settings,item:itemEdit}[MB.view]||home;f(box)}

/* ---- home: balance, store, my rewards, recognition ---- */
function home(box){var d=MB.d,me=d.me,L=lead(),h='';
  h+='<div class="card mbbal"><div class="mbbig">'+COIN+'<b>'+me.bal+'</b></div><div>Moo Bucks</div><p class="small">Earn them when a leader recognizes you'+(d.learnBonus?' and when you pass a Learn module (+'+d.learnBonus+')':'')+'. Spend them in the store.</p></div>';
  if(L){var pend=L.red.filter(function(r){return r.status==='pending'}).length;
    h+='<div class="mbacts"><button data-go="send"><span>'+IC('star')+'</span>Recognize</button><button data-go="rewards"><span>'+IC('gift')+'</span>Rewards'+(pend?' <i class="mbbadge">'+pend+'</i>':'')+'</button><button data-go="hist"><span>'+IC('history')+'</span>History</button>'+(L.lvl>=3?'<button data-go="settings"><span>'+IC('settings')+'</span>Store settings</button>':'')+'</div>'}
  h+='<div class="card"><h3>Reward store</h3>'+(d.cat.length?'<div class="mbgrid">'+d.cat.map(function(c){var can=me.bal>=c.cost;return'<div class="mbitem">'+img(c)+'<b>'+H(c.name)+'</b><span class="mbcost">'+c.cost+' '+COIN+'</span><button class="'+(can?'primary':'')+'" data-buy="'+H(c.id)+'"'+(can?'':' disabled')+'>'+(can?'Redeem':'Need '+(c.cost-me.bal)+' more')+'</button></div>'}).join('')+'</div>':'<p class="empty">The store is empty.</p>')+'</div>';
  var mr=me.red||[];if(mr.length)h+='<div class="card"><h3>My rewards</h3>'+mr.map(function(r){return'<div class="mbrow"><div><b>'+H(r.item)+'</b><small>'+fmt(r.at)+(r.gift?' · gift from '+H(r.by||'a leader'):'')+'</small></div>'+st(r)+'</div>'}).join('')+'</div>';
  var tx=(me.tx||[]).filter(function(x){return x.amt>0});
  h+='<div class="card"><h3>Recognition</h3>'+(tx.length?tx.map(function(x){return'<div class="mbrec"><div class="mbamt">+'+x.amt+' '+COIN+'</div><div><b>'+H(x.kind==='learn'?'Learn bonus':x.kind==='refund'?'Refund':'From '+(x.by||'a leader'))+'</b><small>'+fmt(x.at)+'</small>'+(x.note?'<p>'+H(x.note)+'</p>':'')+'</div></div>'}).join(''):'<p class="empty">No Moo Bucks yet. Keep serving with excellence!</p>')+'</div>';
  box.innerHTML=h;
  box.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.dataset.go)}});
  box.querySelectorAll('[data-buy]').forEach(function(b){b.onclick=function(){var it=itemById(b.dataset.buy);if(!sure('buy'+it.id,b,'Spend '+it.cost+'? Tap again'))return;b.disabled=true;b.textContent='Redeeming…';
    call({op:'redeem',itemId:it.id}).then(function(){toast('Redeemed! A leader will get '+it.name+' to you.');load(true)},function(e){toast(e.message);render()})}})}
function st(r){return'<span class="mbst '+r.status+'">'+(r.status==='pending'?'Pending delivery':r.status==='delivered'?'Delivered '+(r.dAt?(new Date(r.dAt).getMonth()+1)+'/'+new Date(r.dAt).getDate():''):'Cancelled')+'</span>'}
function back(){return'<button class="back" type="button" id="mb_back">‹ Moo Bucks</button>'}
function bindBack(){var b=$('mb_back');if(b)b.onclick=function(){go('home')}}
function picker(id,sel,q){var P=(lead().people||[]).filter(function(p){return p.id!==MB.d.me.id||id==='gift'}).filter(function(p){return !q||p.name.toLowerCase().indexOf(q.toLowerCase())>=0});
  return'<input type="search" id="'+id+'_q" placeholder="Find a team member" value="'+H(q||'')+'"><div class="mbpick">'+P.slice(0,60).map(function(p){return'<button type="button" class="mbper'+(p.id===sel?' on':'')+'" data-pick="'+H(p.id)+'">'+av(p.name)+'<span>'+H(p.name)+'</span><small>'+p.bal+' '+COIN+'</small></button>'}).join('')+(P.length?'':'<p class="empty">No match.</p>')+'</div>'}

/* ---- send recognition ---- */
function send(box){var S=MB.send,h=back()+'<div class="card"><h3>Recognition</h3><label class="mblbl">Team member <i>*</i></label>'+picker('mbs',S.uid,S.q)+
  '<label class="mblbl">How many Moo Bucks? <i>*</i></label><div class="mbamts">'+MB.d.amounts.map(function(a){return'<button type="button" data-amt="'+a+'" class="'+(S.amt===a?'on':'')+'">'+a+' '+COIN+'</button>'}).join('')+'</div>'+
  '<label class="mblbl">Share an encouraging note <i>*</i><textarea id="mbs_note" rows="4" maxlength="500" placeholder="What did they do great?">'+H(S.note||'')+'</textarea></label>'+
  '<div class="actions"><button class="primary" id="mbs_go">Send</button></div><p class="small" id="mbs_msg" style="color:var(--bad)"></p></div>';
  box.innerHTML=h;bindBack();
  var q=$('mbs_q');q.oninput=function(){S.q=q.value;S.note=$('mbs_note').value;var p=q.selectionStart;render();var n=$('mbs_q');n.focus();n.setSelectionRange(p,p)};
  box.querySelectorAll('[data-pick]').forEach(function(b){b.onclick=function(){S.uid=b.dataset.pick;S.note=$('mbs_note').value;render()}});
  box.querySelectorAll('[data-amt]').forEach(function(b){b.onclick=function(){S.amt=+b.dataset.amt;S.note=$('mbs_note').value;render()}});
  $('mbs_go').onclick=function(){var note=$('mbs_note').value.trim(),m=$('mbs_msg'),btn=this;S.note=note;
    if(!S.uid){m.textContent='Pick a team member.';return}if(!S.amt){m.textContent='Pick how many Moo Bucks.';return}if(note.length<3){m.textContent='Write an encouraging note.';return}
    btn.disabled=true;btn.textContent='Sending…';var who=(lead().people.filter(function(p){return p.id===S.uid})[0]||{}).name;
    call({op:'send',uid:S.uid,amt:S.amt,note:note}).then(function(){toast('Sent '+S.amt+' Moo Bucks to '+who+'.');MB.send={uid:'',amt:0,q:''};MB.view='home';load(true);render()},function(e){btn.disabled=false;btn.textContent='Send';m.textContent=e.message})}}

/* ---- rewards: pending delivery ---- */
function rewards(box){var L=lead(),P=L.red.filter(function(r){return r.status==='pending'}),h=back();
  var rs=(L.resp||[]).map(function(id){return(L.people.filter(function(p){return p.id===id})[0]||{}).name}).filter(Boolean);
  h+='<div class="card"><div class="mbpend">'+IC('gift')+' Pending delivery <b>'+P.length+'</b></div>'+(rs.length?'<p class="small">Responsible: '+H(rs.join(', '))+'</p>':'')+'<div class="actions"><button data-go="gift">＋ Gift reward</button><button data-go="hist">'+IC('history')+' History</button></div></div>';
  h+='<div class="card">'+(P.length?P.map(function(r){var it=itemById(r.itemId);return'<div class="mbred"><div class="mbredimg">'+img(it)+'</div><div class="mbredm"><b>'+H(r.item)+'</b><span>'+av(r.name)+H(r.name)+'</span><small>'+fmt(r.at)+(r.gift?' · gift from '+H(r.by||''):' · '+r.cost+' Moo Bucks')+'</small></div><div class="mbredb"><button class="primary" data-del="'+H(r.id)+'">Delivered</button><button data-can="'+H(r.id)+'">Cancel</button></div></div>'}).join(''):'<p class="empty">Nothing waiting.</p>')+'</div>';
  box.innerHTML=h;bindBack();box.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.dataset.go)}});
  box.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){if(!sure('d'+b.dataset.del,b,'Tap again'))return;b.disabled=true;call({op:'deliver',id:b.dataset.del}).then(function(){toast('Marked delivered.');load(true)},function(e){toast(e.message)})}});
  box.querySelectorAll('[data-can]').forEach(function(b){b.onclick=function(){if(!sure('c'+b.dataset.can,b,'Cancel + refund?'))return;b.disabled=true;call({op:'cancel',id:b.dataset.can}).then(function(){toast('Cancelled. Moo Bucks refunded.');load(true)},function(e){toast(e.message)})}})}

/* ---- gift ---- */
function gift(box){var G=MB.gift,h=back()+'<div class="card"><h3>Gift reward</h3><p class="small">Free for the team member. It goes on the pending delivery list.</p><label class="mblbl">Recipient <i>*</i></label>'+picker('mbg',G.uid,G.q)+
  '<label class="mblbl">Reward <i>*</i><select id="mbg_item"><option value="">Select reward</option>'+MB.d.cat.map(function(c){return'<option value="'+H(c.id)+'"'+(c.id===G.item?' selected':'')+'>'+H(c.name)+' ('+c.cost+')</option>'}).join('')+'</select></label>'+
  '<div class="actions"><button class="primary" id="mbg_go">Gift reward</button></div><p class="small" id="mbg_msg" style="color:var(--bad)"></p></div>';
  box.innerHTML=h;bindBack();
  var q=$('mbg_q');q.oninput=function(){G.q=q.value;var p=q.selectionStart;render();var n=$('mbg_q');n.focus();n.setSelectionRange(p,p)};
  box.querySelectorAll('[data-pick]').forEach(function(b){b.onclick=function(){G.uid=b.dataset.pick;render()}});
  $('mbg_item').onchange=function(){G.item=this.value};
  $('mbg_go').onclick=function(){var m=$('mbg_msg'),btn=this;if(!G.uid){m.textContent='Pick a recipient.';return}if(!G.item){m.textContent='Pick a reward.';return}
    btn.disabled=true;call({op:'gift',uid:G.uid,itemId:G.item}).then(function(){toast('Gift added to pending delivery.');MB.gift={uid:'',item:'',q:''};MB.view='rewards';load(true)},function(e){btn.disabled=false;m.textContent=e.message})}}

/* ---- history ---- */
function hist(box){var L=lead(),F=MB.hist,rows=L.red.filter(function(r){return(!F.who||r.uid===F.who)&&(!F.item||r.itemId===F.item)&&(!F.from||ymd(r.at)>=F.from)&&(!F.to||ymd(r.at)<=F.to)});
  var who=[],seen={};L.red.forEach(function(r){if(!seen[r.uid]){seen[r.uid]=1;who.push({id:r.uid,n:r.name})}});who.sort(function(a,b){return a.n.localeCompare(b.n)});
  var sent=L.sent.filter(function(x){return(!F.who||x.uid===F.who)&&(!F.from||ymd(x.at)>=F.from)&&(!F.to||ymd(x.at)<=F.to)});
  var h=back()+'<div class="card"><h3>History</h3><div class="mbfil"><label>Team member<select id="mbh_who"><option value="">Everyone</option>'+who.map(function(p){return'<option value="'+H(p.id)+'"'+(p.id===F.who?' selected':'')+'>'+H(p.n)+'</option>'}).join('')+'</select></label>'+
    '<label>From<input type="date" id="mbh_from" value="'+H(F.from)+'"></label><label>To<input type="date" id="mbh_to" value="'+H(F.to)+'"></label>'+
    '<label>Reward<select id="mbh_item"><option value="">All rewards</option>'+MB.d.cat.map(function(c){return'<option value="'+H(c.id)+'"'+(c.id===F.item?' selected':'')+'>'+H(c.name)+'</option>'}).join('')+'</select></label></div></div>';
  h+='<div class="card"><h4 class="mbh4">Rewards ('+rows.length+')</h4>'+(rows.length?rows.map(function(r){return'<div class="mbrow"><div><b>'+H(r.item)+'</b><span class="mbwho">'+av(r.name)+H(r.name)+'</span><small>'+fmt(r.at)+(r.gift?' · gift from '+H(r.by||''):' · '+r.cost+' Moo Bucks')+(r.dBy?' · '+(r.status==='cancelled'?'cancelled':'delivered')+' by '+H(r.dBy):'')+'</small></div>'+st(r)+'</div>'}).join(''):'<p class="empty">No rewards match.</p>')+'</div>';
  if(!F.item)h+='<div class="card"><h4 class="mbh4">Recognition sent ('+sent.length+')</h4>'+(sent.length?sent.map(function(x){return'<div class="mbrec"><div class="mbamt">+'+x.amt+' '+COIN+'</div><div><b>'+H(x.name)+'</b><small>'+fmt(x.at)+' · from '+H(x.by)+'</small><p>'+H(x.note||'')+'</p></div></div>'}).join(''):'<p class="empty">None.</p>')+'</div>';
  box.innerHTML=h;bindBack();
  ['who','from','to','item'].forEach(function(k){var el=$('mbh_'+k);el.onchange=function(){F[k]=el.value;render()}})}

/* ---- settings (lvl 3+): store items and who delivers ---- */
function settings(box){var L=lead(),h=back()+'<div class="card"><div class="mbsethead"><h3>Store settings</h3><button class="primary" id="mb_add">＋ Add reward</button></div>'+
  MB.d.cat.map(function(c){return'<button type="button" class="mbsetrow" data-ed="'+H(c.id)+'"><span class="mbsetimg">'+img(c)+'</span><b>'+H(c.name)+'</b><span class="mbcost">'+c.cost+' '+COIN+'</span></button>'}).join('')+'</div>';
  var R={};(L.resp||[]).forEach(function(id){R[id]=1});
  h+='<div class="card"><h3>Who delivers rewards</h3><p class="small">These leaders see a count of rewards waiting on the Moo Bucks tab, and can mark them delivered.</p>'+
    L.people.filter(function(p){return p.lvl>=2}).map(function(p){return'<label class="mbresp"><input type="checkbox" data-rp="'+H(p.id)+'"'+(R[p.id]?' checked':'')+'>'+av(p.name)+'<span>'+H(p.name)+'<small>'+(p.lvl===4?'Admin':p.lvl===3?'Director':'Manager')+'</small></span></label>'}).join('')+
    '<div class="actions"><button class="primary" id="mb_rsave">Save</button></div></div>';
  box.innerHTML=h;bindBack();
  $('mb_add').onclick=function(){MB.edit={name:'',cost:'',img:''};go('item')};
  box.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){var c=itemById(b.dataset.ed);MB.edit={id:c.id,name:c.name,cost:c.cost,img:c.img||''};go('item')}});
  $('mb_rsave').onclick=function(){var ids=[].slice.call(box.querySelectorAll('[data-rp]:checked')).map(function(x){return x.dataset.rp}),btn=this;btn.disabled=true;
    call({op:'resp',uids:ids}).then(function(){toast('Saved.');load(true)},function(e){btn.disabled=false;toast(e.message)})}}
function itemEdit(box){var E=MB.edit||{},h='<button class="back" type="button" id="mb_sback">‹ Store settings</button><div class="card"><h3>'+(E.id?'Edit reward':'Add reward')+'</h3>'+
  '<label class="mblbl">Reward <i>*</i><input id="mbi_name" maxlength="50" placeholder="Enter title" value="'+H(E.name)+'"></label>'+
  '<label class="mblbl">Moo Bucks <i>*</i><input id="mbi_cost" type="number" inputmode="numeric" min="1" value="'+H(E.cost)+'"></label>'+
  '<label class="mblbl">Picture</label><div class="mbimgup"><span class="mbsetimg big" id="mbi_prev">'+img(E)+'</span><label class="mbupbtn">Choose picture<input type="file" accept="image/*" id="mbi_file" hidden></label>'+(E.img?'<button type="button" id="mbi_noimg">Remove picture</button>':'')+'</div>'+
  '<div class="actions"><button class="primary" id="mbi_save">Save</button>'+(E.id?'<button id="mbi_del">Remove from store</button>':'')+'</div><p class="small" id="mbi_msg" style="color:var(--bad)"></p></div>';
  box.innerHTML=h;$('mb_sback').onclick=function(){go('settings')};
  function keep(){E.name=$('mbi_name').value;E.cost=$('mbi_cost').value}
  $('mbi_file').onchange=function(){var f=this.files[0];if(!f)return;keep();shrink(f,function(u){if(!u){$('mbi_msg').textContent='Could not read that picture.';return}E.img=u;render()})};
  var ni=$('mbi_noimg');if(ni)ni.onclick=function(){keep();E.img='';render()};
  $('mbi_save').onclick=function(){keep();var btn=this,m=$('mbi_msg');if(!E.name.trim()){m.textContent='Name the reward.';return}if(!(+E.cost>0)){m.textContent='Set the cost.';return}
    btn.disabled=true;call({op:'item',item:{id:E.id,name:E.name.trim(),cost:+E.cost,img:E.img||''}}).then(function(){toast('Saved.');MB.view='settings';load(true)},function(e){btn.disabled=false;m.textContent=e.message})};
  var dl=$('mbi_del');if(dl)dl.onclick=function(){if(!sure('rm',dl,'Tap again to remove'))return;call({op:'itemdel',id:E.id}).then(function(){toast('Removed.');MB.view='settings';load(true)},function(e){toast(e.message)})}}
/* pictures are shrunk to 240 px JPEG before upload */
function shrink(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=240/Math.max(im.width,im.height),w=Math.round(im.width*Math.min(1,s)),h=Math.round(im.height*Math.min(1,s));
  var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);cb(c.toDataURL('image/jpeg',0.82))};im.onerror=function(){cb('')};im.src=r.result};r.onerror=function(){cb('')};r.readAsDataURL(f)}

var st_=document.createElement('style');st_.textContent=
'.mbc{font-size:.95em}.mbbadge{display:inline-block;min-width:18px;padding:0 5px;border-radius:99px;background:#c8102e;color:#fff;font-size:11px;font-style:normal;line-height:18px;text-align:center;margin-left:4px}'+
'.mbbal{text-align:center}.mbbig{font-size:44px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px}.mbbal>div:nth-child(2){font-weight:700;color:var(--muted);margin-bottom:6px}'+
'.mbacts{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin:0 0 12px}.mbacts button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-weight:700;color:#1a5fb4}.mbacts button span{font-size:24px}'+
'.mbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.mbitem{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:10px;border:1px solid var(--line);border-radius:14px}.mbitem img,.mbnoimg{width:84px;height:84px;object-fit:contain;border-radius:10px;font-size:52px;display:flex;align-items:center;justify-content:center}.mbitem button{width:100%;min-height:40px;font-size:14px}'+
'.mbcost{display:inline-flex;align-items:center;gap:4px;background:#fdf1e1;color:#c77700;font-weight:800;border-radius:8px;padding:3px 8px;font-size:14px;white-space:nowrap}'+
'.mbrow,.mbrec,.mbred{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)}.mbrow small,.mbrec small,.mbred small{display:block;color:var(--muted);font-size:12px}.mbrec{justify-content:flex-start;align-items:flex-start}.mbrec p{margin:4px 0 0}'+
'.mbamt{flex:none;font-weight:800;color:#c77700;background:#fdf1e1;border-radius:10px;padding:6px 8px}.mbst{flex:none;font-size:12px;font-weight:700;border-radius:8px;padding:4px 8px}.mbst.pending{background:#fdf1e1;color:#c77700}.mbst.delivered{background:var(--okbg);color:var(--ok)}.mbst.cancelled{background:var(--nabg);color:var(--na)}'+
'.mbav{display:inline-flex;width:30px;height:30px;border-radius:99px;color:#fff;font-size:12px;font-weight:800;align-items:center;justify-content:center;flex:none;margin-right:6px}'+
'.mbpend{display:flex;justify-content:space-between;align-items:center;background:#fdf1e1;border-radius:12px;padding:14px;font-weight:700;color:#8a5a00}.mbpend b{font-size:28px;color:var(--text)}'+
'.mbredimg img,.mbredimg .mbnoimg{width:52px;height:52px;font-size:32px}.mbredm{flex:1;min-width:0}.mbredm span{display:flex;align-items:center;margin-top:4px}.mbredb{display:flex;flex-direction:column;gap:6px}.mbredb button{min-height:36px;padding:4px 10px;font-size:13px}'+
'.mblbl{display:block;font-weight:700;margin:12px 0 6px;color:var(--text);font-size:14px}.mblbl i{color:var(--bad);font-style:normal}.mblbl textarea,.mblbl input,.mblbl select{margin-top:6px}'+
'.mbpick{max-height:300px;overflow:auto;border:1px solid var(--line);border-radius:12px;margin-top:6px}.mbper{display:flex;align-items:center;gap:6px;width:100%;text-align:left;background:var(--card);border:0;border-bottom:1px solid var(--line);border-radius:0;padding:8px 10px;min-height:0;font-weight:600}.mbper span{flex:1}.mbper small{color:var(--muted)}.mbper.on{background:#fff4f5;box-shadow:inset 4px 0 0 #c8102e}'+
'.mbamts{display:flex;gap:8px}.mbamts button{flex:1;border-radius:99px;font-weight:800;color:#c77700;background:var(--card);border:1.5px solid var(--line)}.mbamts button.on{border-color:#c77700;background:#fdf1e1}'+
'.mbfil{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.mbfil label{font-size:13px;color:var(--muted);display:flex;flex-direction:column;gap:4px}.mbh4{margin:0 0 4px}.mbwho{display:flex;align-items:center;margin-top:4px}'+
'.mbsethead{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}.mbsethead h3{margin:0}.mbsetrow{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--card);border:0;border-bottom:1px solid var(--line);border-radius:0;padding:10px 4px;font-size:16px}.mbsetrow b{flex:1}'+
'.mbsetimg img,.mbsetimg .mbnoimg{width:56px;height:56px;font-size:34px}.mbsetimg.big img,.mbsetimg.big .mbnoimg{width:110px;height:110px;font-size:64px}.mbimgup{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.mbupbtn{display:inline-block;padding:10px 14px;border:1.5px dashed #2f7fbf;border-radius:12px;color:#1a5fb4;font-weight:700;cursor:pointer}'+
'.mbresp{flex-direction:row!important;align-items:center;gap:8px!important;padding:8px 0;border-bottom:1px solid var(--line);color:var(--text)!important;font-size:15px!important}.mbresp input{-webkit-appearance:checkbox!important;appearance:auto!important;width:22px!important;height:22px!important;min-height:0!important;padding:0!important;flex:none}.mbresp span{flex:1}.mbresp small{display:block;color:var(--muted)}'+
'button.sure{background:var(--bad)!important;color:#fff!important}';
document.head.appendChild(st_);
if($('v_mb')&&!$('v_mb').hidden)window.mbShow();
else setTimeout(function(){try{if(LV()>=2&&!KS()&&!MB.d)load(true)}catch(e){}},4000);
})();
