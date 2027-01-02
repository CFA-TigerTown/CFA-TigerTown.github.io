/* ===== Setups: daily shift setups (FOH / BOH) built from the HotSchedules schedule =====
   Schedule comes in with the "Sync to Portal" bookmark, run on the HotSchedules Scheduling
   week page. The bookmark opens this page and hands over the week's shifts (postMessage).
   Data lives in the backend (Training.gs: db.sched, db.setups). Manager password required. */
(function(){
var HS_ORIGIN='https://app.hotschedules.com',PORTAL='https://cfa-tigertown.github.io/';
var T={
  foh:['IPOS','DT Bagger','DT Secondary Bagger','DT Stuffer','Drinks','Drinks Support','Expo','Matcher','Desserts','FC Bagger','FC Stuffer','FC runner','Front counter','Mobile drinks','Checklist','DT Stock','Traffic','FC Stocker','Sauces','Dining room'],
  bohB:['Primary Screens','Primary Boards','Primary Buns','Hash Browns','Secondary minis','Secondary B&B','Biscuits','Prep','Dishes','Breader','Machines'],
  bohL:['Primary Screens','Primary Boards','Primary Buns','DT Fries','Secondary Nuggets','Secondary 2','Breader','Machines','Prep','Dishes','SAFE']};
var PARTS={bohB:'Breakfast',bohL:'After 10:30'};
/* setup position -> Training skill (for the rating hint) */
var SKILL={'front counter':'Register','mobile drinks':'Drinks','fc runner':'FC Running','fc stuffer':'FC Stuffing','fc bagger':'FC Bagging','dt bagger':'DT Bagging','dt bagger 2':'DT Bagging','dt stuffer':'DT Stuffing','desserts':'Desserts','drinks':'Drinks','drinks support':'Drinks','expo':'DT Expo','ipos':'IPOS','list':'list',
  'primary buns':'Buns','secondary minis':'Minis','biscuits':'Biscuits','prep':'Prep','breader':'Breading','machines':'Machines','dt fries':'Fries','secondary nuggets':'Nuggets','secondary 2':'Nuggets 2'};
var FC='Front counter',FCMAX=4;
/* standard FOH setup: [name, how many, how many required (-1 = all not required)] */
var STD_FOH=[['IPOS',4,2],['DT Bagger',1,1],['DT Secondary Bagger',1,0],['DT Stuffer',1,0],['Drinks',1,1],['Drinks Support',1,0],['Expo',2,1],['Matcher',1,0],['Desserts',1,0],['FC Bagger',1,1],['FC Stuffer',1,0],['FC runner',1,0],['Front counter',4,1],['Mobile drinks',1,0],['Checklist',1,-1],['DT Stock',1,-1],['Traffic',1,-1],['FC Stocker',1,-1],['Sauces',1,-1]];
/* always placed in Dining room on FOH setups */
var DINING=[['betty','terry'],['erline','brown'],['jack','m'],['deborah','c'],['diane','p']];
var SK='tt_setups_v1',S={db:null,at:0,busy:false,err:'',view:'list',date:'',cur:null,sel:null,dirty:false,showAll:false,arm:'',pend:null,msg:'',ot:{},sheet:null,rl:null,mode:'edit'};
try{var c=JSON.parse(localStorage.getItem(SK)||'null');if(c&&c.db){S.db=c.db;S.at=c.at||0}}catch(e){}
function saveLocal(){try{localStorage.setItem(SK,JSON.stringify({db:S.db,at:S.at}))}catch(e){}}
var _clr=window.trClear;window.trClear=function(){if(_clr)_clr();S.db=null;S.cur=null;S.pend=null;S.shMine=null;S.shMineAsk=0;S.shUrl=null;S.shErr='';S.shTry=null;try{localStorage.removeItem(SK)}catch(e){}};
function H(s){return esc(s)}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function today(){return ymd(new Date())}
function dlabel(s){var a=String(s).split('-');if(a.length!==3)return s;var d=new Date(+a[0],+a[1]-1,+a[2]);return['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+' '+(+a[1])+'/'+(+a[2])}
function hm(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),mm=m%60;return (h%12||12)+(mm?':'+String(mm).padStart(2,'0'):'')+(h<12?'a':'p')}
function t2m(t){var m=String(t||'').match(/^(\d\d):(\d\d)$/);return m?+m[1]*60+ +m[2]:null}
function tl(t){var m=t2m(t);return m==null?'':hm(m)}
/* Time picker: a list in 30-minute steps (5:00 AM to 12:00 AM). Keeps an old odd time if a setup already has one. */
function tsel(attr,val,blank,step){var o=blank?'<option value="">'+blank+'</option>':'',has=false;
  for(var m=300;m<=1440;m+=(step||30)){var v=String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(v===val)has=true;var hh=Math.floor(m/60)%24;o+='<option value="'+v+'"'+(v===val?' selected':'')+'>'+((hh%12)||12)+':'+String(m%60).padStart(2,'0')+(hh<12?' AM':' PM')+'</option>'}
  if(val&&!has)o='<option value="'+val+'" selected>'+tl(val)+'</option>'+o;return'<select class="sutsel" '+attr+'>'+o+'</select>'}
function rng(a,b){return a&&b?tl(a)+'–'+tl(b):''}
function uid(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3)}
function NK(s){return String(s||'').toLowerCase().replace(/[^a-z ]/g,'').replace(/\s+/g,' ').trim()}
function by(){return String(L.trBy||'').trim()}

/* ---- server ---- */
function call(tr){if(!syncOn())return Promise.reject(new Error('This device isn’t connected. Open the pinned GroupMe link first.'));
  tr.by=by();return api('POST',{tr:tr,mp:L.mpw}).then(function(r){if(!r||!r.ok){var e=r&&r.error;if(e==='bad_mgr'){mgrLock(true);throw new Error('Manager password changed. Unlock again.')}throw new Error(e==='bad_key'?(window.LV&&LV()?'Sign-in problem. Sign out, then sign in again.':'Wrong access key. Open the pinned GroupMe link again.'):(e||'Something went wrong.'))}
    if(r.db){S.db=r.db;S.at=Date.now();saveLocal()}return r})}
function load(quiet){if(S.busy)return;S.busy=true;S.err='';if(!quiet)render();
  call({op:'get'}).then(function(){S.busy=false;orgLoad();render()},function(e){S.busy=false;S.err=e.message;render()})}

/* ---- people ---- */
function person(n){if(!S.db)return null;var k=NK(n);return S.db.people.filter(function(p){var w=NK(p.name).split(' ');return NK(p.name)===k||(p.nick&&NK(p.nick)+' '+w[w.length-1]===k)})[0]||null}
function keyOf(n){var p=person(n);return p?p.id:'n:'+NK(n)}
/* setup position -> Training position: the SKILL list first, then the closest Training position name */
var SKC={key:'',m:{}};
function skillFor(name){var P0=(S.db&&S.db.positions)||[],ck=P0.join('|');if(SKC.key!==ck)SKC={key:ck,m:{}};var lc=String(name||'').toLowerCase().trim();if(SKC.m[lc]!==undefined)return SKC.m[lc];
  var norm=function(x){return String(x).toLowerCase().replace(/front counter|register/g,'register').replace(/\bbagger\b/g,'bagging').replace(/\bstuffer\b/g,'stuffing').replace(/\brunner\b/g,'running').replace(/\bbreader\b/g,'breading').replace(/\b(secondary|support|2|lead|stock(er)?)\b/g,' ').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim()};
  var hit=null,sk=SKILL[lc];if(sk&&P0.indexOf(sk)>=0)hit=sk;
  if(!hit)P0.forEach(function(q){if(!hit&&q.toLowerCase()===lc)hit=q});
  if(!hit){var n=norm(lc);P0.forEach(function(q){if(!hit&&norm(q)===n)hit=q})}
  if(!hit){var w=norm(lc).split(' ').filter(Boolean),best=0;P0.forEach(function(q){var v=norm(q).split(' ').filter(Boolean),c=w.filter(function(x){return v.indexOf(x)>=0}).length,sc=c/Math.max(w.length,v.length);if(c&&sc>best&&sc>=0.5){best=sc;hit=q}})}
  if(!hit&&sk)hit=sk;SKC.m[lc]=hit||null;return SKC.m[lc]}
function rating(k,posName){var sk=skillFor(posName);if(!sk||!S.db)return null;var p=S.db.people.filter(function(x){return x.id===k})[0];if(!p||!p.s||p.s[sk]===undefined)return null;if(p.u&&p.u[sk])return 0;return Number(p.s[sk])||0}
/* trained but not rated yet (ratings were reset Dec 18 2026): the old number is kept but not used */
function trainedU(k,posName){var sk=skillFor(posName);if(!sk||!S.db)return false;var p=S.db.people.filter(function(x){return x.id===k})[0];return!!(p&&p.u&&p.u[sk]&&Number((p.s||{})[sk])>0)}
function rPill(k,posName){if(trainedU(k,posName))return'<span class="surate mid">trained</span>';var r=rating(k,posName);if(r==null)return'';return'<span class="surate '+(r<=0?'z':r<=4?'lo':r<=7?'mid':'hi')+'">'+(r<=0?'not trained':r+'/10')+'</span>'}
function rScore(k,posName){if(trainedU(k,posName))return 0.5;var r=rating(k,posName);return r==null?-1:r}
/* Side rules (Levi, Dec 18 2026). Same as trSide_ on the server, so schedules synced before the rule also follow it.
   Always BOH: [first name, start of last name]. Job with BOH = BOH; job with FOH, Leadership or Leader = FOH. */
var ALWAYS_BOH=[['jatavious','jones'],['seashell',''],['aydan','a'],['ethan','jones']];
/* never on setups (Levi, Dec 19 2026): [first name, last name] */
var NO_SETUP=[['levi','waters'],['michael','calton']];
function noSetup(n){var w=NK(n).split(' ');return NO_SETUP.some(function(r){return w[0]===r[0]&&w[w.length-1]===r[1]})}
function sideOf(x){var w=NK(x.n).split(' '),f=w[0],l=w[w.length-1];
  if(ALWAYS_BOH.some(function(r){return(f===r[0]||(w.length>2&&w[0]+w[1]===r[0]))&&(r[1]===''||(w.length>1&&l.indexOf(r[1])===0))}))return'boh';
  var job=String(x.j||'').split(' (')[0];if(/BOH/i.test(job))return'boh';if(/FOH|leadership|leader/i.test(job))return'foh';return x.sd==='boh'?'boh':'foh'}
function shifts(date){return ((S.db&&S.db.sched&&S.db.sched[date])||[]).map(function(x){var sd=sideOf(x);return sd!==x.sd?Object.assign({},x,{sd:sd}):x})}
/* pool for a setup: scheduled people on that side (overlapping the time frame unless "show all"), plus people added by hand */
function pool(su){var a=t2m(su.from),b=t2m(su.to);if(b!=null&&a!=null&&b<=a)b+=1440;var m={},out=[];
  var ABS=absentKs(su);shifts(su.date).forEach(function(x){if(x.sd!==su.side||noSetup(x.n))return;if(ABS.indexOf(keyOf(x.n))>=0)return;if(!S.showAll&&a!=null&&b!=null&&!(x.s<b&&x.e>a))return;var k=keyOf(x.n);
    if(m[k]){m[k].sh.push(x);return}m[k]={k:k,n:x.n,sh:[x]};out.push(m[k])});
  (su.add||[]).forEach(function(x){if(!m[x.k]){m[x.k]={k:x.k,n:x.n,sh:[],added:1};out.push(m[x.k])}});
  return out.sort(function(p,q){return (p.sh[0]?p.sh[0].s:9999)-(q.sh[0]?q.sh[0].s:9999)||p.n.localeCompare(q.n)})}
function cpSel(k,n){if(S.sel&&S.sel.cp&&S.sel.k===k){S.sel=null;render();return}S.sel={from:'pool',k:k,n:n,cp:1};S.sheet=null;render();toast('Copied '+n.split(' ')[0]+'. Tap Paste on a spot.')}
function placed(su,k){var n=0;su.pos.forEach(function(p){p.people.forEach(function(x){if(x.k===k)n++})});return n}
function total(su,k){return 1+(su.extra||[]).filter(function(x){return x.k===k}).length}
function needsTime(su,k){return total(su,k)>1||placed(su,k)>1}
function shTxt(sh){return sh.map(function(x){return hm(x.s)+'–'+hm(x.e)}).join(', ')}

/* ---- breaks (rules from db.brules; live state in su.brk[k]) ---- */
function m2t(m){m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function rules(){return (S.db&&S.db.brules)||[]}
function bCap(){return (S.db&&S.db.bcap)||4}/* default 4 at once (Levi, Jan 1 2027); more than 2 only while key spots stay covered */
function bFirst(){return (S.db&&S.db.bfirst)||'08:00'}
function bFirst2(){return (S.db&&S.db.bfirst2)||'07:00'}
function bBig(){return (S.db&&S.db.bbig)||14}
/* FOH limits for auto-schedule; BOH has none */
function autoLim(su){if(su.side!=='foh')return{foh:false,cap:99,first:0,lunch:false,n:0};var n=onSetup(su).filter(function(p){return p.sh.length}).length;return{foh:true,cap:bCap(),first:t2m(n>bBig()?bFirst2():bFirst())||480,lunch:true,n:n}}
function pRec(k){return S.db?S.db.people.filter(function(x){return x.id===k})[0]:null}
/* "In training" on HotSchedules (job or role name says training, not trainer) = 15 or younger */
var TRX=/train(ing|ee)\b/i,TRN=/trainer/i,TK={at:-1,m:{}};
function inTraining(k){var at=(S.db&&S.db.schedAt)||0;if(TK.at!==at){TK={at:at,m:{}};var sc=(S.db&&S.db.sched)||{};Object.keys(sc).forEach(function(d){sc[d].forEach(function(x){var j=String(x.j||'');if(TRX.test(j)&&!TRN.test(j))TK.m[keyOf(x.n)]=1})})}return!!TK.m[k]}
function isU15(k){var p=pRec(k);return!!(p&&p.u15)||inTraining(k)}
function dayShifts(su,k){return ((S.db&&S.db.sched&&S.db.sched[su.date])||[]).filter(function(x){return keyOf(x.n)===k}).sort(function(a,b){return a.s-b.s})}
function ruleFor(su,k){var m=dayShifts(su,k).reduce(function(a,x){return a+(x.e-x.s)},0)/60,u=isU15(k),best=null;
  rules().forEach(function(r){if(r.u15&&!u)return;if(m+1e-9<r.hrs)return;if(!best||(r.u15&&!best.u15)||(r.u15===best.u15&&r.hrs>best.hrs))best=r});return best}
function rtxt(r){return(r.u15?'Team members <b>15 or younger</b> scheduled ':'Anyone scheduled ')+'<b>'+r.hrs+' hours</b> or more get <b>'+(r.n===1?'one':r.n)+' '+r.min+'-minute break'+(r.n>1?'s':'')+'</b>.'}
/* breaks this person has on OTHER setups the same day (set, running or done) */
function daySetups(su){var L=((S.db&&S.db.setups)||[]).slice();try{myDrafts(su.date).forEach(function(d){if(d.su&&!d.su.id&&!(su._dk&&d.su._dk===su._dk)&&d.su!==su)L.push(d.su)})}catch(e){}return L}
function otherBrk(su,k){var o=[];daySetups(su).forEach(function(x){if(x.date!==su.date||x.id===su.id||!x.brk||!x.brk[k])return;(x.brk[k].b||[]).forEach(function(y){if(y.at||y.st)o.push({x:y,su:x})})});return o}
function lateIn(su,k){var a=t2m(su.from),z=t2m(su.to);if(a==null||z==null)return false;if(z<=a)z+=1440;var sh=dayShifts(su,k);if(!sh.length)return false;var s0=sh[0].s,e1=sh[sh.length-1].e;return s0>a&&s0>=z-180&&e1>z}
/* came in during the last 3 hours of this setup and stays past it (e.g. in at 11 on the 10a-2p): the next setup runs their break (Levi, Dec 30 2026) */
function owed(su,k){var r=ruleFor(su,k);if(lateIn(su,k))return{n:0,min:30};return r?{n:Math.max(0,r.n-otherBrk(su,k).length),min:r.min}:{n:0,min:30}}
function plan(su,k){var e=su.brk&&su.brk[k];if(e&&((e.b&&e.b.length)||e.cl||e.nx))return e;var w=owed(su,k);if(!w.n)return e||null;var b=[];
  for(var i=0;i<w.n;i++)b.push({at:'',min:w.min,st:'',t0:0,t1:0});return{b:b,bud:e?e.bud:'',bn:e?e.bn:'',note:e?e.note:'',brun:e?e.brun||'':'',brn:e?e.brn||'':'',auto:1}}
function nowMin(){var d=new Date();return d.getHours()*60+d.getMinutes()}
function bState(su,x){if(x.st==='done')return'done';if(x.st==='on')return(x.t0+x.min*60000<Date.now())?'over':'on';
  var m=t2m(x.at);if(m==null)return'need';return(su.date<today()||(su.date===today()&&nowMin()>=m))?'late':'wait'}
function mmss(ms){var neg=ms<0,s=Math.floor(Math.abs(ms)/1000);return(neg?'+':'')+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function cdTxt(x){return mmss(x.t0+x.min*60000-Date.now())}
function bPill(su,k){var e=plan(su,k);if(!e||!e.b.length)return'';var x=e.b.filter(function(y){return y.st!=='done'})[0];if(!x)return'<span class="bpill done">'+IC('cup')+' ✓</span>';
  var st=bState(su,x);return'<span class="bpill '+st+'">'+IC('cup')+' '+(st==='on'||st==='over'?'<span data-cd="'+x.t0+'.'+x.min+'">'+cdTxt(x)+'</span>':st==='need'?'needs break':H(tl(x.at)))+'</span>'}
function onSetup(su){return pool(su).filter(function(p){return p.sh.length||placed(su,p.k)})}
function brkList(su){var out=[];onSetup(su).forEach(function(p){var e=plan(su,p.k);if(e&&e.b.length)out.push({p:p,e:e})});
  Object.keys(su.brk||{}).forEach(function(k){if(!out.some(function(o){return o.p.k===k})&&su.brk[k].b&&su.brk[k].b.length)out.push({p:{k:k,n:su.brk[k].n||nameOf(su,k),sh:dayShifts(su,k)},e:su.brk[k]})});
  var nx=function(o){var x=o.e.b.filter(function(y){return y.st!=='done'})[0];return x?(x.st?-1:x.at?t2m(x.at):-0.5):9999};return out.sort(function(a,b){return nx(a)-nx(b)||a.p.n.localeCompare(b.p.n)})}
function nameOf(su,k){var n='';pool(su).concat([]).forEach(function(p){if(p.k===k)n=p.n});su.pos.forEach(function(p){p.people.forEach(function(x){if(x.k===k)n=x.n})});var r=pRec(k);return n||(r?r.name:k.replace(/^n:/,''))}
function dueCount(su){var n=0;brkList(su).forEach(function(o){o.e.b.forEach(function(x){var st=bState(su,x);if(st==='late'||st==='over'||st==='need')n++})});return n}
/* buddies are always two-way: A↔B. Old links of both people are cleared. */
function setBuddy(su,k,v){var ent=function(x){return JSON.parse(JSON.stringify((su.brk&&su.brk[x])||{b:[],bud:'',bn:'',note:''}))},out={},touch=function(x,e){e.upd=Date.now();delete e.auto;if(!(e.b||[]).length&&!e.cl&&!e.bud&&!e.note)e.cl=0;out[x]=e};
  var oldA=budOf(su,k);if(oldA&&oldA!==v){var e0=ent(oldA);if(e0.bud===k){e0.bud='';e0.bn='';touch(oldA,e0)}}
  if(v){var oldB=budOf(su,v);if(oldB&&oldB!==k){var e1=ent(oldB);if(e1.bud===v){e1.bud='';e1.bn='';touch(oldB,e1)}}}
  var a=ent(k);a.bud=v;a.bn=v?nameOf(su,v):'';touch(k,a);if(v){var b=ent(v);b.bud=k;b.bn=nameOf(su,k);touch(v,b)}
  su.brk=su.brk||{};Object.keys(out).forEach(function(x){su.brk[x]=out[x]});render();
  if(!su.id){chg();return}var keep=S.dirty;call({op:'subrkall',id:su.id,brk:out}).then(function(){S.dirty=S.dirty||keep;render()},function(er){toast(er.message)})}
/* Dynamic breaks (Levi, Jan 1 2027): when a break starts late, the next breaks set within 30 minutes of it move back by the same
   minutes, one after another. A break stays at its time if going then still leaves every key (required) spot covered by a Break runner
   and keeps to the "most on break at once" limit. */
/* Priority 1-4 by the matrix, at a given minute (Levi, Jan 1 2027). keyFn(su)(k,m) is true when the spot person k holds at minute m
   ranks 1-4 at that time: Expo (2nd Expo not in 1-Expo hours), baggers, Drinks, registers 1-2 (3rd at 12-1 and 5-7), IPOS 1-2 (3rd-4th when the
   hour needs them), 2nd FC runner 11a-1p and 5-7p, Mobile drinks 10a-2p, Matcher and Drinks Support 10a-12p, 1-2p and 5-7p,
   FC Stuffer, FC runner, DT Stuffer, Desserts, DT Secondary Bagger except 12-1p. */
function keyFn(su){IPD=su&&su.date||IPD;var E=[];su.pos.forEach(function(p,i){p.people.forEach(function(y,j){if(y.bz||!y.k)return;var ws=isRot(p)&&!y.from&&!y.to?rotBlocks(su,p,y):[spanOf(su,p,y)];E.push({p:p,i:i,j:j,k:y.k,ws:ws.filter(Boolean)})})});
  var on=function(r,m){return r.ws.some(function(w){return(m>=w[0]&&m<w[1])||(m+1440>=w[0]&&m+1440<w[1])})};
  var firstExpo=-1;su.pos.forEach(function(q,x){if(firstExpo<0&&isExpoN(q.name)&&!isOpt(q))firstExpo=x});
  var isFC=function(n){return n===FC||/^\s*front\s*counter\s*$/i.test(n)};
  return function(k,m){var mm=((m%1440)+1440)%1440,r=E.filter(function(r){return r.k===k&&on(r,m)})[0];if(!r)return false;var n=r.p.name,rush=(mm>=720&&mm<780)||(mm>=1020&&mm<1140);
    if(isBR(r.p))return false;
    if(isExpoN(n))return r.i===firstExpo||!oneExpo(su.date,mm);
    if(/bagger/i.test(n)&&!/secondary/i.test(n))return true;
    if(/secondary/i.test(n)&&/bag/i.test(n))return!(mm>=720&&mm<780);
    if(/^\s*(dt\s*)?drinks?\s*$/i.test(n))return true;
    if(isFC(n)){var fc=E.filter(function(x){return isFC(x.p.name)&&on(x,m)});var ix=fc.indexOf(r);return ix<2||(ix===2&&rush)}
    if(isIpos(n)){var ip=E.filter(function(x){return isIpos(x.p.name)&&on(x,m)});var ix2=ip.indexOf(r),h0=Math.floor(m/60)*60;return ix2<Math.max(2,Math.min(4,ipReq(h0,h0+60)))}
    if(/^\s*fc\s*runner\s*$/i.test(n)){var fr=E.filter(function(x){return/^\s*fc\s*runner\s*$/i.test(x.p.name)&&on(x,m)});if(fr.indexOf(r)>0)return(mm>=660&&mm<780)||(mm>=1020&&mm<1140);return!(mm>=720&&mm<780)}
    if(isMobileDr(n))return mm>=600&&mm<840;
    if(/^\s*(dt\s*)?matcher\s*$/i.test(n)||isDSup(n))return(mm>=600&&mm<720)||(mm>=780&&mm<840)||(mm>=1020&&mm<1140);
    if(/stuff|desserts?/i.test(n))return!(mm>=720&&mm<780);
    return false}}
function brkShift(su,k,x){if(su.date!==today())return 0;var at=t2m(x.at),st=nowMin();if(at==null||st-at<1)return 0;var d=st-at,L=autoLim(su);
  var KF=keyFn(su),BRW={};su.pos.forEach(function(p){p.people.forEach(function(y){if(y.bz||!y.k)return;if(isBR(p)){var w=spanOf(su,p,y);if(w)(BRW[y.k]=BRW[y.k]||[]).push(w)}})});
  var busy=[{k:k,s:st,e:st+(x.min||30)}];brkList(su).forEach(function(o){o.e.b.forEach(function(y){if(o.p.k===k&&y===x)return;if(y.st==='on'){var s0=Math.round((y.t0-new Date(y.t0).setHours(0,0,0,0))/60000);busy.push({k:o.p.k,s:s0,e:s0+y.min})}})});
  var Q=[];brkList(su).forEach(function(o){if(o.p.k===k)return;o.e.b.forEach(function(y,i){if(!y.st&&y.at&&t2m(y.at)>at)Q.push({k:o.p.k,e:o.e,i:i,t:t2m(y.at),min:y.min||30})})});Q.sort(function(a,b){return a.t-b.t});
  var prevO=at,prevN=st,moved=0,ch={};
  Q.forEach(function(q){if(q.t-prevO>30)return;var ok=true;for(var u=q.t;u<q.t+q.min;u+=5){var out=1,kq=KF(q.k,u),kc=kq?1:0,rn=0;busy.forEach(function(b){if(u>=b.s&&u<b.e){out++;if(KF(b.k,u))kc++}});Object.keys(BRW).forEach(function(r){if(r===q.k||!BRW[r].some(function(w){return u>=w[0]&&u<w[1]}))return;if(busy.some(function(b){return b.k===r&&u>=b.s&&u<b.e}))return;rn++});if(out>L.cap||(kq&&kc>rn)||(L.lunch&&u%1440>=720&&u%1440<780)){ok=false;break}}
    var nt=q.t;if(!ok){nt=q.t+Math.max(0,prevN-prevO);if(nt===q.t)nt=q.t+d}
    if(nt!==q.t){var e=ch[q.k]||JSON.parse(JSON.stringify(q.e));e.b[q.i].at=m2t(nt);ch[q.k]=e;moved++}
    busy.push({k:q.k,s:nt,e:nt+q.min});prevO=q.t;prevN=nt});
  Object.keys(ch).forEach(function(k2){setBrk(su,k2,ch[k2])});return moved}
function setBrk(su,k,e){e=JSON.parse(JSON.stringify(e));delete e.auto;e.upd=Date.now();su.brk=su.brk||{};su.brk[k]=e;render();
  if(!su.id){chg();toast('Save the setup to keep breaks.');return}
  var keep=S.dirty;call({op:'subrk',id:su.id,k:k,n:nameOf(su,k),brk:e}).then(function(){S.dirty=keep;render()},function(er){toast(er.message)})}
function mergeBrk(){var su=S.cur;if(!su||!su.id||!S.db)return;var f=(S.db.setups||[]).filter(function(x){return x.id===su.id})[0];if(f&&S.mode==='view'&&!S.dirty){var keepB=su.brk||{};openSu(su.id,1);su=S.cur;Object.keys(keepB).forEach(function(k){if(!su.brk[k]||(keepB[k].upd||0)>(su.brk[k].upd||0))su.brk[k]=keepB[k]});return}if(!f||!f.brk)return;su.brk=su.brk||{};
  Object.keys(f.brk).forEach(function(k){if(!su.brk[k]||(f.brk[k].upd||0)>(su.brk[k].upd||0))su.brk[k]=f.brk[k]})}
setInterval(function(){var box=$('v_su');if(!box||box.hidden)return;box.querySelectorAll('[data-cd]').forEach(function(el){var a=el.dataset.cd.split('.'),ms=+a[0]+(+a[1])*60000-Date.now();el.textContent=mmss(ms);
  var pl=el.closest('.bpill,.btile');if(pl&&ms<0&&!pl.classList.contains('over')){pl.classList.remove('on');pl.classList.add('over')}})},1000);
setInterval(function(){var box=$('v_su'),ae=document.activeElement;if(!box||box.hidden||S.view!=='edit'||!S.cur||!S.cur.id||S.busy||document.hidden)return;if(ae&&box.contains(ae)&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))return;
  S.busy=true;call({op:'get'}).then(function(){S.busy=false;mergeBrk();render()},function(){S.busy=false})},25000);

/* ---- new setup ---- */
function stdFoh(){var o=[];STD_FOH.forEach(function(r){for(var i=0;i<r[1];i++)o.push({id:uid(),name:r[0],from:'',to:'',req:r[2]>i,opt:r[2]<0,people:[]})});return o}
function blank(date,side,part,from,to){var key=side==='foh'?'foh':(part==='Breakfast'?'bohB':'bohL');
  return{id:'',date:date,side:side,part:side==='boh'?part:'',from:from,to:to,pos:side==='foh'?fohFor(from,to):T[key].map(function(n){return{id:uid(),name:n,from:'',to:'',req:false,people:[]}}),extra:[],add:[],notes:''}}
/* a new FOH setup uses the built-in template whose time frame is closest (5a–10a, 10a–2p, 2p–11p) */
function fohFor(from,to){var a=t2m(from),b=t2m(to);if(a==null||b==null)return stdFoh();if(b<=a)b+=1440;var best=null,bo=0;
  BUILTIN.forEach(function(t){if(t.side!=='foh')return;var x=t2m(t.from),y=t2m(t.to),o=Math.max(0,Math.min(b,y)-Math.max(a,x));if(o>bo){bo=o;best=t}});
  return best?stdPos(best.rows).map(function(p){return{id:uid(),name:p.name,from:p.from,to:p.to,req:p.req,opt:p.opt,people:[]}}):stdFoh()}
/* ---- setup templates (db.sutpl): positions with times, time frame and notes; no people ---- */
/* built-in templates (Dec 19 2026): always offered, can't be deleted */
function stdPos(rows){var o=[];rows.forEach(function(r){for(var i=0;i<r[1];i++)o.push({name:r[0],from:r[3]||'',to:r[4]||'',req:r[2]>i,opt:r[2]<0})});return o}
/* FOH templates with set times on the IPOS and Expo spots (Dec 26 2026): a person placed there gets that time, nothing to type */
var FOH_REST=STD_FOH.filter(function(r){return r[0]!=='IPOS'&&r[0]!=='Expo'});
/* IPOS: 4 spots in each time block. Required: 4 from 11-1 and 5-7, 3 from 8a to 8p, 2 at other times (Dec 26 2026).
   The rule is kept on every setup: change an IPOS spot's time and its required count follows. */
var IPD='';/* the date of the setup being worked on (for Saturday rules) */
function ipHour(h){h=((h%24)+24)%24;if(h===11||h===12||h===17||h===18)return 4;if(h>=9&&h<20)return 3;if(h===8){var d=IPD||(S.cur&&S.cur.date)||'',p=String(d).split('-');if(p.length===3&&new Date(+p[0],+p[1]-1,+p[2]).getDay()===6)return 3}return 2}/* 3rd IPOS: none before 8a; at 8a an extra (low); from 9a (8a on Saturday) it counts (Levi, Jan 1 2027) */
function ipReq(a,b){var n=0;for(var m=Math.floor(a/60)*60;m<b;m+=60)n=Math.max(n,ipHour(m/60));return n||2}
function isIpos(name){return/^\s*ipos\b/i.test(String(name||''))||skillFor(name)==='IPOS'}
/* the hours an IPOS spot covers: its own time, or the hours in a name like "IPOS 10 & 12", or the whole setup */
function ipRanges(su,p){var s0=t2m(su.from),s1=t2m(su.to);if(s0==null||s1==null)return[];if(s1<=s0)s1+=1440;
  if(p.from&&p.to){var a=t2m(p.from),b=t2m(p.to);if(b<=a)b+=1440;return[[a,b]]}
  var m=String(p.name||'').match(/(\d{1,2})\s*&\s*(\d{1,2})/);
  if(m)return[+m[1],+m[2]].map(function(h){var c=[h%12*60,(h%12+12)*60].filter(function(x){return x>=s0&&x<s1})[0];return c==null?null:[c,c+60]}).filter(Boolean);
  return[[s0,s1]]}
function ipNeed(su,p){var n=0;ipRanges(su,p).forEach(function(r){n=Math.max(n,ipReq(r[0],r[1]))});return n||2}
/* per spot: which hours it is required. Spot #4 of "IPOS 10 & 12" is required 12-1 (4 needed) but not 10-11 (3 needed). */
function hoursOf(rs){var o=[];rs.forEach(function(r){for(var m=Math.floor(r[0]/60)*60;m<r[1];m+=60)o.push([Math.max(m,r[0]),Math.min(m+60,r[1])])});return o}
function mergeR(rs){var o=[];rs.forEach(function(r){var l=o[o.length-1];if(l&&l[1]===r[0])l[1]=r[1];else o.push([r[0],r[1]])});return o}
function applyIpos(su){IPD=su&&su.date||IPD;if(!su||su.side!=='foh')return;var G={};su.pos.forEach(function(p){if(!isIpos(p.name)||p.opt)return;var k=p.name+'|'+(p.from||'')+'|'+(p.to||'');(G[k]=G[k]||[]).push(p)});
  Object.keys(G).forEach(function(k){var g=G[k],hs=hoursOf(ipRanges(su,g[0]));var all=ipRanges(su,g[0]).length,rk=function(p){var c={};p.people.forEach(function(e){if(e.bz)return;rotBlocks(su,p,e).forEach(function(z){c[z[0]]=1})});var n=Object.keys(c).length;return!p.people.length?1:n>=all?2:0};
      /* spots filled for every hour first, then empty spots, then spots filled for only one hour (half nameplates) — those take the part-required slot */
      g.sort(function(a,b){return rk(b)-rk(a)||b.people.length-a.people.length});
    g.forEach(function(p,i){var on=hs.filter(function(h){return ipReq(h[0],h[1])>i});
      if(!hs.length){p.req=i<2;delete p.reqAt;return}
      p.req=on.length>0;if(on.length&&on.length<hs.length)p.reqAt=mergeR(on).map(function(r){return m2t(r[0])+'-'+m2t(r[1])}).join(',');else delete p.reqAt})})}
/* a spot required only part of the time (4th IPOS 12-1, 11-12): fill that hour. First someone free who knows IPOS;
   if no one is free, pull someone off a position that is not required for that hour only. Their old spot keeps the rest of their time. */
function fillPartReq(su,wa,wb){var s0=t2m(su.from),s1=t2m(su.to);if(s0==null||s1==null)return{n:0,pulled:[]};if(s1<=s0)s1+=1440;var P=pool(su),byK={};P.forEach(function(pe){byK[pe.k]=pe});var n=0,pulled=[];
  var span=function(e,p){var a=t2m(e.from||p.from||su.from),b=t2m(e.to||p.to||su.to);if(b<=a)b+=1440;return[a,b]};
  var works=function(pe,a,b){if(!pe.sh.length)return true;var o=0;pe.sh.forEach(function(x){o+=Math.max(0,Math.min(b,x.e)-Math.max(a,x.s))});return o>=(b-a)*0.75};
  var busyAt=function(k,a,b){var hit=null;su.pos.forEach(function(p){p.people.forEach(function(e){if(e.k!==k||e.bz)return;var w=isRot(p)&&!e.from&&!e.to?null:span(e,p);var ws=w?[w]:ipRanges(su,p);ws.forEach(function(x){if(Math.min(b,x[1])>Math.max(a,x[0]))hit={p:p,e:e}})})});return hit};
  var ipKnow=function(k){var r=knows(su,k,'IPOS');return r==null?0:r};
  su.pos.forEach(function(p){if(!p.reqAt)return;p.reqAt.split(',').forEach(function(rr){var t=rr.split('-'),a=t2m(t[0]),b=t2m(t[1]);if(a<s0)a+=1440,b+=1440;
    if(wa!=null&&(b<=wa||a>=wb))return;
    if(p.people.some(function(e){var w=span(e,p);var ws=(!e.from&&!e.to)?[[s0,s1]]:[w];return ws.some(function(x){return x[0]<=a&&x[1]>=b})}))return;
    var free=P.filter(function(pe){return works(pe,a,b)&&!busyAt(pe.k,a,b)}).sort(function(x,y){return ipKnow(y.k)-ipKnow(x.k)});
    if(free.length&&ipKnow(free[0].k)>0){p.people.push({k:free[0].k,n:free[0].n,from:m2t(a),to:m2t(b)});n++;return}
    var cands=[];P.forEach(function(pe){if(!works(pe,a,b)||ipKnow(pe.k)<=0)return;var h=busyAt(pe.k,a,b);if(!h||isIpos(h.p.name)||isReq(h.p))return;cands.push({pe:pe,h:h})});
    cands.sort(function(x,y){return ipKnow(y.pe.k)-ipKnow(x.pe.k)});
    if(!cands.length){if(free.length){p.people.push({k:free[0].k,n:free[0].n,from:m2t(a),to:m2t(b)});n++}return}
    var c=cands[0],op=c.h.p,e=c.h.e,w=span(e,op),i=op.people.indexOf(e);op.people.splice(i,1);
    if(w[0]<a)op.people.splice(i,0,{k:e.k,n:e.n,from:m2t(w[0]),to:m2t(a)});if(w[1]>b)op.people.push({k:e.k,n:e.n,from:m2t(b),to:m2t(w[1])});
    p.people.push({k:c.pe.k,n:c.pe.n,from:m2t(a),to:m2t(b)});n++;pulled.push(c.pe.n.split(' ')[0]+' from '+op.name+' '+hm(a)+'–'+hm(b))})});
  return{n:n,pulled:pulled}}
function reqSegs(su,p){if(!p.reqAt)return'';var on=p.reqAt.split(',').map(function(x){var a=x.split('-');return[t2m(a[0]),t2m(a[1])]});
  var segs=[];hoursOf(ipRanges(su,p)).forEach(function(h){var r=on.some(function(o){return h[0]>=o[0]&&h[1]<=o[1]});var l=segs[segs.length-1];if(l&&l.r===r&&l.b===h[0])l.b=h[1];else segs.push({a:h[0],b:h[1],r:r})});
  return'<div class="susplit">'+segs.map(function(x){return'<span class="'+(x.r?'on':'')+'"><b>'+H(hm(x.a)+'–'+hm(x.b))+'</b>'+(x.r?'Required':'Not required')+'</span>'}).join('')+'</div>'}
var FOH_AM=[['IPOS 6-8',4,ipReq(360,480),'06:00','08:00'],['IPOS 8-10',4,ipReq(480,600),'08:00','10:00'],['Expo 6-10',2,1,'06:00','10:00']].concat(FOH_REST);
var FOH_MID=[['Expo 10-2',2,1],['IPOS 10 & 12',4,4],['IPOS 11 & 1',4,3]].concat(FOH_REST);
var FOH_PM=(function(){var o=[['Expo',2,1]];for(var h=14;h<23;h++){var a=h%12||12,b=(h+1)%12||12;o.push(['IPOS '+a+'-'+b,4,ipReq(h*60,(h+1)*60),String(h).padStart(2,'0')+':00',String(h+1).padStart(2,'0')+':00'])}return o.concat(FOH_REST)})();
var BUILTIN=[{id:'b:foh-am',side:'foh',name:'FOH 5a–10a',from:'05:00',to:'10:00',rows:FOH_AM},{id:'b:foh-mid',side:'foh',name:'FOH 10a–2p',from:'10:00',to:'14:00',rows:FOH_MID},{id:'b:foh-pm',side:'foh',name:'FOH 2p–11p',from:'14:00',to:'23:00',rows:FOH_PM},
  {id:'b:boh-am',side:'boh',part:'Breakfast',name:'BOH 5a–2p',from:'05:00',to:'14:00',rows:[['Specials',1,0],['Regulars/Wrapping',1,0],['Biscuits/Buns',1,0],['Drive Thru Fries',1,0],['Nuggets/Minis',1,0],['Sides/Bowls & Burritos',1,0],['Front Counter Fries',1,0],['ERQA & Safe Daily Critical',1,0],['Machines',1,0],['Filets',1,0],['Nuggets',1,0],['Prep',1,0],['Dishes & Eggs',1,0]]},
  {id:'b:boh-pm',side:'boh',part:'After 10:30',name:'BOH 2p–11p',from:'14:00',to:'23:00',rows:[['Screens',1,0],['Boards',1,0],['Buns',1,0],['Fries 1',1,0],['Nuggets 1',1,0],['Nuggets 2',1,0],['Breader 1',1,0],['Breader 2',1,0],['Machines',1,0],['Prep',1,0],['Dishes',1,0],['Float',1,0],['ERQA & Safe Daily Critical',1,0]]}];
function builtins(side){return BUILTIN.filter(function(t){return(!side||t.side===side)&&(!KSD()||t.side===KSD())}).map(function(t){return{id:t.id,side:t.side,name:t.name,from:t.from,to:t.to,part:t.part||'',notes:'',pos:stdPos(t.rows),built:true}})}
function tpls(side){return builtins(side).concat(saved(side))}
function saved(side){return((S.db&&S.db.sutpl)||[]).filter(function(t){return(!side||t.side===side)&&(!KSD()||t.side===KSD())}).sort(function(a,b){return a.name.localeCompare(b.name)})}
/* Front counter (Levi, Dec 30 2026): 1 to 4 people. Required: 1 at all times, 2 from 8a to 8p. Spots 3 and 4 are extra. */
/* Expo runs until close (10p): no one is planned, required or placed on Expo after that (Levi, Dec 30 2026) */
function expoClose(su){if(!su||su.side!=='foh')return su;var a=t2m(su.from),b=t2m(su.to);if(a==null||b==null)return su;if(b<=a)b+=1440;if(!(a<CLOSE_M&&b>CLOSE_M))return su;
  su.pos.forEach(function(p){if(!/^\s*expo(\s*\d[\d\s\-–]*)?\s*$/i.test(p.name)||p.opt)return;var t=t2m(p.to);if(p.to&&t!=null&&t<=CLOSE_M&&t>a)return;p.to=m2t(CLOSE_M);if(!p.from)p.from=su.from;
    p.people.forEach(function(e){var et=t2m(e.to);if(e.to&&et!=null&&(et>CLOSE_M||et<a))e.to=m2t(CLOSE_M)});p.people=p.people.filter(function(e){var ef=t2m(e.from);return!(e.from&&ef!=null&&ef>=CLOSE_M)})});return su}
function fcReq(su){if(!su||su.side!=='foh')return su;var s0=t2m(su.from),s1=t2m(su.to);if(s0==null||s1==null)return su;if(s1<=s0)s1+=1440;var n=0;
  su.pos.forEach(function(p){if(p.name!==FC||p.opt)return;n++;delete p.reqAt;if(n===1){p.req=true;return}
    if(n===2){var a=Math.max(s0,480),b=Math.min(s1,1200);if(b>a&&(a>s0||b<s1)){p.req=true;p.reqAt=m2t(a)+'-'+m2t(b)}else p.req=b>a;return}
    /* spot 3 required 12p-1p and 5p-7p (Levi, Dec 30 2026) */
    if(n===3){var w=[[720,780],[1020,1140]].map(function(x){return[Math.max(s0,x[0]),Math.min(s1,x[1])]}).filter(function(x){return x[1]>x[0]});if(w.length){p.req=true;p.reqAt=w.map(function(x){return m2t(x[0])+'-'+m2t(x[1])}).join(',')}else p.req=false;return}p.req=false});return su}

function fromTpl(tp,date,from,to){var o=expoClose(fcReq({id:'',date:date,side:tp.side,part:tp.side==='boh'?(tp.part||''):'',from:from||tp.from,to:to||tp.to,pos:tp.pos.filter(function(x){var a=t2m(x.from);return!(tp.side==='foh'&&isIpos(x.name)&&a!=null&&a>=CLOSE_M&&a<CLOSE_M+120)}).map(function(x){return{id:uid(),name:x.name,from:x.from||'',to:x.to||'',req:tp.side==='foh'&&/^\s*expo(\s*\d[\d\s\-–]*)?\s*$/i.test(x.name)&&!x.opt?true:x.req,opt:!!x.opt,people:[]}}),extra:[],add:[],notes:tp.notes||''}));ensureBR(o);return o}
/* ---- areas: positions grouped into swipe columns (Outside, Drive Thru, Front Counter...). Columns are editable and saved for the store. ---- */
var AREA_DEF={foh:['Outside','Drive Thru','Front Counter','Other'],boh:['Primary','Secondary','Breading','Prep/Utility','Other']};
function areaCols(side){var a=S.db&&S.db.suareas&&S.db.suareas[side];return (a&&a.length)?a:AREA_DEF[side==='boh'?'boh':'foh'].map(function(n){return{n:n,p:[]}})}
function areaGuess(side,name,part){var x=String(name||'').toLowerCase().trim();
  if(side==='boh'){if(x==='nuggets'||/breader|breading|filet|machine/.test(x))return'Breading';
    if(/erqa|safe/.test(x))return part==='Breakfast'?'Secondary':'Prep/Utility';
    if(/front counter fries|nugget|mini|side|bowl|burrito|secondary|b&b/.test(x))return'Secondary';
    if(/prep|dish|egg|float|utility/.test(x))return'Prep/Utility';
    if(/special|regular|wrap|biscuit|bun|fries|screen|board|primary|hash/.test(x))return'Primary';
    return'Other'}
  if(/break\s*runner|catering/.test(x))return'Other';
  if(/ipos|expo|outside|traffic|captain/.test(x))return'Outside';
  if(/\bdt\b|drive.?thru/.test(x))return'Drive Thru';
  if(/\bfc\b|front counter|register|runner|mobile|secondary bagger|counter|cashier/.test(x))return'Front Counter';
  if(/drink|matcher|dessert|stuffer|bagg|stock/.test(x))return'Drive Thru';
  return'Other'}
function areaOf(side,name,cols,part){var k=String(name||'').trim().toLowerCase(),i;
  for(i=0;i<cols.length;i++)if((cols[i].p||[]).some(function(n){return String(n).trim().toLowerCase()===k}))return i;
  var g=areaGuess(side,name,part).toLowerCase();for(i=0;i<cols.length;i++)if(cols[i].n.toLowerCase()===g)return i;
  for(i=0;i<cols.length;i++)if(cols[i].n.toLowerCase()==='other')return i;return cols.length}
function layKey(){return S.mode==='view'&&S.cur&&S.cur.id?'suLayV':'suLay'}
function lay(){var k=layKey();if(S['_'+k])return S['_'+k];try{return localStorage.getItem(k)||'cols'}catch(e){return'cols'}}
function reqFirst(ix,su){return ix.filter(function(i){return isReq(su.pos[i])}).concat(ix.filter(function(i){return!isReq(su.pos[i])}))}
function canCols(){return !!(window.LV&&LV()>=2&&!KSD())}
function layBar(su){var L0=lay();return'<div class="sulaybar"><div class="sulay" role="group" aria-label="Layout"><button type="button" data-lay="cols" class="'+(L0==='cols'?'on':'')+'" aria-pressed="'+(L0==='cols')+'">Sections</button><button type="button" data-lay="list" class="'+(L0==='list'?'on':'')+'" aria-pressed="'+(L0==='list')+'">List</button></div>'+(L0==='cols'&&canCols()?'<button type="button" class="sucolsed" id="su_cols">Edit sections</button>':'')+'</div>'}
function layout(su,card){var ix=su.pos.map(function(p,i){return i});
  if(lay()==='list'){var rq=ix.filter(function(i){return isReq(su.pos[i])}),ot=ix.filter(function(i){return!isReq(su.pos[i])});
    return (rq.length?'<h4 class="sugrp">Required</h4><div class="supos">'+rq.map(function(i){return card(su.pos[i],i)}).join('')+'</div>':'')+(ot.length?(rq.length?'<h4 class="sugrp">Other positions</h4>':'')+'<div class="supos">'+ot.map(function(i){return card(su.pos[i],i)}).join('')+'</div>':'')}
  var cols=areaCols(su.side),names=cols.map(function(c){return c.n}),G=cols.map(function(){return[]});
  ix.forEach(function(i){var a=areaOf(su.side,su.pos[i].name,cols,su.part);if(a>=G.length){names.push('Other');G.push([])}G[Math.min(a,G.length-1)].push(i)});
  var out='';G.forEach(function(g,ci){if(!g.length)return;var open=g.filter(function(i){return!su.pos[i].people.length}).length;
    out+='<section class="sucol" aria-label="'+H(names[ci])+'"><div class="sucolh"><h3>'+H(names[ci])+'</h3><span class="small">'+g.length+' position'+(g.length===1?'':'s')+(open?' · '+open+' open':'')+'</span></div>'+reqFirst(g,su).map(function(i){return card(su.pos[i],i)}).join('')+'</section>'});
  return '<div class="sucols">'+out+'</div>'}
function wireLay(box,su){box.querySelectorAll('[data-lay]').forEach(function(b){b.onclick=function(){var k=layKey();S['_'+k]=b.dataset.lay;try{localStorage.setItem(k,b.dataset.lay)}catch(e){}render()}});
  var c=box.querySelector('#su_cols');if(c)c.onclick=function(){S.sheet={t:'cols',side:su.side,c:fillCols(su,JSON.parse(JSON.stringify(areaCols(su.side))))};S.arm='';render()}}
function fillCols(su,C){var names={};su.pos.forEach(function(p){names[p.name]=1});tmpl(su).forEach(function(n){names[n]=1});
  Object.keys(names).forEach(function(n){var k=n.toLowerCase();if(C.some(function(c){return(c.p||[]).some(function(x){return String(x).toLowerCase()===k})}))return;var a=Math.min(areaOf(su.side,n,C,su.part),C.length-1);C[a].p=(C[a].p||[]).concat([n])});return C}
function colsSheet(su){var C=S.sheet.c,names={};su.pos.forEach(function(p){names[p.name]=1});tmpl(su).forEach(function(n){names[n]=1});
  var h='<div class="sushh"><h3>Edit sections</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div>';
  h+='<h4 class="sush4">Sections ('+(su.side==='foh'?'Front of House':'Back of House')+')</h4><div class="sulist">'+C.map(function(c,i){return'<div class="sucolrow"><input data-cn="'+i+'" value="'+H(c.n)+'" aria-label="Section name" maxlength="30"><button class="sumini" data-cu="'+i+'" aria-label="Move up"'+(i?'':' disabled')+'>↑</button><button class="sumini" data-cd="'+i+'" aria-label="Move down"'+(i<C.length-1?'':' disabled')+'>↓</button><button class="sumini" data-cx="'+i+'" aria-label="Remove section"'+(C.length>1?'':' disabled')+'>✕</button></div>'}).join('')+'</div>'+
    '<button type="button" id="cl_add" style="margin-top:8px"'+(C.length>=12?' disabled':'')+'>+ Add section</button>';
  h+='<h4 class="sush4">Which section each position goes in</h4><div class="sulist">'+Object.keys(names).sort().map(function(n){var a=areaOf(su.side,n,C,su.part);return'<label class="sucolpos"><span>'+H(n)+'</span><select data-cp="'+H(n)+'">'+C.map(function(c,i){return'<option value="'+i+'"'+(i===a?' selected':'')+'>'+H(c.n)+'</option>'}).join('')+'</select></label>'}).join('')+'</div>';
  h+='<div class="actions" style="margin-top:14px"><button class="primary" id="cl_save">Save sections</button><button id="cl_reset">Use the standard sections</button></div><p class="small">Saved for every '+(su.side==='foh'?'FOH':'BOH')+' setup.</p>';
  return h}
function wireCols(box,su){var C=S.sheet.c,q=function(x){return box.querySelectorAll('.sush '+x)},g=function(id){return box.querySelector('.sush #'+id)};
  var setPos=function(n,ci){C.forEach(function(c){c.p=(c.p||[]).filter(function(x){return String(x).toLowerCase()!==n.toLowerCase()})});if(C[ci])C[ci].p.push(n)};
  q('[data-cn]').forEach(function(b){b.onchange=function(){var v=b.value.trim().slice(0,30);if(v)C[+b.dataset.cn].n=v;render()}});
  q('[data-cu]').forEach(function(b){b.onclick=function(){var i=+b.dataset.cu;if(i<1)return;var t=C[i];C[i]=C[i-1];C[i-1]=t;render()}});
  q('[data-cd]').forEach(function(b){b.onclick=function(){var i=+b.dataset.cd;if(i>=C.length-1)return;var t=C[i];C[i]=C[i+1];C[i+1]=t;render()}});
  q('[data-cx]').forEach(function(b){b.onclick=function(){if(C.length<2)return;C.splice(+b.dataset.cx,1);render()}});
  q('[data-cp]').forEach(function(b){b.onchange=function(){setPos(b.dataset.cp,+b.value);render()}});
  g('cl_add').onclick=function(){if(C.length>=12)return;C.push({n:'New section',p:[]});render()};
  g('cl_reset').onclick=function(){S.sheet.c=fillCols(su,AREA_DEF[su.side==='boh'?'boh':'foh'].map(function(n){return{n:n,p:[]}}));render()};
  g('cl_save').onclick=function(){var b=this;b.disabled=true;
    /* store every position's column by name, so a renamed column keeps its positions */
    var names={};su.pos.forEach(function(p){names[p.name]=1});tmpl(su).forEach(function(n){names[n]=1});var fixed=C.map(function(c){return{n:c.n,p:[]}});
    Object.keys(names).forEach(function(n){var a=areaOf(su.side,n,C,su.part);if(fixed[a])fixed[a].p.push(n)});
    C.forEach(function(c,i){(c.p||[]).forEach(function(n){if(!names[n])fixed[i].p.push(n)})});
    call({op:'suareas',side:su.side,cols:fixed}).then(function(){toast('Sections saved.');S.sheet=null;render()},function(e){b.disabled=false;toast(e.message)})}}
function viewCard(su,p){return '<div class="card sucard'+(p.people.length?'':' sunone')+(isReq(p)&&!p.people.length?' sureqopen':'')+'"><div class="suhead"><b>'+H(p.name)+(p.reqAt?' <span class="sureq supart">Part req</span>':isReq(p)?' <span class="sureq">Required</span>':isOpt(p)?' <span class="sureq suopt">Not req</span>':'')+'</b>'+(p.from&&p.to?'<span class="small">'+H(rng(p.from,p.to))+'</span>':'')+'</div>'+reqSegs(su,p)+
    (p.people.length?p.people.filter(function(x){return!x.bz}).map(function(x){var sh=dayShifts(su,x.k);return'<button class="suvp" data-per="'+H(x.k)+'">'+av(x.n)+'<span class="suvn"><b>'+H(x.n)+' '+bPill(su,x.k)+tnPill(x)+'</b>'+(isBR(p)?(covOn()?runLine(su,x.k):''):covLine(su,x.k,0,p.name))+'<small>'+H(blockTxt(su,p,x)||restTxt(su,p,x)||(sh.length?shTxt(sh):''))+'</small>'+(altInfo(su,x.k)?'<small class="sualt">↔ Swaps with '+H(altInfo(su,x.k).bn)+' every '+every(altInfo(su,x.k))+' · '+H(bzRange(su,p,x.k))+'</small>':'')+'</span></button>'}).join(''):'<p class="small" style="margin:6px 0 0'+(isReq(p)?';color:#d0021b;font-weight:700':'')+'">Open'+(isReq(p)?' · required':'')+'</p>')+'</div>'}
function editCard(su,p,i,sel){var h='',bs=bubSpot(su,p);var r=sel?rating(sel.k,p.name):null,isFC=p.name===FC;
    h+='<div class="card sucard'+(p.people.length?'':' sunone')+(isReq(p)&&!p.people.length?' sureqopen':'')+(sel?'':' sutap')+'" data-pick="'+i+'"><div class="suhead"><b>'+H(p.name)+(p.reqAt?' <span class="sureq supart">Part req</span>':isReq(p)?' <span class="sureq">Required</span>':isOpt(p)?' <span class="sureq suopt">Not req</span>':'')+'</b>'+(sel?rPill(sel.k,p.name):'')+
      '<span class="sutools"><button class="sumini" data-pedit="'+i+'" title="Edit position" aria-label="Edit '+H(p.name)+'">✎</button><button class="sumini" data-ptog="'+i+'" title="Position time" aria-label="Position time">'+IC('clock')+'</button><button class="sumini" data-poscopy="'+i+'" title="Copy position"'+(isFC&&fcCount(su)>=FCMAX?' disabled':'')+'>⧉</button><button class="sumini" data-posdel="'+i+'" title="Remove position"'+(isFC&&fcCount(su)<=1?' disabled':'')+'>✕</button></span></div>'+
      (bs?'':p.reqAt?reqSegs(su,p):!S.ot['p'+p.id]&&(p.from&&p.to||isRot(p))&&blockTxt(su,p,{})?'<div class="small" style="margin:-4px 0 6px">'+H(blockTxt(su,p,{}))+'</div>':'')+((S.ot['p'+p.id]||(p.from?!p.to:!!p.to))?'<div class="sutime">'+tsel('data-pf="'+i+'" aria-label="Position from"',p.from,'From')+'<span class="small">to</span>'+tsel('data-pt="'+i+'" aria-label="Position to"',p.to,'To')+'</div>':'');
    h+='<!--P-->';if(bs&&!sel)h+=bubHtml(su,p,i);else{p.people.forEach(function(x,j){if(x.bz&&!S.ot['bz'+p.id+x.bz])return;var need=false,bad=false,on=sel&&sel.from==='pos'&&sel.pi===i&&sel.ii===j;
      var showT=need||x.from||x.to||S.ot['x'+p.id+'.'+j];
      var hs=halfSide(su,p,x),hr=hs<0?null:ipRanges(su,p)[hs];
      var brx=isBR(p)?brFor(su,x.k):null;h+='<div class="superson'+(on?' on':'')+(bad?' bad':'')+(hs<0?'':' suhalf'+(hs?' suhalf-r':''))+'" data-drag="'+i+'.'+j+'"><div class="suprow"><button class="suname" '+(brx?'data-brp':'data-per')+'="'+H(x.k)+'"><b>'+H(x.n)+' '+bPill(su,x.k)+tnPill(x)+'</b>'+(brx?(covOn()?runLine(su,x.k):'<small class="subrf">Break runner</small>'):covLine(su,x.k,0,p.name))+(hr?'<small>'+H(hm(hr[0])+'–'+hm(hr[1])+' only')+'</small>':x.from&&x.to?'<small>'+H(rng(x.from,x.to))+'</small>':restTxt(su,p,x)?'<small>'+H(restTxt(su,p,x))+'</small>':'')+(x.bz?'<small class="sualt">↔ buddy swap (auto)</small>':altInfo(su,x.k)?'<small class="sualt">↔ Swaps with '+H(altInfo(su,x.k).bn)+' every '+every(altInfo(su,x.k))+' · '+H(bzRange(su,p,x.k))+'</small>':'')+'</button>'+budBtn(su,x)+hrsBtn(su,p,x,i,j)+
        (showT||hs>=0?'':'<button class="sumini" data-xtog="'+i+'.'+j+'" title="Set a time" aria-label="Set a time">'+IC('clock')+'</button>')+(hs>=0?'':''+(S.sel&&S.sel.cp&&S.sel.k===x.k?'<button class="sumini supaste" data-xcopy="'+i+'.'+j+'" title="Cancel paste">Paste</button>':'<button class="sumini" data-xcopy="'+i+'.'+j+'" title="Copy name">⧉</button>')+'')+'<button class="sumini" data-xdel="'+i+'.'+j+'" title="Take off">✕</button></div>'+
        (showT?'<div class="sutime">'+tsel('data-xf="'+i+'.'+j+'" aria-label="From"',x.from,'From')+'<span class="small">to</span>'+tsel('data-xt="'+i+'.'+j+'" aria-label="To"',x.to,'To')+'</div>':'')+'</div>'+
        (!x.bz&&altInfo(su,x.k)&&p.people.some(function(y){return y.bz===bzKey(su,x.k)})?'<button class="subz" data-bzt="'+H(p.id+bzKey(su,x.k))+'">'+(S.ot['bz'+p.id+bzKey(su,x.k)]?'Hide each time':'Show each time ('+p.people.filter(function(y){return y.bz===bzKey(su,x.k)}).length+' more)')+'</button>':'')+(bad?'<p class="small" style="color:var(--bad);margin:2px 0 6px">On this setup more than once: time frame needed.</p>':'')});
    h+='<!--/P-->';if(sel)h+='<button class="suplace" data-place="'+i+'">'+(sel.cp?'Paste ':'Place ')+H(sel.n)+' here</button>';
    else h+='<button class="suaddp" type="button" data-pickb="'+i+'">+ '+(p.people.length?'Add someone':'Place someone')+'</button>';}
    h+='</div>'
  return h}
/* ---- Auto-fill / Aces: pick the time frame first (Dec 19 2026) ---- */
function fillSheet(su){var F=S.sheet,whole=!F.win;var f=F.wf||su.from,t=F.wt||su.to;
  var tnL=F.tn?traineesOn(su):[];
  return'<div class="sushh"><h3>'+(F.tn?IC('grad')+' Trainees':F.aces?IC('award')+' Aces in their places':IC('shuffle')+' Auto-fill')+'</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div>'+
    '<h4 class="sush4">Time frame</h4><div class="sulist">'+
    '<label class="chk"><input type="radio" name="fl_w" value="all"'+(whole?' checked':'')+'> <span><b>Whole setup</b><br><span class="small">'+H(rng(su.from,su.to))+'</span></span></label>'+
    '<label class="chk"><input type="radio" name="fl_w" value="win"'+(whole?'':' checked')+'> <span><b>Only part of the setup</b><br><span class="small">Fills spots that are open in this time. Each person placed gets this time.</span></span></label></div>'+
    (whole?'':'<div class="sutime" style="margin-top:10px">'+tsel('id="fl_f" aria-label="From"',f)+'<span class="small">to</span>'+tsel('id="fl_t" aria-label="To"',t)+'</div>')+
    (F.tn?'<h4 class="sush4">People with a training plan on this setup</h4>'+(tnL.length?'<div class="sulist">'+tnL.map(function(pe){var n=npOf(pe.k);return'<div class="small"><b>'+H(pe.n)+'</b> · now: '+H(n.pos)+'</div>'}).join('')+'</div>':'<p class="small">No one on this setup has a training plan.</p>')+
      '<p class="small">Each trainee goes on the position they need next and gets a trainer or team leader on the same position. If none is free, one is moved and the required spots left open are filled.</p>'+(LV2()?'<button type="button" id="fl_needs">Open Training needs</button>':''):'')+
    '<p class="small" id="fl_err" style="color:var(--bad)"></p><div class="actions" style="margin-top:8px"><button class="primary" id="fl_go">'+(F.tn?'Place trainees':'Fill open positions')+'</button></div>'}
function wireFill(box,su){var F=S.sheet,g=function(id){return box.querySelector('.sush #'+id)};
  box.querySelectorAll('.sush input[name=fl_w]').forEach(function(r){r.onchange=function(){F.win=r.value==='win';if(F.win&&!F.wf){F.wf=su.from;F.wt=su.to}render()}});
  var ff=g('fl_f'),ft=g('fl_t');if(ff)ff.onchange=function(){F.wf=this.value};if(ft)ft.onchange=function(){F.wt=this.value};
  var fn=g('fl_needs');if(fn)fn.onclick=function(){if(S.dirty&&!confirm('Leave this setup without saving?'))return;S.sheet=null;S.dirty=false;if(window.trOpen)trOpen('needs')};
  g('fl_go').onclick=function(){var aces=F.aces;if(!F.win){S.sheet=null;if(F.tn)trainFill(su);else autoFill(su,aces);return}
    var a=t2m(F.wf),b=t2m(F.wt);if(a==null||b==null||a===b){g('fl_err').textContent='Pick a From and a To that are different.';return}
    S.sheet=null;if(F.tn)trainFill(su,F.wf,F.wt);else windowFill(su,aces,F.wf,F.wt)}}
/* Guard for every automation button (Auto-fill, Aces, part-of-setup fill, Trainees): at most 4 on IPOS in an hour,
   and no one on IPOS more than 2 hours in a row (1 hour May-Sep, 11a-7p). Only people this run placed are cut back;
   the hours cut go to Break runner. People placed by hand are never moved. (Levi, Dec 30 2026) */
function ipSnap(su){var o=[];su.pos.forEach(function(p){p.people.forEach(function(e){o.push(e)})});return o}
function ipGuard(su,before){if(!su||su.side!=='foh')return 0;var s0=t2m(su.from),s1=t2m(su.to);if(s0==null||s1==null)return 0;if(s1<=s0)s1+=1440;
  var mon=+String(su.date).slice(5,7),summer=mon>=5&&mon<=9,lim=function(h){var m=h%1440;return summer&&m>=660&&m<1140?1:2};
  var H=[];for(var h=Math.floor(s0/60)*60;h<s1;h+=60)H.push(h);
  var hrsOf=function(p,e){var ws=isRot(p)&&!e.from&&!e.to?rotBlocks(su,p,e):[spanOf(su,p,e)];return H.filter(function(h){return ws.some(function(w){if(!w)return false;var a=w[0],b=w[1];if(a<s0-60){a+=1440;b+=1440}return Math.min(b,h+60)>Math.max(a,h)})})};
  var old=[],neu=[];su.pos.forEach(function(p,i){if(!isIpos(p.name))return;p.people.forEach(function(e){if(e.bz||!e.k)return;var r={p:p,i:i,e:e,h:hrsOf(p,e)};(before.indexOf(e)>=0?old:neu).push(r)})});
  if(!neu.length)return 0;
  var cnt={},on={};old.forEach(function(r){r.h.forEach(function(h){cnt[h]=(cnt[h]||0)+1;(on[r.e.k]=on[r.e.k]||{})[h]=1})});
  var cut=[];neu.forEach(function(r){var keep=[];r.h.forEach(function(h){var me=on[r.e.k]||{},run=1;for(var q=h-60;me[q];q-=60)run++;if((cnt[h]||0)>=4||run>lim(h)){cut.push({k:r.e.k,n:r.e.n,h:h});return}keep.push(h);cnt[h]=(cnt[h]||0)+1;(on[r.e.k]=on[r.e.k]||{})[h]=1});r.keep=keep});
  if(!cut.length)return 0;
  neu.forEach(function(r){if(r.keep.length===r.h.length)return;var p=r.p,e=r.e,ix=p.people.indexOf(e);if(!r.keep.length){p.people.splice(ix,1);return}
    if(isRot(p)&&!e.from&&!e.to){e.only=r.keep.map(function(h){return h%1440}).join(',');return}
    var runs=[];r.keep.forEach(function(h){var l=runs[runs.length-1];if(l&&l[1]===h)l[1]=h+60;else runs.push([h,h+60])});
    var sp=spanOf(su,p,e);runs.forEach(function(w,j){var a=Math.max(w[0],sp[0]),b=Math.min(w[1],sp[1]);var x=j?JSON.parse(JSON.stringify(e)):e;x.from=m2t(a);x.to=m2t(b);if(j)p.people.splice(ix+j,0,x)})});
  var bi=ensureBR(su),br=su.pos[bi],by={};cut.forEach(function(c){(by[c.k]=by[c.k]||{n:c.n,h:[]}).h.push(c.h)});
  Object.keys(by).forEach(function(k){var hs=by[k].h.sort(function(a,b){return a-b}),runs=[];hs.forEach(function(h){var l=runs[runs.length-1];if(l&&l[1]===h)l[1]=h+60;else runs.push([h,h+60])});
    runs.forEach(function(w){var a=Math.max(w[0],s0),b=Math.min(w[1],s1);br.people.push({k:k,n:by[k].n,from:m2t(a),to:m2t(b)})})});
  return cut.length}
/* Drinks Support: not filled before 10a Mon-Thu, 9a Fri, 8a Sat (Levi, Jan 1 2027) */
function dsFrom(date){var p=String(date||'').split('-');if(p.length<3)return 600;var d=new Date(+p[0],+p[1]-1,+p[2]).getDay();return d===5?540:d===6?480:600}
function isDSup(n){return/^\s*drinks?\s*support\s*$/i.test(String(n||''))}
/* hours where 1 on Expo is enough: 6-7a every day; 8-9p Mon-Thu; 9-10p Fri-Sat (Levi, Jan 1 2027) */
function oneExpo(date,m){m=((m%1440)+1440)%1440;if(m>=360&&m<420)return true;var p=String(date||'').split('-');if(p.length<3)return false;var d=new Date(+p[0],+p[1]-1,+p[2]).getDay();if(d>=1&&d<=4)return m>=1200&&m<1260;if(d===5||d===6)return m>=1260&&m<1320;return false}
/* Lower priority, not off (Levi, Jan 1 2027): these spots are filled only after every other spot, with people left over, before Break runner.
   Mobile drinks and Desserts before 10a; Drinks Support before 10a Mon-Thu, 9a Fri, 8a Sat;
   the 2nd Expo 6-7a every day, 8-9p Mon-Thu, 9-10p Fri-Sat. */
function isExpoN(n){return/^\s*expo(\s*\d[\d\s\-–]*)?\s*$/i.test(String(n||''))}
/* spots that wait until Break runner has enough people for the breaks (Levi, Jan 1 2027):
   Mobile drinks and Desserts before 10a, Drinks Support before its start time */
function lowBR(su,i,m){var n=su.pos[i].name;m=((m%1440)+1440)%1440;return(isMobileDr(n)&&m<600)||(/^\s*desserts?\s*$/i.test(n)&&m<600)||(isDSup(n)&&m<dsFrom(su.date))}
/* how many Break runners an hour needs: breaks owed on this setup spread over the break window, at most the 'out at once' limit */
function brNeed(su,s0,s1){if(su.side!=='foh')return function(){return 0};var L=autoLim(su),B=0,N=0;pool(su).forEach(function(pe){var w=owed(su,pe.k);if(w.n>0){N++;B+=w.n*(w.min||30)}});
  var a=Math.max(s0,L.first||s0),win=Math.max(60,s1-a-(L.lunch&&a<780&&s1>720?60:0)),per=N?Math.min(L.cap||2,Math.max(1,Math.ceil(B/win))):0;
  return function(h){var m=h[0];if(!per||h[1]<=a)return 0;if(L.lunch&&m%1440>=720&&m%1440<780)return 0;return per}}
function lowSpot(su,i,m){var p=su.pos[i],n=p.name;m=((m%1440)+1440)%1440;
  if(isMobileDr(n)&&m<600)return true;if(/^\s*desserts?\s*$/i.test(n)&&m<600)return true;if(isDSup(n)&&m<dsFrom(su.date))return true;

  if(isExpoN(n)&&oneExpo(su.date,m)){var first=-1;su.pos.forEach(function(q,k){if(first<0&&isExpoN(q.name)&&!isOpt(q))first=k});return i!==first}
  return false}
function windowFill(su,aces,f,t){var a=t2m(f),b=t2m(t),s0=t2m(su.from);var B0=ipSnap(su);if(b<=a)b+=1440;if(s0!=null&&a<s0&&a+1440<=t2m(su.to)+1440){}
  var len=b-a,ovl=function(x,y){if(x==null||y==null)return len;if(y<=x)y+=1440;return Math.max(0,Math.min(b,y)-Math.max(a,x))};
  var span=function(e,p){return[t2m(e.from||p.from||su.from),t2m(e.to||p.to||su.to)]};
  var busy=function(k){return su.pos.some(function(p){return p.people.some(function(e){if(e.k!==k)return false;var w=span(e,p);return ovl(w[0],w[1])>0})})};
  var covW=function(pe){if(!pe.sh.length)return 1;var o=0;pe.sh.forEach(function(x){o+=Math.max(0,Math.min(b,x.e)-Math.max(a,x.s))});return Math.min(1,o/len)};
  var byK={},left={};pool(su).forEach(function(pe){if(unavR(su,pe.n).some(function(w){return w[0]<b&&w[1]>a}))return;if(!busy(pe.k)&&covW(pe)>=0.5){byK[pe.k]=pe;left[pe.k]=1}});
  var open=[];su.pos.forEach(function(p,i){if(isOpt(p))return;if(ovl(t2m(p.from||su.from),t2m(p.to||su.to))<=0)return;if(/secondary\s*bag/i.test(p.name)&&!(ovl(660,840)>0||ovl(1020,1140)>0))return;if(/^\s*dining\s*room\s*$/i.test(p.name))return;
    if(p.people.some(function(e){var w=span(e,p);return ovl(w[0],w[1])>0}))return;open.push(i)});
  var lbl=rng(f,t);
  if(!open.length){toast('Every position has someone from '+lbl+'.');render();return}
  if(!Object.keys(left).length){toast('No one is free from '+lbl+'. Everyone working then is already placed.');render();return}
  var nA=0,nK=0,nR=0,put=function(i,k){var q=su.pos[i],ne={k:k,n:byK[k].n,from:f,to:t};if(isRot(q)){var lh=ipRanges(su,q),inw=lh.filter(function(z){return[0,1440].some(function(dd){return Math.min(z[1],b+dd)>Math.max(z[0],a+dd)})});ne.from='';ne.to='';if(inw.length&&inw.length<lh.length)ne.only=inw.map(function(z){return z[0]%1440}).join(',')}q.people.push(ne);delete left[k];open.splice(open.indexOf(i),1)};
  var knowers=function(i){if(aces&&isMobileDr(su.pos[i].name))return[];return Object.keys(left).filter(function(k){return knows(su,k,su.pos[i].name)>0&&allowed(su,i,k,aces)})};
  var phase=function(idx){var mine=function(){return idx.filter(function(i){return open.indexOf(i)>=0})};
    if(aces){var pairs=[];mine().forEach(function(i){if(isMobileDr(su.pos[i].name))return;Object.keys(left).forEach(function(k){var r=knows(su,k,su.pos[i].name);if(r>0&&allowed(su,i,k,aces))pairs.push({i:i,k:k,s:r+(aceNine(su,i)?5:0)+covW(byK[k])*0.5+Math.random()*0.01})})});
      pairs.sort(function(x,y){return y.s-x.s}).forEach(function(x){if(open.indexOf(x.i)>=0&&left[x.k]){put(x.i,x.k);nA++}})}
    for(var g=0;g<200;g++){var best=null,bc=1e9;mine().forEach(function(i){var c=knowers(i).length;if(c&&c<bc){bc=c;best=i}});if(best==null)break;
      var cands=knowers(best),score=function(k){return open.filter(function(j){return knows(su,k,su.pos[j].name)>0}).length+Math.random()*0.9};cands.sort(function(x,y){return score(x)-score(y)});put(best,cands[0]);nK++}
    mine().sort(function(){return Math.random()-0.5}).forEach(function(i){var ks=Object.keys(left).filter(function(k){return allowed(su,i,k,aces)});if(!ks.length)return;var good=ks.filter(function(k){return knows(su,k,su.pos[i].name)!==0});var pick=good.length?good:ks;put(i,pick[Math.floor(Math.random()*pick.length)]);nR++})};
  var lowW=function(i){return lowSpot(su,i,a)};phase(open.filter(function(i){return isReq(su.pos[i])&&!su.pos[i].reqAt&&!lowW(i)}));phase(open.filter(function(i){return!lowW(i)}));phase(open.slice());/* low spots last (Levi, Jan 1 2027) */
  var nG=ipGuard(su,B0);applyIpos(su);var pr={n:0,pulled:[]};
  chg();render();var reqOpen=open.filter(function(i){return isReq(su.pos[i])&&!su.pos[i].reqAt}).length;
  var msg=lbl+': '+(aces?nA+' aces on their best positions, ':'')+nK+' on positions they know'+(nR?', '+nR+' at random':'')+'.';
  if(reqOpen)msg+=' '+reqOpen+' required still open (not enough people).';else if(open.length)msg+=' '+open.length+' still open.';
  if(pr.pulled.length)msg+=' For the extra IPOS: '+pr.pulled.join('; ')+'.';
  if(nG)msg+=' IPOS kept to 4 an hour and 2 hours in a row: '+nG+' hour'+(nG>1?'s':'')+' moved to Break runner.';
  var nBk=quietBreaks(su),nSet=brSettle(su);if(nBk)msg+=' '+nBk+' break'+(nBk>1?'s':'')+' planned.';if(nSet)msg+=' '+nSet+' on Break runner while they cover breaks.';
  toast(msg+' Check it, then Save.')}
/* ---- Trainees: people with a training plan go on their priority position, paired with a trainer or team leader (Dec 26 2026) ---- */
function npOf(k){var p=pRec(k);if(!p)return null;if(p.np!==undefined)return p.np;var pl=(p.plans||[]).filter(function(x){return x.status!=='done'&&x.steps.some(function(s){return!s.done&&s.pos})})[0];if(!pl)return null;var st=pl.steps.filter(function(s){return!s.done&&s.pos})[0];return{pos:st.pos,plan:pl.id,step:st.id,title:pl.title}}
function tnPill(x){return x.tn?'<span class="surate sutn">training</span>':x.tt?'<span class="surate sutt">trainer</span>':''}
function LV2(){return!!(window.LV&&LV()>=2&&!KSD())}
function trainers(){return (S.db&&S.db.trainers)||[]}
function trRole(k,su){var t=trainers().filter(function(x){return keyOf(x.name)===k&&(!su||x.side==='both'||x.side===su.side)})[0];return t?t.role:''}
function traineesOn(su){return pool(su).filter(function(pe){return npOf(pe.k)&&!trRole(pe.k,su)})}
function setupNameFor(su,pos){var n=null;tmpl(su).concat(su.pos.map(function(p){return p.name})).forEach(function(x){if(!n&&skillFor(x)===pos)n=x});return n||pos}
function trainFill(su,f,t){var B0=ipSnap(su);var whole=!f;f=f||su.from;t=t||su.to;var a=t2m(f),b=t2m(t);if(a==null||b==null){toast('Set the setup time frame first.');return}if(b<=a)b+=1440;var len=b-a;
  var ovl=function(x,y){if(x==null||y==null)return len;if(y<=x)y+=1440;return Math.max(0,Math.min(b,y)-Math.max(a,x))};
  var span=function(e,p){var x=t2m(e.from||p.from||su.from),y=t2m(e.to||p.to||su.to);if(y!=null&&x!=null&&y<=x)y+=1440;return[x,y]};
  var covW=function(pe){if(!pe.sh.length)return 1;var o=0;pe.sh.forEach(function(x){o+=Math.max(0,Math.min(b,x.e)-Math.max(a,x.s))});return Math.min(1,o/len)};
  var P=pool(su),byK={};P.forEach(function(pe){byK[pe.k]=pe});
  var inPos=function(i,k){return su.pos[i].people.some(function(e){var w=span(e,su.pos[i]);return e.k===k&&!e.bz&&ovl(w[0],w[1])>0})};
  var busy=function(k){return su.pos.some(function(p,i){return inPos(i,k)})};
  var vacate=function(k){var out=[];su.pos.forEach(function(p,i){var keep=[];p.people.forEach(function(e){var w=span(e,p);if(e.k!==k||e.bz||ovl(w[0],w[1])<=0){keep.push(e);return}out.push(i);
      if(!whole){if(w[0]<a)keep.push({k:e.k,n:e.n,from:m2t(w[0]),to:f});if(w[1]>b)keep.push({k:e.k,n:e.n,from:t,to:m2t(w[1])})}});p.people=keep});return out};
  var put=function(i,k,x){var e={k:k,n:byK[k]?byK[k].n:nameOf(su,k),from:whole?'':f,to:whole?'':t};for(var z in x)e[z]=x[z];su.pos[i].people.push(e)};
  var occupied=function(i){return su.pos[i].people.some(function(e){var w=span(e,su.pos[i]);return!e.bz&&ovl(w[0],w[1])>0})};
  var newInst=function(pos){var nm=setupNameFor(su,pos),src=su.pos.filter(function(p){return p.name===nm})[0];su.pos.push({id:uid(),name:nm,from:src?src.from:'',to:src?src.to:'',req:false,people:[]});return su.pos.length-1};
  var spotFor=function(I,pos){var nm=setupNameFor(su,pos),fr=I.filter(function(i){return!occupied(i)}),e=fr.filter(function(i){return su.pos[i].name===nm})[0];return e!=null?e:newInst(pos)};
  var nT=0,nP=0,nMv=0,nB=0,none=[],vac=[],done={};
  var list=traineesOn(su).filter(function(pe){return covW(pe)>=0.5}).sort(function(x,y){return covW(y)-covW(x)});
  if(!list.length){toast('No one with a training plan works '+(whole?'this setup':'from '+rng(f,t))+'. Make plans in Training needs.');return}
  list.forEach(function(pe){var k=pe.k,pos=npOf(k).pos,I=function(){var o=[];su.pos.forEach(function(p,i){if(skillFor(p.name)===pos)o.push(i)});return o};
    /* already on the right position next to a trainer: leave it */
    var ok=I().some(function(i){return inPos(i,k)&&su.pos[i].people.some(function(e){return e.k!==k&&trRole(e.k,su)&&ovl.apply(null,span(e,su.pos[i]))>0})});if(ok){done[k]=1;return}
    vac=vac.concat(vacate(k));
    var knowsIt=function(x){return knows(su,x,setupNameFor(su,pos))>0};
    var paired=function(x){return su.pos.some(function(p){return p.people.some(function(e){return e.k===x&&e.tt})})};
    /* 1. a trainer is already on that position */
    var hit=null;I().forEach(function(i){if(hit)return;su.pos[i].people.forEach(function(e){var w=span(e,su.pos[i]);if(!hit&&trRole(e.k,su)&&!e.tt&&ovl(w[0],w[1])>0){hit={i:i,e:e}}})});
    if(hit){hit.e.tt=k;put(hit.i,k,{tn:1});nT++;nP++;return}
    /* 2. a free trainer who knows it */
    var cands=P.filter(function(x){return x.k!==k&&trRole(x.k,su)&&covW(x)>=0.5&&!paired(x.k)&&knowsIt(x.k)});
    var free=cands.filter(function(x){return!busy(x.k)}),pick=null,mv=false;
    var best=function(arr){return arr.sort(function(x,y){return(trRole(y.k,su)==='tr')-(trRole(x.k,su)==='tr')||rScore(y.k,setupNameFor(su,pos))-rScore(x.k,setupNameFor(su,pos))})[0]};
    if(free.length)pick=best(free);else if(cands.length){pick=best(cands);mv=true}
    var i=spotFor(I(),pos);
    if(pick){if(mv){vac=vac.concat(vacate(pick.k));nMv++}put(i,pick.k,{tt:k});put(i,k,{tn:1});nT++;nP++}
    else{put(i,k,{tn:1});nT++;none.push(pe.n.split(' ')[0])}});
  /* backfill required positions that were left open */
  vac.filter(function(v,j,arr){return arr.indexOf(v)===j}).forEach(function(i){var p=su.pos[i];if(!isReq(p)||occupied(i))return;
    var fr=P.filter(function(x){return!busy(x.k)&&covW(x)>=0.5&&!npOf(x.k)}),kn=fr.filter(function(x){return knows(su,x.k,p.name)>0}),use=kn.length?kn:fr.filter(function(x){return knows(su,x.k,p.name)!==0});
    if(!use.length)use=fr;if(!use.length)return;use.sort(function(x,y){return rScore(y.k,p.name)-rScore(x.k,p.name)});put(i,use[0].k,{});nB++});
  ipGuard(su,B0);applyIpos(su);
  chg();render();var lbl=whole?'':rng(f,t)+': ';
  var msg=lbl+nT+' trainee'+(nT===1?'':'s')+' placed'+(nP?', '+nP+' paired with a trainer or team leader':'')+(nMv?' ('+nMv+' moved from another position)':'')+(nB?', '+nB+' required position'+(nB>1?'s':'')+' backfilled':'')+'.';
  if(none.length)msg+=' No trainer free for '+none.join(', ')+'.';if(Object.keys(done).length)msg+=' '+Object.keys(done).length+' already paired.';
  toast(msg+' Check it, then Save.')}
/* someone on a set-time spot (IPOS 2-3, IPOS 6-8…) plus an untimed spot: the untimed spot shows the rest of their time */
function spanOf(su,p,e){var a=t2m(e.from||p.from||su.from),b=t2m(e.to||p.to||su.to);if(a==null||b==null)return null;if(b<=a)b+=1440;return[a,b]}
function isRot(p){return/\d{1,2}\s*&\s*\d{1,2}/.test(String(p.name||''))&&isIpos(p.name)}
function isTimed(p,e){return!!(e.from||e.to||p.from||p.to||isRot(p))}
/* a person on a take-turns IPOS spot (10 & 12) can work both hours or only some: e.only = start minutes, e.g. "720" = 12p-1p only */
function onlyOf(e){return String(e&&e.only||'').split(',').filter(Boolean).map(Number)}
function rotBlocks(su,p,e){var r=ipRanges(su,p),o=onlyOf(e),f=r;if(o.length){f=r.filter(function(z){return o.indexOf(z[0]%1440)>=0});if(!f.length)f=r}
  /* a nameplate with its own time (e.g. 11-12) only covers the lane hours inside that time; before, it showed and counted every lane hour (Levi saw 5 on IPOS, Dec 31 2026) */
  if(e&&e.from&&e.to){var a=t2m(e.from),b=t2m(e.to);if(a!=null&&b!=null){if(b<=a)b+=1440;f=f.filter(function(z){return[0,1440,-1440].some(function(d){return Math.min(z[1],b+d)>Math.max(z[0],a+d)})})}}return f}
function reqStarts(su,p){return'';if(!p.reqAt||!isRot(p))return'';var on=p.reqAt.split(',').map(function(x){var a=x.split('-');return[t2m(a[0]),t2m(a[1])]});
  var all=ipRanges(su,p),r=all.filter(function(z){return on.some(function(o){return z[0]%1440>=o[0]&&z[1]%1440<=(o[1]||1440)})});return r.length&&r.length<all.length?r.map(function(z){return z[0]%1440}).join(','):''}
function newEnt(su,p,k,n){var e={k:k,n:n,from:'',to:''},o=reqStarts(su,p);if(o)e.only=o;return e}
/* nameplate width shows the hours: full = both hours, half on the left = first hour only, half on the right = second hour only */
function halfSide(su,p,x){return-1;if(!isRot(p)||x.from||x.to||x.bz)return-1;var r=ipRanges(su,p),o=onlyOf(x);if(r.length!==2||o.length!==1)return-1;return r[0][0]%1440===o[0]?0:1}
function canHalf(su,p,x){return isRot(p)&&!x.from&&!x.to&&!x.bz&&ipRanges(su,p).length===2}
function hrsBtn(su,p,x,i,j){if(!canHalf(su,p,x))return'';var r=ipRanges(su,p),hs=halfSide(su,p,x),t=hs<0?'Both hours':hm(r[hs][0])+'–'+hm(r[hs][1])+' only';
  return'<button class="sumini suhrs" data-hrs="'+i+'.'+j+'" title="'+H(t)+'. Tap to change." aria-label="'+H(x.n)+' works '+H(t)+'. Tap to change hours."><svg viewBox="0 0 24 16" width="22" height="15" aria-hidden="true"><rect x="1" y="2" width="9.5" height="12" rx="2" fill="'+(hs===1?'none':'currentColor')+'" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="2" width="9.5" height="12" rx="2" fill="'+(hs===0?'none':'currentColor')+'" stroke="currentColor" stroke-width="1.6"/></svg></button>'}
/* 3rd and 4th spot of IPOS 10 & 12 / IPOS 11 & 1: one bubble per hour. Drag a name into one or both bubbles. */
function bubSpot(su,p){return false;if(!p||!isRot(p)||ipRanges(su,p).length!==2)return false;var k=p.name+'|'+(p.from||'')+'|'+(p.to||''),n=0,me=-1;
  su.pos.forEach(function(q){if(q.name+'|'+(q.from||'')+'|'+(q.to||'')===k){if(q===p)me=n;n++}});return me>=2}
function inHr(su,p,x,h){var r=ipRanges(su,p)[h];return!!r&&rotBlocks(su,p,x).some(function(z){return z[0]===r[0]})}
function hrReq(su,p,h){var r=ipRanges(su,p)[h];if(!r)return false;if(!p.reqAt)return isReq(p);return p.reqAt.split(',').some(function(x){var a=x.split('-');return r[0]%1440>=t2m(a[0])&&r[1]%1440<=(t2m(a[1])||1440)})}
var RECY='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 19H4.8a1.8 1.8 0 0 1-1.6-2.7L5.6 12"/><path d="M11 19h8.2a1.8 1.8 0 0 0 1.6-2.7l-1.3-2.2"/><path d="m14 16-3 3 3 3"/><path d="M8.3 7.7 9.6 5.4a1.8 1.8 0 0 1 3.1 0l4.1 7.1"/><path d="m13.4 12.3 3.4.9.9-3.4"/><path d="M8.2 5.9 3.9 13"/></svg>';
function bubHtml(su,p,i){var r=ipRanges(su,p);return'<div class="sububs">'+r.map(function(z,h){var rq=hrReq(su,p,h),ppl=[];p.people.forEach(function(x,j){if(!x.bz&&inHr(su,p,x,h))ppl.push([x,j])});
  return'<div class="subub'+(rq?' rq':'')+(rq&&!ppl.length?' open':'')+'" data-bub="'+i+'.'+h+'"><div class="sububh"><b>'+H(hm(z[0])+'–'+hm(z[1]))+'</b><span>'+(rq?'Required':'Not required')+'</span></div>'+
    ppl.map(function(a){var x=a[0],j=a[1],one=rotBlocks(su,p,x).length===1;return'<div class="superson subp" data-drag="'+i+'.'+j+'" data-dh="'+h+'"><button class="suname" data-per="'+H(x.k)+'"><b>'+H(x.n)+'</b>'+bPill(su,x.k)+'</button><div class="subpb">'+
      (one?'<button class="sumini surecy" data-recy="'+i+'.'+j+'" title="Copy to '+H(hm(r[1-h][0])+'–'+hm(r[1-h][1]))+' too" aria-label="Copy '+H(x.n)+' to '+H(hm(r[1-h][0])+'–'+hm(r[1-h][1]))+' too">'+RECY+'</button>':'')+budBtn(su,x)+
      '<button class="sumini" data-bubx="'+i+'.'+j+'.'+h+'" title="Take off this hour" aria-label="Take '+H(x.n)+' off '+H(hm(z[0])+'–'+hm(z[1]))+'">✕</button></div></div>'}).join('')+
    '<button class="suaddp subadd" type="button" data-pickb="'+i+'" data-ph="'+h+'">+ Add</button></div>'}).join('')+'</div>'}
/* ---- IPOS rotation card (Dec 26 2026): the take-turns IPOS spots (10 & 12, 11 & 1) shown as one card.
   Top: each hour with how many are on IPOS vs. the 4 (or 3, 2) expected. Below: one lane per KitchenIQ group.
   Each name has an hour pill per hour of its group; tap a pill to take the person off or put them back on that hour. ---- */
function ipRot(su){if(!su||su.side!=='foh')return[];var o=[];su.pos.forEach(function(p,i){if(isRot(p)&&!p.from&&!p.to&&ipRanges(su,p).length===2)o.push(i)});return o}
function ipLanes(su){var L=[],by={};ipRot(su).forEach(function(i){var n=su.pos[i].name;if(!by[n]){by[n]={name:n,ix:[],hrs:ipRanges(su,su.pos[i])};L.push(by[n])}by[n].ix.push(i)});
  L.sort(function(a,b){return a.hrs[0][0]-b.hrs[0][0]});return L}
function ipHours(su,L){var H0=[];L.forEach(function(l){l.hrs.forEach(function(z){var n=0;l.ix.forEach(function(i){var p=su.pos[i];p.people.forEach(function(x){if(!x.bz&&rotBlocks(su,p,x).some(function(w){return w[0]===z[0]}))n++})});H0.push({a:z[0],b:z[1],n:n,need:ipReq(z[0],z[1]),lane:l.name})})});
  return H0.sort(function(a,b){return a.a-b.a})}
function hShort(m){var h=Math.floor(m/60)%24;return(h%12||12)+(h<12?'a':'p')}
function ipCard(su,sel,ro){var L=ipLanes(su);if(!L.length)return'';var HS=ipHours(su,L),short=HS.filter(function(x){return x.n<x.need});
  var h='<div class="card sucard suipc'+(short.length?' sushort':'')+'"><div class="suhead"><b>IPOS rotation</b><span class="small">'+H(L.map(function(l){return l.name.replace(/^IPOS\s*/,'')}).join(' · '))+'</span></div>'+
    '<div class="suiph" role="list" aria-label="People on IPOS each hour">'+HS.map(function(x){var ok=x.n>=x.need;return'<div role="listitem" class="suiphc'+(ok?' ok':' lo')+'" title="'+H(hm(x.a)+'–'+hm(x.b))+': '+x.n+' on IPOS, '+x.need+' expected"><span>'+H(hShort(x.a))+'</span><b>'+x.n+'<i>/'+x.need+'</i></b><em>'+(ok?'✓':'need '+(x.need-x.n))+'</em></div>'}).join('')+'</div>';
  L.forEach(function(l){var free=l.ix.filter(function(i){return!su.pos[i].people.length}),tgt=free.length?free[0]:l.ix[l.ix.length-1],cnt=0;l.ix.forEach(function(i){cnt+=su.pos[i].people.filter(function(x){return!x.bz}).length});
    h+='<div class="'+(ro?'':'sucard sutap ')+'sulane" data-pick="'+tgt+'"><div class="sulaneh"><b>'+H(l.hrs.map(function(z){return hm(z[0])+'–'+hm(z[1])}).join(' & '))+'</b><span>'+cnt+' on this group</span></div>';
    l.ix.forEach(function(i){var p=su.pos[i];p.people.forEach(function(x,j){if(x.bz)return;var mine=rotBlocks(su,p,x);
      var pills=l.hrs.map(function(z,hh){var on=mine.some(function(w){return w[0]===z[0]});return ro?(on?'<span class="suhp on">'+H(hShort(z[0]))+'</span>':''):'<button type="button" class="suhp'+(on?' on':'')+'" aria-pressed="'+on+'" data-hp="'+i+'.'+j+'.'+hh+'" title="'+(on?'Works ':'Off ')+H(hm(z[0])+'–'+hm(z[1]))+'. Tap to change.">'+H(hShort(z[0]))+'</button>'}).join('');
      h+=ro?'<button class="suvp suipv" data-per="'+H(x.k)+'">'+av(x.n)+'<span class="suvn"><b>'+H(x.n)+' '+bPill(su,x.k)+'</b></span><span class="suhps">'+pills+'</span></button>':
        '<div class="superson suipp" data-drag="'+i+'.'+j+'"><div class="suprow"><button class="suname" data-per="'+H(x.k)+'"><b>'+H(x.n)+' '+bPill(su,x.k)+tnPill(x)+'</b>'+covLine(su,x.k,0,p.name)+'</button><span class="suhps">'+pills+'</span>'+budBtn(su,x)+'<button class="sumini" data-xdel="'+i+'.'+j+'" title="Take off" aria-label="Take '+H(x.n)+' off IPOS">✕</button></div></div>'})});
    if(!ro){if(sel)h+=(free.length?'<button class="suplace" data-place="'+tgt+'">'+(sel.cp?'Paste ':'Place ')+H(sel.n)+' here</button>':'<p class="small">This group is full (4).</p>');
      else h+=free.length?'<button class="suaddp" type="button" data-pickb="'+tgt+'">+ Add to '+H(l.hrs.map(function(z){return hShort(z[0])}).join(' & '))+'</button>':''}
    if(ro&&!cnt)h+='<p class="small" style="margin:4px 0 0">Open</p>';
    h+='</div>'});
  return h+'</div>'}
/* ---- IPOS hour grid (Dec 26 2026, design 2; design 1 = ipCard above, kept). One row per person, one column per hour.
   A filled square = on IPOS that hour. Tap squares to set hours. Under the hood each person still sits on the
   10 & 12 / 11 & 1 spots with only the hours they work, so KitchenIQ groups, Auto-fill, text and breaks keep working. ---- */
function ipPeople(su,L){var M={},order=[];L.forEach(function(l,li){l.ix.forEach(function(i){var p=su.pos[i];p.people.forEach(function(x,j){if(x.bz)return;
  if(!M[x.k]){M[x.k]={k:x.k,n:x.n,h:{},li:li,ent:[]};order.push(x.k)}rotBlocks(su,p,x).forEach(function(w){M[x.k].h[w[0]]=1});M[x.k].ent.push([i,j])})})});
  return order.map(function(k){return M[k]}).sort(function(a,b){return a.li-b.li})}
function ipSet(su,k,hs){var L=ipLanes(su),base=null,keep={};L.forEach(function(l){l.ix.forEach(function(i){var p=su.pos[i];for(var j=p.people.length-1;j>=0;j--){var x=p.people[j];if(x.k===k&&!x.bz){base=base||x;keep[l.name]=keep[l.name]||i;p.people.splice(j,1)}}})});
  if(!base)return;L.forEach(function(l){var mine=l.hrs.filter(function(z){return hs.indexOf(z[0])>=0});if(!mine.length)return;
    var tgt=keep[l.name]!=null&&!su.pos[keep[l.name]].people.length?keep[l.name]:(l.ix.filter(function(i){return!su.pos[i].people.length})[0]);if(tgt==null)tgt=l.ix[l.ix.length-1];
    var e={k:base.k,n:base.n,from:'',to:''};if(base.tn)e.tn=base.tn;if(base.tt)e.tt=base.tt;if(mine.length<l.hrs.length)e.only=mine.map(function(z){return z[0]%1440}).join(',');su.pos[tgt].people.push(e)})}
function ipBestLane(su,L,HS){var best=0,bn=-1;L.forEach(function(l,li){var n=0;HS.forEach(function(x){if(x.lane===l.name)n+=Math.max(0,x.need-x.n)});var free=l.ix.some(function(i){return!su.pos[i].people.length});if(free&&n>bn){bn=n;best=li}});return L[best]}
function ipGrid(su,sel,ro){var L=ipLanes(su);if(!L.length)return'';var HS=ipHours(su,L),P=ipPeople(su,L),lane=ipBestLane(su,L,HS),tgt=lane.ix.filter(function(i){return!su.pos[i].people.length})[0];if(tgt==null)tgt=lane.ix[0];
  var cols=HS.length,short=HS.filter(function(x){return x.n<x.need}).length;
  var h='<div class="card sucard suipg'+(ro?'':' sutap')+'" data-pick="'+tgt+'" style="--ipc:'+cols+'"><div class="suhead"><b>IPOS</b><span class="small">'+(short?short+' hour'+(short>1?'s':'')+' short':'Every hour covered')+'</span></div>'+
    '<div class="suipgrid" role="table" aria-label="IPOS hours"><div class="suipr suiphd" role="row"><span role="columnheader"></span>'+HS.map(function(x){return'<span role="columnheader">'+H(hShort(x.a))+'</span>'}).join('')+'</div>';
  P.forEach(function(pe){var nm=pe.n.split(/\s+/),short=nm[0]+(nm[1]?' '+nm[1][0]+'.':'');
    var ft=ro?'':freeTxt(su,pe.k);h+='<div class="suipr" role="row"><div class="suipnw" role="rowheader">'+(ro?'':'<button type="button" class="suipx" data-ipx="'+H(pe.k)+'" title="Take off IPOS" aria-label="Take '+H(pe.n)+' off IPOS">✕</button>')+'<button class="suipn" data-per="'+H(pe.k)+'" title="'+H(pe.n)+'"><b>'+H(short)+'</b>'+bPill(su,pe.k)+covLine(su,pe.k,1)+(ft?'<small class="suipfree">Free '+H(ft)+'</small>':'')+'</button>'+(ro?'':budBtn(su,{k:pe.k,n:pe.n}))+'</div>'+HS.map(function(x){var on=!!pe.h[x.a];
      return ro?'<span role="cell" class="suipq'+(on?' on':'')+'" aria-label="'+H(hShort(x.a))+(on?' on IPOS':' off')+'"></span>':'<button type="button" role="cell" class="suipq'+(on?' on':'')+'" data-ipq="'+H(pe.k)+'|'+x.a+'" aria-pressed="'+on+'" aria-label="'+H(pe.n)+' '+H(hm(x.a)+'–'+hm(x.b))+(on?', on IPOS. Tap to take off.':', off. Tap to put on IPOS.')+'"></button>'}).join('')+'</div>'});
  if(!P.length)h+='<p class="small suipe">No one on IPOS yet.</p>';
  h+='<div class="suipr suipft" role="row"><span role="rowheader">On IPOS</span>'+HS.map(function(x){var ok=x.n>=x.need;return'<span role="cell" class="suipt'+(ok?' ok':' lo')+'" title="'+H(hm(x.a)+'–'+hm(x.b))+': '+x.n+' of '+x.need+' expected">'+x.n+'<i>/'+x.need+'</i></span>'}).join('')+'</div></div>';
  if(!ro)h+=sel?'<button class="suplace" data-place="'+tgt+'">'+(sel.cp?'Paste ':'Place ')+H(sel.n)+' on IPOS</button>':'<button class="suaddp" type="button" data-pickb="'+tgt+'">+ Add to IPOS</button>';
  return h+'</div>'}
/* free time: inside this setup and the person's shift, but not on any position (e.g. off IPOS for an hour).
   Only when every placement of the person has a set time (IPOS hours, a timed spot). Ranges of 15 min or more. */
function freeR(su,k){var a=t2m(su.from),z=t2m(su.to);if(a==null||z==null)return[];if(z<=a)z+=1440;var bl=[],full=false,any=false;
  su.pos.forEach(function(p){p.people.forEach(function(x){if(x.k!==k||x.bz)return;any=true;
    /* take-turns IPOS: the person is busy all setup except the hours of their own group they are taken off (unchecked) */
    if(isRot(p)&&!x.from&&!x.to){var mine=rotBlocks(su,p,x),off=ipRanges(su,p).filter(function(z){return!mine.some(function(w){return w[0]===z[0]})});
      var seg=[[a,z]];off.forEach(function(o){var nx=[];seg.forEach(function(c){if(o[1]<=c[0]||o[0]>=c[1]){nx.push(c);return}if(o[0]>c[0])nx.push([c[0],o[0]]);if(o[1]<c[1])nx.push([o[1],c[1]])});seg=nx});seg.forEach(function(w){bl.push(w)});return}
    if(isTimed(p,x))blocksOf(su,p,x).forEach(function(w){bl.push(w)});else full=true})});
  if(!any||full)return[];var sh=dayShifts(su,k),win=sh.length?sh.map(function(x){return[Math.max(a,x.s),Math.min(z,x.e)]}).filter(function(w){return w[1]>w[0]}):[[a,z]];
  var out=[];win.forEach(function(w){var cur=[[w[0],w[1]]];bl.forEach(function(b){var nx=[];cur.forEach(function(c){if(b[1]<=c[0]||b[0]>=c[1]){nx.push(c);return}if(b[0]>c[0])nx.push([c[0],b[0]]);if(b[1]<c[1])nx.push([b[1],c[1]])});cur=nx});out=out.concat(cur)});
  /* 5:30-6a does not count as free time (Levi, Jan 1 2027) */
  out=out.map(function(r){var x=r[0],y=r[1];[330,1770].forEach(function(b){if(x>=b&&x<b+30)x=Math.min(y,b+30);if(y>b&&y<=b+30&&x<b)y=b});return[x,y]});
  return out.filter(function(r){return r[1]-r[0]>=15}).sort(function(x,y){return x[0]-y[0]})}
function freeTxt(su,k){return freeR(su,k).map(function(r){return hm(r[0])+'–'+hm(r[1])}).join(', ')}
/* IPOS people who share an IPOS hour with k cannot be k's buddy (they are busy at the same time) */
function ipClash(su,k){if(!ipRot(su).length)return[];var P=ipPeople(su,ipLanes(su)),me=P.filter(function(x){return x.k===k})[0];if(!me)return[];
  return P.filter(function(x){return x.k!==k&&Object.keys(x.h).some(function(h){return me.h[h]})}).map(function(x){return x.k})}
/* buddy swap for IPOS: when an IPOS person and someone on another position become buddies, the buddy goes on IPOS for the
   IPOS person's off hours (e.g. 11a and 1p) and the IPOS person takes the buddy's position for those hours. */
function ipBuddySwap(su,k,v){if(!ipRot(su).length)return'';var L=ipLanes(su),P=ipPeople(su,L),A=P.filter(function(x){return x.k===k})[0],B=P.filter(function(x){return x.k===v})[0];
  if(!!A===!!B)return'';var ipk=A?k:v,ot=A?v:k,pe=A||B,HS=ipHours(su,L);
  var works=function(kk,a,b){var sh=dayShifts(su,kk);if(!sh.length)return true;return sh.some(function(x){return x.s<=a&&x.e>=b})};
  var off=HS.filter(function(x){return!pe.h[x.a]&&works(ipk,x.a,x.b)&&works(ot,x.a,x.b)});if(!off.length)return'';
  var busyIp=function(kk,a,b){var hit=false;su.pos.forEach(function(p){p.people.forEach(function(e){if(e.k!==kk||e.bz||isRot(p))return;if(e.from||e.to||p.from||p.to){var w=spanOf(su,p,e);if(w&&w[0]<b&&w[1]>a)hit=true}})});return hit};
  off=off.filter(function(x){return!busyIp(ipk,x.a,x.b)});if(!off.length)return'';
  /* the buddy's current spot (not IPOS) that covers those hours */
  var src=null;su.pos.forEach(function(p,i){if(src||isRot(p))return;p.people.forEach(function(e,j){if(src||e.k!==ot||e.bz)return;var w=spanOf(su,p,e);if(w&&off.every(function(x){return w[0]<=x.a&&w[1]>=x.b}))src={i:i,j:j,w:w}})});
  /* buddy on IPOS for the off hours */
  var nm=nameOf(su,ot),first=su.pos[L[0].ix[0]];first.people.push({k:ot,n:nm,from:'',to:''});ipSet(su,ot,off.map(function(x){return x.a}));
  var msg=nm.split(' ')[0]+' covers IPOS '+off.map(function(x){return hShort(x.a)}).join(' & ');
  if(src){var p=su.pos[src.i],e=p.people[src.j],segs=[[src.w[0],src.w[1]]];off.forEach(function(o){var nx=[];segs.forEach(function(c){if(o.b<=c[0]||o.a>=c[1]){nx.push(c);return}if(o.a>c[0])nx.push([c[0],o.a]);if(o.b<c[1])nx.push([o.b,c[1]])});segs=nx});
    p.people.splice(src.j,1);segs.forEach(function(w){var e2=JSON.parse(JSON.stringify(e));e2.from=m2t(w[0]);e2.to=m2t(w[1]);p.people.push(e2)});
    var mr=[];off.forEach(function(x){var l=mr[mr.length-1];if(l&&l[1]===x.a)l[1]=x.b;else mr.push([x.a,x.b])});
    var inm=nameOf(su,ipk);mr.forEach(function(w){p.people.push({k:ipk,n:inm,from:m2t(w[0]),to:m2t(w[1])})});
    msg+=' and '+inm.split(' ')[0]+' takes '+p.name+' then'}
  return msg+'.'}
/* people with set times on a position are listed top down by start time (e.g. after a buddy swap); no-time people stay first */
function timeSort(su){var ch=false;su.pos.forEach(function(p){if(isRot(p)||!p.people.some(function(x){return x.from}))return;
  var key=function(x){var m=t2m(x.from);if(m==null)return-1;var a=t2m(su.from);if(a!=null&&m<a)m+=1440;return m};
  var b=p.people.map(function(x,i){return{x:x,i:i}}).sort(function(u,v){return key(u.x)-key(v.x)||u.i-v.i}).map(function(o){return o.x});
  if(b.some(function(x,i){return x!==p.people[i]})){p.people=b;ch=true}});return ch}
/* ---- same position more than once (e.g. Expo 10-2 ×2, Front counter ×3): one card with all names (Dec 26 2026).
   Each spot is still kept under the hood, so required spots, Auto-fill and breaks work as before. ---- */
function dupGroups(su){var G={},o=[],IR=ipRot(su);su.pos.forEach(function(p,i){if(IR.indexOf(i)>=0)return;var k=p.name+'|'+(p.from||'')+'|'+(p.to||'');if(!G[k]){G[k]=[];o.push(G[k])}G[k].push(i)});
  var m={};o.forEach(function(g){if(g.length>1)g.forEach(function(i,n){m[i]={g:g,first:n===0}})});return m}
function grpInfo(su,g){var P=g.map(function(i){return su.pos[i]}),filled=P.filter(function(p){return p.people.some(function(x){return!x.bz})}).length,empty=g.filter(function(i){return!su.pos[i].people.length}),
  reqOpen=g.some(function(i){return isReq(su.pos[i])&&!su.pos[i].people.length}),anyReq=g.some(function(i){return isReq(su.pos[i])});
  var tgt=g.filter(function(i){return isReq(su.pos[i])&&!su.pos[i].people.length})[0];if(tgt==null)tgt=empty.length?empty[0]:g[g.length-1];
  var del=empty.length?empty[empty.length-1]:g[g.length-1];return{P:P,filled:filled,empty:empty,reqOpen:reqOpen,anyReq:anyReq,tgt:tgt,del:del}}
function grpEdit(su,g,sel){var I=grpInfo(su,g),p=I.P[0],i0=g[0],isFC=p.name===FC,rows='';
  var ch=[];g.forEach(function(i){var c=editCard(su,su.pos[i],i,sel),a=c.indexOf('<!--P-->'),b=c.indexOf('<!--/P-->');if(a<0||b<=a)return;
    c.slice(a+8,b).split(/(?=<div class="superson)/).forEach(function(part){if(!part)return;var m=part.match(/data-drag="(\d+)\.(\d+)"/);var x=m?su.pos[+m[1]].people[+m[2]]:null;
      if(!m&&ch.length){ch[ch.length-1].h+=part;return}ch.push({h:part,t:grpKey(su,x),n:ch.length})})});
  ch.sort(function(u,v){return u.t-v.t||u.n-v.n});rows=ch.map(function(o){return o.h}).join('');
  return'<div class="card sucard sugrp'+(I.filled?'':' sunone')+(I.reqOpen?' sureqopen':'')+(sel?'':' sutap')+'" data-pick="'+I.tgt+'"><div class="suhead"><b>'+H(p.name)+(I.anyReq?' <span class="sureq">Required</span>':'')+' <span class="sucnt'+(I.empty.length?' lo':'')+'" title="'+I.filled+' of '+g.length+' spots filled">'+I.filled+'/'+g.length+'</span></b>'+(sel?rPill(sel.k,p.name):'')+
    '<span class="sutools"><button class="sumini" data-poscopy="'+i0+'" title="Add a spot" aria-label="Add a '+H(p.name)+' spot"'+(isFC&&fcCount(su)>=FCMAX?' disabled':'')+'>＋</button><button class="sumini" data-posdel="'+I.del+'" title="Remove a spot" aria-label="Remove a '+H(p.name)+' spot"'+(isFC&&fcCount(su)<=1?' disabled':'')+'>−</button></span></div>'+
    (p.from&&p.to?'<div class="small" style="margin:-4px 0 6px">'+H(rng(p.from,p.to))+'</div>':'')+'<!--P-->'+rows+'<!--/P-->'+
    (sel?'<button class="suplace" data-place="'+I.tgt+'">'+(sel.cp?'Paste ':'Place ')+H(sel.n)+' here</button>':'<button class="suaddp" type="button" data-pickb="'+I.tgt+'">+ '+(I.filled?'Add someone':'Place someone')+(I.empty.length?' <span class="small">('+I.empty.length+' open)</span>':'')+'</button>')+'</div>'}
function grpKey(su,x){if(!x||!x.from)return-1;var m=t2m(x.from),a=t2m(su.from);if(a!=null&&m<a)m+=1440;return m}
function grpView(su,g){var I=grpInfo(su,g),p=I.P[0],rows='',ch=[];g.forEach(function(i){su.pos[i].people.forEach(function(x){if(x.bz)return;var one={people:[x],name:su.pos[i].name,from:su.pos[i].from,to:su.pos[i].to,req:su.pos[i].req,opt:su.pos[i].opt},c=viewCard(su,one),a=c.indexOf('</div>');ch.push({h:c.slice(a+6,c.length-6),t:grpKey(su,x),n:ch.length})})});
  ch.sort(function(u,v){return u.t-v.t||u.n-v.n});rows=ch.map(function(o){return o.h}).join('');
  return'<div class="card sucard sugrp'+(I.filled?'':' sunone')+(I.reqOpen?' sureqopen':'')+'"><div class="suhead"><b>'+H(p.name)+(I.anyReq?' <span class="sureq">Required</span>':'')+' <span class="sucnt'+(I.empty.length?' lo':'')+'">'+I.filled+'/'+g.length+'</span></b>'+(p.from&&p.to?'<span class="small">'+H(rng(p.from,p.to))+'</span>':'')+'</div>'+rows+
    (I.empty.length?'<p class="small" style="margin:6px 0 0'+(I.reqOpen?';color:#d0021b;font-weight:700':'')+'">'+I.empty.length+' open'+(I.reqOpen?' · required':'')+'</p>':'')+'</div>'}
/* ---- list or grid view for a position with 2 or more names (Dec 26 2026; Dec 30: grid by default at 4+ on FOH) ---- */
function gvKey(su,p){return su.side+'|'+p.name}
function gvMode(k){S.gv=S.gv||(function(){try{return JSON.parse(localStorage.getItem('tt_su_gv')||'{}')}catch(e){return{}}})();return S.gv[k]||arguments[1]||'list'}
function posGrid(su,idxs){var a=t2m(su.from),z=t2m(su.to);if(a==null||z==null)return'';if(z<=a)z+=1440;
  /* only the hours this position runs (an IPOS 4-5 spot shows one hour) */(function(){var lo=null,hi=null;idxs.forEach(function(i){var p=su.pos[i],f=t2m(p.from||su.from),t=t2m(p.to||su.to);if(f==null||t==null)return;if(f<a-360)f+=1440;if(t<=f)t+=1440;lo=lo==null?f:Math.min(lo,f);hi=hi==null?t:Math.max(hi,t)});if(lo!=null&&hi>lo){a=Math.max(a,lo);z=Math.min(z,hi)}})();var HS=[];for(var m=a;m<z;m=Math.floor(m/60)*60+60)HS.push([m,Math.min(z,Math.floor(m/60)*60+60)]);
  var M={},order=[];idxs.forEach(function(i){var p=su.pos[i];p.people.forEach(function(x){if(x.bz)return;if(!M[x.k]){M[x.k]={k:x.k,n:x.n,w:[]};order.push(x.k)}var w=spanOf(su,p,x);if(!w)return;
    var sh=dayShifts(su,x.k),ws=sh.length?sh.map(function(s2){return[Math.max(w[0],s2.s),Math.min(w[1],s2.e)]}).filter(function(v){return v[1]>v[0]}):[w];M[x.k].w=M[x.k].w.concat(ws)})});
  var on=function(pe,h){var c=0;pe.w.forEach(function(v){c+=Math.max(0,Math.min(v[1],h[1])-Math.max(v[0],h[0]))});return c>=(h[1]-h[0])/2};
  var P=order.map(function(k){return M[k]}).sort(function(u,v){var fu=u.w.length?Math.min.apply(null,u.w.map(function(q){return q[0]})):0,fv=v.w.length?Math.min.apply(null,v.w.map(function(q){return q[0]})):0;return fu-fv});
  var h='<div class="suipgrid suposg" role="table" style="--ipc:'+HS.length+'"><div class="suipr suiphd" role="row"><span role="columnheader"></span>'+HS.map(function(x){return'<span role="columnheader">'+H(hShort(x[0]))+'</span>'}).join('')+'</div>';
  P.forEach(function(pe){var nm=pe.n.split(/\s+/),sh=nm[0]+(nm[1]?' '+nm[1][0]+'.':'');
    h+='<div class="suipr" role="row"><div class="suipnw" role="rowheader"><button class="suipn" '+(isBR(su.pos[idxs[0]])?'data-brp':'data-per')+'="'+H(pe.k)+'" title="'+H(pe.n)+'"><b>'+H(sh)+'</b>'+bPill(su,pe.k)+(isBR(su.pos[idxs[0]])?'':covLine(su,pe.k,1))+'</button>'+budBtn(su,{k:pe.k,n:pe.n})+'</div>'+HS.map(function(x){var o=on(pe,x);return o&&!(S.mode==='view'&&su.id)?'<button type="button" role="cell" class="suipq on" data-gcut="'+H(pe.k+'|'+x[0]+'|'+x[1]+'|'+idxs.join(','))+'" aria-label="Take '+H(pe.n)+' off '+H(hShort(x[0]))+'" title="Tap to take off this hour"></button>':'<span role="cell" class="suipq'+(o?' on':'')+'" aria-label="'+H(hShort(x[0]))+(o?' working':' off')+'"></span>'}).join('')+'</div>'});
  h+='<div class="suipr suipft" role="row"><span role="rowheader">Here</span>'+HS.map(function(x){var n=P.filter(function(pe){return on(pe,x)}).length;return'<span role="cell" class="suipt'+(n?' ok':' lo')+'">'+n+'</span>'}).join('')+'</div></div>';
  return h}
/* ---- One IPOS grid for all the hour spots (IPOS 2-3 … 9-10) (Levi, Dec 30 2026).
   A switch shows each hour as it is, or one grid for all hours. Changes in the grid change the hour spots.
   Each hour spot keeps its own List / Grid choice; the switch does not change it. ---- */
function ipHourSpots(su){if(!su||su.side!=='foh')return[];var o=[];su.pos.forEach(function(p,i){if(isIpos(p.name)&&!isRot(p)&&!p.opt&&p.from&&p.to)o.push(i)});return o}
function ipAllOn(){try{return localStorage.getItem('tt_su_ipall')==='1'}catch(e){return false}}
function ipAllBar(su,on){var IH=ipHourSpots(su);if(!IH.length)return'';var f=t2m(su.pos[IH[0]].from),t=null;IH.forEach(function(i){var b=t2m(su.pos[i].to);if(b!=null&&(t==null||b>t))t=b});
  return'<div class="suipall"><span class="small"><b>IPOS</b></span><span class="sugv" role="group" aria-label="IPOS view"><button type="button" class="'+(on?'':'on')+'" aria-pressed="'+!on+'" data-ipall="0">Each hour</button><button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-ipall="1">'+H(hShort(f)+'–'+hShort(t))+' grid</button></span></div>'}
function ipAllHours(su){var IH=ipHourSpots(su),M={},o=[];IH.forEach(function(i){var p=su.pos[i],a=t2m(p.from),b=t2m(p.to);if(b<=a)b+=1440;var k=a+'-'+b;if(!M[k]){M[k]={a:a,b:b,ix:[],name:p.name};o.push(M[k])}M[k].ix.push(i)});
  /* one column per hour, also when an IPOS spot is 2 hours long, e.g. IPOS 6-8 (Levi, Dec 30 2026) */
  var out=[];o.sort(function(x,y){return x.a-y.a}).forEach(function(g){for(var m=g.a;m<g.b;m+=60)out.push({a:m,b:Math.min(m+60,g.b),ix:g.ix,name:g.name,ga:g.a,gb:g.b})});return out}
/* is k on spot i during hour x? */
function ipOnAt(su,i,k,x){var p=su.pos[i];return p.people.some(function(e){if(e.k!==k||e.bz)return false;var w=spanOf(su,p,e);return w&&w[0]<x.b&&w[1]>x.a})}
function ipCntAt(su,i,x){var p=su.pos[i];return p.people.filter(function(e){if(e.bz)return false;var w=spanOf(su,p,e);return w&&w[0]<x.b&&w[1]>x.a}).length}
function ipAllGrid(su){var HS=ipAllHours(su);if(!HS.length)return'';var P={},order=[];
  HS.forEach(function(hh){hh.ix.forEach(function(i){su.pos[i].people.forEach(function(e){if(e.bz)return;if(!P[e.k]){P[e.k]={k:e.k,n:e.n};order.push(e.k)}})})});
  (S.ipAdd||[]).forEach(function(k){if(!P[k]){var x=pool(su).filter(function(y){return y.k===k})[0];if(x){P[k]={k:k,n:x.n};order.push(k)}}});
  var at=function(k,hh){for(var j=0;j<hh.ix.length;j++){if(ipOnAt(su,hh.ix[j],k,hh))return hh.ix[j]}return-1};
  var first=function(k){for(var j=0;j<HS.length;j++)if(at(k,HS[j])>=0)return j;return 99};
  order.sort(function(a,b){return first(a)-first(b)});
  var h='<div class="card sucard suipallc"><div class="suhead"><b>IPOS by the hour</b></div><p class="small" style="margin:-2px 0 8px">Tap a box to put someone on IPOS that hour, or tap a blue box to take them off. The hour spots change too.</p>'+
    '<div class="suipgrid suposg" role="table" style="--ipc:'+HS.length+'"><div class="suipr suiphd" role="row"><span role="columnheader"></span>'+HS.map(function(x){return'<span role="columnheader">'+H(hShort(x.a))+'</span>'}).join('')+'</div>';
  order.forEach(function(k){var pe=P[k],nm=pe.n.split(/\s+/),sh=nm[0]+(nm[1]?' '+nm[1][0]+'.':'');
    h+='<div class="suipr" role="row"><div class="suipnw" role="rowheader"><button class="suipn" data-per="'+H(k)+'" title="'+H(pe.n)+'"><b>'+H(sh)+'</b>'+bPill(su,k)+'</button></div>'+HS.map(function(x,j){var i=at(k,x);
      return'<button type="button" role="cell" class="suipq'+(i>=0?' on':'')+'" data-ipa="'+H(k+'|'+j)+'" aria-label="'+H(pe.n+' '+hShort(x.a)+(i>=0?' on IPOS, tap to take off':' off IPOS, tap to put on'))+'"></button>'}).join('')+'</div>'});
  h+='<div class="suipr suipft" role="row"><span role="rowheader">On IPOS</span>'+HS.map(function(x){var n=0;x.ix.forEach(function(i){n+=ipCntAt(su,i,x)});var need=0;x.ix.forEach(function(i){if(isReq(su.pos[i]))need++});
    return'<span role="cell" class="suipt'+(n>=need?' ok':' lo')+'" title="'+n+' of '+need+' needed">'+n+'</span>'}).join('')+'</div></div>'+
    '<button type="button" class="suaddp" data-ipaadd>+ Add someone</button></div>';
  return h}
/* put k on IPOS for hour j (first open spot), or take them off */
function ipAllTap(su,k,j){var HS=ipAllHours(su),x=HS[j];if(!x)return;var nm=nameOf(su,k),hl=hShort(x.a);
  var on=x.ix.filter(function(i){return ipOnAt(su,i,k,x)});
  if(on.length){gridCut(su,k,x.a,x.b,on);chg();render();toast(nm.split(' ')[0]+' is off '+x.name+' at '+hl+'.');return}
  var open=x.ix.filter(function(i){return ipCntAt(su,i,x)===0})[0];if(open==null){toast(x.name+' is full at '+hl+'. Add a spot with + on '+x.name+' first.');return}
  /* if they are on another position that hour, take them off it for this hour */
  var moved=[];su.pos.forEach(function(p,i){if(x.ix.indexOf(i)>=0)return;if(!p.people.some(function(e){var w=e.k===k&&!e.bz?spanOf(su,p,e):null;return w&&w[0]<x.b&&w[1]>x.a}))return;if(gridCut(su,k,x.a,x.b,[i]))moved.push(p.name)});
  var P=su.pos[open],whole=x.a<=x.ga&&x.b>=x.gb;
  /* join with the same person's next or last hour on this spot */
  var adj=P.people.filter(function(e){if(e.k!==k||e.bz)return false;var w=spanOf(su,P,e);return w&&(w[1]===x.a||w[0]===x.b)})[0];
  if(adj){var w=spanOf(su,P,adj),na=Math.min(w[0],x.a),nb=Math.max(w[1],x.b);if(na<=x.ga&&nb>=x.gb){adj.from='';adj.to=''}else{adj.from=m2t(na);adj.to=m2t(nb)}}
  else P.people.push({k:k,n:nm,from:whole?'':m2t(x.a),to:whole?'':m2t(x.b)});
  chg();render();toast(nm.split(' ')[0]+' is on '+x.name+' at '+hl+(moved.length?' (off '+moved.join(', ')+' for that hour)':'')+'.')}
/* tap a blue hour in a position's grid: take the person off that hour only (Levi, Dec 30 2026). Their free time shows under People and + on a position. */
function gridCut(su,k,h0,h1,idxs){var n=0,nm='';idxs.forEach(function(i){var p=su.pos[i];if(!p)return;var out=[];p.people.forEach(function(e){if(e.k!==k||e.bz){out.push(e);return}var w=spanOf(su,p,e);
    if(!w||w[1]<=h0||w[0]>=h1){out.push(e);return}nm=e.n;n++;[[w[0],Math.min(w[1],h0)],[Math.max(w[0],h1),w[1]]].forEach(function(r){if(r[1]-r[0]<15)return;var c=JSON.parse(JSON.stringify(e));c.from=m2t(r[0]);c.to=m2t(r[1]);delete c.only;out.push(c)})});p.people=out});
  return n?nm:''}
function withGV(su,html,idxs){var p=su.pos[idxs[0]],n=0;idxs.forEach(function(i){n+=su.pos[i].people.filter(function(x){return!x.bz}).length});if(n<2)return html;
  /* FOH positions with 4 or more names open in the grid; others with 2+ names can switch (Levi, Dec 30 2026) */
  var k=gvKey(su,p),md=gvMode(k,su.side==='foh'&&n>=4&&!isBR(p)?'grid':'list'),tg='<span class="sugv" role="group" aria-label="View"><button type="button" class="'+(md==='list'?'on':'')+'" aria-pressed="'+(md==='list')+'" data-gv="'+H(k)+'|list">List</button><button type="button" class="'+(md==='grid'?'on':'')+'" aria-pressed="'+(md==='grid')+'" data-gv="'+H(k)+'|grid">Grid</button></span>';
  var t=html.indexOf('<span class="sutools">');if(t>=0)html=html.slice(0,t)+tg+html.slice(t);
  if(md==='grid'){var a=html.indexOf('<!--P-->'),b=html.lastIndexOf('<!--/P-->');if(a>=0&&b>a)html=html.slice(0,a)+posGrid(su,idxs)+html.slice(b+9)}
  return html}
/* ---- placement rules (Levi, Dec 29 2026) ----
   1. The primary FC Bagger and DT Bagger must be a leader (team leader on the trainers list, or a leader job on the schedule) when the spot covers 11a–1p.
   2. Aces in their places: the primary FC Bagger, DT Bagger, DT Drinks and Expo need a 9+ rating. Mobile drinks: anyone can do it, so it is filled last and never takes a strong drinks person. */
/* leaders = everyone above the Trainers tier on the official org chart (Levi, Dec 30 2026) */
/* returns a promise; Auto-fill waits for it, so Catering and leaders are known before anyone is placed (Levi, Jan 1 2027) */
function orgLoad(){if((S.orgLd&&S.orgCat)||S.orgTried)return Promise.resolve();if(S.orgP)return S.orgP;S.orgBusy=true;
  S.orgP=new Promise(function(done){try{api('POST',{tp:{op:'orgget'}}).then(function(r){S.orgBusy=false;S.orgP=null;S.orgTried=1;if(!r||!r.ok||!r.tiers||!r.tiers.length){done();return}var T=r.tiers,cut=-1;
    var C={};T.forEach(function(t){(t.people||[]).forEach(function(x){if(!/cater/i.test(x.r||''))return;var w=NK(x.n).split(' ');if(w[0])C[w[0]+' '+w[w.length-1]]=1})});S.orgCat=C;
    T.forEach(function(t,i){if(cut<0&&/trainer/i.test(t.name||''))cut=i});if(cut>=0){var L={};T.slice(0,cut).forEach(function(t){(t.people||[]).forEach(function(x){var w=NK(x.n).split(' ');if(w[0])L[w[0]+' '+w[w.length-1]]=1})});S.orgLd=L}done()},function(){S.orgBusy=false;S.orgP=null;S.orgTried=1;done()})}catch(e){S.orgBusy=false;S.orgP=null;S.orgTried=1;done()}});return S.orgP}
/* hours someone cannot be placed (S.db.unav from the backend), inside this setup. [[a,b,why]] in minutes */
function unavR(su,n){var U=(S.db&&S.db.unav)||{};if(!n)return[];var L=U[NK(n)];if(!L){var p=person(n);if(p)L=U[NK(p.name)]}if(!L||!L.length)return[];var a=t2m(su.from),b=t2m(su.to);if(a==null||b==null)return[];if(b<=a)b+=1440;
  var o=[];L.forEach(function(w){var x=t2m(w[0]),y=t2m(w[1]);if(x==null||y==null)return;if(y<=x)y+=1440;if(y>a&&x<b)o.push([Math.max(a,x),Math.min(b,y),w[2]||''])});return o}
function unavTxt(su,n){return unavR(su,n).map(function(w){return hm(w[0])+'–'+hm(w[1])}).join(', ')}
function unavWhy(su,n){var r=unavR(su,n);return r.length&&r[0][2]?r[0][2]:''}
/* Break runner (Levi, Dec 30 2026): every FOH setup has one, in Other. Auto-fill puts people there for hours they are not on a position.
   Tap a name on it, then pick whose break they run: su.brk[target].brun = runner */
function isBR(p){return/^\s*break\s*runner\s*$/i.test(String(p&&p.name||''))}
function ensureBR(su){if(!su||su.side!=='foh'||!su.pos)return-1;for(var i=0;i<su.pos.length;i++)if(isBR(su.pos[i]))return i;su.pos.push({id:uid(),name:'Break runner',from:'',to:'',req:false,opt:true,people:[]});return su.pos.length-1}
/* ---- Break cover (Levi, Jan 1 2027): every timed break gets a Break runner who covers that spot, worked out from the breaks and the
   Break runner placements. Shown on the position in yellow: "Kaley T. covers 10:35-11:05 (break runner)". The Break cover button hides it. ---- */
var COVC=typeof WeakMap!=='undefined'?new WeakMap():{get:function(){},set:function(){}};
function covOn(){try{return localStorage.getItem('tt_cov')!=='0'}catch(e){return true}}
/* can a break for k from s to e be covered? Used by the break planner to pick times that work (Levi, Jan 1 2027):
   a Break runner rated 5+ on their spot, or a chain of up to 3 moves ending with a Break runner, or a spot that is not priority 1-4 then. */
/* lowest rating a cover may have: 3 in slow hours (6-9a and 2-5p Mon-Thu, 7-9p any day but Friday), else 6 (Levi, Jan 1 2027) */
/* Front Counter, FC runner, FC stuffer: no rating needed to cover a break, only trained (Levi, Jan 1 2027) */
function fcTrainedOk(pn){return/^\s*(front\s*counter|fc\s*(runner|running|stuffer|stuffing))(\s*\d.*)?\s*$/i.test(String(pn||''))}
/* for break cover only: a spot can be left open for a break when it is not priority 1-4 then, or it is IPOS and at least 2 stay on IPOS.
   Running a break before the setup ends comes before a 3rd IPOS (Levi, Jan 1 2027) */
function covKey(su,KF,E,k,m,away){if(!KF(k,m))return false;var hit=function(w){return(m>=w[0]&&m<w[1])||(m+1440>=w[0]&&m+1440<w[1])};var r=E.filter(function(x){return x.k===k&&!isBR(x.p)&&x.ws.some(hit)})[0];if(!r)return true;
  /* same position, someone else there who is the extra one then (2nd FC runner, 2nd Expo in 1-Expo hours...): this person can go, the other stays (Levi, Jan 1 2027) */
  var nmP=function(q){return String(q.name||'').trim().toLowerCase()};if(E.some(function(x){return(x.p===r.p||nmP(x.p)===nmP(r.p))&&x.k!==k&&x.ws.some(hit)&&(away||[]).indexOf(x.k)<0&&!KF(x.k,m)}))return false;
  if(!isIpos(r.p.name))return true;
  var n=E.filter(function(x){return isIpos(x.p.name)&&x.ws.some(hit)&&(away||[]).indexOf(x.k)<0}).map(function(x){return x.k}).filter(function(v,i,a){return a.indexOf(v)===i}).length;return n<=2}
function covMin(date,m){m=((m%1440)+1440)%1440;var p=String(date||'').split('-'),d=p.length<3?-1:new Date(+p[0],+p[1]-1,+p[2]).getDay();
  if(d>=1&&d<=4&&((m>=360&&m<540)||(m>=840&&m<1020)))return 3;if(d!==5&&m>=1140&&m<1260)return 3;return 5}/* break runner standard: 5 (Levi, Jan 1 2027) */
function covCtx(su){var E=[];su.pos.forEach(function(p,i){p.people.forEach(function(y){if(y.bz||!y.k)return;var ws=isRot(p)&&!y.from&&!y.to?rotBlocks(su,p,y):[spanOf(su,p,y)];E.push({p:p,i:i,k:y.k,ws:ws.filter(Boolean)})})});
  var R={};E.forEach(function(x){if(isBR(x.p))x.ws.forEach(function(w){(R[x.k]=R[x.k]||[]).push(w)})});
  return{E:E,R:R,KF:keyFn(su),m:0,comp:function(r,pn){if(!skillFor(pn))return true;if(fcTrainedOk(pn))return(knows(su,r,pn)||0)>0;var v=rating(r,pn);return v!=null&&v>=covMin(su.date,this.m)}}}
function covFeasible(su,C,k,s,e,busy){C.m=s;var cov=function(w){return(s>=w[0]&&e<=w[1])||(s+1440>=w[0]&&e+1440<=w[1])},hit=function(w,m){return(m>=w[0]&&m<w[1])||(m+1440>=w[0]&&m+1440<w[1])};
  var onB=function(r){return busy.some(function(b){return b.s<e&&b.e>s&&(b.k===r||(b.u||[]).indexOf(r)>=0)})};/* on break, or already covering another break then (Levi, Jan 1 2027) */
  var sp=C.E.filter(function(x){return x.k===k&&!isBR(x.p)&&x.ws.some(function(w){return hit(w,s)})})[0];
  if(!sp||isOpt(sp.p)&&!isExpoN(sp.p.name)||/^\s*dining\s*room\s*$/i.test(sp.p.name))return[];
  if(!covKey(su,C.KF,C.E,k,s,busy.filter(function(b){return b.s<e&&b.e>s}).reduce(function(a,b){return a.concat([b.k],b.u||[])},[])))return[];/* an extra IPOS (2 or more stay) needs no cover (Levi, Jan 1 2027) */
  var uses=function(r){return busy.filter(function(b){return(b.u||[]).indexOf(r)>=0}).length};var runners=Object.keys(C.R).filter(function(r){return r!==k&&!onB(r)&&C.R[r].some(cov)}).sort(function(x,y){return uses(y)-uses(x)});
  var Q=[{need:sp.p.name,used:{},last:null}];Q[0].used[k]=1;var fin=function(st,r){var o=Object.keys(st.used).filter(function(z){return z!==k});if(r)o.push(r);return o};
  for(var d=0;d<4;d++){var NQ=[];for(var qi=0;qi<Q.length;qi++){var st=Q[qi];
      var rr=runners.filter(function(r){return!st.used[r]&&C.comp(r,st.need)});if(rr.length)return fin(st,rr[0]);
      if(st.last&&!covKey(su,C.KF,C.E,st.last,s,busy.filter(function(b){return b.s<e&&b.e>s}).reduce(function(a,b){return a.concat([b.k],b.u||[])},[k])))return fin(st,'');
      if(d===3)continue;
      C.E.slice().sort(function(x,y){return uses(y.k)-uses(x.k)}).forEach(function(x){if(isBR(x.p)||st.used[x.k]||onB(x.k)||!x.ws.some(cov)||!C.comp(x.k,st.need))return;if(isOpt(x.p)&&!isExpoN(x.p.name))return;var u={};Object.keys(st.used).forEach(function(z){u[z]=1});u[x.k]=1;NQ.push({need:x.p.name,used:u,last:x.k})})}
    Q=NQ.slice(0,200)}
  return false}
function brCover(su){if(!su||su.side!=='foh')return{by:{},runs:{},mv:{}};var key=JSON.stringify([su.from,su.to,su.brk,su.pos.map(function(p){return[p.name,p.people.map(function(y){return[y.k,y.from,y.to,y.bz?1:0,y.only||'']})]})]);var cc=COVC.get(su);if(cc&&cc.k===key)return cc.v;
  /* who is where, minute by minute */
  var E=[];su.pos.forEach(function(p,i){p.people.forEach(function(y){if(y.bz||!y.k)return;var ws=isRot(p)&&!y.from&&!y.to?rotBlocks(su,p,y):[spanOf(su,p,y)];E.push({p:p,i:i,k:y.k,ws:ws.filter(Boolean)})})});
  var cov=function(w,s,e){return(s>=w[0]&&e<=w[1])||(s+1440>=w[0]&&e+1440<=w[1])},hit=function(w,m){return(m>=w[0]&&m<w[1])||(m+1440>=w[0]&&m+1440<w[1])};
  var spotAt=function(k,m){var r=E.filter(function(x){return x.k===k&&!isBR(x.p)&&x.ws.some(function(w){return hit(w,m)})})[0];return r||null};
  var R={};E.forEach(function(x){if(isBR(x.p))x.ws.forEach(function(w){(R[x.k]=R[x.k]||[]).push(w)})});
  var B=[];brkList(su).forEach(function(o){o.e.b.forEach(function(x){if(x.st==='done')return;var s=x.st==='on'?Math.round((x.t0-new Date(x.t0).setHours(0,0,0,0))/60000):t2m(x.at);if(s==null)return;var a0=t2m(su.from);if(a0!=null&&s<a0-120)s+=1440;B.push({k:o.p.k,s:s,e:s+(x.min||30),pick:o.e.brun||''})})});
  B.sort(function(a,b){return a.s-b.s||String(a.k).localeCompare(String(b.k))});
  /* competent = rated 5 or more (3 in slow hours) on that position (positions with no rating: anyone) */
  var curM=0,comp=function(r,pn){if(!skillFor(pn))return true;if(fcTrainedOk(pn))return(knows(su,r,pn)||0)>0;var v=rating(r,pn);return v!=null&&v>=covMin(su.date,curM)};
  var KF=keyFn(su),by,runs,mv,load,busy;
  /* try the breaks in time order; if some get no cover, try again with those first (a cover person can go to more than one break) (Levi, Jan 1 2027) */
  var runAll=function(ORD){by={};runs={};mv={};load={};busy={};
  var onBrk=function(r,s,e){return B.some(function(b){return b.k===r&&b.s<e&&b.e>s})};
  var free=function(r,s,e){return!(busy[r]||[]).some(function(c){return c.s<e&&c.e>s})&&!onBrk(r,s,e)};
  var inR=function(r,s,e){return(R[r]||[]).some(function(w){return cov(w,s,e)})};
  var use=function(r,s,e){(busy[r]=busy[r]||[]).push({s:s,e:e});load[r]=(load[r]||0)+1};
  var pickR=function(list,pref){if(!list.length)return'';if(pref&&list.indexOf(pref)>=0)return pref;return list.sort(function(x,y){return(load[y]||0)-(load[x]||0)||nameOf(su,x).localeCompare(nameOf(su,y))})[0]};/* fewest moving parts: the same person keeps covering when free (Levi, Jan 1 2027) */
  ORD.forEach(function(b){curM=b.s;var sp=spotAt(b.k,b.s),out={s:b.s,e:b.e,r:'',pos:sp?sp.p.name:''};(by[b.k]=by[b.k]||[]).push(out);
    if(!sp||isOpt(sp.p)&&!isExpoN(sp.p.name)||/^\s*dining\s*room\s*$/i.test(sp.p.name)){out.skip=1;return}
    var pn=sp.p.name,runners=Object.keys(R).filter(function(r){return r!==b.k&&inR(r,b.s,b.e)&&free(r,b.s,b.e)});
    if(!covKey(su,KF,E,b.k,b.s,B.filter(function(o){return o!==b&&o.s<b.e&&o.e>b.s}).map(function(o){return o.k}).concat(Object.keys(busy).filter(function(q){return busy[q].some(function(c){return c.s<b.e&&c.e>b.s})})))){out.low=1;return}/* extra IPOS: 2 or more stay, no cover needed (Levi, Jan 1 2027) */
    /* 1. a Break runner who knows this position */
    var ok=runners.filter(function(r){return comp(r,pn)}),r=pickR(ok,b.pick);
    if(r){out.r=r;if(skillFor(pn)&&!fcTrainedOk(pn)&&(rating(r,pn)||0)<5)out.weak=rating(r,pn)||0;use(r,b.s,b.e);(runs[r]=runs[r]||[]).push({s:b.s,e:b.e,k:b.k,pos:pn});return}
    /* 2. chain moves (up to 3 people): someone rated on this spot moves here, someone rated on their spot moves there, ...
       ending with a Break runner rated on the last spot, or a spot that is not priority 1-4 at that time left open (Levi, Jan 1 2027) */
    var fullB=function(x){return x.ws.some(function(w){return cov(w,b.s,b.e)})};
    var Q=[{need:pn,path:[],used:{}}],found=null;Q[0].used[b.k]=1;
    for(var d=0;d<4&&!found;d++){var NQ=[];Q.forEach(function(st){if(found)return;
        if(st.path.length){var rr=runners.filter(function(r2){return!st.used[r2]&&comp(r2,st.need)});if(rr.length){found={path:st.path,r:pickR(rr,b.pick)};return}
          var last=st.path[st.path.length-1];if(!covKey(su,KF,E,last.k,b.s,Object.keys(busy).filter(function(q){return busy[q].some(function(c){return c.s<b.e&&c.e>b.s})}).concat(B.filter(function(o){return o.s<b.e&&o.e>b.s}).map(function(o){return o.k})))){found={path:st.path,r:'',open:1};return}}
        if(d===3)return;
        E.slice().sort(function(x,y){return(load[y.k]||0)-(load[x.k]||0)}).forEach(function(x){if(isBR(x.p)||st.used[x.k]||!fullB(x)||!comp(x.k,st.need)||!free(x.k,b.s,b.e))return;if(isOpt(x.p)&&!isExpoN(x.p.name))return;
          var u={};Object.keys(st.used).forEach(function(z){u[z]=1});u[x.k]=1;NQ.push({need:x.p.name,path:st.path.concat([{k:x.k,from:x.p.name,to:st.need}]),used:u})})});
      Q=NQ}
    if(found){var P=found.path;out.r=P[0].k;out.via={k:P.length>1?P[1].k:(found.r||''),pos:P[0].from,open:P.length===1&&found.open};
      P.forEach(function(m,ix){use(m.k,b.s,b.e);var nxt=ix+1<P.length?P[ix+1].k:found.r;(mv[m.k]=mv[m.k]||[]).push({s:b.s,e:b.e,to:m.to,k:b.k,r:nxt||'',from:m.from,open:!nxt})});
      if(found.r){use(found.r,b.s,b.e);var L=P[P.length-1];(runs[found.r]=runs[found.r]||[]).push({s:b.s,e:b.e,k:L.k,pos:L.from,swap:1})}
      out.chain=P.length;return}
    /* 3. no one rated 5+: the Break runner with the best rating on it covers (best available) */
    /* 3. nobody: say so; a spot that is not priority 1-4 then can stay open */
    out.low=!KF(b.k,b.s);out.anyR=runners.length});
    Object.keys(by).forEach(function(k){by[k].sort(function(x,y){return x.s-y.s})});
    var bad=[];ORD.forEach(function(b){var o=(by[b.k]||[]).filter(function(x){return x.s===b.s})[0];if(o&&!o.skip&&!o.r&&!o.low)bad.push(b)});return{by:by,runs:runs,mv:mv,bad:bad}};
  var best=runAll(B),tries=0;while(best.bad.length&&tries++<6){var first=best.bad.slice(),ord=first.concat(B.filter(function(b){return first.indexOf(b)<0})),r2=runAll(ord);if(r2.bad.length<best.bad.length)best=r2;else{var r3=runAll(B.slice().reverse());if(r3.bad.length<best.bad.length)best=r3;break}}
  by=best.by;runs=best.runs;mv=best.mv;
  var v={by:by,runs:runs,mv:mv};COVC.set(su,{k:key,v:v});return v}
function shortN(n){var w=String(n||'').split(/\s+/);return w.length>1?w[0]+' '+w[w.length-1][0]+'.':w[0]}
/* yellow line on a person's row: who covers their spot during their break */
function covLine(su,k,mini,pn){if(!covOn())return'';var C=brCover(su),c=C.by[k]||[],m=C.mv[k]||[],h='';
  /* show each line only on the spot the person holds at that time (Levi, Jan 1 2027) */if(pn){var same=function(a){return String(a||'').trim().toLowerCase()===String(pn).trim().toLowerCase()};c=c.filter(function(v){return!v.pos||same(v.pos)});m=m.filter(function(v){return!v.from||same(v.from)})}
  c.forEach(function(v){if(v.skip)return;var t=hm(v.s)+'–'+hm(v.e);
    if(!v.r&&v.low){h+='<small class="sucov low" title="'+H(v.pos)+' is low priority then, so it can be empty during this break">'+IC('cup')+' '+(mini?t+' no cover needed':'Break '+t+': no cover needed (spot is low priority then)')+'</small>';return}
    if(!v.r){h+='<small class="sucov none" title="No one rated high enough on '+H(v.pos)+' is free for this break">'+IC('cup')+' '+(mini?t+' '+(v.low?'open':'no cover'):'Break '+t+': '+(v.low?'spot stays open (low priority now)':(fcTrainedOk(v.pos)?'no one working then is trained on ':'no one working then is rated '+covMin(su.date,v.s)+'+ on ')+H(v.pos)+', even after moving people'))+'</small>';return}
    var nm=H(shortN(nameOf(su,v.r)));
    h+='<small class="sucov" title="'+H(nameOf(su,v.r))+' works '+H(v.pos)+' '+t+' while '+H(nameOf(su,k))+' is on break'+(v.via?'; '+H(nameOf(su,v.via.k))+' (Break runner) takes '+H(v.via.pos):' (Break runner)')+'">'+IC('cup')+' '+(mini?nm+' covers':'<b>'+nm+'</b> covers '+t+(v.via?' <i>moved from '+H(v.via.pos)+'</i>':v.weak!=null&&v.weak!==undefined?' · break runner <i>(rated '+v.weak+', slow hours)</i>':' · break runner'))+'</small>'});
  m.forEach(function(v){var t=hm(v.s)+'–'+hm(v.e),who=v.r?H(shortN(nameOf(su,v.r))):'';h+='<small class="sucov mv" title="For '+H(nameOf(su,v.k))+'’s break: '+H(nameOf(su,k))+' moves to '+H(v.to)+(v.r?' and '+H(nameOf(su,v.r))+' takes '+H(v.from):'; '+H(v.from)+' stays open (low priority then)')+'">↪ '+(mini?'To '+H(v.to)+' '+t:t+' moves to <b>'+H(v.to)+'</b>'+(v.r?' · <b>'+who+'</b> covers here':isIpos(v.from)?'':' · this spot stays open'))+'</small>'});
  return h}
/* the line on a Break runner's row: whose spots they cover */
function runLine(su,k){var c=brCover(su).runs[k];if(!c||!c.length)return'<small class="subrf">No breaks to cover</small>';return'<small class="sucov run">'+IC('cup')+' Covers '+c.map(function(v){return H(shortN(nameOf(su,v.k)))+' on '+H(v.pos)+' '+hm(v.s)+'–'+hm(v.e)}).join(', ')+'</small>'}
function brFor(su,k){return Object.keys(su.brk||{}).filter(function(t){return su.brk[t]&&su.brk[t].brun===k})}
function orgCater(n){if(!S.orgCat)return false;var w=NK(n).split(' ');if(w[0]&&S.orgCat[w[0]+' '+w[w.length-1]])return true;var p=person(n);if(p){var v=NK(p.name).split(' ');if(S.orgCat[v[0]+' '+v[v.length-1]])return true;if(p.nick&&S.orgCat[NK(p.nick)+' '+v[v.length-1]])return true}return false}
/* people whose org chart role says Catering go on a Catering spot, not the floor (Levi, Dec 30 2026). Copy them to a position by hand if needed. */
function catPlace(su){if(!S.orgCat)return 0;var a=t2m(su.from),b=t2m(su.to);if(a==null||b==null)return 0;if(b<=a)b+=1440;var n=0,ci=-1;
  pool(su).forEach(function(pe){if(!orgCater(pe.n)||placed(su,pe.k))return;
    if(ci<0){su.pos.forEach(function(p,i){if(ci<0&&/^\s*catering\s*$/i.test(p.name))ci=i});if(ci<0){su.pos.push({id:uid(),name:'Catering',from:'',to:'',req:false,opt:true,people:[]});ci=su.pos.length-1}}
    var f=a,t=b;if(pe.sh&&pe.sh.length){var x=pe.sh[0],s0=x.s,e0=x.e;if(s0<a-360)s0+=1440,e0+=1440;f=Math.max(a,s0);t=Math.min(b,e0)}if(t<=f)return;
    su.pos[ci].people.push({k:pe.k,n:pe.n,from:f<=a&&t>=b?'':m2t(f),to:f<=a&&t>=b?'':m2t(t)});n++});return n}
function orgLeader(n){if(!S.orgLd)return null;var w=NK(n).split(' ');if(!w[0])return false;var hit=!!S.orgLd[w[0]+' '+w[w.length-1]];if(!hit){var p=person(n);if(p){var v=NK(p.name).split(' ');hit=!!S.orgLd[v[0]+' '+v[v.length-1]];if(!hit&&p.nick)hit=!!S.orgLd[NK(p.nick)+' '+v[v.length-1]]}}return hit}
function isLeader(su,k){if(S.orgLd){var nm=null;if(S.db&&S.db.people)S.db.people.some(function(p){if(p.id===k){nm=p.name;return true}});if(!nm&&String(k).indexOf('n:')===0)nm=String(k).slice(2);if(!nm)(shifts(su.date)||[]).some(function(x){if(keyOf(x.n)===k){nm=x.n;return true}});if(nm)return orgLeader(nm)}
if(trainers().some(function(t){return t.role==='tl'&&keyOf(t.name)===k}))return true;
  return shifts(su.date).some(function(x){return keyOf(x.n)===k&&/leader|leadership|director|manager/i.test(String(x.j||''))})}
function primaryOf(su,i){var n=su.pos[i].name;for(var j=0;j<su.pos.length;j++)if(su.pos[j].name===n)return j===i;return true}
function isBagPrim(su,i){var n=su.pos[i].name;return/bagger/i.test(n)&&!/secondary|support|\b2\b|stuff/i.test(n)&&primaryOf(su,i)}
function leadBag(su,i){if(!isBagPrim(su,i))return false;var p=su.pos[i],a=t2m(p.from||su.from),b=t2m(p.to||su.to);if(a==null||b==null)return false;if(b<=a)b+=1440;return a<780&&b>660}
function isMobileDr(n){return/mobile/i.test(n)&&/drink/i.test(n)}
function aceNine(su,i){var n=su.pos[i].name;if(!primaryOf(su,i))return false;return isBagPrim(su,i)||/^\s*(dt\s*)?drinks?\s*$/i.test(n)||/^\s*drive.?thru drinks?\s*$/i.test(n)||/^\s*expo/i.test(n)}
/* not trained (rated 0, or no rating on a person who has ratings) is never auto-placed, even when bending rules (Levi, Jan 1 2027) */
function untrained(k,name){var sk=skillFor(name);if(!sk||!S.db)return false;var p=S.db.people.filter(function(x){return x.id===k})[0];if(!p||trainedU(k,name))return false;var s=p.s||{},v=s[sk];if(Number(v)>0)return false;if(v===undefined||v===null||v==='')return Object.keys(s).some(function(x){return Number(s[x])>0});return true}
function allowed(su,i,k,aces){if(untrained(k,su.pos[i].name))return false;if(S.relax)return true;if(leadBag(su,i)&&!isLeader(su,k)&&(rating(k,su.pos[i].name)||0)<8)return false;/* 11a-1p baggers: a leader, or a team member rated 8+ (Levi, Jan 1 2027) */if(aces&&aceNine(su,i)&&(rating(k,su.pos[i].name)||0)<9)return false;return true}
function onlyRow(su,p,x,i,j){if(!isRot(p)||x.from||x.to||x.bz)return'';var r=ipRanges(su,p);if(r.length<2)return'';var o=onlyOf(x);
  return'<div class="suonly" role="group" aria-label="Hours '+H(x.n)+' works on this spot"><span>Works</span>'+r.map(function(z){var on=!o.length||o.indexOf(z[0]%1440)>=0;return'<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" data-only="'+i+'.'+j+'.'+(z[0]%1440)+'">'+(on?'✓ ':'')+H(hm(z[0])+'–'+hm(z[1]))+'</button>'}).join('')+'</div>'}
function blocksOf(su,p,e){if(e.from||e.to||p.from||p.to){var w=spanOf(su,p,e);return w?[w]:[]}return isRot(p)?rotBlocks(su,p,e):[]}
function blockTxt(su,p,e){if(e.from&&e.to)return rng(e.from,e.to);if(p.from&&p.to)return rng(p.from,p.to);var r=isRot(p)?rotBlocks(su,p,e):[];return r.map(function(z){return hm(z[0])+'–'+hm(z[1])}).join(', ')+(onlyOf(e).length&&isRot(p)&&rotBlocks(su,p,e).length<ipRanges(su,p).length?' only':'')}
function restRanges(su,p,x){if(isTimed(p,x)||x.bz)return null;var bl=[];su.pos.forEach(function(q){q.people.forEach(function(e){if(e!==x&&e.k===x.k&&!e.bz&&isTimed(q,e))blocksOf(su,q,e).forEach(function(w){bl.push(w)})})});if(!bl.length)return null;
  var s0=t2m(su.from),s1=t2m(su.to);if(s0==null||s1==null)return null;if(s1<=s0)s1+=1440;var sh=dayShifts(su,x.k);
  var base=sh.length?sh.map(function(z){return[Math.max(z.s,s0),Math.min(z.e,s1)]}).filter(function(r){return r[1]>r[0]}):[[s0,s1]];
  bl.forEach(function(b){var nb=[];base.forEach(function(r){if(b[1]<=r[0]||b[0]>=r[1]){nb.push(r);return}if(b[0]>r[0])nb.push([r[0],b[0]]);if(b[1]<r[1])nb.push([b[1],r[1]])});base=nb});
  return base.filter(function(r){return r[1]-r[0]>=15})}
function restTxt(su,p,x){var r=restRanges(su,p,x);return r&&r.length?r.map(function(z){return hm(z[0])+'–'+hm(z[1])}).join(', '):''}
/* ---- buddy picker: a half-circle of names that opens from the left edge (Dec 26 2026) ---- */
function budBtn(su,x){var b=budOf(su,x.k),bn=b?nameOf(su,b):'';return'<button class="sumini subudbtn'+(b?' has':'')+'" data-bud="'+H(x.k)+'" title="'+(b?'Buddy: '+H(bn):'Pick a buddy')+'" aria-label="Pick a buddy for '+H(x.n)+'">'+IC('handup')+(b?'<span class="subudini">'+H(String(bn).split(/\s+/).map(function(w){return w[0]}).slice(0,2).join(''))+'</span>':'')+'</button>'}
function openBuddyWheel(su,k){var me=nameOf(su,k),cur=budOf(su,k),mine=dayShifts(su,k);
  var ov=function(pe){if(!mine.length||!pe.sh.length)return 0;var o=0;mine.forEach(function(a){pe.sh.forEach(function(b){o+=Math.max(0,Math.min(a.e,b.e)-Math.max(a.s,b.s))})});return o};
  var ipC=ipClash(su,k),L=onSetup(su).filter(function(p){return p.k!==k&&ipC.indexOf(p.k)<0}).map(function(p){return{k:p.k,n:p.n,o:ov(p)}}).sort(function(a,b){return(b.k===cur)-(a.k===cur)||b.o-a.o||a.n.localeCompare(b.n)}).slice(0,24);
  var old=document.getElementById('budwheel');if(old)old.remove();
  var W=window.innerWidth,Hh=window.innerHeight,cx=18,cy=Math.round(Hh*0.54),R=Math.min(W-110,Hh*0.42,330),rings=L.length>12?[R,R-104]:[R];
  var per=rings.length>1?Math.ceil(L.length/2):L.length,red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var chips=L.map(function(p,i){var ring=i<per?0:1,idx=ring?i-per:i,cnt=ring?L.length-per:per,a=cnt>1?(-78+156*idx/(cnt-1)):0,rad=a*Math.PI/180,r=rings[ring]||rings[0];
    var x=cx+r*Math.cos(rad),y=cy+r*Math.sin(rad),w=String(p.n).split(/\s+/),lbl=w[0]+(w.length>1?' '+w[w.length-1][0]+'.':'');
    return'<button type="button" class="bwchip'+(p.k===cur?' on':'')+(p.o?' same':'')+'" data-bw="'+H(p.k)+'" style="left:'+x.toFixed(0)+'px;top:'+y.toFixed(0)+'px;'+(red?'':'animation-delay:'+(i*18)+'ms')+'" title="'+H(p.n)+'">'+H(lbl)+'</button>'}).join('');
  var arcs=rings.map(function(r){return'<div class="bwarc" style="left:'+(cx-r)+'px;top:'+(cy-r)+'px;width:'+(2*r)+'px;height:'+(2*r)+'px"></div>'}).join('');
  var d=document.createElement('div');d.id='budwheel';d.className='bw'+(red?' nomo':'');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Buddy picker for '+me);
  d.innerHTML='<div class="bwbg"></div>'+arcs+'<div class="bwhub" style="left:'+cx+'px;top:'+cy+'px">'+IC('handup')+'</div>'+
    '<div class="bwhead"><div class="bwt">'+IC('handup')+' Buddy picker</div><div class="bws">Pick a buddy for <b>'+H(me)+'</b>. Buddies cover each other for breaks'+(cur?' · now: <b>'+H(nameOf(su,cur))+'</b>':'')+'.</div>'+(cur?'<button type="button" class="bwnone" data-bw="">Remove buddy</button>':'')+'</div>'+
    '<button type="button" class="bwx" aria-label="Close buddy picker">✕</button>'+chips+(L.length?'':'<div class="bwempty">No one else is on this setup yet.</div>')+'<div class="bwkey"><i class="same"></i>Works at the same time</div>';
  document.body.appendChild(d);document.body.classList.add('bwopen');
  var close=function(){d.remove();document.body.classList.remove('bwopen')};
  d.querySelector('.bwx').onclick=close;
  d.querySelectorAll('[data-bw]').forEach(function(b){b.onclick=function(){var v=b.dataset.bw;close();var sw=v?ipBuddySwap(su,k,v):'';if(sw)chg();setBuddy(su,k,v);if(sw)render();toast(v?me.split(' ')[0]+' and '+nameOf(su,v).split(' ')[0]+' are buddies.'+(sw?' '+sw:''):'Buddy removed.')}});
  setTimeout(function(){var f=d.querySelector('.bwchip.on')||d.querySelector('.bwchip')||d.querySelector('.bwx');if(f)f.focus()},50);
  d.addEventListener('keydown',function(e){if(e.key==='Escape')close()})}
/* ---- Setups user guide (Dec 26 2026) ---- */
var GUIDE=[
['Start here',['Pick the day on the Setups screen.','Tap a <b>template</b> (FOH 5a–10a, 10a–2p, 2p–11p, BOH 5a–2p, 2p–11p) and tap <b>Create setup</b>. Or tap <b>+ New setup</b> and pick the times. A new FOH setup uses the template that matches its times.','The people come from the HotSchedules sync. Only people who work during the setup show.']],
['Place people',['Tap a position (or <b>+ Place someone</b>) to pick a person. People who know the position are at the top, with their rating.','Drag a nameplate to move a person to another position.','<b>Auto-fill</b> fills open positions with people who know them. Required spots go first.','<b>Aces in their places</b> puts each person on the position they are best at first. The primary FC Bagger, DT Bagger, Drinks and Expo only get someone rated 9 or higher. Mobile drinks is filled last with anyone.','From 11a to 1p the primary FC Bagger and DT Bagger must be a leader (a team leader on the Trainers list, or a leader job on the schedule). Auto-fill and Aces follow this.','Both buttons can fill only part of the setup: pick <b>Only part of the setup</b> and the times.','<b>Clear</b> takes everyone off (tap it 2 times).']],
['IPOS spots and times',['Spots like <b>IPOS 6-8</b> or <b>IPOS 2-3</b> have set times. A person placed there gets that time. You do not type it.','<b>IPOS 10 &amp; 12</b> and <b>IPOS 11 &amp; 1</b> take turns, like KitchenIQ: the 10 &amp; 12 group is on IPOS 10–11 and 12–1.','If a person is on an IPOS time spot and another position, the other position shows the rest of their time by itself.','Each IPOS time block has 4 spots. Required: <b>4</b> from 11a–1p and 5p–7p, <b>3</b> other hours from 8a–8p, <b>2</b> before 8a and after 8p.','A spot split in two halves (gray and red) is required for only part of the time. It is a reminder, not a rule: the app does not move people to fill it.','The <b>10 &amp; 12</b> and <b>11 &amp; 1</b> spots are shown together in one <b>IPOS</b> grid: one row for each person, one column for each hour. A filled square means the person is on IPOS that hour. Tap a square to put them on or take them off that hour.','If you turn off one of a person’s IPOS hours, that hour shows as <b>Free</b>: in the grid, in Breaks (a good time for their break, and Auto-schedule picks it first) and in <b>Place on</b> for other positions, where picking them places them only for the free time. The raised-hand button on each row picks a buddy. People on IPOS at the same hours can not be buddies. If the buddy is on another position, the buddy goes on IPOS for the hours the person is off (for example 11a and 1p) and the person takes the buddy’s position for those hours.','The bottom row shows how many are on IPOS each hour out of the number expected. Green means enough. Orange means short. This is a reminder only. <b>+ Add to IPOS</b> (or dragging a name onto the card) puts the person on the group that needs people most.','Change an IPOS spot’s time and its required count follows.']],
['Switching from the setup before',['When there is an earlier setup today (for example 5a–10a), <b>Auto-fill</b> mixes people up: they do not go back to a position they had, Outside goes to Front Counter, and Front Counter goes outside.','Use the time menu in the bottom bar (for example <b>10a–2p ▾</b>) to go between the setups of the day. Your changes stay.']],
['Save and publish',['Your work is kept on this phone while you build. If you leave the page, the Setups screen shows <b>Not saved yet</b> with <b>Continue</b>.','<b>Save draft</b> saves it. The team can not see a draft. Drafts show a yellow <b>Draft</b> tag.','<b>Publish</b> shows it to the team in <b>My setups</b>. After that, <b>Save</b> updates what they see.','<b>⋯</b> has <b>Copy text</b> (for GroupMe) and <b>Template</b> (save these positions as a template).']],
['Buddies and breaks',['Tap the raised-hand button next to a name to pick a buddy. Pick a name on the half circle, or tap the red ✕ to close.','Buddies cover each other for breaks. The buddy’s initials show on the button.','Tap <b>Breaks</b> to see who needs a break and to plan breaks. People who need one are marked in the setup.']],
['Trainees and training',['People with a training plan show in <b>Training needs</b> (Setups list or Training page). A plan is a list of positions in order. The first one not signed off is what they learn now.','<b>Trainees</b> puts each trainee on that position and pairs them with a trainer or team leader who knows it. If none is free, one is moved and required spots are filled again.','When a trainee can do the position, a manager taps <b>Mark trained</b> in Training needs. It is saved on their profile and the next position becomes the priority.','A plan also assigns the matching Learn module. The team member sees the plan and the modules in <b>Learn → My training</b>.']],
['Sections and layout',['<b>Sections</b> shows positions in columns you can swipe (Outside, Drive Thru, Front Counter…). <b>List</b> shows required positions first.','<b>Edit sections</b> changes the column names and which positions go in them.','A position that is in the setup more than once (for example Expo 10-2 ×2 or Front counter ×3) shows as one card with all its names. The number next to the name shows how many spots are filled, for example <b>1/2</b>. <b>＋</b> adds a spot and <b>−</b> removes an open one.','When a position has more than 4 names, a <b>List | Grid</b> switch shows at the top of its card. Grid shows one row per person and one column per hour, so you can see who is there each hour. The app remembers your choice.']],
['What the team sees',['Team members see only published setups that they are on, in <b>My setups</b>, with their positions, times and breaks.','Managers build and publish setups. Team members can only look at them.']]];
function openGuide(){var old=document.getElementById('suguide');if(old)old.remove();var d=document.createElement('div');d.id='suguide';d.className='sug';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Setups guide');
  d.innerHTML='<div class="sugbg"></div><div class="sugp"><div class="sugh"><div><div class="sugt">'+IC('book')+' Setups guide</div><div class="small">How setups work, and how they connect to breaks, training and the team.</div></div><button type="button" class="sugx" aria-label="Close guide">✕</button></div><div class="sugb">'+
    GUIDE.map(function(g,i){return'<details'+(i===0?' open':'')+'><summary>'+g[0]+'</summary><ul>'+g[1].map(function(x){return'<li>'+x+'</li>'}).join('')+'</ul></details>'}).join('')+'</div></div>';
  document.body.appendChild(d);document.body.classList.add('bwopen');var close=function(){d.remove();document.body.classList.remove('bwopen')};
  d.querySelector('.sugx').onclick=close;d.querySelector('.sugbg').onclick=close;d.addEventListener('keydown',function(e){if(e.key==='Escape')close()});setTimeout(function(){d.querySelector('.sugx').focus()},30)}
/* ---- drafts, switching and carry-over (Dec 26 2026, manager feedback) ---- */
var DK='tt_su_drafts';
function drafts(){try{var d=JSON.parse(localStorage.getItem(DK)||'{}'),now=Date.now(),ch=false;Object.keys(d).forEach(function(k){if(!d[k]||!d[k].su||now-d[k].at>36*3600000){delete d[k];ch=true}});if(ch)localStorage.setItem(DK,JSON.stringify(d));return d}catch(e){return{}}}
function dkey(su){if(!su._dk)su._dk=su.id||('new:'+uid());return su._dk}
function saveDraft(){var su=S.cur;if(!su||(S.view!=='edit'&&S.view!=='sheet')||(S.mode==='view'&&su.id)||!S.dirty)return;try{var d=drafts();d[dkey(su)]={su:su,at:Date.now(),v:S.view==='sheet'?'sheet':'edit'};localStorage.setItem(DK,JSON.stringify(d))}catch(e){}}
function dropDraft(su){if(!su)return;try{var d=drafts(),k=su._dk||su.id;if(k&&d[k]){delete d[k];localStorage.setItem(DK,JSON.stringify(d))}if(su.id&&d[su.id]){delete d[su.id];localStorage.setItem(DK,JSON.stringify(d))}}catch(e){}}
function draftFor(id){var d=drafts();return id&&d[id]?d[id]:null}
function myDrafts(date){var d=drafts();return Object.keys(d).map(function(k){return d[k]}).filter(function(x){return(!date||x.su.date===date)&&(!KSD()||x.su.side===KSD())}).sort(function(a,b){return b.at-a.at})}
function resumeDraft(x){S.cur=JSON.parse(JSON.stringify(x.su));S.cur.brk=S.cur.brk||{};S.cur.extra=S.cur.extra||[];S.cur.add=S.cur.add||[];S.view=x.v==='sheet'&&S.cur.sheet&&!KSD()?'sheet':'edit';S.mode='edit';S.sel=null;S.sheet=null;S.shPick=null;S.dirty=true;S.date=S.cur.date;render();window.scrollTo(0,0)}
function agoTxt(t){var m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':Math.round(m/60)+' h ago'}
window.addEventListener('pagehide',function(){saveDraft()});document.addEventListener('visibilitychange',function(){if(document.hidden)saveDraft()});
/* setups of the same day and side, saved or in progress, to jump between */
function swList(su){var list=((S.db&&S.db.setups)||[]).filter(function(x){return x.date===su.date&&x.side===su.side}).map(function(x){return{id:x.id,from:x.from,to:x.to,part:x.part,dr:!!draftFor(x.id)}});
  myDrafts(su.date).forEach(function(x){if(!x.su.id&&x.su.side===su.side)list.push({id:x.su._dk,from:x.su.from,to:x.su.to,part:x.su.part,dr:true})});
  if(!su.id&&!list.some(function(x){return x.id===su._dk}))list.push({id:su._dk||'cur',from:su.from,to:su.to,part:su.part});
  /* templates for this side that are not started yet today: picking one starts it (Levi, Dec 30 2026) */
  if(S.mode!=='view'||!su.id){try{tpls().forEach(function(tp){if(tp.side!==su.side||!tp.from||!tp.to)return;if(su.side==='boh'&&su.part&&tp.part&&tp.part!==su.part)return;if(list.some(function(x){return x.from===tp.from}))return;list.push({id:'tpl:'+tp.id,from:tp.from,to:tp.to,part:tp.part||'',nw2:true})})}catch(e){}}
  return list.sort(function(a,b){return String(a.from).localeCompare(String(b.from))})}
/* compact switcher for the bottom bar */
function swSelect(su){var list=swList(su),cur=su.id||su._dk||'cur';if(list.length<2)return'';
  return'<select id="se_sw" class="suswsel" aria-label="Switch setup">'+list.map(function(x){return'<option value="'+H(x.id)+'"'+(x.id===cur?' selected':'')+'>'+H(rng(x.from,x.to)||'New')+(x.part?' · '+H(x.part):'')+(x.nw2?' (start)':'')+(x.dr&&x.id!==cur?' •':'')+'</option>'}).join('')+'</select>'}
function switchBar(su){var list=((S.db&&S.db.setups)||[]).filter(function(x){return x.date===su.date&&x.side===su.side}).map(function(x){return{id:x.id,from:x.from,to:x.to,part:x.part,dr:!!draftFor(x.id)}});
  myDrafts(su.date).forEach(function(x){if(!x.su.id&&x.su.side===su.side)list.push({id:x.su._dk,from:x.su.from,to:x.su.to,part:x.su.part,dr:true,nw:true})});
  if(!su.id&&!list.some(function(x){return x.id===su._dk}))list.push({id:su._dk||'cur',from:su.from,to:su.to,part:su.part,nw:true});
  list.sort(function(a,b){return String(a.from).localeCompare(String(b.from))});if(list.length<2)return'';
  var cur=su.id||su._dk||'cur';
  return'<div class="suswitch" role="tablist" aria-label="Setups this day">'+list.map(function(x){var on=x.id===cur;return'<button type="button" role="tab" aria-selected="'+on+'" class="'+(on?'on':'')+'" data-swto="'+H(x.id)+'">'+H(rng(x.from,x.to)||'New')+(x.part?' · '+H(x.part):'')+(x.dr&&!on?' <span class="sudot" title="Not saved"></span>':'')+'</button>'}).join('')+'</div>'}
function wireSwitch(box){box.querySelectorAll('[data-swto]').forEach(function(b){b.onclick=function(){var id=b.dataset.swto,su=S.cur;if(id===(su.id||su._dk||'cur'))return;saveDraft();S.sheet=null;S.sel=null;
  var dr=draftFor(id);if(dr)return resumeDraft(dr);S.dirty=false;openSu(id)}})}
/* carry over: people from the setup right before this one stay on the same position if they still work now */
function prevSetup(su){var a=t2m(su.from);if(a==null)return null;var best=null;/* saved setups, and also your own drafts on this device (Levi, Dec 30 2026) */var L=((S.db&&S.db.setups)||[]).slice();try{myDrafts(su.date).forEach(function(d){if(d.su&&d.su.pos&&!(su._dk&&d.su._dk===su._dk)&&d.su.pos.some(function(p){return p.people&&p.people.length}))L.push(d.su)})}catch(e){}L.forEach(function(x){if(x.date!==su.date||x.side!==su.side||(su.id&&x.id===su.id)||x===su)return;var e=t2m(x.to),s=t2m(x.from);if(e==null||s==null||s>=a)return;if(!best||t2m(best.to)<e)best=x});return best}
/* FOH carry over uses the same hour-by-hour rules as Auto-fill (Expo 4 h, IPOS limits, leaders, Front Counter order, Catering...) (Levi, Dec 30 2026).
   Mix-up: a big minus for a position they had before, a plus for the other side (Outside <-> Front Counter). */
/* Auto-fill on a FOH setup that follows an earlier one today (10a-2p, 2p-close): mix people up like the old Carry over did (Levi, Dec 30 2026).
   A big minus for a position they had in the earlier setup, a plus for the other side (Outside <-> Front Counter). */
function carryInfo(su){if(!su||su.side!=='foh')return null;var pv=prevSetup(su);if(!pv)return null;var cols=areaCols(su.side),AN=function(n){var a=areaOf(su.side,n,cols,su.part);return cols[a]?cols[a].n:'Other'};var M={};
  pv.pos.forEach(function(pp){pp.people.forEach(function(x){if(x.bz||x.tn||!x.k)return;if(!M[x.k])M[x.k]={was:[],area:AN(pp.name)};if(M[x.k].was.indexOf(pp.name)<0)M[x.k].was.push(pp.name)})});
  if(!Object.keys(M).length)return null;
  var dest=function(m){return m.area==='Outside'?'Front Counter':m.area==='Front Counter'?'Outside':'other'};
  return{pv:pv,bonus:function(k,i){var m=M[k];if(!m)return 0;var n=su.pos[i].name,a=AN(n),d=dest(m),v=0;if(m.was.indexOf(n)>=0)v-=40;if(d==='other'?(a!=='Outside'&&a!=='Front Counter'):a===d)v+=12;return v}}}
function carryFOH(su,pv,ppl,M,AN){var only={};ppl.forEach(function(m){only[m.k]=1});
  var dest=function(m){return m.area==='Outside'?'Front Counter':m.area==='Front Counter'?'Outside':'other'};
  var inDest=function(i,m){var d=dest(m),a=AN(su.pos[i].name);if(d==='other')return a!=='Outside'&&a!=='Front Counter';return a===d};
  catPlace(su);su.pos.forEach(function(p){if(/^\s*expo(\s*\d[\d\s\-–]*)?\s*$/i.test(p.name)&&!p.opt)p.req=true});fcReq(su);fcRun2(su);expoClose(su);applyIpos(su);
  var R=hourFill(su,false,{only:only,bonus:function(k,i){var m=M[k];if(!m)return 0;var v=0;if(m.was.indexOf(su.pos[i].name)>=0)v-=40;if(inDest(i,m))v+=12;return v}});
  applyIpos(su);chg();render();
  var left=ppl.filter(function(m){return!placed(su,m.k)}).map(function(m){return m.pe.n.split(' ')[0]});
  toast((R?(R.nK+R.nR)+' hour spots filled from '+rng(pv.from,pv.to)+', mixed up (outside ↔ front counter, others moved). ':'')+(R&&R.open?'Not enough people for: '+R.openNames.join(', ')+' in some hours. ':'')+(left.length?'Not placed: '+left.slice(0,6).join(', ')+(left.length>6?'…':'')+'. ':'')+'Check it, then Save.')}
function carryOver(su){var pv=prevSetup(su);if(!pv){toast('No earlier setup today to carry over from.');return}
  /* Dec 29 2026: carry the people over but mix up the positions. FOH: Outside goes inside (Front Counter), Front Counter goes outside, everyone else moves to a different position.
     Only positions they know, and the placement rules (leader baggers 11a–1p) still apply. */
  var P=pool(su),byK={};P.forEach(function(p){byK[p.k]=p});var cols=areaCols(su.side),AN=function(n){var a=areaOf(su.side,n,cols,su.part);return cols[a]?cols[a].n:'Other'};
  var M={},ppl=[];pv.pos.forEach(function(pp){pp.people.forEach(function(x){if(x.bz||x.tn)return;var pe=byK[x.k];if(!pe||placed(su,x.k))return;
    if(!M[x.k]){M[x.k]={k:x.k,pe:pe,was:[],area:AN(pp.name)};ppl.push(M[x.k])}if(M[x.k].was.indexOf(pp.name)<0)M[x.k].was.push(pp.name)})});
  if(!ppl.length){toast('No one from '+rng(pv.from,pv.to)+' can be carried over (not working now, or already placed).');return}
  if(su.side==='foh')return carryFOH(su,pv,ppl,M,AN);
  var dest=function(m){if(su.side!=='foh')return null;return m.area==='Outside'?'Front Counter':m.area==='Front Counter'?'Outside':'other'};
  var inDest=function(i,m){var d=dest(m),a=AN(su.pos[i].name);if(!d)return a!==m.area;if(d==='other')return a!=='Outside'&&a!=='Front Counter';return a===d};
  var fits=function(i,m){var q=su.pos[i];return!q.people.length&&!isOpt(q)&&covOf(su,q,m.pe)>=0.5&&allowed(su,i,m.k,false)&&knows(su,m.k,q.name)>0&&m.was.indexOf(q.name)<0};
  var done={},n=0,moved=0,put=function(i,m){su.pos[i].people.push({k:m.k,n:m.pe.n,from:'',to:''});done[m.k]=1;n++;if(inDest(i,m))moved++};
  var sc=function(i,m){return(rating(m.k,su.pos[i].name)||0.5)+(isReq(su.pos[i])?3:0)+(inDest(i,m)?6:0)+Math.random()*1.5};
  /* 1. leader baggers first */
  su.pos.forEach(function(q,i){if(!leadBag(su,i)||q.people.length)return;var c=ppl.filter(function(m){return!done[m.k]&&fits(i,m)}).sort(function(a,b){return sc(i,b)-sc(i,a)});if(c.length)put(i,c[0])});
  /* 2. everyone else, required spots first, mixed */
  ppl.slice().sort(function(){return Math.random()-0.5}).forEach(function(m){if(done[m.k])return;var best=-1,bs=-1;su.pos.forEach(function(q,i){if(!fits(i,m))return;var v=sc(i,m);if(v>bs){bs=v;best=i}});if(best>=0)put(best,m)});
  var skip=ppl.filter(function(m){return!done[m.k]}).map(function(m){return m.pe.n.split(' ')[0]});
  applyIpos(su);chg();render();
  toast(n?n+' carried over from '+rng(pv.from,pv.to)+' and mixed up'+(su.side==='foh'?' (outside ↔ front counter, others moved)':'')+'.'+(skip.length?' No open spot they know for '+skip.slice(0,6).join(', ')+(skip.length>6?'…':'')+'.':'')+' Check it, then Save.':'No one could be carried over: no open positions they know.')}
/* ---- keep the view where it was when the same setup is drawn again (Dec 26 2026) ---- */
function keepScroll(box,su){var key=(su.id||'new:'+su.date+su.side+su.from)+'|'+(S.mode||'')+'|'+lay(),sc=box.querySelector('.sucols'),x=sc?sc.scrollLeft:0,y=window.scrollY,same=S._sk===key;S._sk=key;
  return function(){if(!same)return;var n=box.querySelector('.sucols');if(n)n.scrollLeft=x;window.scrollTo(window.scrollX,y)}}
/* ---- drag a nameplate to another position (Dec 26 2026). Mouse: drag. Touch: press and hold, then drag. ---- */
function wireDrag(box,su){if(S.sel)return;
  var D=null,tmr=null,start=null,raf=null;
  var elAt=function(x,y){if(D&&D.g)D.g.style.display='none';var el=document.elementFromPoint(x,y);if(D&&D.g)D.g.style.display='';return el},cardAt=function(x,y){var el=elAt(x,y);return el&&el.closest?el.closest('.sucard[data-pick]'):null},bubAt=function(x,y){var el=elAt(x,y);return el&&el.closest?el.closest('.subub[data-bub]'):null};
  var edge=function(){if(!D||!D.on)return;var dx=0,dy=0,W=window.innerWidth,Hh=window.innerHeight;if(D.x<40)dx=-14;else if(D.x>W-40)dx=14;if(D.y<70)dy=-14;else if(D.y>Hh-70)dy=14;
    if(dx){var sc=box.querySelector('.sucols');if(sc)sc.scrollLeft+=dx}if(dy)window.scrollBy(0,dy);hover();raf=requestAnimationFrame(edge)};
  var hover=function(){var bb=bubAt(D.x,D.y),c=bb||cardAt(D.x,D.y);box.querySelectorAll('.sudrop').forEach(function(e){if(e!==c)e.classList.remove('sudrop')});if(c&&(bb||+c.dataset.pick!==D.i))c.classList.add('sudrop')};
  var begin=function(){if(!D)return;D.on=true;var r=D.el.getBoundingClientRect();var g=D.el.cloneNode(true);g.className+=' sughost';g.style.width=r.width+'px';g.style.left=(D.x-D.ox)+'px';g.style.top=(D.y-D.oy)+'px';document.body.appendChild(g);D.g=g;D.el.classList.add('sudragging');document.body.classList.add('sudragon');try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}raf=requestAnimationFrame(edge)};
  var move=function(x,y){D.x=x;D.y=y;if(!D.on){if(Math.abs(x-D.sx)+Math.abs(y-D.sy)>6){if(D.touch){clear();return}begin()}else return}D.g.style.left=(x-D.ox)+'px';D.g.style.top=(y-D.oy)+'px';hover()};
  var end=function(){if(!D)return;var d=D;clear();if(!d.on)return;d.block=true;
    var bb=bubAt(d.x,d.y);if(bb){var bp=bb.dataset.bub.split('.').map(Number),tp=su.pos[bp[0]],sp=su.pos[d.i],bx=sp&&sp.people[d.j];
      if(tp&&bx){var hr=ipRanges(su,tp)[bp[1]];if(tp!==sp){sp.people.splice(d.j,1);tp.people.push(bx)}bx.only=String(hr[0]%1440);chg();render();toast(bx.n.split(' ')[0]+' is on '+tp.name+' '+hm(hr[0])+'–'+hm(hr[1])+'.');return}}
    var c=cardAt(d.x,d.y);if(c){var t=+c.dataset.pick;if(t!==d.i&&su.pos[t]&&su.pos[d.i]){var x=su.pos[d.i].people.splice(d.j,1)[0];if(x){delete x.only;su.pos[t].people.push(x);chg();render();toast('Moved '+x.n+' to '+su.pos[t].name+'.');return}}}render()};
  var clear=function(){clearTimeout(tmr);cancelAnimationFrame(raf);if(D){if(D.g&&D.g.parentNode)D.g.parentNode.removeChild(D.g);if(D.el)D.el.classList.remove('sudragging')}document.body.classList.remove('sudragon');box.querySelectorAll('.sudrop').forEach(function(e){e.classList.remove('sudrop')});D=null};
  box.querySelectorAll('.superson[data-drag]').forEach(function(el){
    var pr=el.dataset.drag.split('.'),i=+pr[0],j=+pr[1];
    var down=function(x,y,touch,tg){if(tg.closest('button:not(.suname),select,input'))return false;var r=el.getBoundingClientRect();D={el:el,i:i,j:j,sx:x,sy:y,x:x,y:y,ox:x-r.left,oy:y-r.top,touch:touch};return true};
    el.addEventListener('mousedown',function(e){if(e.button!==0)return;if(!down(e.clientX,e.clientY,false,e.target))return;
      var mm=function(ev){if(D)move(ev.clientX,ev.clientY)},mu=function(){document.removeEventListener('mousemove',mm);document.removeEventListener('mouseup',mu);end()};
      document.addEventListener('mousemove',mm);document.addEventListener('mouseup',mu)});
    el.addEventListener('touchstart',function(e){if(e.touches.length!==1)return;var t=e.touches[0];if(!down(t.clientX,t.clientY,true,e.target))return;tmr=setTimeout(begin,350)},{passive:true});
    el.addEventListener('touchmove',function(e){if(!D)return;var t=e.touches[0];if(D.on)e.preventDefault();move(t.clientX,t.clientY)},{passive:false});
    el.addEventListener('touchend',function(e){if(D&&D.on)e.preventDefault();end()});
    el.addEventListener('touchcancel',function(){clear()});
    el.addEventListener('contextmenu',function(e){if(D)e.preventDefault()});
    el.addEventListener('click',function(e){if(el._blk){e.stopPropagation();e.preventDefault();el._blk=false}},true)})}
/* ---- tap a position: pick who goes there (Dec 19 2026) ---- */
function wirePick(box,su){if(S.mode==='view'&&su.id)return;var open=function(i,h){S.sheet={t:'pick',i:i,h:h};S.arm='';render()};
  box.querySelectorAll('[data-pickb]').forEach(function(b){b.onclick=function(e){e.stopPropagation();open(+b.dataset.pickb,b.dataset.ph==null?null:+b.dataset.ph)}});
  box.querySelectorAll('.sucard.sutap[data-pick]').forEach(function(c){c.onclick=function(e){if(S.sel||e.target.closest('button,select,input,textarea,label,a'))return;open(+c.dataset.pick)}})}
function pickSheet(su,P){var i=S.sheet.i,p=su.pos[i];if(!p)return'';
  var row=function(x){var on=[];su.pos.forEach(function(q){q.people.forEach(function(y){if(y.k===x.k)on.push(q.name)})});
    return'<button class="suvp surowp" data-pickp="'+H(x.k)+'">'+av(x.n)+'<span class="suvn"><b>'+H(x.n)+' '+bPill(su,x.k)+tnPill(x)+'</b><small>'+H(x.sh.length?shTxt(x.sh):'added')+(on.length?' · on '+H(on.join(', ')):'')+'</small></span>'+rPill(x.k,p.name)+'</button>'};
  var by=function(a,b){return rScore(b.k,p.name)-rScore(a.k,p.name)||a.n.localeCompare(b.n)};
  var unv=P.filter(function(x){return total(su,x.k)-placed(su,x.k)>0&&unavR(su,x.n).length}).sort(by),free=P.filter(function(x){return total(su,x.k)-placed(su,x.k)>0&&unv.indexOf(x)<0}).sort(by),part=P.filter(function(x){return total(su,x.k)-placed(su,x.k)<=0&&!p.people.some(function(y){return y.k===x.k})&&freeR(su,x.k).length}).sort(by),busy=P.filter(function(x){return total(su,x.k)-placed(su,x.k)<=0&&part.indexOf(x)<0}).sort(by);
  var ph=S.sheet&&S.sheet.h!=null?ipRanges(su,p)[S.sheet.h]:null;return'<div class="sushh"><h3>Place on '+H(p.name)+(ph?' · '+H(hm(ph[0])+'–'+hm(ph[1])):'')+'</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div>'+
    '<label class="small suall surow2"><input type="checkbox" id="pk_all"'+(S.showAll?' checked':'')+'> Show everyone '+(su.side==='foh'?'FOH':'BOH')+' today</label>'+
    (free.length?'<h4 class="sush4">Not placed yet</h4><div class="sulist">'+free.map(row).join('')+'</div>':'<p class="small">Everyone on the schedule is placed.</p>')+
    (part.length?'<h4 class="sush4">Free part of the time</h4><div class="sulist">'+part.map(function(x){return row(x).replace('<small>','<small><b class="sufreet">Free '+H(freeTxt(su,x.k))+'</b> · ')}).join('')+'</div>':'')+(busy.length?'<h4 class="sush4">Already placed</h4><div class="sulist">'+busy.map(row).join('')+'</div>':'')+(unv.length?'<h4 class="sush4 suunh">Unavailable</h4><div class="sulist">'+unv.map(function(x){return row(x).replace('<small>','<small><b class="suunt">Unavailable '+H(unavTxt(su,x.n))+'</b> · ')}).join('')+'</div>':'')}
function wirePickSheet(box,su){var i=S.sheet.i,p=su.pos[i];if(!p)return;
  var a=box.querySelector('.sush #pk_all');if(a)a.onchange=function(){S.showAll=this.checked;render()};
  box.querySelectorAll('.sush [data-pickp]').forEach(function(b){b.onclick=function(){var k=b.dataset.pickp,x=pool(su).filter(function(y){return y.k===k})[0];
    var dg=dupGroups(su)[i],grp=dg?dg.g:[i];if(!isRot(p)&&grp.some(function(gi){return su.pos[gi].people.some(function(y){return y.k===k&&!y.from&&!y.to})})){toast((x?x.n.split(' ')[0]:'They')+' is already on '+p.name+'.');return}
    var IRp=ipRot(su),pe0=IRp.indexOf(i)>=0?ipPeople(su,ipLanes(su)).filter(function(y){return y.k===k})[0]:null;if(pe0){var hs0=Object.keys(pe0.h).map(Number);ipRanges(su,p).forEach(function(z){if(hs0.indexOf(z[0])<0)hs0.push(z[0])});ipSet(su,k,hs0)}else{var ne=newEnt(su,p,k,x?x.n:k),ph=S.sheet.h!=null?ipRanges(su,p)[S.sheet.h]:null;if(ph)ne.only=String(ph[0]%1440);
      /* someone free part of the time (off IPOS for an hour): place them only for the free time */
      var fr=total(su,k)-placed(su,k)<=0&&!isRot(p)?freeR(su,k):[];
      if(fr.length){fr.forEach(function(r){var e2=JSON.parse(JSON.stringify(ne));e2.from=m2t(r[0]);e2.to=m2t(r[1]);p.people.push(e2)});S.sheet=null;S.sel=null;chg();render();toast('Placed '+(x?x.n:'')+' on '+p.name+' '+fr.map(function(r){return hm(r[0])+'–'+hm(r[1])}).join(', ')+'.');return}
      p.people.push(ne)}S.sheet=null;S.sel=null;chg();render();toast('Placed '+(x?x.n:'')+' on '+p.name+'.')}})}
/* ---- HotSchedules sync instructions, shown on the Admin tab (Dec 19 2026) ---- */
window.suSyncCard=function(el){if(!el)return;el.innerHTML=syncCard();
var bc=$('su_bmcopy');if(bc)bc.onclick=function(){var t=bookmarklet();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Copied. Now edit your bookmark and paste it as the address.')},function(){window.prompt('Copy this bookmark code:',t)})};
  var bm=$('su_bm');if(bm)bm.onclick=function(e){e.preventDefault();toast('Drag this button to your bookmarks bar. Then use it on the HotSchedules Scheduling page.')}};
/* ---- break rules summary, shown on the Admin tab (Dec 19 2026) ---- */
function rlHome(){if(S.rlFrom!=='admin')return false;S.rlFrom=null;location.hash='admin';return true}
window.suRulesCard=function(el){if(!el)return;
  if(!S.db){el.innerHTML='<div class="card"><h3>Break rules</h3><p class="small">Loading…</p></div>';
    if(!L.mpw){el.innerHTML='<div class="card"><h3>Break rules</h3><p class="small">Open Setups once and unlock it to see the rules here.</p></div>';return}
    if(!S.busy){S.busy=true;call({op:'get'}).then(function(){S.busy=false;suRulesCard(document.getElementById('ad_brk'))},function(e){S.busy=false;el.innerHTML='<div class="card trerr">'+H(e.message)+'</div>'})}return}
  el.innerHTML='<div class="card"><div class="trsecthead"><h3 style="margin:0">'+IC('cup')+' Break rules</h3><button id="ad_rules">Edit</button></div>'+(rules().length?rules().map(function(r,i){return'<p class="small brule"><b>Rule '+(i+1)+'.</b> '+rtxt(r)+'</p>'}).join(''):'<p class="small">No rules. No breaks are planned.</p>')+'<p class="small brule">Auto-schedule: first in goes first. <b>FOH</b> breaks from <b>'+H(tl(bFirst2()))+'</b> when more than <b>'+bBig()+'</b> on the setup, otherwise <b>'+H(tl(bFirst()))+'</b>; at most <b>'+bCap()+'</b> out at once; none from 12 to 1. <b>BOH</b>: no limits.</p></div>';
  var b=document.getElementById('ad_rules');if(b)b.onclick=function(){S.rl=JSON.parse(JSON.stringify(rules()));S.view='rules';S.rlFrom='admin';location.hash='setups';window.scrollTo(0,0)}};
window.suDbg=function(){return{S:S,brCover:brCover,brSettle:brSettle,skillFor:skillFor,autoBreaks:autoBreaks,brkFixBad:brkFixBad,rating:rating,pool:pool,shifts:shifts,amBuild:amBuild,quietBreaks:quietBreaks,brkList2:function(su){return brkList(su).length},brkShift:brkShift,brkList:brkList,lateIn:lateIn,tpls:tpls,asText:asText,freeR:freeR,dayShifts:dayShifts,isLeader:isLeader,rating:rating,leadBag:leadBag,aceNine:aceNine,areaOf:function(su,n){var c=areaCols(su.side),a=areaOf(su.side,n,c,su.part);return c[a]?c[a].n:"?"}}};window.suDbg2=function(n){return skillFor(n)};
function tmpl(su){return su.side==='foh'?T.foh:(su.part==='Breakfast'?T.bohB:T.bohL)}
function fcCount(su){return su.pos.filter(function(p){return p.name===FC}).length}

/* ---- checks before save ---- */
function isReq(p){if(p.opt)return false;return p.req===undefined||p.req===null?p.name===FC:!!p.req}
function isOpt(p){return!!p.opt}
/* shift goals: a setup covering 12–1 needs the 11a–1p goal, one covering 5–7 needs the 5–7p goal (cars or $). Posted to the Operations GroupMe. */
var GW=[['l','12–1p','12:00','13:00','6:10 AM'],['d','5–7p','17:00','19:00','2:00 PM']];
function goalWins(su){if(su.side==='boh')return[];return GW.filter(function(w){return su.from&&su.to&&su.from<=w[2]&&su.to>=w[3]})}
function goalOk(g){return!!(g&&(g.t==='cars'||g.t==='usd')&&Number(g.v)>0)}
function goalMissing(su){return goalWins(su).filter(function(w){return!goalOk((su.goal||{})[w[0]])}).map(function(w){return w[1]})}
function goalTxt(g){return!goalOk(g)?'':g.t==='usd'?'$'+Number(g.v).toLocaleString():Number(g.v).toLocaleString()+' cars'}
function goalCard(su){var ws=goalWins(su);if(!ws.length)return'';su.goal=su.goal||{};var miss=goalMissing(su);
  return'<div class="card sugoal"><h3 style="margin:0 0 4px">Shift goal'+(ws.length>1?'s':'')+'</h3><p class="small" style="margin:0 0 8px">Required to publish. It posts to the Operations GroupMe for you'+ws.map(function(w){return' ('+w[1]+' goal at '+w[4]+' that day)'}).join('')+'.</p>'+
    ws.map(function(w){var g=su.goal[w[0]]||{t:'cars',v:''};return'<div class="sugrow'+(goalOk(g)?'':' miss')+'"><b>'+w[1]+'</b><div class="sugseg" role="group" aria-label="'+w[1]+' goal type"><button type="button" class="'+(g.t!=='usd'?'on':'')+'" data-gt="'+w[0]+'|cars">Cars</button><button type="button" class="'+(g.t==='usd'?'on':'')+'" data-gt="'+w[0]+'|usd">$</button></div><input type="number" inputmode="numeric" min="1" step="1" data-gv="'+w[0]+'" value="'+H(g.v||'')+'" placeholder="'+(g.t==='usd'?'Sales $':'Car count')+'"></div>'}).join('')+
    (miss.length?'<p class="small" style="color:var(--bad);margin:6px 0 0">Add the '+miss.join(' and ')+' goal to publish.</p>':'')+'</div>'}
function goalBlock(su){var m=goalMissing(su);if(!m.length)return false;toast('Add the '+m.join(' and ')+' goal before you publish.');var el=document.querySelector('.sugoal');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});return true}
function problems(su){var e=[],w=[];if(!su.from||!su.to)e.push('Set the setup time frame.');
  var rq={};su.pos.forEach(function(p){if(isReq(p)&&!p.reqAt)rq[p.name]=(rq[p.name]||0)+(p.people.length?0:1)});Object.keys(rq).forEach(function(n){if(rq[n])w.push('Required position open: '+n+(rq[n]>1?' (×'+rq[n]+')':'')+'.')});
  return{e:e,w:w}}

/* ---- text for GroupMe ---- */
/* buddies on the same shift swap spots when you set it: give a spot a time (for example IPOS 6–8). After that block the two buddies
   trade spots for a block of the same length, and keep trading until the shift or setup ends. No time on the spot = no swap. */
function budOf(su,k){var e=su.brk&&su.brk[k];if(e&&e.bud)return e.bud;var o=null;Object.keys(su.brk||{}).forEach(function(j){if(su.brk[j]&&su.brk[j].bud===k)o=j});return o}
function spots(su,k){var o=[];su.pos.forEach(function(p){p.people.forEach(function(x){if(x.k===k&&!x.bz)o.push({p:p,x:x})})});return o}
/* buddy swap fills the real spots: A on IPOS 10–11 and B on FC runner 10–11 adds B IPOS 11–12, A FC runner 11–12, A IPOS 12–1 ... (edit mode, redone on each change) */
/* buddy swap with IPOS runs by itself (Dec 30 2026): as soon as both buddies are placed (in any order), the buddy covers IPOS for the
   IPOS person's off hours and the IPOS person takes the buddy's position then. Done once per pair (su.ipSw), so a manual change stays. */
function autoIpSwap(su){su.ipSw=su.ipSw||{};if(!ipRot(su).length)return[];var pairs=[],seen={},msg=[];
  su.pos.forEach(function(p){p.people.forEach(function(x){if(x.bz)return;var b=budOf(su,x.k);if(!b||b===x.k)return;var key=[x.k,b].sort().join('|');if(seen[key])return;seen[key]=1;pairs.push([x.k,b,key])})});
  Object.keys(su.ipSw).forEach(function(key){if(!seen[key])delete su.ipSw[key]});
  pairs.forEach(function(r){if(su.ipSw[r[2]]||!spots(su,r[0]).length||!spots(su,r[1]).length)return;
    var P=ipPeople(su,ipLanes(su)),on=function(k){return P.some(function(x){return x.k===k})};if(on(r[0])&&on(r[1])){su.ipSw[r[2]]=1;return}
    var m=ipBuddySwap(su,r[0],r[1]);if(m){su.ipSw[r[2]]=1;msg.push(m)}});
  return msg}
function syncBuddies(su){su.bzSig=su.bzSig||{};var live={},seen={},drop=function(key){su.pos.forEach(function(p){p.people=p.people.filter(function(x){return x.bz!==key})})};
  su.pos.forEach(function(p0){p0.people.forEach(function(x0){if(x0.bz)return;var k=x0.k,b=budOf(su,k);if(!b||b===k)return;var key=[k,b].sort().join('|');if(seen[key])return;seen[key]=1;
    var a=spots(su,k),bb=spots(su,b);if(a.length!==1||bb.length!==1||a[0].p.name===bb[0].p.name)return;
    var tx=a[0].x.from&&a[0].x.to?a[0].x:(bb[0].x.from&&bb[0].x.to?bb[0].x:null);if(!tx)return;
    [a[0].x,bb[0].x].forEach(function(y){if(!y.from||!y.to){y.from=tx.from;y.to=tx.to}});
    var bs=t2m(tx.from),be=t2m(tx.to);if(be<=bs)be+=1440;var len=be-bs;if(len<15)return;var z=t2m(su.to),a0=t2m(su.from);if(z<=a0)z+=1440;
    var sa=dayShifts(su,k),sb=dayShifts(su,b),to=z;if(sa.length)to=Math.min(to,sa[sa.length-1].e);if(sb.length)to=Math.min(to,sb[sb.length-1].e);
    live[key]=1;var sig=[a[0].p.id,a[0].x.from,a[0].x.to,bb[0].p.id,bb[0].x.from,bb[0].x.to,to].join(',');
    if(su.bzSig[key]===sig)return;/* defaults already made: keep any edits */
    drop(key);su.bzSig[key]=sig;var nA=a[0].x.n,nB=bb[0].x.n;
    for(var t=be,i=1;t<to&&i<24;t+=len,i++){var f=m2t(t),e=m2t(Math.min(t+len,to)),sw=i%2===1;
      a[0].p.people.push({k:sw?b:k,n:sw?nB:nA,from:f,to:e,bz:key});bb[0].p.people.push({k:sw?k:b,n:sw?nA:nB,from:f,to:e,bz:key})}})});
  Object.keys(su.bzSig).forEach(function(key){if(!live[key]){drop(key);delete su.bzSig[key]}});
  su.pos.forEach(function(p){p.people=p.people.filter(function(x){return!x.bz||live[x.bz]})})}
function altInfo(su,k){var b=budOf(su,k);if(!b||b===k||!S.db)return null;var pa=spots(su,k),pb=spots(su,b);if(pa.length!==1||pb.length!==1||pa[0].p.name===pb[0].p.name)return null;
  var sa=dayShifts(su,k),sb=dayShifts(su,b);
  var tA=pa[0].x.from&&pa[0].x.to?pa[0].x:(pb[0].x.from&&pb[0].x.to?pb[0].x:null);if(!tA)return null;
  var bs=t2m(tA.from),be=t2m(tA.to);if(be<=bs)be+=1440;var len=be-bs;if(len<15)return null;
  var a=t2m(su.from),z=t2m(su.to);if(z<=a)z+=1440;var to=z;if(sa.length)to=Math.min(to,sa[sa.length-1].e);if(sb.length)to=Math.min(to,sb[sb.length-1].e);var L=[];
  for(var t=bs,i=0;t<to&&i<24;t+=len,i++)L.push({from:t,to:Math.min(t+len,to),pos:i%2===0?pa[0].p.name:pb[0].p.name});
  return L.length>1?{b:b,bn:nameOf(su,b),len:len,list:L}:null}
function bzKey(su,k){var b=budOf(su,k);return b?[k,b].sort().join('|'):''}
/* one summary for a buddy-swap pair on one position: overall time range of all its rows there */
function bzRange(su,p,k){var key=bzKey(su,k),L=p.people.filter(function(x){return x.bz===key||(!x.bz&&(x.k===k))}).filter(function(x){return x.from&&x.to});if(!L.length)return'';
  var a=Math.min.apply(null,L.map(function(x){return t2m(x.from)})),z=Math.max.apply(null,L.map(function(x){var e=t2m(x.to);return e<=t2m(x.from)?e+1440:e}));return hm(a)+'–'+hm(z)}
function every(a){var h=a.len/60;return h===Math.round(h)?h+' h':a.len+' min'}
function altTxt(su,k){var a=altInfo(su,k);return a?a.list.map(function(x){return hm(x.from)+'–'+hm(x.to)+' '+x.pos}).join(' · '):''}
function asText(su){var t=(su.side==='foh'?'FOH':'BOH')+' setup · '+dlabel(su.date)+(su.part?' · '+su.part:'')+' · '+rng(su.from,su.to);
  su.pos.forEach(function(p){if(!p.people.length)return;t+='\n'+p.name+(p.from&&p.to?' ('+rng(p.from,p.to)+')':'')+': '+p.people.filter(function(x){return!x.bz}).map(function(x){var al=altInfo(su,x.k);return x.n+(al?' ('+bzRange(su,p,x.k)+', swaps with '+al.bn+' every '+every(al)+')':(x.from&&x.to?' ('+rng(x.from,x.to)+')':isRot(p)&&onlyOf(x).length&&rotBlocks(su,p,x).length<ipRanges(su,p).length?' ('+blockTxt(su,p,x)+')':restTxt(su,p,x)?' ('+restTxt(su,p,x)+')':''))}).join(', ')});
  var IRt=ipRot(su),open=su.pos.filter(function(p,i){return!p.people.length&&IRt.indexOf(i)<0}).map(function(p){return p.name});var lo=IRt.length?ipHours(su,ipLanes(su)).filter(function(x){return x.n<x.need}):[];if(lo.length)t+='\nIPOS short: '+lo.map(function(x){return hShort(x.a)+' '+x.n+'/'+x.need}).join(', ');if(open.length)t+='\nOpen: '+open.join(', ');
  goalWins(su).forEach(function(w){var g=(su.goal||{})[w[0]];if(goalOk(g))t+='\n'+w[1]+' goal: '+goalTxt(g)});
  if(su.notes)t+='\nNotes: '+su.notes;return t}

/* ---- view entry ---- */
function KSD(){return window.KS?KS():''}
document.addEventListener('tt-pics',function(){try{render()}catch(e){}});
window.suShow=function(){var box=$('v_su');if(window.LV&&LV()===1&&!KSD())return suMine(box);if(!L.mpw){box.innerHTML='<div class="card"><h3>Setups</h3><p class="small" style="margin:0 0 10px">Setups are for managers. Unlock with the manager password.</p><div class="row"><label class="wide">Manager password<input id="su_pw" type="password" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="primary" id="su_pwgo">Unlock</button></div><p class="small" id="su_pwerr" style="color:var(--bad)"></p></div>';
    $('su_pwgo').onclick=function(){var pw=$('su_pw').value.trim(),btn=this;if(!pw)return;joinThen('mp='+encodeURIComponent(pw),$('su_pwerr'),btn,function(){pwCheck('action=mpw&mp='+encodeURIComponent(pw),$('su_pwerr'),btn,function(r){if(!(r&&r.ok&&r.mgr))return false;L.mpw=pw;lsave();suShow();return true})})};
    $('su_pw').addEventListener('keydown',function(e){if(e.key==='Enter')$('su_pwgo').click()});return}
  if(!S.date)S.date=today();
  if(S.pend){if(window.LV&&LV()<3){S.pend=null;S.err='Only the admin and directors can sync the schedule.';}else return doSync()}
  render();if(!S.db||Date.now()-S.at>30000)load(!!S.db)};
window.suBack=function(){if(S.view==='auto'&&S.am&&S.am.busy){toast('Still making setups. One moment.');return true}if(S.sheet){S.sheet=null;S.arm='';render();return true}if(S.view==='list')return false;
  if(S.view==='edit'&&S.mode==='edit'&&S.cur&&S.cur.id){if(S.dirty&&S.arm!=='leave'){S.arm='leave';toast('Not saved. Tap again to drop your changes.');setTimeout(function(){if(S.arm==='leave')S.arm=''},4000);return true}S.arm='';dropDraft(S.cur);S.dirty=false;S.sel=null;openSu(S.cur.id);return true}if(S.dirty&&S.arm!=='leave'){S.arm='leave';toast('Not saved. Tap again to leave without saving.');setTimeout(function(){if(S.arm==='leave')S.arm=''},4000);return true}if(S.dirty)dropDraft(S.cur);S.view='list';S.cur=null;S.sel=null;S.dirty=false;S.arm='';render();return true};

function render(){var box=$('v_su');if(!box||box.hidden||!L.mpw)return;if(S.view==='new')return renderNew(box);if(S.view==='auto')return renderAuto(box);if(S.view==='rules')return renderRules(box);if(S.view==='sheet'&&S.cur)return renderSheet(box);if(S.view==='edit'&&S.cur)return renderEdit(box);renderList(box)}

/* ---- list ---- */
function renderList(box){var db=S.db,h='<div class="trhead"><h2 style="margin:0">Setups</h2></div>';
  if(S.err)h+='<div class="card trerr">'+H(S.err)+' <button id="su_retry">Try again</button></div>';
  if(S.msg)h+='<div class="card" style="border-left:6px solid var(--ok)">'+H(S.msg)+'</div>';
  h+='<div class="card"><div class="row"><label class="wide">Day<input type="date" id="su_date" value="'+H(S.date)+'"></label><button id="su_prev" aria-label="Previous day">‹</button><button id="su_next" aria-label="Next day">›</button></div>';
  if(!db)h+='<p class="small">'+(S.busy?'Loading…':'')+'</p>';
  else{var sh=shifts(S.date),f=sh.filter(function(x){return x.sd==='foh'}).length,b=sh.length-f;
    
    h+='<div class="actions" style="margin-top:10px"><button class="primary" id="su_new">+ New setup</button>'+(KSD()?'':'<button id="su_auto">'+IC('shuffle')+' Auto-make setups for several days</button>')+(LV2()?'<button id="su_needs">'+IC('grad')+' Training needs</button>':'')+'<button id="su_guide">'+IC('book')+' Guide</button></div>';}
  h+='</div>';
  var DR=myDrafts();if(DR.length)h+='<div class="card sudrafts"><h3>'+IC('alert')+' Not saved yet</h3><p class="small" style="margin:0 0 8px">Your work is kept on this device. Continue where you left off.</p><div class="trlist">'+DR.map(function(x){var su=x.su;return'<div class="surow"><button class="trrow" data-dres="'+H(su._dk||su.id)+'"><span class="trav">'+(su.side==='foh'?'FOH':'BOH')+'</span><span class="trmain"><b>'+H(rng(su.from,su.to)||'New setup')+(su.part?' · '+H(su.part):'')+'</b><span>'+H(dlabel(su.date))+' · edited '+agoTxt(x.at)+'</span></span><span class="lnst">Continue ›</span></button><div class="suacts"><button data-ddel="'+H(su._dk||su.id)+'" class="'+(S.arm==='dd'+(su._dk||su.id)?'danger':'')+'">'+(S.arm==='dd'+(su._dk||su.id)?'Tap to discard':'Discard')+'</button></div></div>'}).join('')+'</div></div>';
  if(db){var list=(db.setups||[]).filter(function(x){return x.date===S.date&&(!KSD()||x.side===KSD())}).sort(function(a,b){return (a.side+a.from).localeCompare(b.side+b.from)});
    h+='<div class="card"><h3>Setups for '+H(dlabel(S.date))+'</h3>'+(list.length?'<div class="trlist">'+list.map(function(x){var n=0;x.pos.forEach(function(p){n+=p.people.length});
      return'<div class="surow"><button class="trrow" data-open="'+H(x.id)+'"><span class="trav">'+(x.side==='foh'?'FOH':'BOH')+'</span><span class="trmain"><b>'+H(rng(x.from,x.to))+(x.part?' · '+H(x.part):'')+(x.pub===false?' <span class="sudtag">Draft</span>':'')+'</b><span>'+n+' placed · '+x.pos.filter(function(p){return!p.people.length}).length+' open · by '+H(x.by||'?')+'</span></span></button>'+
      '<div class="suacts"><button data-copy="'+H(x.id)+'">Copy</button><button data-del="'+H(x.id)+'" class="'+(S.arm==='del'+x.id?'danger':'')+'">'+(S.arm==='del'+x.id?'Tap to delete':'Delete')+'</button></div></div>'}).join('')+'</div>':'<p class="small">None yet.</p>')+'</div>';}
  if(db){var TL=tpls();h+='<div class="card"><h3 style="margin:0 0 8px">Templates</h3>'+
    (TL.length?'<div class="trlist">'+TL.map(function(t){var on=S.tuse===t.id;return'<div class="surow"><button type="button" class="trrow'+(on?' on':'')+'" data-tuse="'+H(t.id)+'" aria-expanded="'+on+'"><span class="trav">'+(t.side==='foh'?'FOH':'BOH')+'</span><span class="trmain"><b>'+H(t.name)+'</b><span>'+t.pos.length+' positions'+(t.from&&t.to?' · '+H(rng(t.from,t.to)):'')+(t.part?' · '+H(t.part):'')+'</span></span></button>'+
      (on?'<div class="sutuse"><label>Day<input type="date" id="tu_date" value="'+H(S.date)+'"></label>'+'<button class="primary" id="tu_go">Create setup</button></div>':'')+
      (t.built?'':'<div class="suacts"><button data-tdel="'+H(t.id)+'" class="'+(S.arm==='tdel'+t.id?'danger':'')+'">'+(S.arm==='tdel'+t.id?'Tap to delete':'Delete')+'</button></div>')+'</div>'}).join('')+'</div>':'<p class="small">No templates yet.</p>')+'</div>'}
  box.innerHTML=h;
  var on=function(id,f){var e=$(id);if(e)e.onclick=f};
  on('su_retry',function(){load()});
  box.querySelectorAll('[data-tuse]').forEach(function(b){b.onclick=function(){S.tuse=S.tuse===b.dataset.tuse?null:b.dataset.tuse;render()}});
  var tsh=$('tu_sh');if(tsh)tsh.onchange=function(){S.shTry=tsh.checked;try{localStorage.setItem('tt_shlay:'+shMe().toLowerCase(),tsh.checked?'1':'0')}catch(e){}};
  on('tu_go',function(){var d=$('tu_date').value,tp=tpls().filter(function(t){return t.id===S.tuse})[0];if(!tp)return;if(!d){toast('Pick the day.');return}
    if(!tp.from||!tp.to){toast('This template has no time frame. Use + New setup and pick the times.');return}
    S.date=d;S.tuse=null;S.cur=fromTpl(tp,d,tp.from,tp.to);if(tp.side==='boh'&&!S.cur.part)S.cur.part='Breakfast';if(shOk(tp)&&shUser()){var cur=S.cur;S.cur=null;return shAsk(cur)}diningSlot(S.cur);S.view='edit';S.mode='edit';S.sel=null;S.dirty=true;render();window.scrollTo(0,0)});
  $('su_date').onchange=function(){S.date=this.value||today();S.msg='';render()};
  on('su_prev',function(){var a=S.date.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]-1);S.date=ymd(d);S.msg='';render()});
  on('su_next',function(){var a=S.date.split('-'),d=new Date(+a[0],+a[1]-1,+a[2]+1);S.date=ymd(d);S.msg='';render()});
  on('su_new',function(){S.view='new';S.msg='';render()});
  on('su_auto',function(){S.am={a:S.date,b:S.date,side:'foh',frames:[{f:'05:00',t:'10:00',tp:''},{f:'10:00',t:'14:00',tp:''}],res:null};S.view='auto';S.msg='';render();window.scrollTo(0,0)});
  on('su_needs',function(){if(window.trOpen)trOpen('needs')});on('su_guide',openGuide);
  box.querySelectorAll('[data-dres]').forEach(function(b){b.onclick=function(){var x=drafts()[b.dataset.dres];if(x)resumeDraft(x)}});
  box.querySelectorAll('[data-ddel]').forEach(function(b){b.onclick=function(){var k=b.dataset.ddel;if(S.arm!=='dd'+k){S.arm='dd'+k;render();setTimeout(function(){if(S.arm==='dd'+k){S.arm='';render()}},4000);return}S.arm='';var d=drafts();delete d[k];try{localStorage.setItem(DK,JSON.stringify(d))}catch(e){}toast('Discarded.');render()}});
  on('su_rules',function(){S.rl=JSON.parse(JSON.stringify(rules()));S.view='rules';render();window.scrollTo(0,0)});
  box.querySelectorAll('[data-open]').forEach(function(b){b.onclick=function(){var x=S.db.setups.filter(function(s){return s.id===b.dataset.open})[0];if(!x)return;S.cur=JSON.parse(JSON.stringify(x));S.cur.brk=S.cur.brk||{};S.sheet=null;S.mode='view';S.cur.extra=S.cur.extra||[];S.cur.add=S.cur.add||[];S.view='edit';S.sel=null;S.dirty=false;S.msg='';render();window.scrollTo(0,0)}});
  box.querySelectorAll('[data-copy]').forEach(function(b){b.onclick=function(){var x=S.db.setups.filter(function(s){return s.id===b.dataset.copy})[0];if(!x)return;var c=JSON.parse(JSON.stringify(x));c.id='';c.brk={};c.extra=c.extra||[];c.add=c.add||[];c.pos.forEach(function(p){p.id=uid()});S.cur=c;S.mode='edit';S.view='edit';S.sel=null;S.dirty=true;S.msg='';render();toast('Copy made. Change the time frame, then save.');window.scrollTo(0,0)}});
  box.querySelectorAll('[data-tdel]').forEach(function(b){b.onclick=function(){var id=b.dataset.tdel;if(S.arm!=='tdel'+id){S.arm='tdel'+id;render();setTimeout(function(){if(S.arm==='tdel'+id){S.arm='';render()}},4000);return}
    S.arm='';b.disabled=true;call({op:'sutpldel',id:id}).then(function(){toast('Template deleted.');render()},function(e){toast(e.message);render()})}});
  box.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){var id=b.dataset.del;if(S.arm!=='del'+id){S.arm='del'+id;render();setTimeout(function(){if(S.arm==='del'+id){S.arm='';render()}},4000);return}
    S.arm='';b.disabled=true;call({op:'setupdel',id:id}).then(function(){toast('Setup deleted.');render()},function(e){toast(e.message);render()})}});
}

function syncCard(){return'<div class="card"><h3>Sync from HotSchedules</h3>'+
  '<p class="small" style="margin:6px 0 4px"><b>On a computer</b> (one time): drag this button to your bookmarks bar: <a id="su_bm" class="btnlink" href="'+H(bookmarklet())+'">Sync to Portal</a></p>'+
  '<p class="small" style="margin:10px 0 4px"><b>On a phone</b> (one time, Safari): bookmark any page, then edit that bookmark: name it <b>Sync to Portal</b> and paste this as its address. <button id="su_bmcopy" type="button">Copy bookmark code</button></p>'+
  '<ol class="small" style="margin:8px 0 10px;padding-left:20px;line-height:1.6"><li>Sign in to HotSchedules (on a phone: app.hotschedules.com in Safari, any page).</li><li>Tap the <b>Sync to Portal</b> bookmark. It reads 2 weeks: the week open in Scheduling, or this week, plus the next week.</li><li>Check the counts, then tap <b>Send to Portal</b>. This page opens and saves them.</li></ol>'+
  '<p class="small" style="margin:0">Sync again after schedule changes. Each sync replaces those days.</p></div>'}

/* The bookmark is a small loader for hs-sync.js (on this site), so fixes never need a new bookmark. */
function bookmarklet(){return"javascript:(function(){var s=document.createElement('script');s.src='"+PORTAL+"hs-sync.js?'+Date.now();document.body.appendChild(s)})()"}

/* Portal side of the hand-off: tell the bookmark we are ready, take the week, save it. */
if(window.opener&&/#setups/.test(location.hash)){var tries=0,iv=setInterval(function(){tries++;try{window.opener.postMessage({tt:'ready'},HS_ORIGIN)}catch(e){}if(tries>40)clearInterval(iv)},700);
  window.addEventListener('message',function(e){if(e.origin!==HS_ORIGIN||!e.data||e.data.tt!=='hs')return;clearInterval(iv);S.pend=e.data;if(e.data.week)S.date=pickDate(e.data);
    if((typeof view!=='undefined'&&view==='setups')||location.hash==='#setups')suShow()})}
function pickDate(d){var t=today();return d.days&&d.days[t]!==undefined?t:d.week}
function doSync(){var d=S.pend,box=$('v_su');if(!d)return render();box.innerHTML='<div class="card"><h3>Syncing schedule…</h3><p class="small">'+d.n+' shifts from HotSchedules, week of '+H(dlabel(d.week))+'.</p></div>';
  var days={};Object.keys(d.days||{}).forEach(function(k){if(/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(d.days[k]))days[k]=d.days[k]});
  S.pend=null;call({op:'sched',days:days}).then(function(r){S.msg='Synced '+r.shifts+' shifts on '+r.days+' days, starting '+dlabel(d.week)+'.';S.view='list';render()},function(e){S.err='Sync failed: '+e.message;S.view='list';render()})}

/* ---- Auto-make setups (Dec 31 2026): pick the days and time frames; each one is built, auto-filled from the schedule and saved as a draft.
   A setup that already exists for that day, side and time is left alone. ---- */
var AM_DAYS=14,AM_FRAMES=6;
function amDays(a,b){var o=[];if(!/^\d{4}-\d\d-\d\d$/.test(a)||!/^\d{4}-\d\d-\d\d$/.test(b))return o;var p=a.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);while(ymd(d)<=b&&o.length<=AM_DAYS){o.push(ymd(d));d.setDate(d.getDate()+1)}return o}
function amBuild(date,side,fr){var part=side==='boh'?(t2m(fr.f)<630?'Breakfast':'After 10:30'):'';
  var tp=fr.tp?tpls(side).filter(function(t){return t.id===fr.tp})[0]:null;if(!tp&&side==='boh')part=part||'Breakfast';
  var su=tp?fromTpl(tp,date,fr.f,fr.t):blank(date,side,part,fr.f,fr.t);if(side==='boh'&&!su.part)su.part=part;
  diningSlot(su);
  /* Auto-fill talks to the screen as it goes; keep it quiet while making many */
  var say=window.toast,dirty=S.dirty;window.toast=function(){};try{autoFill(su)}finally{window.toast=say;S.dirty=dirty}quietBreaks(su);brSettle(su);S.dirty=dirty;
  return su}
function amRun(){var am=S.am,days=amDays(am.a,am.b),side=am.side,jobs=[],res={made:[],had:[],nosched:[],failed:''};
  var frames=am.frames.slice().sort(function(x,y){return t2m(x.f)-t2m(y.f)});
  days.forEach(function(d){if(!shifts(d).some(function(x){return x.sd===side})){res.nosched.push(d);return}
    frames.forEach(function(fr){jobs.push({d:d,fr:fr})})});
  am.busy=true;am.res=null;am.total=jobs.length;am.done=0;render();var go0=function(){next(0)};
  var finish=function(){am.busy=false;am.res=res;render();window.scrollTo(0,0)};
  var next=function(i){if(i>=jobs.length)return finish();var j=jobs[i],label=dlabel(j.d)+' · '+rng(j.fr.f,j.fr.t);am.done=i;render();
    if((S.db.setups||[]).some(function(x){return x.date===j.d&&x.side===side&&x.from===j.fr.f&&x.to===j.fr.t})){res.had.push(label);return next(i+1)}
    var q;try{var su=amBuild(j.d,side,j.fr);q=JSON.parse(JSON.stringify(su));q.gv=1;delete q.pub}catch(e){res.failed=label+': '+e.message;return finish()}
    call({op:'setup',setup:q}).then(function(r){var n=0,open=0;q.pos.forEach(function(p){n+=p.people.length;if(!p.people.length&&!isOpt(p))open++});res.made.push({id:r.id,label:label,n:n,open:open,pub:!!r.pub});next(i+1)},function(e){res.failed=label+': '+e.message;finish()})};
  /* wait for the org chart first, so Catering and leaders are known for every setup (Levi, Jan 1 2027) */
  orgLoad().then(go0,go0)}
function renderAuto(box){var am=S.am;if(!am){S.view='list';return renderList(box)}
  var h='<div class="trsecthead"><h2 style="margin:4px">Auto-make setups</h2>'+(am.busy?'':'<button class="back" id="am_cancel">'+(am.res?'Done':'Cancel')+'</button>')+'</div>';
  if(am.busy){box.innerHTML=h+'<div class="card"><p role="status">Making setup '+Math.min(am.done+1,am.total)+' of '+am.total+'… Keep this screen open.</p></div>';return}
  if(am.res){var R=am.res;h+='<div class="card"><h3>'+R.made.length+' setup'+(R.made.length===1?'':'s')+' made</h3>'+
      (R.made.length?'<p class="small">Saved as drafts, so the team can’t see them yet. Open each one, check it, add the goals and breaks, then publish.</p><div class="trlist">'+R.made.map(function(m){return'<div class="surow"><button class="trrow" data-amopen="'+H(m.id)+'"><span class="trmain"><b>'+H(m.label)+'</b><span>'+m.n+' placed · '+m.open+' open'+(m.pub?' · published':'')+'</span></span></button></div>'}).join('')+'</div>':'')+
      (R.had.length?'<p class="small"><b>Already there, left alone:</b> '+R.had.map(H).join('; ')+'</p>':'')+
      (R.nosched.length?'<p class="small"><b>No schedule synced, skipped:</b> '+R.nosched.map(function(d){return H(dlabel(d))}).join('; ')+'</p>':'')+
      (R.failed?'<p class="small" style="color:var(--bad)"><b>Stopped at '+H(R.failed)+'</b></p>':'')+'</div>';
    box.innerHTML=h;$('am_cancel').onclick=function(){S.date=am.a;S.view='list';S.am=null;render()};
    box.querySelectorAll('[data-amopen]').forEach(function(b){b.onclick=function(){S.sheet=null;openSu(b.dataset.amopen);window.scrollTo(0,0)}});return}
  var L2=tpls(am.side);
  h+='<div class="card"><div class="row"><label>First day<input type="date" id="am_a" value="'+H(am.a)+'"></label><label>Last day<input type="date" id="am_b" value="'+H(am.b)+'"></label></div>'+
    '<div class="sumode" role="group" aria-label="Side"><button data-amside="foh" class="'+(am.side==='foh'?'on':'')+'">Front of house</button><button data-amside="boh" class="'+(am.side==='boh'?'on':'')+'">Back of house</button></div>'+
    '<p style="margin:12px 0 4px"><b>Time frames for each day</b></p>'+am.frames.map(function(fr,i){return'<div class="row" style="align-items:flex-end;margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid var(--line)"><label>From'+tsel('data-amf="'+i+'"',fr.f,'Pick')+'</label><label>To'+tsel('data-amt="'+i+'"',fr.t,'Pick')+'</label>'+
      '<label class="wide">Template<select data-amtp="'+i+'"><option value="">Standard</option>'+L2.map(function(t){return'<option value="'+H(t.id)+'"'+(t.id===fr.tp?' selected':'')+'>'+H(t.name)+'</option>'}).join('')+'</select></label>'+
      (am.frames.length>1?'<button data-amdel="'+i+'" aria-label="Remove this time frame">✕</button>':'')+'</div>'}).join('')+
    (am.frames.length<AM_FRAMES?'<button id="am_add">+ Add a time frame</button>':'')+
    '<p class="small" id="am_err" style="color:var(--bad)"></p><div class="actions"><button class="primary" id="am_go">Make the setups</button></div></div>';
  box.innerHTML=h;
  var q=function(s,f){box.querySelectorAll(s).forEach(f)};
  $('am_cancel').onclick=function(){S.view='list';S.am=null;render()};
  $('am_a').onchange=function(){am.a=this.value;if(am.b<am.a){am.b=am.a;$('am_b').value=am.b}};$('am_b').onchange=function(){am.b=this.value};
  q('[data-amside]',function(b){b.onclick=function(){am.side=b.dataset.amside;am.frames.forEach(function(f){f.tp=''});render()}});
  q('[data-amf]',function(e){e.onchange=function(){am.frames[+e.dataset.amf].f=e.value}});
  q('[data-amt]',function(e){e.onchange=function(){am.frames[+e.dataset.amt].t=e.value}});
  q('[data-amtp]',function(e){e.onchange=function(){var fr=am.frames[+e.dataset.amtp];fr.tp=e.value;var t=L2.filter(function(x){return x.id===e.value})[0];if(t&&t.from&&t.to&&!(fr.f&&fr.t)){fr.f=t.from;fr.t=t.to;render()}}});
  q('[data-amdel]',function(b){b.onclick=function(){am.frames.splice(+b.dataset.amdel,1);render()}});
  var add=$('am_add');if(add)add.onclick=function(){var last=am.frames[am.frames.length-1];am.frames.push({f:last?last.t:'',t:'',tp:''});render()};
  $('am_go').onclick=function(){var err=function(t){$('am_err').textContent=t};
    var n=amDays(am.a,am.b).length;if(!n){err('Pick the first day and the last day.');return}if(n>AM_DAYS){err('Pick '+AM_DAYS+' days or fewer at a time.');return}
    if(am.frames.some(function(f){return!f.f||!f.t||f.f===f.t})){err('Every time frame needs a From and a To that are different.');return}
    if(am.frames.some(function(f,i){return am.frames.some(function(g,j){return j<i&&g.f===f.f&&g.t===f.t})})){err('Two time frames are the same.');return}
    if(!S.db){err('Still loading. Try again in a moment.');return}
    amRun()}}

/* ---- new setup form ---- */
function renderNew(box){var h='<div class="trsecthead"><h2 style="margin:4px">New setup</h2><button class="back" id="su_cancel">Cancel</button></div><div class="card">'+
  '<label>Day<input type="date" id="sn_date" value="'+H(S.date)+'"></label>'+
  '<div class="sumode" role="group" aria-label="Side"><button data-side="foh" class="on">Front of house</button><button data-side="boh">Back of house</button></div>'+
  '<div id="sn_partw" hidden><div class="sumode" role="group" aria-label="Daypart"><button data-part="Breakfast" class="on">Breakfast</button><button data-part="After 10:30">After 10:30</button></div></div>'+
  '<div class="small" style="margin:10px 0 6px;font-weight:600">Template</div><div id="sn_tpl" class="sutpick" role="radiogroup" aria-label="Template"></div>'+
  '<div class="row"><label>From'+tsel('id="sn_from"','','Pick')+'</label><label>To'+tsel('id="sn_to"','','Pick')+'</label></div>'+
  '<p class="small" id="sn_err" style="color:var(--bad)"></p><div class="actions"><button class="primary" id="sn_go">Create setup</button></div></div>';
  box.innerHTML=h;var side=KSD()||'foh',part='Breakfast',tpId='';
  /* templates shown as buttons to tap, not a hidden dropdown (Levi, Jan 1 2027) */
  function fillT(){var L2=tpls(side);if(tpId&&!L2.some(function(t){return t.id===tpId}))tpId='';$('sn_tpl').innerHTML=[{id:'',name:'Standard (all positions)'}].concat(L2).map(function(t){var tm=t.from&&t.to?rng(t.from,t.to):'Pick the time';return'<button type="button" role="radio" aria-checked="'+(t.id===tpId)+'" class="'+(t.id===tpId?'on':'')+'" data-tp="'+H(t.id)+'"><b>'+H(t.name)+'</b><span>'+H(t.part?t.part+' · ':'')+H(tm)+'</span></button>'}).join('');
    $('sn_tpl').querySelectorAll('[data-tp]').forEach(function(b){b.onclick=function(){tpId=b.dataset.tp;fillT();pickT()}})}
  function curT(){return tpId?tpls(side).filter(function(t){return t.id===tpId})[0]:null}
  function pickT(){var tp=curT();if(!tp)return;if(tp.from)$('sn_from').value=tp.from;if(tp.to)$('sn_to').value=tp.to;
    if(tp.side==='boh'&&tp.part){part=tp.part;box.querySelectorAll('[data-part]').forEach(function(x){x.classList.toggle('on',x.dataset.part===part)})}}
  setTimeout(fillT,0);
  if(KSD()){var sm=box.querySelector('.sumode');if(sm)sm.hidden=true;$('sn_partw').hidden=side!=='boh'}
  box.querySelectorAll('[data-side]').forEach(function(b){b.onclick=function(){side=b.dataset.side;box.querySelectorAll('[data-side]').forEach(function(x){x.classList.toggle('on',x===b)});$('sn_partw').hidden=side!=='boh';fillT()}});
  box.querySelectorAll('[data-part]').forEach(function(b){b.onclick=function(){part=b.dataset.part;box.querySelectorAll('[data-part]').forEach(function(x){x.classList.toggle('on',x===b)})}});
  $('su_cancel').onclick=function(){S.view='list';render()};
  $('sn_go').onclick=function(){var d=$('sn_date').value,f=$('sn_from').value,t=$('sn_to').value;
    if(!d||!f||!t){$('sn_err').textContent='Pick the day and the time frame (From and To).';return}
    if(t2m(t)===t2m(f)){$('sn_err').textContent='From and To can’t be the same.';return}
    var tp=curT();S.date=d;S.cur=tp?fromTpl(tp,d,f,t):blank(d,side,part,f,t);if(tp&&tp.side==='boh'&&!tp.part)S.cur.part=part;diningSlot(S.cur);S.view='edit';S.sel=null;S.dirty=true;render();window.scrollTo(0,0)}}

/* ---- Sheet layout for the FOH 2p–close setup (Dec 30 2026). Elena builds setups in a Google Sheet; this is the same layout.
   Left: who is scheduled. Middle: positions with "Name 5-9" cells, the hourly IPOS grid, the 9-10 list and the breaks lists.
   Publish turns it into the normal setup (positions + people + times) that the team and the FOH iPad see. ---- */
var SHL=[['FC bag','FC Bagger',3],['FC stuff','FC Stuffer',3,1],['FC run','FC runner',3,1],['M-Drinks','Mobile drinks',3],['Register','Front counter',6],
  ['Float','Float',3],['Stock','FC Stocker',3],['DR','Dining room',3],['Preclose','Preclose',3],['Lemonade','Lemonade',3]];
var SHR=[['DT bag','DT Bagger',3],['DT stuff','DT Stuffer',3],['Expo','Expo',4],['Matcher','Matcher',3],['DT drinks','Drinks',3],['D.S.','Drinks Support',3],['Desserts','Desserts',3,1]];
var SH9=[['Drinks',['Drinks'],1],['Desserts',['Desserts'],1],['Expo',['Expo'],1],['Bagging',['FC Bagger','DT Bagger'],1],['Register',['Front counter'],1],['Preclose',['Preclose'],1],['IPOS',['IPOS'],2]];
var SHB=['Desserts','Stuff','Run','Mobile Drinks'];
var SH_OPT=['Float','Preclose','Lemonade','Dining room'];
function shBrOne(sh){var all=[];Object.keys(sh.br||{}).forEach(function(b){(sh.br[b]||[]).forEach(function(k){if(all.indexOf(k)<0)all.push(k)})});var bb=sh.bb||{};sh.br={All:all.filter(function(k){return bb[k]}).concat(all.filter(function(k){return!bb[k]}))}}
function bqCard(su){var q=su.bq||{},ks=Object.keys(q).filter(function(b){return(q[b]||[]).length});if(!ks.length)return'';return'<div class="card shbq"><b>Breaks</b>'+ks.map(function(b){return'<p class="small"><b>'+H(b)+(b==='Needs a break'?'</b> (in order, ★ first): ':'</b> runs: ')+q[b].map(function(n){return H(n.replace(/^★ /,'★')).split(' ')[0]}).join(', ')+'</p>'}).join('')+'</div>'}
function shMe(){return String((window.L&&L.me&&L.me.name)||by()||'').trim()}
function shUser(){return !KSD()&&!!window.LV&&LV()>=2}
function shPref(){try{var v=localStorage.getItem('tt_shlay:'+shMe().toLowerCase());if(v!=null)return v==='1'}catch(e){}return/^elena\b/i.test(shMe())}
function shMine(su){var m=String((su&&(su.mk||su.by))||'').trim().toLowerCase();return!!m&&(m===shMe().toLowerCase()||m===by().toLowerCase())}
function shOk(tp){return tp&&tp.id==='b:foh-pm'}
function shBlank(){return{rows:{},ip:{},nine:{},br:{}}}
function shSpan(su){var a=t2m(su.from),b=t2m(su.to);if(b<=a)b+=1440;return[a,b]}
function shHours(su){var r=shSpan(su),o=[];for(var m=Math.ceil(r[0]/60)*60;m<r[1];m+=60)o.push(m);return o}
function shH(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60)%12||12,mm=m%60;return h+(mm?':'+String(mm).padStart(2,'0'):'')}
function shFirst(n){var p=String(n||'').trim().split(/\s+/);return p[0]||''}
/* "Elena - 5", "Owen 5-8", "Landon 5-C" */
function shCellTxt(su,c){if(!c)return'';if(c.ip)return'IPOS '+c.ip;var r=shSpan(su),f=t2m(c.f),t=t2m(c.t),nm=shFirst(c.n);if(f==null||t==null)return nm;if(t<=f)t+=1440;if(f<r[0]&&f+1440<r[1])f+=1440,t+=1440;
  var a=f<=r[0],z=t>=r[1];if(a&&z)return nm;if(a)return nm+' - '+shH(t);return nm+' '+shH(f)+'-'+(z?'C':shH(t))}
function shShift(su,k){var P=pool(su).filter(function(p){return p.k===k})[0],r=shSpan(su);if(!P||!P.sh.length)return[r[0],r[1]];var a=P.sh[0].s,b=P.sh[P.sh.length-1].e;if(b<=r[0]&&a+1440<r[1])a+=1440,b+=1440;return[Math.max(a,r[0]),Math.min(b,r[1])]}
function shPoolTxt(su,p){if(!p.sh.length)return shFirst(p.n);var a=p.sh[0].s,b=p.sh[p.sh.length-1].e,r=shSpan(su);return shFirst(p.n)+' '+(a<=r[0]-60*6?'':'')+shH(a)+(b>=r[1]?'-C':(a<r[0]?' - ':'-')+shH(b)).replace(/^ - /,' - ')}
function shTrainee(su,k){return shifts(su.date).some(function(x){return keyOf(x.n)===k&&/in training/i.test(String(x.j||''))})}
function shUsed(su){var u={},sh=su.sheet;Object.keys(sh.rows).forEach(function(r){(sh.rows[r]||[]).forEach(function(c){if(c&&c.k)u[c.k]=1})});Object.keys(sh.ip).forEach(function(h){(sh.ip[h]||[]).forEach(function(k){if(k)u[k]=1})});
  Object.keys(sh.nine).forEach(function(r){(sh.nine[r]||[]).forEach(function(c){if(c&&c.k)u[c.k]=1})});return u}
function shNm(su,k){var p=pool(su).filter(function(x){return x.k===k})[0];if(p)return p.n;var sn=su.sheet&&su.sheet.ipn&&su.sheet.ipn[k];return sn||String(k).replace(/^n:/,'').replace(/\b\w/g,function(c){return c.toUpperCase()})}

/* ---- import Elena's Google Sheet (Dec 30 2026): find the day's block, read positions, IPOS grid, last-hour list and breaks ---- */
var SH_LBL={'fc bag':'FC bag','fc stuff':'FC stuff','fc run':'FC run','m-drinks':'M-Drinks','m drinks':'M-Drinks','mobile drinks':'M-Drinks','register':'Register','float':'Float','stock':'Stock','dr':'DR','dining room':'DR','preclose':'Preclose','pre-close':'Preclose','lemonade':'Lemonade','lem/break':'Lemonade','lem':'Lemonade',
  'dt bag':'DT bag','dt stuff':'DT stuff','expo':'Expo','matcher':'Matcher','dt drinks':'DT drinks','desserts':'Desserts','d.s.':'D.S.','d.s':'D.S.','ds':'D.S.','drinks support':'D.S.','drink support':'D.S.'};
var SH_9={'drinks':'Drinks','desserts':'Desserts','expo':'Expo','bagging':'Bagging','register':'Register','preclose':'Preclose','pre-close':'Preclose','ipos':'IPOS'};
var SH_DOW=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
function shClean(v){return String(v==null?'':v).replace(/\s+/g,' ').trim()}
/* "5" -> minutes in the setup's part of the day; "C" -> close */
function shHr(x,su){var r=shSpan(su);if(/^c(lose)?$/i.test(x))return r[1];var m=String(x).match(/^(\d{1,2})(?::(\d\d))?$/);if(!m)return null;var h=+m[1],mm=+(m[2]||0);
  var c=[h*60+mm,(h%12+12)*60+mm,(h%12+24)*60+mm,(h%12)*60+mm];var best=null;c.forEach(function(v){if(v>=r[0]-60&&v<=r[1]+60&&(best==null||Math.abs(v-(r[0]+r[1])/2)<Math.abs(best-(r[0]+r[1])/2)))best=v});return best}
/* "Elena - 5", "Owen 5-8", "Landon 5-C", "IPOS 2", "Clayson" */
function shParseCell(v,su){v=shClean(v);if(!v||/^-+$/.test(v))return null;var ip=v.match(/^ipos\s*([1-4])$/i);if(ip)return{ip:+ip[1]};
  var r=shSpan(su),m=v.match(/^(.*?)\s*-\s*(\d{1,2}(?::\d\d)?|c)\s*$/i),m2=v.match(/^(.*?)\s+(\d{1,2}(?::\d\d)?)\s*-\s*(\d{1,2}(?::\d\d)?|c)\s*$/i),nm=v,f=null,t=null;
  if(m2){nm=m2[1];f=shHr(m2[2],su);t=shHr(m2[3],su)}else if(m){nm=m[1];f=r[0];t=shHr(m[2],su)}
  nm=shClean(nm.replace(/[?*]+$/,''));if(!nm)return null;return{name:nm,f:f,t:t}}
/* match a sheet name ("Ava K", "Zy") to someone on the schedule */
function shMatch(su,name,alias){var P=pool(su),low=name.toLowerCase(),a=alias&&alias[low];if(a){var x=P.filter(function(p){return p.k===a})[0];if(x)return x}
  var w=low.split(/\s+/),first=w[0],ini=(w[1]||'').replace(/\./g,'');
  var full=P.filter(function(p){return p.n.toLowerCase()===low});if(full.length===1)return full[0];
  var c=P.filter(function(p){var pw=p.n.toLowerCase().split(/\s+/);return pw[0]===first||(p.n.toLowerCase().indexOf('('+first+')')>=0)});
  if(ini)c=c.filter(function(p){var pw=p.n.toLowerCase().split(/\s+/);return(pw[pw.length-1]||'').indexOf(ini)===0});
  if(c.length===1)return c[0];
  if(!c.length&&first.length>=3){var c2=P.filter(function(p){return p.n.toLowerCase().split(/\s+/)[0].indexOf(first)===0});if(c2.length===1)return c2[0]}
  return null}
function shImport(su,rows,bold,alias){var dow=SH_DOW[new Date(su.date+'T12:00:00').getDay()],R=rows.map(function(r){return r.map(shClean)}),nr=R.length,nc=nr?Math.max.apply(null,R.map(function(r){return r.length})):0;
  var dayRows=[];R.forEach(function(r,i){r.forEach(function(v){if(SH_DOW.indexOf(v.toLowerCase())>=0)dayRows.push({i:i,d:v.toLowerCase()})})});
  var st=dayRows.filter(function(x){return x.d===dow})[0];if(!st&&dayRows.length<=1)st=dayRows[0]||{i:-1,d:''};if(!st)return{err:'Your sheet has more than one day and no “'+dow.charAt(0).toUpperCase()+dow.slice(1)+'” block. Leave one setup on the sheet, or name this day.'};
  var nx=dayRows.filter(function(x){return x.i>st.i})[0],end=nx?nx.i:nr,g=function(i,j){return(R[i]&&R[i][j])||''};
  var sh=shBlank(),um={},put=function(grp,row,c){if(!c)return;if(c.name){var p=shMatch(su,c.name,alias),w=p?shShift(su,p.k):shSpan(su),f=c.f==null?w[0]:c.f,t=c.t==null?w[1]:c.t;if(t<=f)t=shSpan(su)[1];
      var cell={k:p?p.k:keyOf(c.name),n:p?p.n:c.name,f:m2t(f),t:m2t(t)};if(!p){cell.um=1;um[c.name]=1}c=cell}
    sh[grp][row]=sh[grp][row]||[];sh[grp][row].push(c)};
  /* IPOS grid */
  var ipH=-1,ipC=-1;for(var i=st.i;i<end&&ipH<0;i++)for(var j=0;j<nc;j++)if(/^ipos$/i.test(g(i,j))&&g(i,j+1)==='1'){ipH=i;ipC=j;break}
  var hrs=shHours(su),ipRows={};
  if(ipH>=0)for(i=ipH+1;i<end;i++){var hm0=g(i,ipC).match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);if(!hm0)break;var m0=shHr(hm0[1],su);if(m0==null)continue;ipRows[i]=1;
    for(var l=0;l<4;l++){var v=g(i,ipC+1+l);if(!v||/^-+$/.test(v))continue;var p=shMatch(su,v,alias);if(!p)um[v]=1;sh.ip[m0]=sh.ip[m0]||[];sh.ip[m0][l]=p?p.k:keyOf(v);if(!p){sh.ipn=sh.ipn||{};sh.ipn[keyOf(v)]=v}}}
  /* breaks */
  var bR=-1,bC=-1;for(i=st.i;i<end&&bR<0;i++)for(j=0;j<nc;j++)if(/^breaks?$/i.test(g(i,j))){bR=i;bC=j;break}
  var brCells={};if(bR>=0){for(j=bC+1;j<nc;j++){var hd=g(bR-1,j);if(hd)brCells[(bR-1)+':'+j]=1;
      for(i=bR;i<end;i++){var nmv=g(i,j);if(/^(extra|kitchen|note)/i.test(nmv))continue;brCells[i+':'+j]=1;if(!nmv)continue;var pp=shMatch(su,nmv,alias),bk=pp?pp.k:keyOf(nmv);if(!pp){um[nmv]=1;sh.ipn=sh.ipn||{};sh.ipn[bk]=nmv}sh.br.All=sh.br.All||[];if(sh.br.All.indexOf(bk)<0)sh.br.All.push(bk);if(bold&&bold[i]&&bold[i][j]){sh.bb=sh.bb||{};sh.bb[bk]=1}}}
    /* bold = run this break first (Elena, Dec 30 2026) */if(sh.br.All&&sh.bb)sh.br.All=sh.br.All.filter(function(k){return sh.bb[k]}).concat(sh.br.All.filter(function(k){return!sh.bb[k]}))}
  /* positions and the last-hour list: label cells, values to the right until the next label */
  var isLbl=function(v){return!!SH_LBL[v.toLowerCase().replace(/:$/,'')]},nine=false,cur={};
  for(i=st.i+1;i<end;i++){var labs=[];for(j=0;j<nc;j++){var v2=g(i,j);if(!v2||ipRows[i]&&j>=ipC||brCells[i+':'+j])continue;var lv=v2.toLowerCase();
      if(/^\d{1,2}\s*-\s*\d{1,2}\s*:$/.test(v2)){nine=j;var nh=v2.match(/(\d{1,2})\s*-\s*(\d{1,2})/),na=shHr(nh[1],su),nb=shHr(nh[2],su);if(na!=null&&nb>na)sh.nh=[na,nb];continue}
      if(nine!==false&&j===nine&&/:$/.test(v2)&&SH_9[lv.replace(/:$/,'')]){labs.push({j:j,nine:SH_9[lv.replace(/:$/,'')]});continue}
      if(isLbl(v2)&&!/:$/.test(v2))labs.push({j:j,row:SH_LBL[lv]})}
    var colsWithLbl={};labs.forEach(function(x){colsWithLbl[x.j]=1});
    /* rows with no label in a label column continue the label above (more Register or Expo people) */
    Object.keys(cur).forEach(function(cj){cj=+cj;if(!colsWithLbl[cj]&&!g(i,cj)&&!(ipRows[i]&&cj>=ipC))labs.push({j:cj,cont:cur[cj]})});
    labs.sort(function(a,b){return a.j-b.j});
    labs.forEach(function(x,ix){var stop=labs[ix+1]?labs[ix+1].j:nc;if(ipRows[i]||ipH>=0&&i>=ipH&&!x.nine&&!x.row&&!x.cont){}
      if(x.row||x.nine)cur[x.j]=x.row?{row:x.row}:{nine:x.nine};var tg=x.row?{row:x.row}:x.nine?{nine:x.nine}:x.cont;if(!tg)return;
      for(var jj=x.j+1;jj<stop;jj++){if(ipH>=0&&jj>=ipC&&i>=ipH)break;if(brCells[i+':'+jj])break;var vv=g(i,jj);if(!vv)continue;if(isLbl(vv))break;if(/^(extra|kitchen|note)/i.test(vv))continue;
        if(tg.nine){vv.split('/').forEach(function(nm){var c=shParseCell(nm,su);if(c&&c.name){var w9=sh.nh||[shSpan(su)[1]-60,shSpan(su)[1]];c.f=w9[0];c.t=w9[1]}put('nine',tg.nine,c)})}
        else{if(tg.row&&SHL.concat(SHR).filter(function(d){return d[0]===tg.row})[0]){var c3=shParseCell(vv,su);if(c3&&c3.ip&&!SHL.concat(SHR).filter(function(d){return d[0]===tg.row&&d[3]})[0])continue;put('rows',tg.row,c3)}}}})}
  /* text outside the block columns (e.g. "extra: abigayle 5-8") goes to notes */
  var extra=[];for(i=st.i;i<end;i++)for(j=0;j<nc;j++){var vx=g(i,j);if(vx&&/^(extra|kitchen|note)/i.test(vx)&&!/:$/.test(vx))extra.push(vx)}
  return{sheet:sh,um:Object.keys(um),extra:extra}}

/* Danielle's Google Doc (Dec 30 2026): two columns (Drive-thru | Front Counter) of "Label: Name 2-5  Name -7" lines,
   an hour table (2-3 ... 9-10) for Stock / Desserts / FC Stuff / Dining Room, Preclose, and a Breaks list.
   The first setup in the doc is read (the export has every tab, one after another). */
var SHD_DT={'d.s.':'D.S.','d.s':'D.S.','ds':'D.S.','d. s.':'D.S.','drinks support':'D.S.','drink support':'D.S.','bag':'DT bag','stuff':'DT stuff','drinks':'DT drinks','desserts':'Desserts','expo':'Expo','match':'Matcher','matcher':'Matcher'};
var SHD_FC={'bag':'FC bag','stuff':'FC stuff','run':'FC run','dining room':'DR','dr':'DR','m.drinks':'M-Drinks','m. drinks':'M-Drinks','m drinks':'M-Drinks','m-drinks':'M-Drinks','mobile drinks':'M-Drinks','register':'Register','desserts':'Desserts'};
var SHD_ANY={'preclose':'Preclose','pre-close':'Preclose','pre close':'Preclose','lem/stock':'Lemonade','lem':'Lemonade','lemonade':'Lemonade','stock':'Stock','float':'Float','fc stuff':'FC stuff','fc bag':'FC bag','fc run':'FC run','dt bag':'DT bag','dt stuff':'DT stuff','dining room':'DR','section leader':'#','breaks':'!','break':'!','d.s.':'D.S.','d.s':'D.S.','ds':'D.S.','d. s.':'D.S.','drinks support':'D.S.','drink support':'D.S.'};
function shDocLbl(l,side){l=l.toLowerCase().replace(/\s+/g,' ').trim();return(side==='dt'?SHD_DT[l]:side==='fc'?SHD_FC[l]:null)||SHD_ANY[l]||null}
function shDocNames(txt){return String(txt||'').replace(/(\d|\b[Cc]lose|\b[Cc])\s+(?=[A-Za-z])/g,'$1|').split(/\||\s{2,}|,/).map(shClean).filter(String)}
function shImportDoc(su,html,alias){var doc;try{doc=new DOMParser().parseFromString(String(html||''),'text/html')}catch(e){return{err:'Could not read that doc.'}}
  var els=[].slice.call(doc.body.querySelectorAll('p,table')).filter(function(e){return e.tagName==='TABLE'||!e.closest('table')});
  var tx=function(e){return String(e.textContent||'').replace(/\u00a0/g,' ').replace(/\t/g,'    ').replace(/\s+$/,'')};
  var hi=-1;for(var i=0;i<els.length;i++)if(els[i].tagName==='P'&&/drive[\s-]*thru/i.test(tx(els[i]))&&/front\s*counter/i.test(tx(els[i]))){hi=i;break}
  if(hi<0)return{err:'This doc has no “Drive-thru / Front Counter” heading. Use the setup doc layout, then try again.'};
  var end=els.length;for(i=hi+1;i<els.length;i++)if(els[i].tagName==='P'&&/drive[\s-]*thru/i.test(tx(els[i]))&&/front\s*counter/i.test(tx(els[i]))){end=i;break}
  var ht=tx(els[hi]),dtAt=ht.search(/drive[\s-]*thru/i),fcAt=ht.search(/front\s*counter/i),leftIs=dtAt<fcAt?'dt':'fc',rightIs=leftIs==='dt'?'fc':'dt',mid=Math.max(dtAt,fcAt)*0.62;
  var sh=shBlank(),um={},extra=[],r=shSpan(su),cur={},inBr=false,brc=[[],[]];
  var put=function(row,c){var p=shMatch(su,c.name,alias),w=p?shShift(su,p.k):r,f=c.f==null?w[0]:c.f,t=c.t==null?w[1]:c.t;if(t<=f)t=r[1];
    var cell={k:p?p.k:keyOf(c.name),n:p?p.n:c.name,f:m2t(f),t:m2t(t)};if(!p){cell.um=1;um[c.name]=1}
    var L0=sh.rows[row]=sh.rows[row]||[],last=L0[L0.length-1];if(last&&last.k===cell.k&&last.t===cell.f){last.t=cell.t;return}L0.push(cell)};
  var one=function(piece,row,lbl){var m=piece.match(/^(.*?)\s*(?:(\d{1,2}(?::\d\d)?)?\s*-\s*(\d{1,2}(?::\d\d)?|c|close))?\s*$/i);if(!m)return;var nm=shClean(m[1].replace(/[?*:]+$/,''));
    if(!nm)return;if(!/[a-z]/.test(nm)){extra.push((lbl||row)+': '+piece);return}put(row,{name:nm,f:m[2]?shHr(m[2],su):null,t:m[3]?shHr(m[3],su):null})};
  for(i=hi+1;i<end;i++){var e=els[i];
    if(e.tagName==='TABLE'){inBr=false;var trs=[].slice.call(e.querySelectorAll('tr')).map(function(tr){return[].slice.call(tr.querySelectorAll('td,th')).map(function(td){return shClean(tx(td))})});if(!trs.length)continue;
      var hd=trs[0].map(function(v){return shDocLbl(v.replace(/:$/,''),'fc')});
      trs.slice(1).forEach(function(row){var hm=(row[0]||'').match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);if(!hm)return;var a=shHr(hm[1],su),b=shHr(hm[2],su);if(a==null||b==null)return;if(b<=a)b+=60;
        row.forEach(function(v,j){if(!j||!v||!hd[j]||/^[#!]$/.test(hd[j]))return;shDocNames(v).forEach(function(nm){var mm=nm.match(/^(.*?)\s*(?:(\d{1,2})?\s*-\s*(\d{1,2}|c))?$/i);if(mm&&/[a-z]/.test(mm[1]))put(hd[j],{name:shClean(mm[1]),f:a,t:b})})})});continue}
    var t=tx(e);if(!t.trim())continue;
    var chunks=[],re=/\S(?:.*?\S)?(?=\s{3,}|$)/g,mt;while((mt=re.exec(t))){chunks.push({at:mt.index,s:mt[0]})}
    if(inBr){chunks.forEach(function(c,ci){shDocNames(c.s).forEach(function(nm){brc[Math.min(ci,1)].push(nm)})});continue}
    chunks.forEach(function(c){var side=c.at>=mid?rightIs:leftIs;
      /* a chunk can hold more than one "Label:" */
      var parts=[],lre=/(?:^|\s)(?:d\.\s?s\.?(?=[\s:]|$)|((?:fc |dt )?(?:drinks? support|bag|stuff|run|drinks|desserts|expo|matcher|match|dining room|dr|m\.? ?drinks|m-drinks|mobile drinks|register|preclose|pre-close|pre close|lem\/stock|lemonade|lem|stock|float|section leader|breaks?))\s*:)/gi,lx,cuts=[];while((lx=lre.exec(c.s)))cuts.push(lx.index+(/^\s/.test(lx[0])?1:0));
      if(!cuts.length||cuts[0]>0)cuts.unshift(0);cuts.forEach(function(ct,ci){var ps=shClean(c.s.slice(ct,cuts[ci+1]));if(ps)parts.push(ps)});
      parts.forEach(function(pt){var lm=pt.match(/^(d\.\s?s\.?|drinks? support)\s*:?\s*(.*)$/i)||pt.match(/^((?:fc |dt )?(?:bag|stuff|run|drinks|desserts|expo|matcher|match|dining room|dr|m\.? ?drinks|m-drinks|mobile drinks|register|preclose|pre-close|pre close|lem\/stock|lemonade|lem|stock|float|section leader|breaks?))\s*:\s*(.*)$/i),row=null,rest=pt;
        if(lm){row=shDocLbl(lm[1],side);rest=lm[2];if(row==='!'){inBr=true;shDocNames(rest).forEach(function(nm){brc[0].push(nm)});return}
          if(row==='#'){if(rest.trim())extra.push(lm[1]+': '+rest.trim());cur[side]=null;return}
          if(!row){if(rest.trim())extra.push(pt);cur[side]=null;return}cur[side]=row}
        else row=cur[side];
        if(!row){extra.push(pt);return}shDocNames(rest).forEach(function(nm){one(nm,row,lm&&lm[1])})})})}
  /* breaks: down the first column, then the second */
  brc[0].concat(brc[1]).forEach(function(nm){var pp=shMatch(su,nm,alias),bk=pp?pp.k:keyOf(nm);if(!pp){um[nm]=1;sh.ipn=sh.ipn||{};sh.ipn[bk]=nm}sh.br.All=sh.br.All||[];if(sh.br.All.indexOf(bk)<0)sh.br.All.push(bk)});
  if(!Object.keys(sh.rows).length)return{err:'No positions found in that doc. Check that it uses “Bag:”, “Stuff:”, “Expo:” and so on.'};
  return{sheet:sh,um:Object.keys(um),extra:extra}}

/* Create setup on the 2p–11p template (Levi, Dec 30 2026): ask first — import my Google Sheet or Doc, or build it here. */
function shAsk(cur){var old=document.getElementById('shask');if(old)old.remove();
  var url=S.shUrl!=null?S.shUrl:(S.shMine||''),d=document.createElement('div');d.className='sush';d.id='shask';
  d.innerHTML='<div class="sushbg" data-x></div><div class="sushc" role="dialog" aria-label="Create setup"><div class="sushh"><h3>Create the '+H(dlabel(cur.date))+' setup</h3><button class="sumini shx" data-x aria-label="Close">✕</button></div>'+
    '<div class="card" style="margin:8px 0"><b>Import my Google Sheet or Doc</b><p class="small" style="margin:4px 0 8px">Paste the link to the sheet or doc you made the setup in. Both layouts work: Elena’s Google Sheet and Danielle’s Google Doc. The portal fills the setup from it. Then check it and publish.</p>'+
    '<input id="ska_url" type="url" placeholder="Paste the sheet or doc link" value="'+H(url)+'" style="width:100%"><p class="small" style="margin:6px 0 0">Share it once with <b>lwaters94@gmail.com</b> as a Viewer.</p>'+
    '<p class="sherr" id="ska_err" role="alert" hidden></p><div class="actions" style="margin-top:10px"><button class="primary" id="ska_imp">Import</button></div></div>'+
    '<div class="card" style="margin:8px 0"><b>Build it here</b><p class="small" style="margin:4px 0 8px">Start with the empty setup and place people yourself, or use Auto-fill.</p><div class="actions"><button id="ska_new">Build it here</button></div></div></div>';
  document.body.appendChild(d);var close=function(){d.remove()};d.querySelectorAll('[data-x]').forEach(function(b){b.onclick=close});
  var ui=d.querySelector('#ska_url');
  if(!url){var fill=function(){if(S.shMine&&!ui.value)ui.value=S.shMine};if(S.shMine!=null)fill();else api('POST',{tp:{op:'shurl'}}).then(function(r){S.shMine=(r&&r.ok&&r.url)||'';fill()},function(){S.shMine=''})}
  d.querySelector('#ska_new').onclick=function(){close();S.cur=cur;diningSlot(S.cur);S.view='edit';S.mode='edit';S.sel=null;S.dirty=true;render();window.scrollTo(0,0)};
  d.querySelector('#ska_imp').onclick=function(){var u=(ui.value||'').trim(),er=d.querySelector('#ska_err');if(!/docs\.google\.com\/(spreadsheets|document)\/d\//.test(u)){er.hidden=false;er.textContent='Paste a Google Sheets or Google Docs link.';return}
    close();S.cur=cur;S.shErr='';S.shUm=null;S.shUrl=u;S.cur.sheet=shBlank();S.view='sheet';S.mode='edit';S.sel=null;S.dirty=true;render();window.scrollTo(0,0);var b=$('sh_imp');if(b)b.click()}}

function renderSheet(box){var su=S.cur;su.sheet=su.sheet||shBlank();var sh=su.sheet,P=pool(su),used=shUsed(su),hrs=shHours(su),r=shSpan(su);
  var cell=function(key,i,txt,extra){return'<button type="button" class="shc'+(txt?' on':'')+(extra||'')+'" data-shc="'+H(key)+'|'+i+'">'+(txt?H(txt):'<span>+</span>')+'</button>'};
  var umc=function(c){return c&&c.um?' um':''};
  var row=function(def,grp){var L0=sh[grp][def[0]]||[],n=Math.max(def[2],grp==='rows'?L0.length+1:def[2]),c='';n=Math.min(n,grp==='rows'?8:def[2]);
    for(var i=0;i<n;i++)c+=cell(grp+':'+def[0],i,shCellTxt(su,L0[i]),umc(L0[i]));return'<div class="shr"><b>'+H(def[0])+'</b><div class="shcs">'+c+'</div></div>'};
  var h='<div class="trsecthead"><h2 style="margin:4px">FOH setup · '+H(dlabel(su.date))+'</h2><button class="back" id="sh_back">'+(su.id?'Cancel edits':'‹ Setups')+'</button></div>';
  h+='<div class="card shtop"><span>'+H(hm(r[0])+'–'+hm(r[1]))+' · sheet layout</span><button id="sh_std" class="shlink">Use the standard editor</button></div>';
  if(S.shMine==null&&!S.shMineAsk){S.shMineAsk=1;api('POST',{tp:{op:'shurl'}}).then(function(r){S.shMine=(r&&r.ok&&r.url)||'';if(S.shMine&&S.shUrl==null&&S.view==='sheet'){var u=$('sh_url');if(u&&!u.value)u.value=S.shMine}},function(){S.shMine=''})}
  var shu=S.shUrl!=null?S.shUrl:(S.shMine||'');h+='<div class="card shimp"><b>Import from your Google Sheet or Doc</b><div class="row"><input id="sh_url" type="url" placeholder="Paste the sheet or doc link" value="'+H(shu)+'"><button id="sh_imp" class="primary">Import '+H(SH_DOW[new Date(su.date+'T12:00:00').getDay()].replace(/^./,function(c){return c.toUpperCase()}))+'</button></div><p class="small" style="margin:4px 0 0">Reads the '+H(dlabel(su.date).split(' ')[0])+' block and fills this page. Check it, then publish. Share the sheet with the portal’s Google account once.</p>'+
    (S.shErr?'<p class="sherr" role="alert">'+H(S.shErr)+'</p>':'')+(S.shUm&&S.shUm.length?'<p class="small shumw">Not matched to the schedule: <b>'+S.shUm.map(H).join(', ')+'</b>. Tap a red name to pick the right person. The portal remembers it next time.</p>':'')+'</div>';
  h+='<div class="shwrap"><aside class="shroster card">';
  var grp={tm:[],ld:[],tr:[]};P.forEach(function(p){(isLeader(su,p.k)?grp.ld:shTrainee(su,p.k)?grp.tr:grp.tm).push(p)});
  [['tm','Team Members'],['ld','Leaders'],['tr','Training']].forEach(function(g){if(!grp[g[0]].length)return;h+='<h4>'+g[1]+'</h4>'+grp[g[0]].map(function(p){return'<div class="shp'+(used[p.k]?' used':'')+'">'+H(shPoolTxt(su,p))+(used[p.k]?' ✓':'')+'</div>'}).join('')});
  if(!P.length)h+='<p class="small">No one on the schedule for this time.</p>';
  h+='</aside><div class="shmain"><div class="card shgrid"><div class="shcol">'+SHL.map(function(d){return row(d,'rows')}).join('')+'</div><div class="shcol">'+SHR.map(function(d){return row(d,'rows')}).join('')+'</div></div>';
  /* IPOS grid */
  h+='<div class="card"><h3 style="margin:0 0 6px">IPOS</h3><div class="shipg"><div class="shiph"><b>Hour</b>'+[1,2,3,4].map(function(n){return'<b>'+n+'</b>'}).join('')+'</div>'+
    hrs.map(function(m,ix){var L0=sh.ip[m]||[];return'<div class="shipr'+(ix%2?'':' alt')+'"><b>'+shH(m)+'-'+shH(m+60)+'</b>'+[0,1,2,3].map(function(j){return cell('ip:'+m,j,L0[j]?shFirst(shNm(su,L0[j])):'',L0[j]&&!pool(su).some(function(p){return p.k===L0[j]})?' um':'')}).join('')+'</div>'}).join('')+'</div>'+
    '<p class="small" style="margin:6px 0 0">FC stuff, FC run and Desserts can be set to “IPOS 1/2/3”: the person off IPOS in that lane works there that hour.</p></div>';
  /* 9-10 */
  var last=hrs[hrs.length-1];var w9=sh.nh||[r[1]-60,r[1]];h+='<div class="card"><h3 style="margin:0 0 6px">'+shH(w9[0])+'-'+shH(w9[1])+' positions</h3><div class="shcol">'+SH9.map(function(d){return row(d,'nine')}).join('')+'</div><p class="small" style="margin:4px 0 0">Bagging covers FC Bagger and DT Bagger.</p></div>';
  /* breaks */
  shBrOne(sh);h+='<div class="card"><h3 style="margin:0 0 6px">Breaks</h3><p class="small" style="margin:0 0 6px">Who needs a break, in order. ★ = run first. Tap a name to take it off; long-press or double-tap to mark ★.</p><div class="shbr">'+['All'].map(function(b){var L0=sh.br[b]||[];
    return'<div class="shbc shbc1">'+L0.map(function(k,i){return'<button type="button" class="shbn'+(pool(su).some(function(p){return p.k===k})?'':' um')+(sh.bb&&sh.bb[k]?' bb':'')+'" data-shbx="'+H(b)+'|'+i+'" title="Tap to take off">'+(sh.bb&&sh.bb[k]?'★ ':'')+H(shFirst(shNm(su,k)))+' ✕</button>'}).join('')+'<button type="button" class="shc" data-shba="'+H(b)+'"><span>+ Add</span></button></div>'}).join('')+'</div></div>';
  h+=goalCard(su);
  h+='<div class="card"><label class="small">Notes<textarea id="sh_notes" rows="2" maxlength="1000">'+H(su.notes||'')+'</textarea></label></div>';
  h+='</div></div><div class="suftb shft"><button id="sh_save">Save draft</button><button id="sh_pub" class="primary">Publish</button></div>';
  if(S.shPick)h+=shPickHtml(su);
  box.innerHTML=h;wireSheetLay(box,su)}

function shPickHtml(su){var pk=S.shPick,P=pool(su),used=shUsed(su),r=shSpan(su),a=pk.key.split(':'),grp=a[0],rk=a.slice(1).join(':'),def=null;
  if(grp==='rows')def=SHL.concat(SHR).filter(function(d){return d[0]===rk})[0];if(grp==='nine')def=SH9.filter(function(d){return d[0]===rk})[0];
  var cur=pk.c||{},title=grp==='ip'?'IPOS '+shH(+rk)+'-'+shH(+rk+60)+' · spot '+(pk.i+1):grp==='br'?'Needs a break · '+rk:rk;
  var h='<div class="sush"><div class="sushbg" data-shpx></div><div class="sushc" role="dialog" aria-label="'+H(title)+'"><div class="sushh"><h3>'+H(title)+'</h3><button class="sumini shx" data-shpx aria-label="Close">✕</button></div>';
  if(grp==='rows'||grp==='nine'){if(cur.k&&!cur.um){var f=t2m(cur.f),t=t2m(cur.t);h+='<div class="shtm"><b>'+H(shNm(su,cur.k))+'</b><label class="small">From<select id="shp_f">'+shOpts(r[0],r[1]-15,f)+'</select></label><label class="small">To<select id="shp_t">'+shOpts(r[0]+15,r[1],t<=f?t+1440:t)+'</select></label>'+
      '<div class="row"><button class="primary" id="shp_ok">Done</button><button id="shp_clr" class="danger">Take off</button></div></div>'}}
  if(cur.um)h+='<p class="small">Who is “'+H(cur.n)+'” on the schedule?</p>';
  if(!cur.k||cur.um){if(grp==='rows'&&def&&def[3]&&!cur.um)h+='<div class="shipopt">'+[1,2,3].map(function(n){return'<button type="button" data-shpip="'+n+'" class="'+(cur.ip===n?'on':'')+'">IPOS '+n+'</button>'}).join('')+'</div>';
    if(cur.ip)h+='<button id="shp_clr" class="danger" style="margin:0 0 8px">Clear</button>';
    if(grp==='ip'&&pk.cur)h+='<button id="shp_clr" class="danger" style="margin:0 0 8px">Take '+H(shFirst(shNm(su,pk.cur)))+' off</button>';
    h+='<div class="shlist">'+P.map(function(p){return'<button type="button" data-shpk="'+H(p.k)+'" class="'+(used[p.k]?'used':'')+'"><b>'+H(p.n)+'</b><small>'+H(p.sh.length?shTxt(p.sh):'added')+(used[p.k]?' · placed':'')+'</small></button>'}).join('')+'</div>'}
  return h+'</div></div>'}
function shOpts(a,b,sel){var o='';for(var m=a;m<=b;m+=15)o+='<option value="'+m+'"'+(m===sel?' selected':'')+'>'+hm(m)+'</option>';return o}

function wireSheetLay(box,su){var sh=su.sheet,q=function(s){return box.querySelectorAll(s)},on=function(id,f){var e=$(id);if(e)e.onclick=f};
  var touch=function(){S.dirty=true;saveDraft();render()};
  on('sh_back',function(){if(S.dirty&&!confirm('Leave without saving?'))return;S.shPick=null;S.view='list';S.cur=null;S.dirty=false;render()});
  on('sh_std',function(){shApply(su);S.shPick=null;S.view='edit';S.mode='edit';render();toast('Standard editor. Changes here are not copied back to the sheet layout.')});
  q('[data-shc]').forEach(function(b){b.onclick=function(){var a=b.dataset.shc,ix=a.lastIndexOf('|'),key=a.slice(0,ix),i=+a.slice(ix+1),g=key.split(':')[0],rk=key.slice(g.length+1);
    if(g==='ip'){S.shPick={key:key,i:i,cur:(sh.ip[rk]||[])[i]||''}}else{var L0=sh[g][rk]||[];S.shPick={key:key,i:i,c:L0[i]?JSON.parse(JSON.stringify(L0[i])):null}}render()}});
  q('[data-shba]').forEach(function(b){b.onclick=function(){S.shPick={key:'br:'+b.dataset.shba,i:-1};render()}});
  q('[data-shbx]').forEach(function(b){var tm=null;b.onclick=function(){if(tm)return;tm=setTimeout(function(){tm=null;var a=b.dataset.shbx.split('|');(sh.br[a[0]]||[]).splice(+a[1],1);touch()},280)};
    b.ondblclick=function(){clearTimeout(tm);tm=null;var a=b.dataset.shbx.split('|'),k=(sh.br[a[0]]||[])[+a[1]];if(!k)return;sh.bb=sh.bb||{};if(sh.bb[k])delete sh.bb[k];else sh.bb[k]=1;shBrOne(sh);touch()}});
  q('[data-shpx]').forEach(function(b){b.onclick=function(){S.shPick=null;render()}});
  var ui=$('sh_url');if(ui)ui.oninput=function(){S.shUrl=ui.value};
  on('sh_imp',function(){var url=($('sh_url').value||'').trim();if(!url){S.shErr='Paste the sheet link first.';render();return}S.shErr='';var b=this;b.disabled=true;b.textContent='Importing…';
    api('POST',{tp:{op:'shimp',url:url}}).then(function(r){if(!r||!r.ok)throw new Error((r&&r.error)||'Import failed.');return r}).then(function(r){S.shMine=url;S.shUrl=url;if(S.db){S.db.shalias=r.alias||{}}var res=r.html?shImportDoc(su,r.html,r.alias||{}):shImport(su,r.rows||[],r.bold,r.alias||{});if(res.err){S.shErr=res.err;render();return}
      var keep=su.sheet&&Object.keys(su.sheet.rows||{}).length;su.sheet=res.sheet;S.shUm=res.um;if(res.extra.length&&!(su.notes||'').trim())su.notes=res.extra.join('\n');S.dirty=true;saveDraft();render();
      toast('Imported from “'+(r.name||'sheet')+'”.'+(res.um.length?' '+res.um.length+' name'+(res.um.length>1?'s':'')+' to match.':' Every name matched.'))},function(e){S.shErr=e.message||'Import failed.';render()})});
  var nt=$('sh_notes');if(nt)nt.oninput=function(){su.notes=nt.value;S.dirty=true;saveDraft()};
  var pk=S.shPick;if(pk){var a=pk.key.split(':'),g=a[0],rk=a.slice(1).join(':'),r=shSpan(su);
    var put=function(c){if(g==='ip'){sh.ip[rk]=sh.ip[rk]||[];sh.ip[rk][pk.i]=c||'';}else{sh[g][rk]=sh[g][rk]||[];if(c)sh[g][rk][pk.i]=c;else sh[g][rk].splice(pk.i,1);sh[g][rk]=sh[g][rk].filter(Boolean)}};
    q('[data-shpk]').forEach(function(b){b.onclick=function(){var k=b.dataset.shpk,n=shNm(su,k);
      var was=g==='ip'?pk.cur:(pk.c&&pk.c.um?pk.c:null),wn=was?(typeof was==='string'?(sh.ipn&&sh.ipn[was])||'':was.n):'';
      if(wn&&!pool(su).some(function(p){return p.k===(typeof was==='string'?was:was.k)})){var al={};al[wn]=k;api('POST',{tp:{op:'shalias',a:al}}).then(function(r){if(S.db)S.db.shalias=r.alias},function(){});S.shUm=(S.shUm||[]).filter(function(x){return x!==wn});
        /* fix the same name everywhere on this page */var oldk=typeof was==='string'?was:was.k;Object.keys(sh.ip).forEach(function(h){(sh.ip[h]||[]).forEach(function(x,i2){if(x===oldk)sh.ip[h][i2]=k})});
        ['rows','nine'].forEach(function(gg){Object.keys(sh[gg]).forEach(function(rr){(sh[gg][rr]||[]).forEach(function(c){if(c&&c.k===oldk){c.k=k;c.n=n;delete c.um}})})});Object.keys(sh.br).forEach(function(bb){sh.br[bb]=sh.br[bb].map(function(x){return x===oldk?k:x})});
        if(g!=='ip'&&pk.c){pk.c.k=k;pk.c.n=n;delete pk.c.um;put(pk.c);S.shPick=null;touch();return}}
      if(g==='ip'){put(k);S.shPick=null;touch();return}
      if(g==='br'){sh.br[rk]=sh.br[rk]||[];if(sh.br[rk].indexOf(k)<0)sh.br[rk].push(k);S.shPick=null;touch();return}
      var w=g==='nine'?(sh.nh||[r[1]-60,r[1]]):shShift(su,k);pk.c={k:k,n:n,f:m2t(w[0]),t:m2t(w[1])};render()}});
    q('[data-shpip]').forEach(function(b){b.onclick=function(){put({ip:+b.dataset.shpip});S.shPick=null;touch()}});
    on('shp_clr',function(){put(null);S.shPick=null;touch()});
    on('shp_ok',function(){var f=+$('shp_f').value,t=+$('shp_t').value;if(t<=f){toast('The end time must be after the start time.');return}pk.c.f=m2t(f);pk.c.t=m2t(t);put(pk.c);S.shPick=null;touch()})}
  box.querySelectorAll('[data-gt]').forEach(function(b){b.onclick=function(){var a=b.dataset.gt.split('|');su.goal=su.goal||{};var g=su.goal[a[0]]||{v:''};g.t=a[1];su.goal[a[0]]=g;touch()}});
  box.querySelectorAll('[data-gv]').forEach(function(i){i.oninput=function(){var k=i.dataset.gv;su.goal=su.goal||{};var g=su.goal[k]||{t:'cars'};g.t=g.t||'cars';g.v=i.value.replace(/[^\d.]/g,'').slice(0,9);su.goal[k]=g;S.dirty=true;saveDraft()};i.onchange=function(){touch()}});
  var go=function(b,pub){shApply(su);if((pub||isPub(su))&&su.date>=today()&&goalBlock(su))return;var lbl=b.textContent;b.disabled=true;b.textContent=pub?'Publishing…':'Saving…';
    var q2=JSON.parse(JSON.stringify(su));q2.gv=1;if(pub)q2.pub=true;else delete q2.pub;
    call({op:'setup',setup:q2}).then(function(r){dropDraft(su);S.dirty=false;S.shPick=null;S.date=su.date;S.sel=null;S.sheet=null;openSu(r.id);toast(r.pub?(pub?'Published. The team can see it now.':'Saved. The team sees the change.'):'Draft saved. The team can’t see it until you publish.');window.scrollTo(0,0)},function(e){b.disabled=false;b.textContent=lbl;toast(e.message)})};
  on('sh_save',function(){go(this,false)});on('sh_pub',function(){go(this,true)})}

/* sheet -> positions. Starts from the 2p–11p template positions; extra spots are added when a row has more people. */
function shApply(su){var sh=su.sheet;if(!sh)return;var r=shSpan(su),full=function(f,t){var a=t2m(f),b=t2m(t);if(b<=a)b+=1440;return a<=r[0]&&b>=r[1]};
  var tp=tpls('foh').filter(function(t){return t.id==='b:foh-pm'})[0];
  var base=tp?tp.pos.map(function(x){return{id:uid(),name:x.name,from:x.from||'',to:x.to||'',req:x.req,opt:!!x.opt,people:[]}}):[];
  su.pos=base;var add=function(name,e,hour){var c=su.pos.filter(function(p){return p.name===name&&(hour==null||t2m(p.from)===hour%1440)});if(c.some(function(p){return p.people.some(function(x){return x.k===e.k&&(x.from||'')===(e.from||'')&&(x.to||'')===(e.to||'')})}))return;c=c,p=c.filter(function(x){return!x.people.length})[0];
    if(!p&&hour==null&&c.length&&(SH_OPT.indexOf(name)>=0||c.length))p=null;
    if(!p){p={id:uid(),name:name,from:hour==null?'':m2t(hour),to:hour==null?'':m2t(hour+60),req:false,opt:SH_OPT.indexOf(name)>=0,people:[]};var at=-1;su.pos.forEach(function(x,i){if(x.name===name)at=i});if(at>=0)su.pos.splice(at+1,0,p);else su.pos.push(p)}
    p.people.push(e)};
  var ent=function(c){var e={k:c.k,n:c.n,from:'',to:''};if(!full(c.f,c.t)){e.from=c.f;e.to=c.t}return e};
  var ipName=function(h){return'IPOS '+((Math.floor(h/60)%12)||12)+'-'+((Math.floor(h/60+1)%12)||12)};
  /* IPOS grid: the template has 4 spots for each hour, named "IPOS 2-3" ... */
  shHours(su).forEach(function(m){(sh.ip[m]||[]).forEach(function(k){if(k)add(ipName(m),{k:k,n:shNm(su,k),from:'',to:''},m)})});
  var defs=SHL.concat(SHR);defs.forEach(function(d){(sh.rows[d[0]]||[]).forEach(function(c){if(!c)return;if(c.k)add(d[1],ent(c));
    else if(c.ip){/* the person off IPOS in that lane works here that hour */var hrs=shHours(su),seg=[],stopAt=sh.nh?sh.nh[0]:shSpan(su)[1];hrs.forEach(function(m,ix){if(m>=stopAt)return;var on={};(sh.ip[m]||[]).forEach(function(k){if(k)on[k]=1});
        var k=((sh.ip[hrs[ix-1]]||[])[c.ip-1])||((sh.ip[hrs[ix+1]]||[])[c.ip-1]);if(!k||on[k])return;var l=seg[seg.length-1];if(l&&l.k===k&&l.b===m)l.b=m+60;else seg.push({k:k,a:m,b:m+60})});
      seg.forEach(function(x){add(d[1],{k:x.k,n:shNm(su,x.k),from:m2t(x.a),to:m2t(x.b)})})}})});
  SH9.forEach(function(d){(sh.nine[d[0]]||[]).forEach(function(c){if(!c||!c.k)return;d[1].forEach(function(pn){if(pn==='IPOS'){var h9=sh.nh?sh.nh[0]:r[1]-60;add(ipName(h9),{k:c.k,n:c.n,from:'',to:''},h9)}else add(pn,{k:c.k,n:c.n,from:c.f,to:c.t})})})});
  /* break queues: shown on the setup as "Breaks to run" */
  var cnt={};su.pos.forEach(function(p){p.people.forEach(function(x){cnt[x.k]=(cnt[x.k]||0)+1})});su.extra=[];Object.keys(cnt).forEach(function(k){for(var i=1;i<cnt[k];i++)su.extra.push({k:k,n:shNm(su,k)})});
  shBrOne(sh);su.bq={};var L0=(sh.br.All||[]).map(function(k){return(sh.bb&&sh.bb[k]?'★ ':'')+shNm(su,k)});if(L0.length)su.bq['Needs a break']=L0}


/* ---- editor ---- */
function renderEdit(box){var su=S.cur,sel=S.sel;if(S.mode==='view'&&su.id)return renderView(box);var _rq=JSON.stringify(su.pos.map(function(p){return p.req}));applyIpos(su);if(JSON.stringify(su.pos.map(function(p){return p.req}))!==_rq)S.dirty=true;if(timeSort(su))S.dirty=true;var am=autoIpSwap(su);if(am.length){S.dirty=true;setTimeout(function(){toast(am.join(' '))},0)}var b4=JSON.stringify(su.pos);syncBuddies(su);if(JSON.stringify(su.pos)!==b4)S.dirty=true;var P=pool(su);
  var h='<div class="trsecthead"><h2 style="margin:4px">'+(su.side==='foh'?'FOH':'BOH')+' setup'+(su.part?' · '+H(su.part):'')+'</h2><button class="back" id="su_back">'+(su.id?'Cancel edits':'‹ Setups')+'</button></div>';
  dkey(su);
  h+='<div class="card"><div class="su3"><label>Day<input type="date" id="se_date" value="'+H(su.date)+'"></label><label>From'+tsel('id="se_from"',su.from)+'</label><label>To'+tsel('id="se_to"',su.to)+'</label></div></div>';
  /* top bar: people (opens the roster sheet) and breaks */
  var left=0;P.forEach(function(p){var l=total(su,p.k)-placed(su,p.k);if(l>0)left+=l;else if(freeR(su,p.k).length)left++});var due=dueCount(su);
  h+='<div class="card supool subar"><div class="subtns"><button class="suic" id="se_ppl" aria-label="Available people"><span class="suico">'+IC('users')+'</span><span>People</span>'+(left?'<span class="sbadge">'+left+'</span>':'')+'</button>'+
    '<button class="suic" id="se_brks" aria-label="Breaks"><span class="suico">'+IC('cup')+'</span><span>Breaks</span>'+(due?'<span class="sbadge">'+due+'</span>':'')+'</button></div>'+
    (sel?'<div class="suplacing"><span>Placing <b>'+H(sel.n)+'</b> · tap <b>Place here</b></span><button id="se_selx" type="button">Cancel</button></div>':'<div class="suauto"><button id="se_auto">'+IC('shuffle')+' Auto-fill</button><button id="se_aces">'+IC('award')+' Aces in their places</button><button id="se_tn">'+IC('grad')+' Trainees</button>'+'<button id="se_abs" title="Mark someone absent and refill the setup">'+IC('userx')+' Absent</button>'+'<button id="se_cov" aria-pressed="'+covOn()+'" title="Show or hide who covers each break on the positions">'+IC('cup')+' Break cover: '+(covOn()?'shown':'hidden')+'</button>'+'<button id="se_clr" class="'+(S.arm==='clr'?'danger':'')+'">'+(S.arm==='clr'?'Tap to clear all':'Clear')+'</button><button id="se_guide">'+IC('book')+' Guide</button></div><p class="small" style="margin:6px 0 0">'+(left?'Tap a position to place someone, or use Auto-fill. ':'Everyone is placed. ')+'Tap a placed name for breaks and details.</p>')+'</div>';
  /* positions */
  var IR=ipRot(su),DG=dupGroups(su),IH=ipHourSpots(su),IPA=ipAllOn()&&IH.length>0;h+=layBar(su)+layout(su,function(p,i){if(IH.indexOf(i)>=0){if(i!==IH[0]&&IPA)return'';var pre=i===IH[0]?ipAllBar(su,IPA):'';if(IPA)return pre+ipAllGrid(su);return pre+ipCardOne(p,i)}return ipCardOne(p,i)});
  function ipCardOne(p,i){var k=IR.indexOf(i);if(k===0)return ipGrid(su,sel);if(k>0)return'';var d=DG[i];if(d)return d.first?(sel?grpEdit(su,d.g,sel):withGV(su,grpEdit(su,d.g,sel),d.g)):'';return sel?editCard(su,p,i,sel):withGV(su,editCard(su,p,i,sel),[i])}
  var rest=tmpl(su).filter(function(n){return!su.pos.some(function(p){return p.name===n})});
  h+=goalCard(su);
  h+='<div class="card"><div class="row"><label class="wide">Add a position<input id="se_posn" list="se_posl" placeholder="Position name"></label><button id="se_posadd">Add</button></div><datalist id="se_posl">'+rest.concat(tmpl(su)).filter(function(v,i,a){return a.indexOf(v)===i}).map(function(n){return'<option value="'+H(n)+'">'}).join('')+'</datalist>'+
    '<label style="margin-top:10px">Notes<textarea id="se_notes" rows="2">'+H(su.notes||'')+'</textarea></label></div>';
  var pr=problems(su);
  h+='<div class="trsave suft">'+(pr.e.length?'<p class="small" style="color:var(--bad);margin:0 0 6px;font-size:12px">'+pr.e.map(H).join(' ')+'</p>':'')+
    '<div class="suftb">'+swSelect(su)+(isPub(su)?'<button class="primary" id="se_save"'+(pr.e.length?' disabled':'')+'>Save</button>':'<button id="se_save"'+(pr.e.length?' disabled':'')+'>Save draft</button><button class="primary" id="se_pub"'+(pr.e.length?' disabled':'')+'>Publish</button>')+'<button id="se_more" class="sumore" aria-label="More" aria-expanded="'+!!S.ftMore+'">⋯</button></div>'+
    (S.ftMore?'<div class="suftb suftb2"><button id="se_text">Copy text</button><button id="se_tpl">Template</button></div>':'')+'</div>';
  if(S.sheet)h+=sheetHtml(su,P);
  var ks=keepScroll(box,su);box.innerHTML=h;ks();wire(box);box.querySelectorAll('[data-bud]').forEach(function(b){b.onclick=function(e){e.stopPropagation();openBuddyWheel(su,b.dataset.bud)}});box.querySelectorAll('[data-brp]').forEach(function(b){b.onclick=function(e){e.stopPropagation();S.sheet={t:'brp',k:b.dataset.brp};render()}});wireLay(box,su);wirePick(box,su);wireDrag(box,su);wireSwitch(box);if(S.sheet)wireSheet(box,su);saveDraft()}

function openSu(id,quiet){var x=(S.db.setups||[]).filter(function(s){return s.id===id})[0];if(!x){S.view='list';S.cur=null;if(!quiet)render();return}
  S.cur=JSON.parse(JSON.stringify(x));S.cur.brk=S.cur.brk||{};S.cur.extra=S.cur.extra||[];S.cur.add=S.cur.add||[];S.view='edit';S.mode='view';if(!quiet&&S.cur.side==='foh'&&canEdit(S.cur)){try{if(brkFixBad(S.cur))quietBreaks(S.cur)}catch(e){}}if(!quiet)render()}
function av(n){var pi=window.picOf&&picOf(n);if(pi)return'<span class="suav suavp"><img src="'+pi+'" alt=""></span>';var w=String(n).trim().split(/\s+/),i=(w[0]||'?')[0]+(w.length>1?w[w.length-1][0]:''),c=['#7b4fb8','#2f9e98','#2f7fd8','#6f7a8a','#c0563c','#3b8a4f'],h=0;for(var j=0;j<n.length;j++)h=(h*31+n.charCodeAt(j))>>>0;return'<span class="suav" style="background:'+c[h%c.length]+'">'+H(i.toUpperCase())+'</span>'}
/* ---- posted setup: read only. Breaks, buddy and notes still work. Edit unlocks it. ---- */
function renderView(box){var su=S.cur,P=pool(su),due=dueCount(su);
  var same=((S.db&&S.db.setups)||[]).filter(function(x){return x.date===su.date&&x.side===su.side}).sort(function(a,b){return a.from.localeCompare(b.from)});
  var nopl=0;P.forEach(function(p){if(p.sh.length&&!placed(su,p.k))nopl++});
  var h='<div class="suvh"><button class="back suvback" id="su_back" aria-label="Back to setups">‹</button><div class="suvt"><small>'+(su.side==='foh'?'Front of House':'Back of House')+' · '+H(dlabel(su.date))+(su.part?' · '+H(su.part):'')+'</small>'+
    '<div class="suvsel"><select id="sv_pick" aria-label="Pick a setup">'+same.map(function(x){return'<option value="'+H(x.id)+'"'+(x.id===su.id?' selected':'')+'>'+H(rng(x.from,x.to))+(x.part?' · '+H(x.part):'')+' · Posted</option>'}).join('')+'</select></div></div>'+
    '<button class="suic suicon" id="se_ppl" aria-label="View roster">'+IC('users')+(nopl?'<span class="sbadge">'+nopl+'</span>':'')+'</button><button class="suic suicon" id="se_brks" aria-label="Breaks">'+IC('cup')+(due?'<span class="sbadge">'+due+'</span>':'')+'</button><button class="suic suicon" id="se_abs" aria-label="Absent: mark someone absent" title="Absent: mark someone absent and refill the setup">'+IC('userx')+'</button><button class="suedit" id="sv_edit">Edit</button></div>';
  var gws=goalWins(su);if(gws.length)h+='<div class="card sugoalv">'+gws.map(function(w){var g=(su.goal||{})[w[0]];return'<span><small>'+w[1]+' goal</small><b>'+(goalOk(g)?H(goalTxt(g)):'Not set')+'</b></span>'}).join('')+'</div>';
  if(!isPub(su))h+='<div class="card sudraftv"><b>Draft.</b> <span class="small">The team can’t see this setup yet.</span><button class="primary" id="sv_pub">Publish</button></div>';
  h+='<p class="small" style="margin:0 4px 10px">'+(isPub(su)?IC('check')+' Published':'Saved')+(su.upd?' · '+H(new Date(su.upd).toLocaleString([],{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'})):'')+'. Tap a name for breaks, buddy and notes.</p>'+layBar(su);
  var IRv=ipRot(su),DGv=dupGroups(su);h+=layout(su,function(p,i){var k=IRv.indexOf(i);if(k===0)return ipGrid(su,null,true);if(k>0)return'';var d=DGv[i];if(d)return d.first?grpView(su,d.g):'';return viewCard(su,p)});
  h+=bqCard(su);h+=(su.notes?'<div class="card"><b>Notes</b><p class="small" style="margin:4px 0 0">'+H(su.notes)+'</p></div>':'')+'<div class="actions" style="margin:4px"><button id="se_text">Copy as text</button>'+(su.sheet&&!KSD()&&window.LV&&(LV()>=4||(LV()>=2&&shMine(su)))?'<button id="sv_sheet">Edit in sheet layout</button>':'')+'</div>';
  if(S.sheet)h+=sheetHtml(su,P);
  var ks=keepScroll(box,su);box.innerHTML=h;ks();var _sv=box.querySelector('.suvh');if(_sv){var _sb=switchBar(su);if(_sb){_sv.insertAdjacentHTML('afterend',_sb);var _p=box.querySelector('.suvsel');if(_p)_p.style.display='none'}}wireSwitch(box);
  $('su_back').onclick=function(){S.view='list';S.cur=null;S.sheet=null;render()};
  $('sv_pick').onchange=function(){openSu(this.value)};
  $('sv_edit').onclick=function(){S.mode='edit';S.sheet=null;S.dirty=false;render();window.scrollTo(0,0)};
  var svp=$('sv_pub');if(svp)svp.onclick=function(){if(goalMissing(su).length){toast('Add the '+goalMissing(su).join(' and ')+' goal first: tap Edit.');return}svp.disabled=true;svp.textContent='Publishing…';var q=JSON.parse(JSON.stringify(su));q.gv=1;q.pub=true;call({op:'setup',setup:q}).then(function(r){dropDraft(su);openSu(r.id);toast('Published. The team can see it now.')},function(e){svp.disabled=false;svp.textContent='Publish';toast(e.message)})};
  $('se_ppl').onclick=function(){S.sheet={t:'ppl'};render()};var sab=$('se_abs');if(sab)sab.onclick=function(){if(!canEdit(su)){toast('Only leaders can mark someone absent.');return}S.sheet={t:'abs'};render()};$('se_brks').onclick=function(){S.sheet={t:'brks'};S.brkMiss=null;S.brkPlus=0;render();brkAutoOpen(su)};
  box.querySelectorAll('.supos [data-per],.sucols [data-per]').forEach(function(b){b.onclick=function(){S.sheet={t:'per',k:b.dataset.per};S.arm='';render()}});wireLay(box,su);
  $('se_text').onclick=function(){var t=asText(su);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Copied. Paste it in GroupMe.')},function(){window.prompt('Copy this text:',t)})};var svs=$('sv_sheet');if(svs)svs.onclick=function(){S.shErr='';S.cur=JSON.parse(JSON.stringify(su));S.view='sheet';S.mode='edit';S.shPick=null;S.dirty=false;render();window.scrollTo(0,0)};
  if(S.sheet)wireSheet(box,su)}

/* ---- auto-fill and Aces: fill OPEN positions with people not yet placed. Knows = Training rating above 0 (or trained, not rated). ---- */
function covOf(su,p,pe){if(!pe.sh.length)return 1;var a=t2m(p.from||su.from),b=t2m(p.to||su.to);if(a==null||b==null)return 1;if(b<=a)b+=1440;var o=0;
  pe.sh.forEach(function(x){o+=Math.max(0,Math.min(b,x.e)-Math.max(a,x.s))});return Math.min(1,o/(b-a))}
function knows(su,k,name){var r=rating(k,name);if(r==null)return null;if(r>0)return r;var pr=pRec(k),sk=skillFor(name);return pr&&pr.u&&sk&&pr.u[sk]?1:0}
function isDining(n){var w=NK(n).split(' '),f=w[0],l=w[w.length-1];return w.length>1&&DINING.some(function(r){return f===r[0]&&l.indexOf(r[1])===0})}
/* FOH: the dining room team always goes to Dining room */
function diningSlot(su){if(!su||su.side!=='foh')return 0;var n=0,P=pool(su);P.forEach(function(p){if(!isDining(p.n)||total(su,p.k)-placed(su,p.k)<=0)return;
    var dr=su.pos.filter(function(q){return/dining/i.test(q.name)})[0];if(!dr){dr={id:uid(),name:'Dining room',from:'',to:'',req:false,people:[]};su.pos.push(dr)}dr.people.push({k:p.k,n:p.n,from:'',to:''});n++});return n}
/* ---- Auto-fill by the hour (Dec 30 2026, Levi): a person can be on the setup more than once, in different hours.
   Each hour: Expo gets 2 first, then the required spots one round at a time (so Front counter, IPOS and the rest all get people),
   then normal spots. People stay on their own spot hour to hour; after an IPOS hour they go back to it.
   Spots already filled by hand stay as they are. Times that cover a whole spot are left blank. ---- */
var CLOSE_M=22*60;
function hourFill(su,aces,opt){IPD=su&&su.date||IPD;opt=opt||{};var s0=t2m(su.from),s1=t2m(su.to);if(s0==null||s1==null)return null;if(s1<=s0)s1+=1440;
  var norm=function(a,b){if(a==null)a=s0;if(b==null)b=s1;if(a<s0-360)a+=1440;if(b<=a)b+=1440;return[a,b]};
  var P=pool(su),byK={};P.forEach(function(pe){if(opt.only&&!opt.only[pe.k])return;byK[pe.k]=pe});
  var shOf=function(pe){return pe&&pe.sh&&pe.sh.length?pe.sh.map(function(x){var a=x.s,b=x.e;if(a<s0-360)a+=1440,b+=1440;return[a,b]}):[[s0,s1]]};
  var UN={};Object.keys(byK).forEach(function(k){UN[k]=unavR(su,byK[k].n)});
  var onAt=function(k,a,b){if((UN[k]||[]).some(function(w){return w[0]<b&&w[1]>a}))return false;var o=0;shOf(byK[k]).forEach(function(x){o+=Math.max(0,Math.min(b,x[1])-Math.max(a,x[0]))});return o>=(b-a)*0.75};
  var spotWin=function(p){if(isRot(p))return null;return norm(t2m(p.from||su.from),t2m(p.to||su.to))};
  var hrs=[];for(var m=s0;m<s1;m+=60)hrs.push([m,Math.min(m+60,s1)]);
  /* busy[k][hourIndex] and cover[spot][hourIndex] from what is already placed */
  var busy={},cover={},ov=function(w,h){return Math.min(w[1],h[1])>Math.max(w[0],h[0])};
  su.pos.forEach(function(p,i){var sw=spotWin(p);p.people.forEach(function(e){if(e.bz)return;var ws=isRot(p)&&!e.from&&!e.to?ipRanges(su,p):[norm(t2m(e.from)!=null?t2m(e.from):(sw||[s0])[0],t2m(e.to)!=null?t2m(e.to):(sw||[0,s1])[1])];
    hrs.forEach(function(h,hi){if(!ws.some(function(w){return ov(w,h)}))return;if(e.k&&byK[e.k]&&!onAt(e.k,h[0],h[1]))return;(busy[e.k]=busy[e.k]||{})[hi]=1;(cover[i]=cover[i]||{})[hi]=1})})});
  var reqAtH=function(p,h){if(!isReq(p))return false;if(!p.reqAt)return true;return p.reqAt.split(',').some(function(rr){var t=rr.split('-'),w=norm(t2m(t[0]),t2m(t[1]));return ov(w,h)})};
  /* DT Bagger always needs a 6+; FC Bagger needs a 6+ from 5p to 7p (Levi, Dec 30 2026) */
  var minR=function(p,h){var n=String(p.name||'').toLowerCase().replace(/\s+/g,' ').trim();if(n==='dt bagger')return 6;if(n==='fc bagger'&&h[0]<19*60&&h[1]>17*60)return 6;return 0};
  var okR=function(k,i,h){if(S.relax)return true;var m=minR(su.pos[i],h);return!m||(rating(k,su.pos[i].name)||0)>=m};
  var noR={};
  /* after close (Levi, Dec 30 2026): positions that are not required need no one after 10p; the Front Counter section needs no one after 9p Mon–Thu and 10p Fri–Sat */
  var dow=new Date(su.date+'T12:00:00').getDay(),fcEnd=(dow===5||dow===6)?CLOSE_M:21*60,AC=areaCols(su.side);
  var isFCsec=function(p){if(/dining/i.test(p.name))return true;try{var a=areaOf(su.side,p.name,AC,su.part);return!!(AC[a]&&/front\s*counter/i.test(AC[a].n))}catch(e){return false}};
  var lateOff=function(p,h){var m=h[0]%1440;if(m<300)m+=1440;if(isFCsec(p)&&m>=fcEnd)return true;if(m>=CLOSE_M&&!/^\s*expo(\s*\d[\d\s\-–]*)?\s*$/i.test(p.name)&&!reqAtH(p,h))return true;return false};
  /* longest time in a row (Levi, Dec 30 2026): Expo 4 hours; IPOS 2 hours; May–September from 11a to 7p, IPOS 1 hour */
  var mon=+String(su.date).slice(5,7),summer=mon>=5&&mon<=9,ipMax=2;
  var hot=function(j){if(!summer||!hrs[j])return false;var m=hrs[j][0]%1440;return m>=660&&m<1140};
  var catOf=function(p){return/^\s*expo(\s*\d[\d\s\-–]*)?\s*$/i.test(p.name)?'expo':isIpos(p.name)?'ipos':''};
  /* no two leaders on Expo in the same hour (Levi, Dec 30 2026) */
  var LD={},isLd=function(k){if(!(k in LD))LD[k]=!!isLeader(su,k);return LD[k]};
  var ldClash=function(k,i,hi){if(!isLd(k))return false;return Object.keys(plan).some(function(sx){return +sx!==+i&&catOf(su.pos[sx])==='expo'&&plan[sx][hi]&&plan[sx][hi]!==k&&isLd(plan[sx][hi])})};
  /* even Expo time: at most 4 hours on Expo per person per setup (Levi, Dec 30 2026) */
  /* what is already on the setup before Auto-fill (a 2nd run, or hand placements) counts too (Levi, Dec 30 2026) */
  var EX=null,exAt=function(k,j){if(!EX){EX={};su.pos.forEach(function(p){var c=catOf(p);if(!c)return;p.people.forEach(function(e){if(e.bz||!e.k)return;var ws=isRot(p)&&!e.from&&!e.to?ipRanges(su,p):[spanOf(su,p,e)];hrs.forEach(function(h,hh){if(ws.some(function(w){return w&&ov(w,h)}))(EX[e.k]=EX[e.k]||{})[hh]=c})})})}return EX[k]&&EX[k][j]};
  var exLd=function(k,hi){return Object.keys(EX||{}).some(function(x){return x!==k&&EX[x][hi]==='expo'&&isLd(x)})};
var expoTot=function(k,hi){var n=0;Object.keys(EX||{}).length;if(EX&&EX[k])Object.keys(EX[k]).forEach(function(j){if(+j!==hi&&EX[k][j]==='expo')n++});Object.keys(plan).forEach(function(sx){if(catOf(su.pos[sx])!=='expo')return;Object.keys(plan[sx]).forEach(function(j){if(+j!==hi&&plan[sx][j]===k)n++})});return n};
  var okRun=function(k,i,hi){var c=catOf(su.pos[i]);if(!c)return true;exAt(k,0);if(c==='expo'&&(ldClash(k,i,hi)||(isLd(k)&&exLd(k,hi))))return false;if(c==='ipos'){var nI=0;Object.keys(EX).forEach(function(x){if(EX[x][hi]==='ipos')nI++});Object.keys(plan).forEach(function(sx){if(plan[sx][hi]&&catOf(su.pos[sx])==='ipos'&&!(EX[plan[sx][hi]]&&EX[plan[sx][hi]][hi]==='ipos'))nI++});if(nI>=4){capHit[hi]=1;return false}}/* at most 4 on IPOS in an hour; a 5th can be added by hand (Levi, Dec 30 2026) */if(c==='expo'&&expoTot(k,hi)>=4)return false;var mx=c==='expo'?4:ipMax,n=0;
    var nh=0,hb=true;for(var j=hi-1;j>=0;j--){var on=exAt(k,j)===c||Object.keys(plan).some(function(sx){return plan[sx][j]===k&&catOf(su.pos[sx])===c});if(!on)break;n++;if(hb&&hot(j))nh++;else hb=false}
    if(c==='ipos'&&hot(hi)&&nh>=1)return false;for(var jj=hi+1;jj<hrs.length&&exAt(k,jj)===c;jj++)n++;if(c==='ipos'&&hot(hi)&&exAt(k,hi+1)==='ipos'&&hot(hi+1))return false;return n<mx};
  var pmFOH=su.side==='foh'&&s0>=840;
  var capHit={},brP={};var BRN=brNeed(su,s0,s1);
  var prevH={};
  /* Front counter spots 3 and 4: only 11a-1p and 5p-7p, and after FC runners and FC Stuffer (Levi, Dec 30 2026) */
  var fcIdx={};su.pos.forEach(function(p,i){if(/^\s*front\s*counter\s*$/i.test(p.name)){var n=Object.keys(fcIdx).length;fcIdx[i]=n}});
  var fcExtra=function(p,i,h){return i in fcIdx&&fcIdx[i]>=2&&!(h?reqAtH(p,h):isReq(p))};
  var fcPeak=function(h){var m=h[0]%1440;return(m>=660&&m<780)||(m>=1020&&m<1140)};
  var home={},plan={},nK=0,nR=0,nOpen=0,openH={};
  var score=function(k,i,hi){var p=su.pos[i],r=knows(su,k,p.name),sc=r>0?10+r:r==null?5:0;if(S.keepPrev&&S.keepPrev[k]&&S.keepPrev[k].indexOf(p.name)>=0)sc+=45;/* Absent refill: people stay where they were when they can */if(home[k]===i)sc+=30;if(opt.bonus)sc+=opt.bonus(k,i);if(isBagPrim(su,i)){if(isLd(k))sc+=15;var nx=hrs[hi+1];if(nx&&!(busy[k]&&busy[k][hi+1])&&onAt(k,nx[0],nx[1]))sc+=10;}/* baggers: leaders first, and someone who can stay at least 2 hours */if(isRot(p)&&plan[i]&&Object.keys(plan[i]).some(function(j){return plan[i][j]===k}))sc+=60;if(isRot(p)&&Object.keys(plan).some(function(x){return +x!==+i&&isRot(su.pos[x])&&Object.keys(plan[x]).some(function(j){return plan[x][j]===k})}))sc-=60;/* rotation IPOS (e.g. IPOS 10 & 12): same person for both hours */if(catOf(p)==='expo'){for(var q=hi+1;q<hi+4&&q<hrs.length;q++){if(busy[k]&&busy[k][q]||!onAt(k,hrs[q][0],hrs[q][1]))break;sc+=4}sc-=3*expoTot(k,hi)}
    if(aces&&r>0)sc+=r*2;if(home[k]!=null&&home[k]!==i&&!isIpos(p.name))sc-=8;return sc+Math.random()*0.5};
  hrs.forEach(function(h,hi){
    var spots=[];su.pos.forEach(function(p,i){if(isOpt(p))return;if(isRot(p)){if(!ipRanges(su,p).some(function(r){return ov(r,h)}))return}else{var w=spotWin(p);if(!w||!ov(w,h))return}if(isIpos(p.name)&&h[0]>=CLOSE_M&&h[0]<CLOSE_M+120)return;if(/secondary/i.test(p.name)&&!((h[0]>=660&&h[0]<840)||(h[0]>=1020&&h[0]<1140)))return;if(lateOff(p,h))return;/* no Desserts before 10a (Levi, Dec 30 2026) */if(pmFOH&&isMobileDr(p.name))return;if(/^\s*dining\s*room\s*$/i.test(p.name))return;/* Dining room: only the dining room people (Levi, Jan 1 2027) *//* Mobile drinks: no one before 10a (Levi, Jan 1 2027) *//* no Desserts person before 10a (Levi, Dec 30 2026) *//* Mobile drinks: not filled on the 2p-close FOH setup (Levi, Dec 30 2026) *//* secondary bagger only 11-2 and 5-7 (Levi) */if(cover[i]&&cover[i][hi])return;spots.push(i)});
    /* order: Expo, then required spots one round at a time by position, then normal */
    var grp={},rnd={};spots.forEach(function(i){var nm=su.pos[i].name;rnd[i]=(grp[nm]=(grp[nm]||0)+1)-1});
    var hm0=h[0]%1440,slowPM=(hm0>=840&&hm0<1020)||hm0>=1140||hm0<300;/* priority matrix (Levi, Dec 30 2026): in slow hours (2p-5p, 7p-close) extras are not filled; those people run breaks */
    var dsmFirst=-1;spots.forEach(function(i){if(dsmFirst<0&&(/^\s*(dt\s*)?matcher\s*$/i.test(su.pos[i].name)||/^\s*drinks?\s*support\s*$/i.test(su.pos[i].name)))dsmFirst=i});
    var tier=function(i){var p=su.pos[i];if(lowBR(su,i,h[0]))return 8.5;if(isIpos(p.name)&&!reqAtH(p,h)&&(h[0]%1440)<480)return 9;/* before 8a: 2 on IPOS, every day (Levi, Jan 1 2027) */if(lowSpot(su,i,h[0]))return isExpoN(p.name)?3.4:8;/* a 2nd Expo always comes before a 3rd IPOS (Levi, Jan 1 2027) */if(/^\s*expo(\s*\d[\d\s\-–]*)?\s*$/i.test(p.name))return 0;
      var isDSM=/^\s*(dt\s*)?matcher\s*$/i.test(p.name)||/^\s*drinks?\s*support\s*$/i.test(p.name),is2R=/^\s*fc\s*runner\s*$/i.test(p.name)&&rnd[i]>=1&&!reqAtH(p,h);
      if(slowPM&&!reqAtH(p,h)&&(isDSM||is2R||fcExtra(p,i,h)||isIpos(p.name)))return 9;
      if(isDSM&&!reqAtH(p,h)&&!((hm0>=720&&hm0<780)||(hm0>=1020&&hm0<1140))&&dsmFirst>=0&&i!==dsmFirst)return 9;/* outside 12-1 and 5-7 one person covers Matcher and Drinks Support (Levi, Dec 30 2026) */
      if(isMobileDr(p.name)&&!reqAtH(p,h)){if(hm0>=720&&hm0<780)return 1.45;if((hm0>=660&&hm0<720)||(hm0>=780&&hm0<840))return 1.9}/* lunch: Mobile drinks before Matcher */if(fcExtra(p,i,h))return fcPeak(h)?3:4;if(/^\s*(dt\s*)?matcher\s*$/i.test(p.name)||/^\s*drinks?\s*support\s*$/i.test(p.name)){var mm=h[0]%1440;/* Matcher and Drinks Support: up at 11a, highest 12p-1p and 5p-7p, up again 1p-2p, normal (after FC Stuffer, runner, 2nd register) other times (Levi, Dec 30 2026) */if((mm>=720&&mm<780)||(mm>=1020&&mm<1140))return 1.5;if((mm>=660&&mm<720)||(mm>=780&&mm<840))return 2;return 2.7}/* Matcher and Drinks Support after FC Stuffer, FC runner and the 2nd register (Levi, Dec 30 2026) */if(/^\s*fc\s*runner\s*$/i.test(p.name)&&rnd[i]>=1&&!reqAtH(p,h)){var rm=h[0]%1440;if(rm>=720&&rm<780)return 1.4;/* 12p-1p is the busiest hour: 2nd runner before Matcher and Drinks Support (Levi, Dec 30 2026) */return fcPeak(h)?2:4}/* 2nd runner only matters when 3+ registers are open: 11a-1p, 5p-7p (Levi, Dec 30 2026) */if(isIpos(p.name)&&!reqAtH(p,h))return 3.5;if(isIpos(p.name)&&rnd[i]>=2&&hm0<600)return 2.5;/* breakfast only: DT Stuffer before the 3rd IPOS *//* 3rd and 4th IPOS come after the normal positions (DT Stuffer, FC Stuffer...) (Levi, Dec 30 2026) *//* extra IPOS spots only after everything else is covered (Levi, Dec 30 2026) */return reqAtH(p,h)?1:2};
    spots=spots.filter(function(i){return tier(i)<9});
    spots.sort(function(a,b){return tier(a)-tier(b)||rnd[a]-rnd[b]||a-b});
    var free=Object.keys(byK).filter(function(k){return!(busy[k]&&busy[k][hi])&&onAt(k,h[0],h[1])});
    /* people go back to their own spot first */
    Object.keys(home).forEach(function(k){var i=home[k];if(hi>0&&catOf(su.pos[i])==='expo'&&!(plan[i]&&plan[i][hi-1]===k&&okRun(k,i,hi))){if(prevH[k]==null)delete home[k];else home[k]=prevH[k];delete prevH[k]}});
    /* FC and DT Bagger (primary): the same person stays the whole setup when they can (Levi, Dec 30 2026) */
    spots.slice().forEach(function(i){if(!isBagPrim(su,i)||hi<1||!plan[i])return;var k=plan[i][hi-1];if(!k||free.indexOf(k)<0)return;if(!allowed(su,i,k,aces)||!okR(k,i,h))return;take(i,k)});
    /* rotation IPOS (IPOS 10 & 12): the person who had the spot's first hour comes back for its second hour */
    spots.slice().forEach(function(i){if(!isRot(su.pos[i])||!plan[i]||!reqAtH(su.pos[i],h))return;var ks=Object.keys(plan[i]).filter(function(j){return +j<hi}).map(function(j){return plan[i][j]}),k=ks[ks.length-1];if(!k||free.indexOf(k)<0)return;if(!(allowed(su,i,k,aces)&&okRun(k,i,hi))||!okR(k,i,h))return;take(i,k)});
    spots.slice().forEach(function(i){if(tier(i)>=3)return;var last=hi>0&&plan[i]&&plan[i][hi-1],k=last&&free.indexOf(last)>=0&&home[last]===i?last:free.filter(function(k){return home[k]===i&&!(catOf(su.pos[i])==='expo'&&plan[i]&&plan[i][hi-1]&&plan[i][hi-1]!==k)})[0];if(!k||!(allowed(su,i,k,aces)&&okRun(k,i,hi))||!okR(k,i,h))return;take(i,k)});
    function take(i,k){(plan[i]=plan[i]||{})[hi]=k;free.splice(free.indexOf(k),1);spots.splice(spots.indexOf(i),1);if(!isIpos(su.pos[i].name)){if(catOf(su.pos[i])==='expo'){if(home[k]!==i){prevH[k]=home[k];home[k]=i}}else if(home[k]==null)home[k]=i}}
    spots.slice().sort(function(a,b){return(minR(su.pos[b],h)?1:0)-(minR(su.pos[a],h)?1:0)}).forEach(function(i){if(tier(i)===8.5)return;var c=free.filter(function(k){return allowed(su,i,k,aces)&&okRun(k,i,hi)&&okR(k,i,h)&&home[k]==null});if(!c.length&&(tier(i)<2||tier(i)>=8||minR(su.pos[i],h)))c=free.filter(function(k){return allowed(su,i,k,aces)&&okRun(k,i,hi)&&okR(k,i,h)});
      if(!c.length)return;c.sort(function(a,b){return score(b,i,hi)-score(a,i,hi)});var k=c[0];if(knows(su,k,su.pos[i].name)>0)nK++;else nR++;take(i,k)});
    /* still open and required: move someone off a normal (not required) spot for this hour */
    var T={};su.pos.forEach(function(p,i){T[i]=tier(i)});
    spots.slice().forEach(function(i){var mr=minR(su.pos[i],h);if(T[i]>=2&&!mr)return;var fnd=function(){return Object.keys(plan).filter(function(j){return(T[j]>=2||mr&&!minR(su.pos[j],h)&&!isIpos(su.pos[j].name))&&(!S.relax||T[j]>T[i])&&plan[j][hi]&&allowed(su,i,plan[j][hi],aces)&&okRun(plan[j][hi],i,hi)&&okR(plan[j][hi],i,h)})[0]};if(S.bend&&free.length){var fk=free.filter(function(k){return okRun(k,i,hi)}).sort(function(x,y){return score(y,i,hi)-score(x,i,hi)})[0]||(T[i]<2?free.slice().sort(function(x,y){return score(y,i,hi)-score(x,i,hi)})[0]:null);if(fk){S.relax=true;var okb=allowed(su,i,fk,aces)&&okR(fk,i,h);S.relax=false;if(okb){(plan[i]=plan[i]||{})[hi]=fk;free.splice(free.indexOf(fk),1);spots.splice(spots.indexOf(i),1);S.bentN=(S.bentN||0)+1;return}}}var src=fnd();if(src==null&&S.bend){S.relax=true;try{src=fnd();if(src==null&&T[i]<2)src=Object.keys(plan).filter(function(j){return T[j]>T[i]&&plan[j][hi]}).sort(function(x,y){return T[y]-T[x]})[0]}/* last resort: take the person from the lowest-priority spot this hour */finally{S.relax=false}if(src!=null)S.bentN=(S.bentN||0)+1}/* bend a rule only when the spot would stay empty (Levi, Jan 1 2027) */if(src==null){if(mr)noR[su.pos[i].name]=1;return}
      var k=plan[src][hi];delete plan[src][hi];(plan[i]=plan[i]||{})[hi]=k;spots.splice(spots.indexOf(i),1)});
    spots.forEach(function(i){if(T[i]<2||minR(su.pos[i],h)){nOpen++;openH[su.pos[i].name]=1}});
    /* Break runner first: keep enough people to run the breaks; only people past that go on the low spots (Levi, Jan 1 2027) */
    var need=BRN(h),lowS=spots.filter(function(i){return T[i]===8.5});if(lowS.length&&free.length>need){var keep=free.slice();
      lowS.forEach(function(i){if(free.length<=need)return;var c=free.filter(function(k){return allowed(su,i,k,aces)&&okRun(k,i,hi)&&okR(k,i,h)});if(!c.length)return;c.sort(function(a,b){return score(b,i,hi)-score(a,i,hi)});var k=c[0];if(knows(su,k,su.pos[i].name)>0)nK++;else nR++;take(i,k)})}
    /* anyone with no position this hour goes on Break runner (Levi, Dec 30 2026) */
    if(su.side==='foh'&&(h[1]%1440||1440)>360&&h[0]%1440>=330)free.forEach(function(k){(brP[k]=brP[k]||{})[hi]=1})/* 5:30-6a does not count (Levi) */});
  /* write: one nameplate per run of hours */
  Object.keys(plan).forEach(function(i){var p=su.pos[i],sw=spotWin(p),run=null,out=[];
    if(isRot(p)){var act=hrs.map(function(h,hi){return ipRanges(su,p).some(function(r){return ov(r,h)})?hi:-1}).filter(function(x){return x>=0}),k0=plan[i][act[0]];if(k0&&act.every(function(hi){return plan[i][hi]===k0})){p.people.push({k:k0,n:byK[k0].n,from:'',to:''});return}}
    hrs.forEach(function(h,hi){var k=plan[i][hi];if(run&&run.k===k&&run.b===h[0]){run.b=h[1];return}if(run)out.push(run);run=k?{k:k,a:h[0],b:h[1]}:null});if(run)out.push(run);
    out.forEach(function(r){var whole=sw&&r.a<=sw[0]&&r.b>=sw[1];p.people.push({k:r.k,n:byK[r.k].n,from:whole?'':m2t(r.a),to:whole?'':m2t(r.b)})})});
  if(Object.keys(brP).length){var bi=ensureBR(su),BP=su.pos[bi];Object.keys(brP).forEach(function(k){if(!byK[k])return;var run=null,out=[];hrs.forEach(function(h,hi){if(brP[k][hi]){if(run&&run.b===h[0]){run.b=h[1];return}if(run)out.push(run);run={a:h[0],b:h[1]}}else if(run){out.push(run);run=null}});if(run)out.push(run);
    out.forEach(function(r){if(r.a%1440>=330&&r.a%1440<360)r.a=r.a-(r.a%1440)+360;if(r.b<=r.a)return;var whole=r.a<=s0&&r.b>=s1;BP.people.push({k:k,n:byK[k].n,from:whole?'':m2t(r.a),to:whole?'':m2t(r.b)})})})}
  return{nK:nK,nR:nR,open:nOpen,openNames:Object.keys(openH),noR:Object.keys(noR)}}

/* 2 FC runners: add a second runner spot when the setup has only one (Levi, Dec 30 2026) */
function fcRun2(su){var ix=[];su.pos.forEach(function(p,i){if(/^\s*fc\s*runner\s*$/i.test(p.name)&&!p.opt)ix.push(i)});if(ix.length!==1)return;var p0=su.pos[ix[0]],c=JSON.parse(JSON.stringify(p0));c.people=[];delete c.id;su.pos.splice(ix[0]+1,0,c)}
function autoFill(su,aces){IPD=su&&su.date||IPD;if(!S.orgTried&&!(S.orgLd&&S.orgCat)&&!su._orgW){su._orgW=1;toast('Loading the org chart…');orgLoad().then(function(){autoFill(su,aces)});return}delete su._orgW;var B0=ipSnap(su);catPlace(su);ensureBR(su);if(su.side==='foh'){su.pos.forEach(function(p){if(/^\s*expo(\s*\d[\d\s\-–]*)?\s*$/i.test(p.name)&&!p.opt)p.req=true});fcReq(su);fcRun2(su);expoClose(su);var nD0=diningSlot(su);applyIpos(su);var CI=carryInfo(su),R=hourFill(su,aces,CI?{bonus:CI.bonus}:{});if(R){ipGuard(su,B0);applyIpos(su);var nBk=quietBreaks(su),nSet=brSettle(su);chg();render();
    var m0=(nD0?nD0+' in Dining room. ':'')+(R.nK+R.nR?'Placed by the hour: '+R.nK+' on positions they know'+(R.nR?', '+R.nR+' not rated there':'')+'. ':'Nothing new to place. ')+(R.open?'Not enough people for: '+R.openNames.join(', ')+' in some hours.':'Every required spot is filled every hour.')+(R.noR&&R.noR.length?' No one rated 6+ was free for '+R.noR.join(', ')+' in some hours, so it is left open.':'');
    toast(m0+(nBk?' '+nBk+' break'+(nBk>1?'s':'')+' planned.':'')+(nSet?' '+nSet+' on Break runner while they cover breaks.':'')+' Check it, then Save.');return}}
  var nD=diningSlot(su),P=pool(su),left={},byK={};P.forEach(function(p){var l=total(su,p.k)-placed(su,p.k);if(l>0&&!unavR(su,p.n).length){left[p.k]=l;byK[p.k]=p}});
  var open=[];su.pos.forEach(function(p,i){if(!p.people.length&&!isOpt(p)&&!(su.side==='foh'&&/^\s*dining\s*room\s*$/i.test(p.name)))open.push(i)});
  var prx=function(){applyIpos(su);return''};
  if(!open.length){var m1=prx();chg();render();toast((nD?nD+' placed in Dining room. ':'')+'Every required and normal position has someone.'+m1+' Use Clear to start over.');return}
  if(!Object.keys(left).length){var m2=prx();chg();render();toast((nD?nD+' placed in Dining room. ':'')+'Everyone is already placed.'+m2);return}
  var nA=0,nK=0,nR=0,put=function(i,k){su.pos[i].people.push({k:k,n:byK[k].n,from:'',to:''});left[k]--;if(!left[k])delete left[k];open.splice(open.indexOf(i),1)};
  var ok=function(i,k){return covOf(su,su.pos[i],byK[k])>=0.5&&allowed(su,i,k,aces)};
  var knowers=function(i){if(aces&&isMobileDr(su.pos[i].name))return[];return Object.keys(left).filter(function(k){return knows(su,k,su.pos[i].name)>0&&ok(i,k)})};
  var phase=function(idx){var mine=function(){return idx.filter(function(i){return open.indexOf(i)>=0})};
    if(aces){var pairs=[];mine().forEach(function(i){if(isMobileDr(su.pos[i].name))return;Object.keys(left).forEach(function(k){var r=knows(su,k,su.pos[i].name);if(r>0&&ok(i,k))pairs.push({i:i,k:k,s:r+(aceNine(su,i)?5:0)+covOf(su,su.pos[i],byK[k])*0.5+Math.random()*0.01})})});
      pairs.sort(function(a,b){return b.s-a.s}).forEach(function(x){if(open.indexOf(x.i)>=0&&left[x.k]){put(x.i,x.k);nA++}})}
    for(var g=0;g<200;g++){var best=null,bc=1e9;mine().forEach(function(i){var c=knowers(i).length;if(c&&c<bc){bc=c;best=i}});if(best==null)break;
      var cands=knowers(best),score=function(k){return open.filter(function(j){return knows(su,k,su.pos[j].name)>0}).length+Math.random()*0.9};cands.sort(function(a,b){return score(a)-score(b)});put(best,cands[0]);nK++}
    mine().sort(function(){return Math.random()-0.5}).forEach(function(i){var ks=Object.keys(left);if(!ks.length)return;
      var good=ks.filter(function(k){return ok(i,k)&&knows(su,k,su.pos[i].name)!==0}),pick=good.length?good:ks.filter(function(k){return ok(i,k)});if(!pick.length){if(leadBag(su,i)||(aces&&aceNine(su,i)))return;pick=ks}put(i,pick[Math.floor(Math.random()*pick.length)]);nR++})};
  phase(open.filter(function(i){return isReq(su.pos[i])&&!su.pos[i].reqAt}));phase(open.slice());
  applyIpos(su);var pr={n:0,pulled:[]};
  chg();render();var reqOpen=su.pos.filter(function(p){return isReq(p)&&!p.reqAt&&!p.people.length}).length;
  var msg=(nD?nD+' in Dining room. ':'')+(aces?nA+' aces on their best positions, ':'')+nK+' on positions they know'+(nR?', '+nR+' at random (no rating data or not trained)':'')+'.';
  if(reqOpen)msg+=' '+reqOpen+' required still open (not enough people).';else if(open.length)msg+=' '+open.length+' normal position'+(open.length>1?'s':'')+' still open.';
  if(pr.pulled.length)msg+=' For the extra IPOS: '+pr.pulled.join('; ')+'.';
  toast(msg+' Not-required positions are left for you. Check it, then Save.')}

/* ---- sheets: roster (👥), breaks list (☕), one person ---- */
function btile(su,e,x,i,k,n,sh){var st=bState(su,x),armed=S.arm==='bk'+k+'.'+i&&x.st==='on',l;
  if(armed)l='<span class="bacts"><button class="bok" data-bdone="'+i+'">Complete</button><button class="bno" data-bcan="'+i+'">Cancel</button></span>';
  else if(st==='done')l='<span class="btime done">✓ '+H(hm(Math.round((x.t1-new Date(x.t1).setHours(0,0,0,0))/60000)))+'</span>';
  else if(st==='on'||st==='over')l='<span class="btime" data-cd="'+x.t0+'.'+x.min+'">'+cdTxt(x)+'</span>';
  else if(st==='need')l='<span class="btime need">Set time</span>';
  else l='<span class="btime">'+H(tl(x.at))+'</span>';
  return'<div class="btile '+st+'"'+(armed||st==='done'?'':' role="button" tabindex="0" data-btap="'+i+'"')+'><div class="bleft">'+l+'</div><div class="bright"><b>'+H(n)+'</b><span>'+H(sh.length?shTxt(sh):'')+'</span><span class="bmin">'+x.min+'</span>'+(st==='need'?' <small class="bhint">owed a break · set a time</small>':st==='wait'?' <small class="bhint">tap to start</small>':st==='late'?' <small class="bhint">due · tap to start</small>':st==='on'?' <small class="bhint">on break · tap to end</small>':st==='over'?' <small class="bhint">over time · tap to end</small>':'')+'</div></div>'}
function sheetHtml(su,P){var sh=S.sheet,h='<div class="sush"><div class="sushbg" data-shx></div><div class="sushc" role="dialog">';
  if(sh.t==='cols')return h+colsSheet(su)+'</div></div>';
  if(sh.t==='pick')return h+pickSheet(su,P)+'</div></div>';
  if(sh.t==='ipadd'){var on={};ipHourSpots(su).forEach(function(i){su.pos[i].people.forEach(function(e){on[e.k]=1})});(S.ipAdd||[]).forEach(function(k){on[k]=1});
    var L0=P.filter(function(x){return!on[x.k]}).sort(function(a,b){return rScore(b.k,'IPOS')-rScore(a.k,'IPOS')||a.n.localeCompare(b.n)});
    return h+'<div class="sushh"><h3>Add to the IPOS grid</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div><p class="small">Pick a person. Then tap the hours they take IPOS.</p><div class="sulist">'+
      (L0.length?L0.map(function(x){var fr=total(su,x.k)-placed(su,x.k)>0?'Not placed yet':freeR(su,x.k).length?'Free '+freeTxt(su,x.k):'Placed (they come off their spot for the hours you tap)';return'<button class="suvp surowp" data-ipaddk="'+H(x.k)+'">'+av(x.n)+'<span class="suvn"><b>'+H(x.n)+'</b><small>'+H((x.sh.length?shTxt(x.sh)+' · ':'')+fr)+'</small></span>'+rPill(x.k,'IPOS')+'</button>'}).join(''):'<p class="small">Everyone on the schedule is already on the grid.</p>')+'</div></div></div>'}
  if(sh.t==='fill')return h+fillSheet(su)+'</div></div>';
  if(sh.t==='brp'){var rk=sh.k,rn=nameOf(su,rk);var L=onSetup(su).filter(function(p){return p.k!==rk});
    return h+'<div class="sushh"><h3>Whose break does '+H(rn.split(' ')[0])+' run?</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div><p class="small" style="margin:0 0 8px">Tap a name to pick or un-pick. You can pick more than one.</p><div class="sulist">'+
      L.map(function(p){var me=!!(su.brk&&su.brk[p.k]&&su.brk[p.k].brun===rk),oth=su.brk&&su.brk[p.k]&&su.brk[p.k].brun&&su.brk[p.k].brun!==rk?nameOf(su,su.brk[p.k].brun):'';var where=spots(su,p.k).map(function(o){return o.p.name}).filter(function(n,ix,a){return!/^\s*break\s*runner\s*$/i.test(n)&&a.indexOf(n)===ix});
        return'<button class="suvp surowp'+(me?' on':'')+'" data-brt="'+H(p.k)+'" aria-pressed="'+me+'">'+av(p.n)+'<span class="suvn"><b>'+(me?'✓ ':'')+H(p.n)+' '+bPill(su,p.k)+'</b><small>'+H(where.length?where.join(', '):'not placed')+(oth?' · '+H(oth.split(' ')[0])+' runs it now':'')+'</small></span></button>'}).join('')+'</div></div></div>'}
  if(sh.t==='ppl'&&S.mode==='view'){h+='<div class="sushh"><h3>Roster</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div><div class="sulist">'+(P.length?P.map(function(p){var ps=[];su.pos.forEach(function(q){q.people.forEach(function(x){if(x.k===p.k)ps.push(q.name)})});
      return'<button class="suvp surowp" data-per="'+H(p.k)+'">'+av(p.n)+'<span class="suvn"><b>'+H(p.n)+' '+bPill(su,p.k)+'</b><small>'+H(p.sh.length?shTxt(p.sh):'added')+' · '+(ps.length?H(ps.join(', ')):'<span style="color:#d0021b">not placed</span>')+'</small></span></button>'}).join(''):'<p class="small">No one on the schedule for this time.</p>')+'</div>'}
  else if(sh.t==='ppl'){h+='<div class="sushh"><h3>Available people</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div>'+
    '<label class="small suall surow2"><input type="checkbox" id="se_all"'+(S.showAll?' checked':'')+'> Show everyone '+(su.side==='foh'?'FOH':'BOH')+' today</label><p class="small" style="margin:4px 0 8px">Tap a name, then <b>Place here</b> on a position. ⧉ = place twice. ⓘ = breaks and details.</p><div class="sulist">';
    var any=false,UNP=P.filter(function(p){return unavR(su,p.n).length&&total(su,p.k)-placed(su,p.k)>0});P.forEach(function(p){var left=total(su,p.k)-placed(su,p.k);if(left<=0||UNP.indexOf(p)>=0)return;any=true;
      h+='<div class="surowp"><button class="suname" data-pk="'+H(p.k)+'"><b>'+H(p.n)+(left>1?' ×'+left:'')+' '+bPill(su,p.k)+'</b><small>'+(p.sh.length?H(shTxt(p.sh)):'added')+'</small></button><button class="sumini" data-per="'+H(p.k)+'" aria-label="Details for '+H(p.n)+'">ⓘ</button>'+(S.sel&&S.sel.cp&&S.sel.k===p.k?'<button class="sumini supaste" data-pcopy="'+H(p.k)+'" title="Cancel paste" aria-label="Cancel paste of '+H(p.n)+'">Paste</button>':'<button class="sumini" data-pcopy="'+H(p.k)+'" title="Copy" aria-label="Copy '+H(p.n)+'">⧉</button>')+''+((su.extra||[]).some(function(x){return x.k===p.k})?'<button class="sumini" data-puncopy="'+H(p.k)+'" title="Remove a copy" aria-label="Remove a copy">−</button>':'')+'</div>'});
    var partP=P.filter(function(p){return total(su,p.k)-placed(su,p.k)<=0&&freeR(su,p.k).length});
    if(partP.length){h+='</div><h4 class="sush4">Free part of the time</h4><div class="sulist">'+partP.map(function(p){return'<div class="surowp"><button class="suname" data-pk="'+H(p.k)+'"><b>'+H(p.n)+' '+bPill(su,p.k)+'</b><small><b class="sufreet">Free '+H(freeTxt(su,p.k))+'</b></small></button><button class="sumini" data-per="'+H(p.k)+'" aria-label="Details for '+H(p.n)+'">ⓘ</button></div>'}).join('');any=true}
    if(UNP.length){h+='</div><h4 class="sush4 suunh">Unavailable</h4><p class="small" style="margin:-4px 0 6px">Needed for other duties at these times. You can still place them.</p><div class="sulist">'+UNP.map(function(p){var w=unavWhy(su,p.n);return'<div class="surowp suunav"><button class="suname" data-pk="'+H(p.k)+'"><b>'+H(p.n)+' '+bPill(su,p.k)+'</b><small><b class="suunt">Unavailable '+H(unavTxt(su,p.n))+'</b>'+(w?' · '+H(w):'')+' · '+(p.sh.length?H(shTxt(p.sh)):'added')+'</small></button><button class="sumini" data-per="'+H(p.k)+'" aria-label="Details for '+H(p.n)+'">ⓘ</button><button class="sumini" data-pcopy="'+H(p.k)+'" title="Copy" aria-label="Copy '+H(p.n)+'">⧉</button></div>'}).join('');any=true}
    if(!any)h+='<p class="small" style="margin:0">'+(shifts(su.date).length?'Everyone is placed.':'No schedule for this day. Sync from HotSchedules, or add people below.')+'</p>';
    h+='</div><div class="row" style="margin-top:12px"><label class="wide">Add someone not on the schedule<input id="se_addn" list="se_ppl_dl" placeholder="Name"></label><button id="se_add">Add</button></div><datalist id="se_ppl_dl">'+(S.db?S.db.people.filter(function(p){return p.status!=='inactive'}).map(function(p){return'<option value="'+H(p.name)+'">'}).join(''):'')+'</datalist>'}
  else if(sh.t==='pos'){var pi=-1;su.pos.forEach(function(p,i){if(p.id===sh.id)pi=i});var P0=su.pos[pi];if(!P0){S.sheet=null;return''}
    h+='<div class="sushh"><h3>Edit position</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div>'+
      '<label>Name<input id="pe_name" list="pe_dl" maxlength="40" value="'+H(P0.name)+'"></label><datalist id="pe_dl">'+tmpl(su).map(function(n){return'<option value="'+H(n)+'">'}).join('')+'</datalist>'+
      '<label style="margin-top:12px">Type<select id="pe_lvl"><option value="req"'+(isReq(P0)?' selected':'')+'>Required: must be filled</option><option value="norm"'+(!isReq(P0)&&!isOpt(P0)?' selected':'')+'>Normal</option><option value="opt"'+(isOpt(P0)?' selected':'')+'>Not required: Auto-fill skips it</option></select></label><p class="small" style="margin:4px 0 10px">Auto-fill and Aces fill required spots first, then normal ones. They leave not-required spots for you. Open required spots show red. Save as a template to keep this for next time.</p>'+
      '<div class="su3"><label>From'+tsel('id="pe_from"',P0.from,'Setup time')+'</label><label>To'+tsel('id="pe_to"',P0.to,'Setup time')+'</label></div>'+
      '<div class="actions" style="margin-top:12px"><button class="primary" id="pe_done">Done</button><button id="pe_del" class="'+(S.arm==='pe'+P0.id?'danger':'')+'">'+(S.arm==='pe'+P0.id?'Tap to remove':'Remove position')+'</button></div>'}
  else if(sh.t==='brks'){h+=brkBoard(su)}
  else if(sh.t==='abs'){var ON=onSetup(su).filter(function(p){return placed(su,p.k)||p.sh.length}),AB=absentKs(su);
    h+='<div class="sushh"><h3>'+IC('userx')+' Who is absent?</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div>'+
      '<p class="small">Tap the person who is not at work. They come off every position and their breaks, and the setup fills the open spots again with the same rules as Auto-fill. A rule is bent (like the 6+ rating for a bagger) only when a spot would stay empty otherwise.</p>'+
      '<div class="sulist">'+ON.map(function(p){var w=spots(su,p.k).map(function(o){return o.p.name}).filter(function(v,i,a){return a.indexOf(v)===i});return'<button class="surowp suabsb" data-abs="'+H(p.k)+'"><span class="suname"><b>'+H(p.n)+'</b><small>'+H(w.length?w.join(', '):'not placed')+'</small></span><span class="suabsl">Absent</span></button>'}).join('')+'</div>'+
      (AB.length?'<h4 class="sush4">Marked absent</h4><div class="sulist">'+AB.map(function(k){return'<div class="surowp"><span class="suname"><b>'+H(nameOf(su,k))+'</b><small>absent</small></span><button class="sumini" data-absback="'+H(k)+'">Back at work</button></div>'}).join('')+'</div>':'')}
  else{var k=sh.k,n=nameOf(su,k),e=plan(su,k)||{b:[],bud:'',bn:'',note:''},dsh=dayShifts(su,k),rec=pRec(k);
    h+='<div class="sushh"><h3>'+H(n)+'</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div><h4 class="sush4">Breaks</h4>'+(freeTxt(su,k)?'<p class="small subfree">'+IC('cup')+' Free '+H(freeTxt(su,k))+' (not on a position). Good time for a break.</p>':'');
    otherBrk(su,k).forEach(function(o){h+='<div class="sbbox"><small>On the '+H(rng(o.su.from,o.su.to))+' setup</small><span>'+IC('cup')+' '+(o.x.st==='done'?'Taken '+H(hm(Math.round((o.x.t1-new Date(o.x.t1).setHours(0,0,0,0))/60000))):o.x.st==='on'?'On break now':'Set for '+H(tl(o.x.at)))+' · '+o.x.min+' min</span></div>'});
    h+=e.b.length?e.b.map(function(x,i){var t=btile(su,e,x,i,k,n,dsh);if(!x.st)t+='<div class="bedit">'+tsel('data-bat="'+i+'" aria-label="Break time"',x.at,'Set time',15)+'<select data-bmin="'+i+'" aria-label="Break minutes">'+[10,15,20,30,45,60].map(function(m){return'<option'+(m===x.min?' selected':'')+' value="'+m+'">'+m+' min</option>'}).join('')+'</select><button class="sumini" data-bdel="'+i+'" aria-label="Remove break">✕</button></div>';return t}).join(''):'<p class="small" style="margin:0 0 6px">'+(dsh.length?'No break under the rules for this shift.':'Not on the schedule today.')+'</p>';
    h+='<button id="sb_add" class="sbadd">+ Add a break</button>';
    if(inTraining(k))h+='<p class="small" style="margin:8px 0 0">✓ In training on HotSchedules, so 15 or younger. The age break rule is used.</p>';else if(rec)h+='<label class="small suall surow2" style="margin-top:8px"><input type="checkbox" id="sb_u15"'+(rec.u15?' checked':'')+'> 15 or younger (uses the age break rule)</label>';
    h+='<h4 class="sush4">Buddy</h4><select id="sb_bud"><option value="">No buddy assigned</option>'+onSetup(su).filter(function(p){return p.k!==k}).map(function(p){return'<option value="'+H(p.k)+'"'+(e.bud===p.k?' selected':'')+'>'+H(p.n)+'</option>'}).join('')+'</select>';
    h+='<p class="small" style="margin:4px 0 0">Buddy swap: give this person and the buddy each a spot with a time (for example IPOS 10–11 and FC runner 10–11). The setup then fills the rest: they trade spots every block of that length until the setup or a shift ends. No time = no swap.</p>';
    var alx=altInfo(su,k);if(alx)h+='<div class="sbbox"><small>↔ Swaps with '+H(alx.bn)+' every '+every(alx)+'</small>'+alx.list.map(function(x){return'<span>'+H(hm(x.from)+'–'+hm(x.to))+' · <b>'+H(x.pos)+'</b></span>'}).join('')+'</div>';
    if(su.side==='foh'){var bri=-1;su.pos.forEach(function(p,ix){if(isBR(p))bri=ix});var runners=bri<0?[]:su.pos[bri].people.map(function(x){return x.k}).filter(function(v,ix,ar){return v!==k&&ar.indexOf(v)===ix});if(e.brun&&runners.indexOf(e.brun)<0)runners.unshift(e.brun);
      h+='<h4 class="sush4">Break runner</h4><select id="sb_brun" aria-label="Break runner"><option value="">No one picked</option>'+runners.map(function(r){return'<option value="'+H(r)+'"'+(e.brun===r?' selected':'')+'>'+H(nameOf(su,r))+'</option>'}).join('')+'</select><p class="small" style="margin:4px 0 0">'+(runners.length?'People on Break runner. They take this spot while this person is on break.':'No one is on Break runner yet. Auto-fill puts people there.')+'</p>'}
    h+='<h4 class="sush4">Notes</h4><textarea id="sb_note" rows="2" placeholder="No notes">'+H(e.note||'')+'</textarea>';
    var ps=[];su.pos.forEach(function(p,pi){p.people.forEach(function(x,j){if(x.k===k)ps.push({p:p,x:x,pi:pi,j:j})})});
    var gp={},go=[];ps.forEach(function(o){var r=o.x.from&&o.x.to?rng(o.x.from,o.x.to):o.p.from&&o.p.to?rng(o.p.from,o.p.to):rng(su.from,su.to);if(!gp[o.p.name]){gp[o.p.name]=[];go.push(o.p.name)}gp[o.p.name].push(r)});
    h+='<h4 class="sush4">Positions</h4>'+(go.length?go.map(function(n){return'<div class="sbbox"><small>'+(su.side==='foh'?'Front of House':'Back of House')+'</small><b>'+H(n)+'</b><span>'+H(gp[n].join(', '))+'</span></div>'}).join(''):'<p class="small" style="margin:0">Not placed yet.</p>');
    h+='<h4 class="sush4">Schedule</h4>'+(dsh.length?dsh.map(function(x){return'<div class="sbbox"><small>'+IC('clock')+' '+(x.sd==='boh'?'Back of House':'Front of House')+(x.j?' · '+H(String(x.j).split(' (')[0]):'')+'</small><span>'+H(hm(x.s)+' – '+hm(x.e))+'</span></div>'}).join(''):'<p class="small" style="margin:0">Not on the schedule today.</p>');
    var left=S.mode==='view'?0:total(su,k)-placed(su,k);h+='<div class="actions" style="margin-top:12px">'+(left>0?'<button class="primary" id="sb_place">Place on a position</button>':'')+(ps.length&&S.mode!=='view'?'<button id="sb_move">Move</button>':'')+'</div>'}
  return h+'</div></div>'}
function wireSheet(box,su){var q=function(s){return box.querySelectorAll('.sush '+s)},sh=S.sheet,close=function(){S.sheet=null;S.arm='';render()};
  q('[data-shx]').forEach(function(b){b.onclick=close});
  if(sh.t==='cols')return wireCols(box,su);
  if(sh.t==='pick')return wirePickSheet(box,su);
  if(sh.t==='brp'){q('[data-brt]').forEach(function(b){b.onclick=function(){var t=b.dataset.brt,rk=sh.k;su.brk=su.brk||{};var e=su.brk[t]||(su.brk[t]={b:[],bud:'',bn:'',note:''});if(e.brun===rk){e.brun='';e.brn=''}else{e.brun=rk;e.brn=nameOf(su,rk)}e.upd=Date.now();delete e.auto;chg();render()}});return}
  if(sh.t==='ipadd'){q('[data-ipaddk]').forEach(function(b){b.onclick=function(){S.ipAdd=(S.ipAdd||[]).concat([b.dataset.ipaddk]);S.sheet=null;render();toast('Now tap the hours on the IPOS grid.')}});}
  if(sh.t==='fill')return wireFill(box,su);
  q('[data-bopen]').forEach(function(b){b.onclick=function(){S.sheet={t:'per',k:b.dataset.bopen};render()}});
  if(S.mode==='view')q('[data-per]').forEach(function(b){b.onclick=function(){S.sheet={t:'per',k:b.dataset.per};S.arm='';render()}});
  if(sh.t==='pos'){var g2=function(id){return box.querySelector('.sush #'+id)},P1=su.pos.filter(function(p){return p.id===sh.id})[0];if(!P1)return;
    g2('pe_name').onchange=function(){var v=this.value.trim().slice(0,40);if(!v){this.value=P1.name;return}if(v.toLowerCase()===FC.toLowerCase())v=FC;if(P1.name===FC&&v!==FC&&fcCount(su)<=1){toast('Front counter needs at least one.');this.value=P1.name;return}if(v===FC&&P1.name!==FC&&fcCount(su)>=FCMAX){toast('Front counter: up to '+FCMAX+'.');this.value=P1.name;return}P1.name=v;chg();render()};
    g2('pe_lvl').onchange=function(){P1.req=this.value==='req';P1.opt=this.value==='opt';chg();render()};
    g2('pe_from').onchange=function(){P1.from=this.value;chg();render()};g2('pe_to').onchange=function(){P1.to=this.value;chg();render()};
    g2('pe_done').onclick=close;
    g2('pe_del').onclick=function(){if(P1.name===FC&&fcCount(su)<=1){toast('Front counter needs at least one.');return}if(S.arm!=='pe'+P1.id){S.arm='pe'+P1.id;render();return}S.arm='';su.pos.splice(su.pos.indexOf(P1),1);S.sheet=null;S.sel=null;chg();render()};return}
  var ab=box.querySelector('.sush #sb_auto');if(ab)ab.onclick=function(){autoBreaks(su,ab)};
  if(sh.t==='abs'){q('[data-abs]').forEach(function(b){b.onclick=function(){markAbsent(su,b.dataset.abs)}});q('[data-absback]').forEach(function(b){b.onclick=function(){var k=b.dataset.absback;su.pos.forEach(function(p){if(isAbsP(p))p.people=p.people.filter(function(y){return y.k!==k})});su.pos=su.pos.filter(function(p){return!isAbsP(p)||p.people.length});chg();render();toast(nameOf(su,k).split(' ')[0]+' is back on the list. Place them, or tap Auto-fill.')}});return}
  if(sh.t==='brks'){wireBrkBoard(box,su);q('[data-bopen]').forEach(function(b){b.onclick=function(){S.sheet={t:'per',k:b.dataset.bopen,back:'brks'};render()}});return}
  if(sh.t!=='per')return;var k=sh.k,cur=function(){return JSON.parse(JSON.stringify(plan(su,k)||{b:[],bud:'',bn:'',note:''}))};
  q('[data-btap]').forEach(function(b){b.onclick=function(){var i=+b.dataset.btap,e=cur(),x=e.b[i];
    if(!x.st){var mv=brkShift(su,k,x);x.st='on';x.t0=Date.now();S.arm='';setBrk(su,k,e);toast('Break started for '+nameOf(su,k)+'.'+(mv?' '+mv+' next break'+(mv>1?'s':'')+' moved back.':''))}
    else if(x.st==='on'){S.arm=S.arm==='bk'+k+'.'+i?'':'bk'+k+'.'+i;render()}}});
  q('[data-bdone]').forEach(function(b){b.onclick=function(){var e=cur(),x=e.b[+b.dataset.bdone];x.st='done';x.t1=Date.now();S.arm='';setBrk(su,k,e)}});
  q('[data-bcan]').forEach(function(b){b.onclick=function(){var e=cur(),x=e.b[+b.dataset.bcan];x.st='';x.t0=0;S.arm='';setBrk(su,k,e)}});
  q('[data-bat]').forEach(function(b){b.onchange=function(){var e=cur();e.b[+b.dataset.bat].at=b.value;setBrk(su,k,e)}});
  q('[data-bmin]').forEach(function(b){b.onchange=function(){var e=cur();e.b[+b.dataset.bmin].min=+b.value;setBrk(su,k,e)}});
  q('[data-bdel]').forEach(function(b){b.onclick=function(){var e=cur();e.b.splice(+b.dataset.bdel,1);if(!e.b.length)e.cl=1;setBrk(su,k,e)}});
  var g=function(id){return box.querySelector('.sush #'+id)};
  g('sb_add').onclick=function(){var e=cur();e.cl=0;e.b.push({at:'',min:(ruleFor(su,k)||{}).min||30,st:'',t0:0,t1:0});setBrk(su,k,e)};
  var u=g('sb_u15');if(u)u.onchange=function(){var on=u.checked;call({op:'suu15',pid:k,on:on}).then(function(){render()},function(er){toast(er.message);render()})};
  g('sb_bud').onchange=function(){var v=this.value,sw=v?ipBuddySwap(su,k,v):'';if(sw)chg();setBuddy(su,k,v);if(sw){render();toast(sw)}};
  g('sb_note').onchange=function(){var e=cur();e.note=this.value.slice(0,300);setBrk(su,k,e)};var brs=g('sb_brun');if(brs)brs.onchange=function(){var e=cur();e.brun=this.value;e.brn=this.value?nameOf(su,this.value):'';setBrk(su,k,e)};
  var pl=g('sb_place');if(pl)pl.onclick=function(){S.sel={from:'pool',k:k,n:nameOf(su,k)};S.sheet=null;render();toast('Now tap Place here on a position.')};
  var mv=g('sb_move');if(mv)mv.onclick=function(){var f=null;su.pos.forEach(function(p,pi){p.people.forEach(function(x,j){if(!f&&x.k===k)f={from:'pos',pi:pi,ii:j,k:k,n:x.n}})});S.sel=f;S.sheet=null;render();toast('Now tap Place here on a position.')}}


/* ---- break board (Levi, Dec 30 2026): one list in break order. Times fill by themselves when it opens. Big Start / Done. Break runner on each row. ---- */
/* timed breaks that no one can cover: their time is cleared so the planner picks a better one (Levi, Jan 1 2027) */
function brkFixBad(su){if(!su||su.side!=='foh'||!su.brk)return 0;var C=covCtx(su),A=[];Object.keys(su.brk).forEach(function(k){(su.brk[k].b||[]).forEach(function(x){if(x.st==='on'){var m=Math.round((x.t0-new Date(x.t0).setHours(0,0,0,0))/60000);A.push({k:k,s:m,e:m+x.min,x:x})}else if(!x.st&&x.at){var m2=t2m(x.at);A.push({k:k,s:m2,e:m2+x.min,x:x})}})});
  A.sort(function(p,q){return p.s-q.s});var n=0,kept=[];A.forEach(function(b){var u=covFeasible(su,C,b.k,b.s,b.e,kept);if(u){b.u=u;kept.push(b);return}if(b.x.st){b.u=[];kept.push(b);return}b.x.at='';n++});return n}
/* Absent (Levi, Jan 1 2027): take the person off, then refill the whole setup with the normal rules; bend a rule only for spots still empty */
/* who is absent is kept as people on a not-required "Absent" position, so it is saved with the setup and easy to see */
function isAbsP(p){return/^\s*absent\s*$/i.test(String(p&&p.name||''))}
function absentKs(su){var o=[];(su&&su.pos||[]).forEach(function(p){if(isAbsP(p))p.people.forEach(function(y){if(o.indexOf(y.k)<0)o.push(y.k)})});return o}
function markAbsent(su,k){var n=nameOf(su,k),had=[];
  su.pos.forEach(function(p){if(isAbsP(p))return;p.people=p.people.filter(function(y){if(y.k===k){if(had.indexOf(p.name)<0)had.push(p.name);return false}return true})});
  if(su.brk){delete su.brk[k];Object.keys(su.brk).forEach(function(t){if(su.brk[t]&&su.brk[t].brun===k){su.brk[t].brun='';su.brk[t].brn=''}})}
  var ai=-1;su.pos.forEach(function(p,i){if(isAbsP(p))ai=i});if(ai<0){su.pos.push({id:uid(),name:'Absent',from:'',to:'',req:false,opt:true,people:[]});ai=su.pos.length-1}if(!su.pos[ai].people.some(function(y){return y.k===k}))su.pos[ai].people.push({k:k,n:n,from:'',to:''});
  if(S.mode==='view')S.mode='edit';S.sheet=null;
  var say=window.toast,msg='';window.toast=function(m){msg=m};
  /* refill the whole setup: everyone comes off, Auto-fill runs again and keeps people where they were when it can */
  var fillB={};su.pos.forEach(function(p,i){if(!isAbsP(p)&&!isBR(p)&&p.people.length)fillB[i]=1});
  var prev={},where=function(){var w={};su.pos.forEach(function(p){if(isAbsP(p)||isBR(p))return;p.people.forEach(function(y){(w[y.k]=w[y.k]||[]).push(p.name)})});return w};prev=where();
  var keepP={};su.pos.forEach(function(p){if(isAbsP(p))return;p.people=p.people.filter(function(y){return y.tn||y.tt?(keepP[y.k]=1):false})});
  var cnt=function(){var c=0;su.pos.forEach(function(p){if(!isAbsP(p)&&!isBR(p))c+=p.people.length});return c},bent=0;
  S.keepPrev=prev;S.bend=true;S.bentN=0;try{autoFill(su,false);bent=S.bentN||0}catch(e){}finally{window.toast=say;S.keepPrev=null;S.bend=false}
  var now=where(),moved=0;Object.keys(now).forEach(function(x){var a2=(prev[x]||[]).slice().sort().join('|'),b2=now[x].slice().sort().join('|');if(a2!==b2)moved++});var added=moved;var lost=[];Object.keys(fillB).forEach(function(i){var p=su.pos[i];if(p&&!p.people.length&&lost.indexOf(p.name)<0)lost.push(p.name)});chg();render();
  toast(n.split(' ')[0]+' is marked absent'+(had.length?' (was on '+had.join(', ')+')':'')+'. '+(added>0?added+' '+(added>1?'people':'person')+' moved to keep every spot filled'+(bent>0?' ('+bent+' with a rule bent)':'')+'. ':'No one else had to move. ')+(lost.length?'Not enough people: left open (lowest priority first): '+lost.join(', ')+'. ':'')+'Breaks and covers are updated. '+(su.id?'Tap Publish (or Save) to send the change.':'Save to keep it.'))}
function brkAutoOpen(su){if(!(S.mode==='view'&&su.id&&!canEdit(su)))brkFixBad(su);var need=0;brkList(su).forEach(function(o){o.e.b.forEach(function(x){if(!x.st&&!x.at)need++})});if(need&&!(S.mode==='view'&&su.id&&!canEdit(su)))autoBreaks(su)}
function canEdit(su){try{return S.mode!=='view'||!su.id||LV()>=2}catch(e){return true}}
function brkRunners(su,k){var bi=-1;su.pos.forEach(function(p,ix){if(isBR(p))bi=ix});return bi<0?[]:su.pos[bi].people.map(function(x){return x.k}).filter(function(v,ix,a){return v!==k&&a.indexOf(v)===ix})}
function brkWhere(su,k){var o=[];su.pos.forEach(function(p){if(isBR(p))return;p.people.forEach(function(x){if(x.k===k&&!x.bz&&o.indexOf(p.name)<0)o.push(p.name)})});return o}
/* the break plan for one break, step by step, for the Breaks board (shown even when Break cover is hidden on the positions) */
function covPlan(su,k,x){var C=brCover(su),s=x.st==='on'?Math.round((x.t0-new Date(x.t0).setHours(0,0,0,0))/60000):t2m(x.at);if(s==null)return null;var a0=t2m(su.from);if(a0!=null&&s<a0-120)s+=1440;
  var v=(C.by[k]||[]).filter(function(y){return y.s===s})[0];if(!v)return null;if(v.skip)return{skip:1};var steps=[];
  if(v.r&&!v.via){steps.push({who:v.r,txt:'covers '+v.pos+(v.weak!=null?' (rated '+v.weak+', slow hours)':''),br:1})}
  else if(v.r){var cur=v.r,guard=0;while(cur&&guard++<5){var m=(C.mv[cur]||[]).filter(function(y){return y.s===s&&y.k===k})[0];if(!m)break;steps.push({who:cur,txt:'moves '+m.from+' → '+m.to});
      if(!m.r){steps.push({open:m.from});break}var nx=(C.mv[m.r]||[]).filter(function(y){return y.s===s&&y.k===k})[0];if(!nx){steps.push({who:m.r,txt:'covers '+m.from,br:1});break}cur=m.r}}
  return{v:v,steps:steps}}
function planHtml(su,k,x){var P=covPlan(su,k,x);if(!P||P.skip)return'';var v=P.v,t=hm(v.s)+'–'+hm(v.e);
  if(!v.r)return'<div class="bkplan '+(v.low?'low':'none')+'">'+IC('cup')+' <span>'+(v.low?'No cover needed '+t+': <b>'+H(v.pos)+'</b> is low priority then.':'No cover: no one working '+t+' is '+(fcTrainedOk(v.pos)?'trained':'rated '+covMin(su.date,v.s)+'+')+' on <b>'+H(v.pos)+'</b>.')+'</span></div>';
  return'<div class="bkplan"><div class="bkplt">'+IC('cup')+' Cover plan '+t+'</div><ol>'+P.steps.map(function(st){return st.open?(isIpos(st.open)?'':'<li><b>'+H(st.open)+'</b> stays open (low priority then)</li>'):'<li><b>'+H(shortN(nameOf(su,st.who)))+'</b>'+(st.br?' (break runner)':'')+' '+H(st.txt)+'</li>'}).join('')+'</ol></div>'}
function brkBoard(su){var R=[];brkList(su).forEach(function(o){o.e.b.forEach(function(x,i){R.push({k:o.p.k,n:o.p.n,sh:o.p.sh,e:o.e,x:x,i:i,st:bState(su,x)})})});
  var G={now:[],next:[],need:[],done:[]};R.forEach(function(r){(r.st==='on'||r.st==='over'?G.now:r.st==='done'?G.done:r.st==='need'?G.need:G.next).push(r)});
  G.next.sort(function(a,b){return t2m(a.x.at)-t2m(b.x.at)||a.n.localeCompare(b.n)});
  var row=function(r){var k=r.k,i=r.i,x=r.x,st=r.st,t,act,where=brkWhere(su,k),run=r.e.brun,RN=su.side==='foh'?brkRunners(su,k):[];if(run&&RN.indexOf(run)<0)RN.unshift(run);
    if(st==='on'||st==='over'){t='<span class="bkt'+(st==='over'?' over':'')+'" data-cd="'+x.t0+'.'+x.min+'">'+cdTxt(x)+'</span>';act='<button class="bkbig done" data-bkdone="'+H(k)+'|'+i+'">Done</button><button class="bklink" data-bkcan="'+H(k)+'|'+i+'">Undo</button>'}
    else if(st==='done'){t='<span class="bkt ok">✓</span>';act='<span class="bkdone">Back at '+H(hm(Math.round((x.t1-new Date(x.t1).setHours(0,0,0,0))/60000)))+'</span>'}
    else{t=tsel('class="bkts" data-bkat="'+H(k)+'|'+i+'" aria-label="Break time for '+H(r.n)+'"',x.at,'Set time',15).replace('<select class="sutsel"','<select class="sutsel bksel'+(st==='late'?' late':st==='need'?' need':'')+'"');act='<button class="bkbig go" data-bkgo="'+H(k)+'|'+i+'">Start</button>'}
    return'<div class="bkrow '+st+'"><div class="bkl">'+t+'</div><div class="bkm"><button class="bkn" data-bopen="'+H(k)+'"><b>'+H(r.n)+'</b> '+(r.e.b.length>1?'<small>(break '+(i+1)+')</small>':'')+'</button><small>'+H((where.length?where.join(', '):'not placed')+' · '+x.min+' min'+(st==='late'?' · late':''))+'</small>'+(su.side==='foh'&&st!=='done'?planHtml(su,k,x):'')+
      (su.side==='foh'&&st!=='done'?'<label class="bkrun">'+IC('handup')+'<select data-bkr="'+H(k)+'" aria-label="Break runner for '+H(r.n)+'"><option value="">'+(RN.length?'Auto (cover plan)':'No break runner')+'</option>'+RN.map(function(v){return'<option value="'+H(v)+'"'+(v===run?' selected':'')+'>'+H(nameOf(su,v))+'</option>'}).join('')+'</select></label>':'')+'</div><div class="bka">'+act+'</div></div>'};
  var sec=function(t,L,cls){return L.length?'<h4 class="bkh '+cls+'">'+t+' <span>'+L.length+'</span></h4>'+L.map(row).join(''):''};
  var h='<div class="sushh"><h3>Breaks</h3><button class="sumini shx" data-shx aria-label="Close">✕</button></div>';
  h+='<div class="bksum"><span class="'+(G.now.length?'on':'')+'"><b>'+G.now.length+'</b> on break</span><span><b>'+G.next.length+'</b> coming up</span><span class="'+(G.need.length?'need':'')+'"><b>'+G.need.length+'</b> no time</span><span><b>'+G.done.length+'</b> done</span></div>';
  if(S.brkMiss&&S.brkMiss.length)h+='<div class="bkmiss" role="status"><b>No room for '+S.brkMiss.length+'.</b> At most '+autoLim(su).cap+' out at once'+(autoLim(su).foh?' (more than 2 only while a Break runner covers each key spot), none 12–1':'')+'.'+(S.brkPlus?' (with '+(autoLim(su).cap+S.brkPlus)+' out at once)':'')+' Pick a time for them below, or start them when it is slow.'+(S.brkMoved?' '+S.brkMoved+' break'+(S.brkMoved>1?'s were':' was')+' set in another setup today.':'')+'<div style="margin-top:8px"><button class="primary" type="button" id="bk_plus">Fit more: allow '+(autoLim(su).cap+(S.brkPlus||0)+1)+' out at once</button></div></div>';
  else if(S.brkSet)h+='<div class="bkok" role="status">'+S.brkSet+' break time'+(S.brkSet>1?'s':'')+' filled in.'+(S.brkMoved?' '+S.brkMoved+' of them '+(S.brkMoved>1?'are':'is')+' in another setup today.':'')+(su.id?'':' Save the setup to keep them.')+'</div>';
  if(!R.length)h+='<p class="small">No one on this setup is owed a break.</p>';
  h+=sec('On break now',G.now,'now')+sec('Coming up',G.next,'next')+sec('Needs a time',G.need,'need');
  if(G.need.length)h+='<button class="suaddp" type="button" id="sb_auto">'+IC('zap')+' Try to fill times again</button>';
  if(G.done.length)h+='<details class="bkdet"><summary>Done ('+G.done.length+')</summary>'+G.done.map(row).join('')+'</details>';
  h+='<p class="small" style="margin-top:10px">Tap a name for more (notes, buddy, add a break).</p>';
  return h}
function wireBrkBoard(box,su){var q=function(s){return box.querySelectorAll('.sush '+s)};var bp=box.querySelector('.sush #bk_plus');if(bp)bp.onclick=function(){S.brkPlus=(S.brkPlus||0)+1;autoBreaks(su,bp)};
  var get=function(v){var a=v.split('|'),k=a[0],e=JSON.parse(JSON.stringify(plan(su,k)||{b:[],bud:'',bn:'',note:''}));return{k:k,i:+a[1],e:e}};
  q('[data-bkgo]').forEach(function(b){b.onclick=function(){var o=get(b.dataset.bkgo),x=o.e.b[o.i];if(!x)return;var mv=brkShift(su,o.k,x);x.st='on';x.t0=Date.now();S.brkSet=0;S.brkMiss=null;setBrk(su,o.k,o.e);toast(nameOf(su,o.k).split(' ')[0]+' is on break.'+(mv?' '+mv+' next break'+(mv>1?'s':'')+' moved back.':''))}});
  q('[data-bkdone]').forEach(function(b){b.onclick=function(){var o=get(b.dataset.bkdone),x=o.e.b[o.i];if(!x)return;x.st='done';x.t1=Date.now();setBrk(su,o.k,o.e)}});
  q('[data-bkcan]').forEach(function(b){b.onclick=function(){var o=get(b.dataset.bkcan),x=o.e.b[o.i];if(!x)return;x.st='';x.t0=0;setBrk(su,o.k,o.e)}});
  q('[data-bkat]').forEach(function(b){b.onchange=function(){var o=get(b.dataset.bkat);if(!o.e.b[o.i])return;o.e.b[o.i].at=b.value;setBrk(su,o.k,o.e)}});
  q('[data-bkr]').forEach(function(b){b.onchange=function(){var k=b.dataset.bkr,e=JSON.parse(JSON.stringify(plan(su,k)||{b:[],bud:'',bn:'',note:''}));e.brun=b.value;e.brn=b.value?nameOf(su,b.value):'';setBrk(su,k,e)}})}

/* ---- smart auto-schedule: fill breaks that have no time ---- */
/* breaks are planned by Auto-fill and Auto-make too (Levi, Jan 1 2027) */
/* Cleaner setups (Levi, Jan 1 2027): when someone would spend half an hour or more of an hour covering breaks, and the spot they hold
   that hour can go without them (not priority 1-4 then, or an extra IPOS with 2 or more left), they go on Break runner for that hour instead.
   Then the setup shows where they really are: one Break runner line, not a spot plus many move notes. */
function brSettle(su){if(!su||su.side!=='foh')return 0;var n=0,who={};
  for(var pass=0;pass<3;pass++){var C=brCover(su),KF=keyFn(su),E=[];su.pos.forEach(function(p,i){p.people.forEach(function(y,j){if(y.bz||!y.k)return;var ws=isRot(p)&&!y.from&&!y.to?rotBlocks(su,p,y):[spanOf(su,p,y)];E.push({p:p,i:i,k:y.k,ws:ws.filter(Boolean)})})});
    var hit=null;Object.keys(C.mv).some(function(k){var M=C.mv[k];return su.pos.some(function(p,i){if(isBR(p)||isAbsP(p)||isOpt(p)&&!isExpoN(p.name))return false;return p.people.some(function(y,j){if(y.k!==k||y.bz||y.tn||y.tt||(isRot(p)&&!y.from&&!y.to))return false;var w=spanOf(su,p,y);if(!w)return false;
        for(var h=Math.floor(w[0]/60)*60;h<w[1];h+=60){var a=Math.max(h,w[0]),b=Math.min(h+60,w[1]);if(b-a<30)continue;var used=0;M.forEach(function(v){used+=Math.max(0,Math.min(b,v.e)-Math.max(a,v.s))});
          if(used>=Math.min(30,b-a)&&!covKey(su,KF,E,k,a,[])){
            /* from 9a (8a on Saturday) the 3rd IPOS matters: when the breaks only need this person for the first half hour, they go to IPOS at :30 (Levi, Jan 1 2027) */
            var dd=String(su.date).split('-'),sat=dd.length===3&&new Date(+dd[0],+dd[1]-1,+dd[2]).getDay()===6,ipFrom=sat?480:540;
            if(isIpos(p.name)&&(a%1440)>=ipFrom&&b-a>=60){var u2=0;M.forEach(function(v){u2+=Math.max(0,Math.min(b,v.e)-Math.max(a+30,v.s))});if(u2===0)b=a+30}
            hit={i:i,j:j,a:a,b:b,k:k};return true}}return false})})});
    if(!hit)break;var p=su.pos[hit.i],y=p.people[hit.j],w=spanOf(su,p,y),rest=[];if(w[0]<hit.a)rest.push([w[0],hit.a]);if(hit.b<w[1])rest.push([hit.b,w[1]]);
    p.people.splice(hit.j,1);rest.forEach(function(r){var c=JSON.parse(JSON.stringify(y));c.from=m2t(r[0]);c.to=m2t(r[1]);p.people.push(c)});
    var bi=ensureBR(su),B=su.pos[bi],prev=B.people.filter(function(x){return x.k===hit.k&&t2m(x.to)===hit.a})[0];if(prev)prev.to=m2t(hit.b);else B.people.push({k:hit.k,n:y.n,from:m2t(hit.a),to:m2t(hit.b)});
    n++;who[hit.k]=1}
  return Object.keys(who).length}
function quietBreaks(su){try{brkFixBad(su)}catch(e){}var say=window.toast,n=0;S.brkPlus=0;window.toast=function(){};try{autoBreaks(su);n=S.brkSet||0}catch(e){}finally{window.toast=say}return n}
function autoBreaks(su,btn){var a=t2m(su.from),z=t2m(su.to);if(a==null||z==null){toast('Set the setup time frame first.');return}if(z<=a)z+=1440;
  /* sees the whole day: breaks can go in an earlier setup today (for example 6a-10a when this is 10a-2p) (Levi, Dec 30 2026) */
  var DAY=daySetups(su).filter(function(x){if(x===su||x.date!==su.date||x.side!==su.side)return false;if(su.id&&x.id===su.id)return false;if(su._dk&&x._dk===su._dk)return false;var f=t2m(x.from),t=t2m(x.to);return f!=null&&t!=null&&f<a}),a0=a;DAY.forEach(function(x){a0=Math.min(a0,t2m(x.from))});
  var OTH=daySetups(su).filter(function(x){if(x===su||x.date!==su.date||x.side!==su.side)return false;if(su.id&&x.id===su.id)return false;if(su._dk&&x._dk===su._dk)return false;return t2m(x.from)!=null&&t2m(x.to)!=null});
  var inO=function(m){return OTH.filter(function(x){var f=t2m(x.from),t=t2m(x.to);if(t<=f)t+=1440;return m>=f&&m<t})[0]||null};
  var CXO=new Map(),ctxAt=function(m){if(m>=a&&m<z)return CVX=CVX||covCtx(su);var X=inO(m);if(!X)return null;if(!CXO.has(X))CXO.set(X,covCtx(X));return CXO.get(X)},feasAt=function(k,s,e,bz){var C=ctxAt(s);if(!C)return false;var X=s>=a&&s<z?su:inO(s);return covFeasible(X,C,k,s,e,bz)};
  var inX=function(m){return DAY.filter(function(x){var f=t2m(x.from),t=t2m(x.to);if(t<=f)t+=1440;return m>=f&&m<t})[0]||null};
  var busy=[];/* [start,end,posIds] of breaks already timed: this setup and other setups the same side and day */
  var posOf=function(x,k){var o=[];x.pos.forEach(function(p){p.people.forEach(function(y){if(y.k===k)o.push(p.name)})});return o};
  daySetups(su).filter(function(x){return x.date===su.date&&x.side===su.side&&(!su.id||x.id!==su.id)&&x!==su}).concat([su]).forEach(function(x){Object.keys(x.brk||{}).forEach(function(k){(x.brk[k].b||[]).forEach(function(y){var m=y.st?Math.round((y.t0-new Date(y.t0).setHours(0,0,0,0))/60000):t2m(y.at);if(m!=null)busy.push({s:m,e:m+y.min,p:posOf(su,k),k:k})})})});
  /* key spots = required positions (Expo, baggers, drinks, registers, IPOS...). BRW = when each Break runner is on */
  var KF=keyFn(su),BRW={};su.pos.forEach(function(p){p.people.forEach(function(y){if(y.bz||!y.k)return;if(isBR(p)){var w=spanOf(su,p,y);if(w)(BRW[y.k]=BRW[y.k]||[]).push(w)}})});
  var CVX=null;var L2=brkList(su),out={},n=0,nx=0,miss=[],now=(su.date===today()&&nowMin()<z&&nowMin()>=a0-60)?nowMin():-1,/* only skip past times while the setup is running; plan freely before it starts or after it ends (Levi, Dec 30 2026) */LIM=autoLim(su),LUNCH=LIM.lunch?[720,780]:[0,0],CAP=LIM.cap+(S.brkPlus||0),FIRST=LIM.first;
  var st0=function(o){var d=dayShifts(su,o.p.k);return d.length?d[0].s:9999};
  /* first in, first out: people who came in earlier go on break earlier. A later arrival never goes before an earlier one. */
  var done={};L2.forEach(function(o){o.e.b.forEach(function(x){var m=x.st?Math.round((x.t0-new Date(x.t0).setHours(0,0,0,0))/60000):t2m(x.at);if(m!=null){var s=st0(o);done[s]=Math.max(done[s]||0,m)}})});
  var floorFor=function(s){var f=0;Object.keys(done).forEach(function(k){if(+k<s)f=Math.max(f,done[k])});return f};
  L2.sort(function(p,q){return st0(p)-st0(q)||p.p.n.localeCompare(q.p.n)}).forEach(function(o){var k=o.p.k,e=JSON.parse(JSON.stringify(o.e)),sh=dayShifts(su,k),ch=false;if(!sh.length)return;
    var s0=sh[0].s,s1=sh[sh.length-1].e,mine=posOf(su,k),fr=freeR(su,k),SEAM=[];su.pos.forEach(function(p){if(isBR(p))return;p.people.forEach(function(y){if(y.k!==k||y.bz)return;(isRot(p)&&!y.from&&!y.to?rotBlocks(su,p,y):[spanOf(su,p,y)]).forEach(function(w){if(w&&w[1]<z)SEAM.push(w[1])})})});/* when a position ends (for example IPOS 6-8 at 8), the break goes right then (Levi, Jan 1 2027) */
    e.b.forEach(function(x){if(x.st||x.at)return;var best=null,bs=1e9,fl=S.brkPlus?0:floorFor(s0);/* Fit more also lets a later arrival go before an earlier one */
      [[120,60],[60,30],[30,0]].some(function(g){var lo=Math.max(a0,s0+g[0],fl,now>=0?Math.ceil(now/5)*5:0),hi=s1-g[1]-x.min;if(!inO(z))hi=Math.min(hi,z-x.min);
        for(var t=Math.ceil(Math.max(lo,FIRST)/5)*5;t<=hi;t+=5){if(t<LUNCH[1]&&t+x.min>LUNCH[0])continue;if(t<z&&t+x.min>z)continue;if(t>=z){var XL=inO(t);if(!XL)continue;var xe=t2m(XL.to);if(xe<=t2m(XL.from))xe+=1440;if(t+x.min>xe)continue}
          /* staggered: never two starts at the same time; never more than CAP out at once (whole side) */
          var tt=t,seam=SEAM.indexOf(t)>=0,same=!seam&&LIM.foh&&busy.filter(function(b){return b.s===tt}).length>=1+(S.brkPlus||0);if(same)continue;var mx=0;for(var u=t;u<t+x.min;u+=5){var c=0;busy.forEach(function(b){if(u>=b.s&&u<b.e)c++});if(c>mx)mx=c}if(mx>=CAP)continue;
          /* 3 or more out at once: starts spread out, never at the same minute (Levi: the 10-minute gap was only an example), and only while every key spot is covered by a Break runner (Levi, Jan 1 2027) */
          if(LIM.foh&&mx>=2){var tm=t%1440,te=tm+x.min;if((tm<780&&te>660)||(tm<1140&&te>1020))continue;/* 11a-1p and 5p-7p: at most 2 out at once (Levi, Jan 1 2027) */if(busy.some(function(b){return Math.abs(b.s-tt)<5}))continue;var kOK=true;for(var u2=t;u2<t+x.min;u2+=5){var kc=KF(k,u2)?1:0,rn=0;busy.forEach(function(b){if(u2>=b.s&&u2<b.e&&KF(b.k,u2))kc++});Object.keys(BRW).forEach(function(r){if(r===k)return;if(!BRW[r].some(function(w){return u2>=w[0]&&u2<w[1]}))return;if(busy.some(function(b){return b.k===r&&u2>=b.s&&u2<b.e}))return;rn++});if(kc>rn){kOK=false;break}}if(!kOK)continue}
          var sc=t-lo+mx*20;if(fr.some(function(r){return tt>=r[0]&&tt+x.min<=r[1]}))sc-=400;if(seam)sc-=600;
          busy.forEach(function(b){if(t<b.e&&t+x.min>b.s){if(b.p.some(function(q){return mine.indexOf(q)>=0}))sc+=120;if(b.k===e.bud||(su.brk&&su.brk[b.k]&&su.brk[b.k].bud===k))sc+=200}});
          if(t>=z)sc+=250;/* the later setup can run it, but this setup comes first (Levi, Jan 1 2027) */if(LIM.foh){var fz=feasAt(k,t,t+x.min,busy);if(!fz)sc+=100000;else{var nu=fz.filter(function(r){return!busy.some(function(b){return(b.u||[]).indexOf(r)>=0})}).length;sc+=15*Math.max(0,fz.length-1)+10*nu}}/* fewest moving parts: fewer people moved, and people already covering are reused (Levi, Jan 1 2027) *//* 6a-10a and every setup: running a break comes before a priority 5+ spot (Levi, Jan 1 2027) *//* times where the break can be covered come first */
          if(sc<bs){bs=sc;best=t}}
        return best!=null&&bs<100000});/* a time where the break can be covered beats an early time where it cannot (Levi, Jan 1 2027) */
      if(best!=null&&bs>=100000&&LIM.foh&&s1>z&&!inO(z)){x.nx=1;nx++;ch=true;return}/* no covered time here, and the person works past this setup: the next setup today runs the break */
      if(best==null){miss.push(o.p.n);return}x.at=m2t(best);var bu=LIM.foh?feasAt(k,best,best+x.min,busy):null;busy.push({s:best,e:best+x.min,p:mine,k:k,u:bu||[]});done[s0]=Math.max(done[s0]||0,best);ch=true;n++});
    if(ch){if(e.b.some(function(y){return y.nx})){e.b=e.b.filter(function(y){return!y.nx});if(!e.b.length)e.nx=1}delete e.auto;e.cl=0;e.upd=Date.now();su.brk=su.brk||{};su.brk[k]=e;out[k]=e}});
  var MV=[],moved=0;Object.keys(out).forEach(function(k){var e=out[k],keep=[];e.b.forEach(function(b){var m=t2m(b.at);var X=(!b.st&&b.at&&(m<a||m>=t2m(su.to)))?inO(m):null;if(!X){keep.push(b);return}
      var g=MV.filter(function(q){return q.X===X})[0];if(!g){g={X:X,brk:{}};MV.push(g)}var ex=g.brk[k]||JSON.parse(JSON.stringify((X.brk&&X.brk[k])||{b:[],bud:'',bn:'',note:''}));ex.b=(ex.b||[]).concat([b]);ex.cl=0;delete ex.auto;ex.upd=Date.now();ex.n=nameOf(su,k);g.brk[k]=ex;moved++});
    e.b=keep;if(!keep.length)e.cl=0;su.brk[k]=e});
  MV.forEach(function(g){var X=g.X;X.brk=X.brk||{};Object.keys(g.brk).forEach(function(k){X.brk[k]=g.brk[k]});
    if(X.id)call({op:'subrkall',id:X.id,brk:g.brk}).then(function(){},function(er){toast(er.message)});
    else{try{var dd=drafts();Object.keys(dd).forEach(function(kk){if(dd[kk].su&&dd[kk].su._dk&&dd[kk].su._dk===X._dk){dd[kk].su.brk=X.brk;dd[kk].at=Date.now()}});localStorage.setItem(DK,JSON.stringify(dd))}catch(er){}}});
  S.brkMoved=moved;S.brkNx=nx;
  S.brkMiss=miss.slice();S.brkSet=n;
  var msg=n?n+' break'+(n>1?'s':'')+' scheduled.':(nx?'':'No breaks to schedule.');if(nx)msg+=' '+nx+' break'+(nx>1?'s':'')+' will be run by the next setup today (no cover here).';if(miss.length)msg+=' No room inside this setup for: '+miss.join(', ')+'.';
  if(!n&&!nx){toast(msg);render();return}
  if(!su.id){chg();render();toast(msg+' Save the setup to keep them.');return}
  if(btn)btn.disabled=true;var keep=S.dirty;call({op:'subrkall',id:su.id,brk:out}).then(function(){S.dirty=keep;render();toast(msg)},function(er){toast(er.message);render()})}

/* ---- break rules editor (directors and admin) ---- */
function renderRules(box){var R=S.rl||[],h='<div class="trsecthead"><h2 style="margin:4px">Break rules</h2><button class="back" id="rl_back">Cancel</button></div><div class="card"><p class="small" style="margin:0 0 10px">The portal plans breaks on each setup from these rules and the schedule. For a team member <b>15 or younger</b>, an age rule comes first. Anyone <b>in training</b> on HotSchedules counts as 15 or younger. You can also mark a person in their setup details.</p>';
  R.forEach(function(r,i){h+='<div class="card brl"><div class="trsecthead"><b>Rule '+(i+1)+'</b><button class="sumini" data-rdel="'+i+'" aria-label="Remove rule">✕</button></div><div class="su3">'+
    '<label>Who<select data-ru="'+i+'"><option value="0"'+(r.u15?'':' selected')+'>Everyone</option><option value="1"'+(r.u15?' selected':'')+'>15 or younger</option></select></label>'+
    '<label>Scheduled at least (hours)<input type="number" min="1" max="16" step="0.5" inputmode="decimal" data-rh="'+i+'" value="'+H(r.hrs)+'"></label>'+
    '<label>Breaks<select data-rn="'+i+'">'+[1,2,3].map(function(n){return'<option'+(n===r.n?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label>'+
    '<label>Minutes each<select data-rm="'+i+'">'+[10,15,20,30,45,60].map(function(n){return'<option'+(n===r.min?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label></div><p class="small" style="margin:6px 0 0">'+rtxt(r)+'</p></div>'});
  h+='<button id="rl_add">+ Add rule</button></div><div class="card"><h3 style="margin:0 0 6px">Auto-schedule (FOH)</h3><div class="su3"><label>FOH breaks start at'+tsel('id="rl_first"',S.rlf||bFirst(),'',15)+'</label><label>When more than (people)<input type="number" id="rl_big" min="1" max="60" inputmode="numeric" value="'+(S.rlb||bBig())+'"></label><label>…start at'+tsel('id="rl_first2"',S.rlf2||bFirst2(),'',15)+'</label><label>Most on break at once<select id="rl_cap">'+[1,2,3,4,5,6].map(function(n){return'<option'+(n===(S.rlc||bCap())?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label></div><p class="small" style="margin:6px 0 0">FOH: no breaks from 12 to 1. BOH: no limits. Who came in first goes first on both sides.</p></div><div class="trsave"><div class="actions"><button class="primary" id="rl_save">Save rules</button></div></div>';
  box.innerHTML=h;var q=function(s){return box.querySelectorAll(s)};
  $('rl_first').onchange=function(){S.rlf=this.value};$('rl_cap').onchange=function(){S.rlc=+this.value};$('rl_first2').onchange=function(){S.rlf2=this.value};$('rl_big').onchange=function(){S.rlb=+this.value||14};
  $('rl_back').onclick=function(){S.view='list';S.rl=null;S.rlf=S.rlc=S.rlf2=S.rlb=null;if(rlHome())return;render()};
  $('rl_add').onclick=function(){R.push({id:'',u15:false,hrs:6,n:1,min:30});renderRules(box)};
  q('[data-rdel]').forEach(function(b){b.onclick=function(){R.splice(+b.dataset.rdel,1);renderRules(box)}});
  q('[data-ru]').forEach(function(b){b.onchange=function(){R[+b.dataset.ru].u15=b.value==='1';renderRules(box)}});
  q('[data-rh]').forEach(function(b){b.onchange=function(){var v=Math.round(Number(b.value)*4)/4;R[+b.dataset.rh].hrs=v>0?v:1;renderRules(box)}});
  q('[data-rn]').forEach(function(b){b.onchange=function(){R[+b.dataset.rn].n=+b.value;renderRules(box)}});
  q('[data-rm]').forEach(function(b){b.onchange=function(){R[+b.dataset.rm].min=+b.value;renderRules(box)}});
  $('rl_save').onclick=function(){var b=this;b.disabled=true;call({op:'brules',rules:R,cap:S.rlc||bCap(),first:S.rlf||bFirst(),first2:S.rlf2||bFirst2(),big:S.rlb||bBig()}).then(function(){toast('Break rules saved.');S.view='list';S.rl=null;S.rlf=S.rlc=S.rlf2=S.rlb=null;if(rlHome())return;render()},function(e){b.disabled=false;toast(e.message)})}}

function chg(){S.dirty=true}
function wire(box){var su=S.cur;var q=function(s){return box.querySelectorAll(s)};var ij=function(v){var a=String(v).split('.');return[+a[0],+a[1]]};
  $('su_back').onclick=function(){suBack()};
  $('se_date').onchange=function(){su.date=this.value||su.date;chg();render()};
  $('se_from').onchange=function(){su.from=this.value;chg();render()};
  $('se_to').onchange=function(){su.to=this.value;chg();render()};
  var sx=$('se_selx');if(sx)sx.onclick=function(){S.sel=null;render()};
  $('se_ppl').onclick=function(){S.sheet={t:'ppl'};render()};var sab=$('se_abs');if(sab)sab.onclick=function(){if(!canEdit(su)){toast('Only leaders can mark someone absent.');return}S.sheet={t:'abs'};render()};$('se_brks').onclick=function(){S.sheet={t:'brks'};S.brkMiss=null;S.brkPlus=0;render();brkAutoOpen(su)};
  var ea=$('se_auto');if(ea)ea.onclick=function(){S.sheet={t:'fill',aces:false};render()};var ec=$('se_aces');if(ec)ec.onclick=function(){S.sheet={t:'fill',aces:true};render()};var ecv=$('se_cov');if(ecv)ecv.onclick=function(){try{localStorage.setItem('tt_cov',covOn()?'0':'1')}catch(e){}render();toast(covOn()?'Break cover shown on the positions.':'Break cover hidden.')};var etn=$('se_tn');if(etn)etn.onclick=function(){S.sheet={t:'fill',tn:true};render()};var eco=$('se_carry');if(eco)eco.onclick=function(){carryOver(su)};var egd=$('se_guide');if(egd)egd.onclick=openGuide;
  var ecl=$('se_clr');if(ecl)ecl.onclick=function(){if(S.arm!=='clr'){S.arm='clr';render();setTimeout(function(){if(S.arm==='clr'){S.arm='';render()}},4000);return}S.arm='';su.pos.forEach(function(p){p.people=[]});chg();render();toast('Everyone taken off. Positions kept.')};
  var sa=$('se_all');if(sa)sa.onchange=function(){S.showAll=this.checked;render()};
  q('[data-per]').forEach(function(b){b.onclick=function(){S.sheet={t:'per',k:b.dataset.per};S.arm='';render()}});
  q('[data-pk]').forEach(function(b){b.onclick=function(){var k=b.dataset.pk;if(S.sel&&S.sel.from==='pool'&&S.sel.k===k)S.sel=null;else{var p=pool(su).filter(function(x){return x.k===k})[0];S.sel={from:'pool',k:k,n:p?p.n:k};S.sheet=null}render()}});
  q('[data-pcopy]').forEach(function(b){b.onclick=function(){var k=b.dataset.pcopy,p=pool(su).filter(function(x){return x.k===k})[0];cpSel(k,p?p.n:k)}});
  q('[data-puncopy]').forEach(function(b){b.onclick=function(){var k=b.dataset.puncopy,ix=-1;su.extra.forEach(function(x,i){if(x.k===k)ix=i});if(ix>=0)su.extra.splice(ix,1);if(S.sel&&S.sel.k===k&&total(su,k)-placed(su,k)<=0)S.sel=null;chg();render()}});
  q('[data-sel]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.sel),x=su.pos[a[0]].people[a[1]];if(S.sel&&S.sel.from==='pos'&&S.sel.pi===a[0]&&S.sel.ii===a[1])S.sel=null;else S.sel={from:'pos',pi:a[0],ii:a[1],k:x.k,n:x.n};render()}});
  q('[data-place]').forEach(function(b){b.onclick=function(){var i=+b.dataset.place,s=S.sel;if(!s)return;
    if(s.cp){su.extra.push({k:s.k,n:s.n});su.pos[i].people.push(newEnt(su,su.pos[i],s.k,s.n));S.sel=null;chg();render();toast('Pasted '+s.n.split(' ')[0]+' in '+su.pos[i].name+'. Set a time frame for each spot.');return}
    if(s.from==='pool'){var fr0=!s.cp&&total(su,s.k)-placed(su,s.k)<=0&&!isRot(su.pos[i])?freeR(su,s.k):[];if(fr0.length)fr0.forEach(function(r){var e2=newEnt(su,su.pos[i],s.k,s.n);e2.from=m2t(r[0]);e2.to=m2t(r[1]);su.pos[i].people.push(e2)});else su.pos[i].people.push(newEnt(su,su.pos[i],s.k,s.n));var left=total(su,s.k)-placed(su,s.k);S.sel=null}
    else{var x=su.pos[s.pi].people.splice(s.ii,1)[0];su.pos[i].people.push(x);S.sel=null}
    chg();render()}});
  q('[data-ipall]').forEach(function(b){b.onclick=function(e){e.stopPropagation();try{localStorage.setItem('tt_su_ipall',b.dataset.ipall)}catch(er){}render()}});
  q('[data-ipa]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var v=b.dataset.ipa.split('|');ipAllTap(su,v[0],+v[1])}});
  q('[data-ipaadd]').forEach(function(b){b.onclick=function(e){e.stopPropagation();S.sheet={t:'ipadd'};render()}});
  q('[data-gcut]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var v=b.dataset.gcut.split('|'),nm=gridCut(su,v[0],+v[1],+v[2],v[3].split(',').map(Number));if(!nm)return;chg();render();toast(nm.split(' ')[0]+' is off '+su.pos[+v[3].split(',')[0]].name+' '+hm(+v[1])+'–'+hm(+v[2])+'. They show under People as free then.')}});
  q('[data-gv]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var v=b.dataset.gv,c=v.lastIndexOf('|');gvMode('');S.gv[v.slice(0,c)]=v.slice(c+1);try{localStorage.setItem('tt_su_gv',JSON.stringify(S.gv))}catch(er){}render()}});
  q('[data-ipx]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var k=b.dataset.ipx,n=nameOf(su,k);ipSet(su,k,[]);chg();render();toast('Took '+n.split(' ')[0]+' off IPOS.')}});
  q('[data-ipq]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var a=b.dataset.ipq.split('|'),k=a[0],m=+a[1],L=ipLanes(su),pe=ipPeople(su,L).filter(function(x){return x.k===k})[0];if(!pe)return;
    var hs=Object.keys(pe.h).map(Number),ix=hs.indexOf(m);if(ix>=0)hs.splice(ix,1);else hs.push(m);
    if(!hs.length){ipSet(su,k,[]);chg();render();toast('Took '+pe.n.split(' ')[0]+' off IPOS.');return}
    ipSet(su,k,hs);chg();render();toast(pe.n.split(' ')[0]+' on IPOS: '+hs.sort(function(x,y){return x-y}).map(hShort).join(', ')+'.')}});
  q('[data-hp]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var a=b.dataset.hp.split('.').map(Number),p=su.pos[a[0]],x=p&&p.people[a[1]];if(!x)return;
    var all=ipRanges(su,p).map(function(z){return z[0]%1440}),o=onlyOf(x);if(!o.length)o=all.slice();var m=all[a[2]],k=o.indexOf(m);
    if(k>=0){if(o.length===1){toast('Use ✕ to take '+x.n.split(' ')[0]+' off IPOS.');return}o.splice(k,1)}else o.push(m);
    o=all.filter(function(v){return o.indexOf(v)>=0});if(o.length===all.length)delete x.only;else x.only=o.join(',');
    chg();render();toast(x.n.split(' ')[0]+': '+(x.only?blockTxt(su,p,x):'both hours')+' on IPOS.')}});
  q('[data-recy]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var a=ij(b.dataset.recy),p=su.pos[a[0]],x=p&&p.people[a[1]];if(!x)return;delete x.only;chg();render();toast(x.n.split(' ')[0]+' is on both hours.')}});
  q('[data-bubx]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var a=b.dataset.bubx.split('.').map(Number),p=su.pos[a[0]],x=p&&p.people[a[1]];if(!x)return;var r=ipRanges(su,p);
    if(rotBlocks(su,p,x).length>1){x.only=String(r[1-a[2]][0]%1440);toast(x.n.split(' ')[0]+' is on '+hm(r[1-a[2]][0])+'–'+hm(r[1-a[2]][1])+' only.')}else{p.people.splice(a[1],1);toast('Took '+x.n.split(' ')[0]+' off '+p.name+'.')}chg();render()}});
  q('[data-hrs]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.hrs),p=su.pos[a[0]],x=p.people[a[1]];if(!x)return;var r=ipRanges(su,p);if(r.length!==2)return;
    var hs=halfSide(su,p,x);if(hs<0)x.only=String(r[1][0]%1440);else if(hs===1)x.only=String(r[0][0]%1440);else delete x.only;
    chg();render();toast(x.n.split(' ')[0]+': '+(x.only?blockTxt(su,p,x):'both hours')+'.')}});
  q('[data-only]').forEach(function(b){b.onclick=function(){var a=b.dataset.only.split('.').map(Number),p=su.pos[a[0]],x=p.people[a[1]];if(!x)return;
    var all=ipRanges(su,p).map(function(z){return z[0]%1440}),o=onlyOf(x);if(!o.length)o=all.slice();var k=o.indexOf(a[2]);
    if(k>=0){if(o.length===1){toast(x.n.split(' ')[0]+' must work at least one hour here.');return}o.splice(k,1)}else o.push(a[2]);
    o=all.filter(function(m){return o.indexOf(m)>=0});if(o.length===all.length)delete x.only;else x.only=o.join(',');
    chg();render();toast(x.n.split(' ')[0]+': '+blockTxt(su,p,x)+'.')}});
  q('[data-bzt]').forEach(function(b){b.onclick=function(){var t='bz'+b.dataset.bzt;S.ot[t]=!S.ot[t];render()}});
  q('[data-pedit]').forEach(function(b){b.onclick=function(){S.sheet={t:'pos',id:su.pos[+b.dataset.pedit].id};render()}});
  q('[data-ptog]').forEach(function(b){b.onclick=function(){var p=su.pos[+b.dataset.ptog];S.ot['p'+p.id]=!S.ot['p'+p.id];render()}});
  q('[data-xtog]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.xtog);S.ot['x'+su.pos[a[0]].id+'.'+a[1]]=1;render()}});
  q('[data-xcopy]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.xcopy),x=su.pos[a[0]].people[a[1]];cpSel(x.k,x.n)}});
  q('[data-xdel]').forEach(function(b){b.onclick=function(){var a=ij(b.dataset.xdel);su.pos[a[0]].people.splice(a[1],1);S.sel=null;chg();render()}});
  q('[data-xf]').forEach(function(b){b.onchange=function(){var a=ij(b.dataset.xf);su.pos[a[0]].people[a[1]].from=b.value;chg();render()}});
  q('[data-xt]').forEach(function(b){b.onchange=function(){var a=ij(b.dataset.xt);su.pos[a[0]].people[a[1]].to=b.value;chg();render()}});
  q('[data-pf]').forEach(function(b){b.onchange=function(){su.pos[+b.dataset.pf].from=b.value;chg();render()}});
  q('[data-pt]').forEach(function(b){b.onchange=function(){su.pos[+b.dataset.pt].to=b.value;chg();render()}});
  q('[data-poscopy]').forEach(function(b){b.onclick=function(){var i=+b.dataset.poscopy,p=su.pos[i];if(p.name===FC&&fcCount(su)>=FCMAX){toast('Front counter: up to '+FCMAX+'.');return}
    su.pos.splice(i+1,0,{id:uid(),name:p.name,from:p.from,to:p.to,people:[]});chg();render();toast('Position copied. Set its time frame if it differs.')}});
  q('[data-posdel]').forEach(function(b){b.onclick=function(){var i=+b.dataset.posdel,p=su.pos[i];if(p.name===FC&&fcCount(su)<=1){toast('Front counter needs at least one.');return}
    if(p.people.length&&S.arm!=='pd'+p.id){S.arm='pd'+p.id;toast('People are placed here. Tap ✕ again to remove the position.');setTimeout(function(){if(S.arm==='pd'+p.id)S.arm=''},4000);return}
    S.arm='';su.pos.splice(i,1);S.sel=null;chg();render()}});
  var sad=$('se_add');if(sad)sad.onclick=function(){var n=$('se_addn').value.trim();if(!n)return;var p=person(n),nm=p?p.name:n,k=p?p.id:'n:'+NK(n);
    if(pool(su).some(function(x){return x.k===k})){toast(nm+' is already in the list.');return}su.add.push({k:k,n:nm});chg();render()};
  $('se_posadd').onclick=function(){var n=$('se_posn').value.trim().slice(0,40);if(!n)return;if(n.toLowerCase()===FC.toLowerCase()){n=FC;if(fcCount(su)>=FCMAX){toast('Front counter: up to '+FCMAX+'.');return}}
    su.pos.push({id:uid(),name:n,from:'',to:'',people:[]});chg();render()};
  $('se_notes').onchange=function(){su.notes=this.value.slice(0,1000);chg()};
  box.querySelectorAll('[data-gt]').forEach(function(b){b.onclick=function(){var a=b.dataset.gt.split('|');su.goal=su.goal||{};var g=su.goal[a[0]]||{v:''};g.t=a[1];su.goal[a[0]]=g;chg();render()}});
  box.querySelectorAll('[data-gv]').forEach(function(i){i.oninput=function(){var k=i.dataset.gv;su.goal=su.goal||{};var g=su.goal[k]||{t:'cars'};g.t=g.t||'cars';g.v=i.value.replace(/[^\d.]/g,'').slice(0,9);su.goal[k]=g;S.dirty=true;saveDraft()};i.onchange=function(){chg();render()}});
  if($('se_text'))$('se_text').onclick=function(){var t=asText(su);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('Copied. Paste it in GroupMe.')},function(){window.prompt('Copy this text:',t)})};
  if($('se_tpl'))$('se_tpl').onclick=function(){var b=this,old=tpls(su.side).map(function(t){return t.name}),nm=window.prompt('Template name (for example: Weekday lunch). Using an existing name replaces that template.'+(old.length?'\nYour '+su.side.toUpperCase()+' templates: '+old.join(', '):''),su.part||'');
    if(!nm||!nm.trim())return;b.disabled=true;
    call({op:'sutpl',tpl:{name:nm.trim(),side:su.side,part:su.part,from:su.from,to:su.to,notes:su.notes,pos:su.pos.map(function(p){return{name:p.name,from:p.from,to:p.to,req:isReq(p),opt:!!p.opt}})}}).then(function(){b.disabled=false;toast('Template “'+nm.trim()+'” saved.')},function(e){b.disabled=false;toast(e.message)})};
  var doSave=function(b,pub){if(problems(su).e.length)return;if((pub||isPub(su))&&su.date>=today()&&goalBlock(su))return;var lbl=b.textContent;b.disabled=true;b.textContent=pub?'Publishing…':'Saving…';var q=JSON.parse(JSON.stringify(su));q.gv=1;if(pub)q.pub=true;else delete q.pub;
    call({op:'setup',setup:q}).then(function(r){dropDraft(su);S.dirty=false;S.date=su.date;S.sel=null;S.sheet=null;openSu(r.id);toast(r.pub?(pub?'Published. The team can see it now.':'Saved. The team sees the change.'):'Draft saved. The team can’t see it until you publish.');window.scrollTo(0,0)},function(e){b.disabled=false;b.textContent=lbl;toast(e.message)})};
  $('se_save').onclick=function(){doSave(this,false)};var mo=$('se_more');if(mo)mo.onclick=function(){S.ftMore=!S.ftMore;render()};
  var sw=$('se_sw');if(sw)sw.onchange=function(){var id=sw.value,cur=su.id||su._dk||'cur';if(id===cur)return;saveDraft();S.sheet=null;S.sel=null;S.ftMore=false;if(id.indexOf('tpl:')===0){var tp=tpls().filter(function(t){return'tpl:'+t.id===id})[0];if(!tp)return;S.cur=fromTpl(tp,su.date,tp.from,tp.to);if(tp.side==='boh'&&!S.cur.part)S.cur.part=su.part||'Breakfast';if(shOk(tp)&&shUser()){var c2=S.cur;S.cur=null;return shAsk(c2)}diningSlot(S.cur);S.view='edit';S.mode='edit';S.dirty=true;render();saveDraft();window.scrollTo(0,0);toast('Started the '+rng(tp.from,tp.to)+' setup.');return}var dr=draftFor(id);if(dr)return resumeDraft(dr);S.dirty=false;openSu(id)};var sp=$('se_pub');if(sp)sp.onclick=function(){doSave(this,true)}}
function isPub(su){return!!(su&&su.id&&su.pub!==false)}
/* ---- Team Members: the setups they are on (view only) ---- */
var MY={at:0,list:null,err:'',busy:false};
function suMine(box){var h='<div class="trhead"><h2 style="margin:0">My setups</h2><p class="small" style="margin:2px 0 0">Where you are placed, and the rest of the setup. Tap Refresh for changes.</p></div>';
  if(MY.err)h+='<div class="card trerr">'+H(MY.err)+'</div>';
  if(!MY.list)h+='<div class="card"><p class="small">'+(MY.busy?'Loading…':'')+'</p></div>';
  else if(!MY.list.length)h+='<div class="card"><p style="margin:0">You are not on a setup yet. Check back closer to your shift.</p></div>';
  else MY.list.forEach(function(su){var me=[];su.pos.forEach(function(p){p.people.forEach(function(x){if(x.me)me.push(p.name+(x.from&&x.to?' ('+rng(x.from,x.to)+')':p.from&&p.to?' ('+rng(p.from,p.to)+')':''))})});
    h+='<div class="card"><h3 style="margin:0 0 2px">'+H(dlabel(su.date))+' · '+(su.side==='foh'?'Front of house':'Back of house')+(su.part?' · '+H(su.part):'')+'</h3><p class="small" style="margin:0 0 10px">'+H(rng(su.from,su.to))+'</p>'+
      '<div class="card mine" style="margin:0 0 10px;padding:10px 14px">You: <b>'+H(me.join(', '))+'</b>'+((su.brk||[]).length?'<br>'+IC('cup')+' Break: <b>'+su.brk.map(function(x){return(x.at?tl(x.at):'time not set yet')+' ('+x.min+' min)'+(x.st==='done'?' ✓':x.st==='on'?' · on break':'')}).join(', ')+'</b>':'')+'</div><div class="supos">'+
      su.pos.filter(function(p){return p.people.length}).map(function(p){var isMe=p.people.some(function(x){return x.me});
        return'<div class="card sucard'+(isMe?' mine':'')+'" style="padding:10px 14px!important"><div class="suhead"><b>'+H(p.name)+'</b>'+(p.from&&p.to?'<span class="small">'+H(rng(p.from,p.to))+'</span>':'')+'</div>'+
        p.people.map(function(x){return'<div class="small" style="font-size:15px;margin-top:4px">'+(x.me?'<b>'+H(x.n)+' (you)</b>':H(x.n))+(x.from&&x.to?' · '+H(rng(x.from,x.to)):'')+'</div>'}).join('')+'</div>'}).join('')+'</div>'+
      (su.notes?'<p class="small" style="margin:10px 0 0"><b>Notes:</b> '+H(su.notes)+'</p>':'')+'</div>'});
  h+='<div class="actions" style="margin:4px"><button id="my_ref">Refresh</button></div>';
  box.innerHTML=h;$('my_ref').onclick=function(){MY.at=0;loadMine(box)};
  if(!MY.list||Date.now()-MY.at>60000)loadMine(box)}
function loadMine(box){if(MY.busy)return;MY.busy=true;MY.err='';
  authCall({op:'mysetups',tok:L.tok}).then(function(r){MY.busy=false;if(r&&r.error==='signed_out'){authCheck(r);return}if(!r||!r.ok){MY.err='Could not load setups. Try again.';}else{MY.list=r.setups||[];MY.at=Date.now()}if(!$("v_su").hidden)suMine(box)},
    function(){MY.busy=false;MY.err='Couldn’t reach the server. Check your signal.';if(!$("v_su").hidden)suMine(box)})}

/* cold load straight to #setups: app.js ran go('setups') before this file loaded */
if(typeof view!=='undefined'&&view==='setups')suShow();
})();
