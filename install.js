/* ===== "Put the portal on your home screen" guide (sign-in screen) =====
   A simulated screen recording: an animated phone that taps through the steps.
   iPhone / iPad (Safari, iOS 26+): ⋯ → Share → Add to Home Screen → Open as Web App on → Add.
   Android (Chrome): ⋮ → Add to Home screen (newer Chrome: "Install and create shortcut") → Install. */
(function(){
function $(id){return document.getElementById(id)}
var CSS=`
#ig{position:fixed;inset:0;z-index:9999;background:rgba(20,12,10,.72);display:flex;align-items:center;justify-content:center;padding:12px;font-family:-apple-system,system-ui,Segoe UI,Roboto,sans-serif}
#ig .igbox{background:#fff;color:#1b1310;border-radius:22px;width:100%;max-width:380px;max-height:100%;overflow:auto;padding:14px 14px 16px;box-shadow:0 20px 60px rgba(0,0,0,.4)}
#ig .ighead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
#ig .ighead b{font-size:17px}
#ig .igx{border:0;background:#f1ebe6;border-radius:99px;width:34px;height:34px;font-size:18px;cursor:pointer}
#ig .igtabs{display:flex;background:#f1ebe6;border-radius:12px;padding:3px;margin-bottom:10px}
#ig .igtabs button{flex:1;border:0;background:none;padding:8px 4px;border-radius:9px;font-weight:700;font-size:14px;color:#6b5a52;cursor:pointer}
#ig .igtabs button.on{background:#fff;color:#c8102e;box-shadow:0 1px 3px rgba(0,0,0,.12)}
#ig .igstage{display:flex;justify-content:center}
#ig .ph{position:relative;width:240px;height:500px;border-radius:38px;background:#111;padding:9px;box-shadow:0 8px 24px rgba(0,0,0,.25)}
#ig .scr{position:relative;width:100%;height:100%;border-radius:30px;overflow:hidden;background:#faf6f1}
#ig .L{position:absolute;opacity:0;pointer-events:none;transition:opacity .35s,transform .45s cubic-bezier(.2,.8,.2,1)}
#ig .L.on{opacity:1}
#ig .sb{position:absolute;top:0;left:0;right:0;height:22px;font-size:10px;font-weight:700;display:flex;justify-content:space-between;align-items:center;padding:0 18px;z-index:5;color:#111}
#ig .isl{position:absolute;top:6px;left:50%;transform:translateX(-50%);width:62px;height:16px;border-radius:12px;background:#111;z-index:6}
#ig .pg{left:0;right:0;top:22px;bottom:0;opacity:1}
#ig .pg .hd{margin:6px 8px 0;height:92px;border-radius:14px;background:linear-gradient(135deg,#e0193a,#b20f2b);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:15px;font-weight:700;text-align:center;line-height:1.15}
#ig .pg .hd small{font:600 7px system-ui;letter-spacing:.15em;opacity:.85;margin-bottom:4px}
#ig .pg .cd{margin:10px 8px;background:#fff;border-radius:12px;padding:10px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
#ig .pg .cd b{font-size:9px;color:#c8102e;letter-spacing:.12em}
#ig .pg .in{margin-top:7px;height:24px;border:1.5px solid #e6d9cf;border-radius:7px;font-size:8px;color:#9a8b82;display:flex;align-items:center;padding:0 7px}
#ig .pg .bt{margin-top:8px;width:62px;height:22px;border-radius:99px;background:#c8102e;color:#fff;font-size:8px;font-weight:700;display:flex;align-items:center;justify-content:center}
#ig .pg .ln{height:7px;border-radius:4px;background:#eee5de;margin:8px 8px 0}
#ig .ibar{left:8px;right:8px;bottom:12px;height:40px;border-radius:22px;background:rgba(255,255,255,.92);box-shadow:0 2px 10px rgba(0,0,0,.18);display:flex;align-items:center;padding:0 6px 0 12px;gap:6px;font-size:9.5px;color:#222}
#ig .ibar .u{flex:1;text-align:center}
#ig .ibar .dots{width:30px;height:30px;border-radius:99px;background:#efefef;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:900;letter-spacing:-1px}
#ig .menu{background:rgba(250,250,250,.97);border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.25);font-size:10px;overflow:hidden;transform:scale(.85);transform-origin:bottom right}
#ig .menu.on{transform:scale(1)}
#ig .menu div{padding:9px 12px;border-bottom:1px solid #e9e9e9;display:flex;justify-content:space-between}
#ig .menu div:last-child{border:0}
#ig .menu .hi{background:#e9eefc;font-weight:700}
#ig .imenu{right:10px;bottom:58px;width:150px}
#ig .sheet{left:0;right:0;bottom:0;height:370px;background:#f2f2f7;border-radius:18px 18px 0 0;transform:translateY(100%);box-shadow:0 -4px 20px rgba(0,0,0,.2);padding:12px 10px;font-size:10px}
#ig .sheet.on{transform:none}
#ig .sheet .tt{display:flex;gap:8px;align-items:center;margin-bottom:10px}
#ig .sheet .tt img,#ig .ad img{width:34px;height:34px;border-radius:8px}
#ig .sheet .apps{display:flex;gap:10px;margin:4px 0 12px}
#ig .sheet .apps i{width:34px;height:34px;border-radius:9px;display:block}
#ig .sheet .grp{background:#fff;border-radius:11px;overflow:hidden;margin-bottom:8px}
#ig .sheet .grp div{padding:9px 11px;border-bottom:1px solid #ececec}
#ig .sheet .grp div:last-child{border:0}
#ig .sheet .grp .hi{background:#e9eefc;font-weight:700}
#ig .ad{left:0;right:0;top:22px;bottom:0;background:#f2f2f7;transform:translateY(30px);font-size:10px;padding:0 10px}
#ig .ad.on{transform:none}
#ig .ad .nav{display:flex;justify-content:space-between;align-items:center;height:36px;font-size:10.5px}
#ig .ad .nav span{color:#0a64d8}
#ig .ad .nav .add{font-weight:700}
#ig .ad .row{background:#fff;border-radius:11px;padding:10px;display:flex;gap:10px;align-items:center;margin-top:6px}
#ig .ad .tg{margin-left:auto;width:34px;height:20px;border-radius:99px;background:#34c759;position:relative}
#ig .ad .tg:after{content:'';position:absolute;right:2px;top:2px;width:16px;height:16px;border-radius:99px;background:#fff}
#ig .abar{left:0;right:0;top:22px;height:42px;background:#fff;border-bottom:1px solid #e5e5e5;display:flex;align-items:center;gap:6px;padding:0 6px 0 10px;font-size:9.5px;opacity:1}
#ig .abar .u{flex:1;background:#eef1f5;border-radius:99px;padding:6px 10px;color:#333}
#ig .abar .dots{width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900}
#ig .amenu{right:6px;top:28px;width:168px;transform-origin:top right;border-radius:6px}
#ig .amenu div{border:0;padding:9px 12px}
#ig .dlg{left:18px;right:18px;top:170px;background:#fff;border-radius:22px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.3);font-size:10px;transform:scale(.9)}
#ig .dlg.on{transform:none}
#ig .dlg h4{margin:0 0 10px;font-size:13px}
#ig .dlg .ap{display:flex;gap:9px;align-items:center}
#ig .dlg .ap img{width:34px;height:34px;border-radius:99px}
#ig .dlg .bb{display:flex;justify-content:flex-end;gap:18px;margin-top:16px;font-weight:700;color:#1a5fd0}
#ig .dlg .bb .ins{background:#1a5fd0;color:#fff;padding:7px 14px;border-radius:99px}
#ig .dim{inset:0;background:rgba(0,0,0,.32)}
#ig .home{inset:0;background:linear-gradient(160deg,#6c3bd0,#d8366a 60%,#f39a4b)}
#ig .home .grid{position:absolute;top:44px;left:16px;right:16px;display:grid;grid-template-columns:repeat(4,1fr);gap:16px 10px}
#ig .home .a{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:7.5px;color:#fff}
#ig .home .a i{width:40px;height:40px;border-radius:11px;background:rgba(255,255,255,.35);display:block}
#ig .home .a img{width:40px;height:40px;border-radius:11px;display:block}
#ig .home .new{transform:scale(0);transition:transform .5s cubic-bezier(.3,1.6,.5,1)}
#ig .home.on .new{transform:scale(1);transition-delay:.4s}
#ig .full{inset:0;background:#faf6f1}
#ig .full .pg{top:22px}
#ig .fg{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:99px;background:rgba(255,255,255,.55);border:2px solid rgba(40,40,40,.55);box-shadow:0 2px 8px rgba(0,0,0,.3);z-index:20;transition:left .7s cubic-bezier(.4,0,.2,1),top .7s cubic-bezier(.4,0,.2,1),opacity .3s,transform .15s;opacity:0;pointer-events:none}
#ig .fg.on{opacity:1}
#ig .fg.tap{transform:scale(.72);background:rgba(200,16,46,.45)}
#ig .rip{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:99px;border:2px solid #c8102e;z-index:19;animation:igrip .6s ease-out forwards;pointer-events:none}
@keyframes igrip{from{transform:scale(.5);opacity:1}to{transform:scale(2.4);opacity:0}}
#ig .igcap{min-height:58px;margin:12px 4px 4px;font-size:15px;line-height:1.35;text-align:center}
#ig .igcap small{display:block;color:#8a7a72;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:3px}
#ig .igdots{display:flex;justify-content:center;gap:6px;margin:6px 0 10px}
#ig .igdots i{width:8px;height:8px;border-radius:99px;background:#e2d6ce;display:block}
#ig .igdots i.on{background:#c8102e;width:20px}
#ig .igctl{display:flex;justify-content:center;gap:8px}
#ig .igctl button{border:1.5px solid #e2d6ce;background:#fff;border-radius:99px;padding:8px 14px;font-weight:700;font-size:14px;cursor:pointer;color:#3a2a24}
#ig .ignote{font-size:12px;color:#7a6a62;text-align:center;margin:10px 4px 0;line-height:1.4}
.liinst{display:flex;align-items:center;gap:10px;margin:12px 0 0;padding:10px 12px;border-radius:12px;background:#fff4f5;border:1.5px solid #f3c6cf;color:#8a0f25;font-weight:700;font-size:14px;cursor:pointer;width:100%;text-align:left}
.liinst span{font-size:20px}
#ig.inl{position:static;inset:auto;z-index:auto;background:none;display:block;padding:14px 0 28px}
#ig.inl .igbox{margin:0 auto;box-shadow:0 2px 12px rgba(0,0,0,.08)}
#ig.inl .igx{display:none}
`;
var ICON='icons/icon-180.png';
function phone(os){
  var ios=os==='ios';
  var page='<div class="hd"><small>CHICK-FIL-A TIGERTOWN</small>Digital Operations<br>Portal</div><div class="cd"><b>SIGN IN</b><div class="in">Your clock-in number</div><div class="bt">Sign in</div></div><div class="ln" style="width:70%"></div><div class="ln" style="width:50%"></div>';
  var home='<div class="grid">'+Array(11).join('<div class="a"><i></i>&nbsp;</div>')+'<div class="a new"><img src="'+ICON+'" alt="">Portal</div></div>';
  var h='<div class="ph"><div class="scr"><div class="sb"><span>9:41</span><span>▮▮▮ '+IC('battery')+'</span></div>'+(ios?'<div class="isl"></div>':'')+
    '<div class="L pg on" data-l="pg"'+(ios?'':' style="top:64px"')+'>'+page+'</div>';
  if(ios){
    h+='<div class="L ibar on" data-l="bar"><span>‹</span><span class="u">'+IC('lock')+' cfa-tigertown.github.io</span><span class="dots">···</span></div>'+
      '<div class="L menu imenu" data-l="menu"><div class="hi">Share <span>⇪</span></div><div>Add to Bookmarks <span>'+IC('book')+'</span></div><div>Add to Favorites <span>☆</span></div><div>Find on Page <span>'+IC('zoom')+'</span></div></div>'+
      '<div class="L dim" data-l="dim"></div>'+
      '<div class="L sheet" data-l="sheet"><div class="tt"><img src="'+ICON+'" alt=""><div><b>Digital Operations Portal</b><br>cfa-tigertown.github.io</div></div>'+
        '<div class="apps"><i style="background:#34c759"></i><i style="background:#0a84ff"></i><i style="background:#ffcc00"></i><i style="background:#ff375f"></i><i style="background:#8e8e93"></i></div>'+
        '<div class="grp"><div>Copy</div><div>Add to Reading List</div><div>Add Bookmark</div><div class="hi">Add to Home Screen ⊞</div><div>Find on Page</div></div></div>'+
      '<div class="L ad" data-l="add"><div class="nav"><span>Cancel</span><b>Add to Home Screen</b><span class="add">Add</span></div>'+
        '<div class="row"><img src="'+ICON+'" alt=""><div><b>Portal</b><br><span style="color:#888">cfa-tigertown.github.io</span></div></div>'+
        '<div class="row"><span>Open as Web App</span><span class="tg"></span></div><p style="color:#777;margin:6px 4px">An icon will be added to your Home Screen.</p></div>';
  }else{
    h+='<div class="L abar on" data-l="bar"><span>⌂</span><span class="u">'+IC('lock')+' cfa-tigertown.github.io</span><span class="dots">⋮</span></div>'+
      '<div class="L menu amenu" data-l="menu"><div>New tab</div><div>History</div><div>Downloads</div><div>Bookmarks</div><div>Share…</div><div class="hi">Add to Home screen</div><div>Desktop site</div></div>'+
      '<div class="L dim" data-l="dim"></div>'+
      '<div class="L dlg" data-l="dlg"><h4>Install app</h4><div class="ap"><img src="'+ICON+'" alt=""><div><b>Digital Operations Portal</b><br><span style="color:#777">cfa-tigertown.github.io</span></div></div><div class="bb"><span>Cancel</span><span class="ins">Install</span></div></div>';
  }
  h+='<div class="L home" data-l="home">'+home+'</div><div class="L full" data-l="full"><div class="pg" style="position:absolute;left:0;right:0;bottom:0">'+page+'</div></div>'+
    '<div class="fg"></div></div></div>';
  return h}
/* Each step: what is on screen, the caption, and where the finger taps (screen px). */
var STEPS={
  ios:[
    {show:['pg','bar'],t:'Open this page in <b>Safari</b>. Tap <b>···</b> next to the address bar.',tap:[203,455]},
    {show:['pg','bar','menu'],t:'Tap <b>Share</b>.',tap:[110,312]},
    {show:['pg','dim','sheet'],t:'Scroll down and tap <b>Add to Home Screen</b>.',tap:[110,329]},
    {show:['add'],t:'Leave <b>Open as Web App</b> on. Tap <b>Add</b>.',tap:[204,40]},
    {show:['home'],t:'The <b>Portal</b> icon is on your Home Screen. Tap it.',tap:[137,204]},
    {show:['full'],t:'It opens like an app, with no address bar. Sign in once and it stays signed in.',tap:null}],
  android:[
    {show:['pg','bar'],t:'Open this page in <b>Chrome</b>. Tap <b>⋮</b> at the top right.',tap:[208,43]},
    {show:['pg','bar','menu'],t:'Tap <b>Add to Home screen</b>.<br><span style="font-size:13px;color:#7a6a62">Newer Chrome: <b>Install and create shortcut</b> or <b>Install app</b>.</span>',tap:[110,205]},
    {show:['pg','bar','dim','dlg'],t:'Tap <b>Install</b>.',tap:[172,288]},
    {show:['home'],t:'The <b>Portal</b> icon is on your home screen. Tap it.',tap:[137,204]},
    {show:['full'],t:'It opens like an app, with no address bar. Sign in once and it stays signed in.',tap:null}]};
var G={os:'ios',i:0,play:true,tm:[]};
function isAndroid(){return /Android/i.test(navigator.userAgent)}
function clear(){G.tm.forEach(clearTimeout);G.tm=[]}
function later(f,ms){G.tm.push(setTimeout(f,ms))}
function draw(){var box=$('igph');if(!box)return;if(!box.offsetParent){later(draw,1500);return}var st=STEPS[G.os][G.i],scr=box.querySelector('.scr');
  scr.querySelectorAll('.L').forEach(function(l){l.classList.toggle('on',st.show.indexOf(l.dataset.l)>=0)});
  $('igcap').innerHTML='<small>Step '+(G.i+1)+' of '+STEPS[G.os].length+'</small>'+st.t;
  $('igdots').innerHTML=STEPS[G.os].map(function(_,k){return'<i class="'+(k===G.i?'on':'')+'"></i>'}).join('');
  var fg=scr.querySelector('.fg');fg.classList.remove('tap');
  if(!st.tap){fg.classList.remove('on');if(G.play)later(function(){G.i=0;draw()},3600);return}
  if(!fg.classList.contains('on')){fg.style.left='120px';fg.style.top='300px'}
  later(function(){fg.classList.add('on');fg.style.left=st.tap[0]+'px';fg.style.top=st.tap[1]+'px'},500);
  if(!G.play)return;
  later(function(){fg.classList.add('tap');var r=document.createElement('div');r.className='rip';r.style.left=st.tap[0]+'px';r.style.top=st.tap[1]+'px';scr.appendChild(r);setTimeout(function(){r.remove()},700)},1700);
  later(function(){fg.classList.remove('tap')},1950);
  later(function(){G.i=(G.i+1)%STEPS[G.os].length;draw()},2500)}
function setOS(os){clear();G.os=os;G.i=0;$('igph').innerHTML=phone(os);
  document.querySelectorAll('#ig .igtabs button').forEach(function(b){b.classList.toggle('on',b.dataset.os===os)});
  $('ignote').innerHTML=os==='ios'?'Use <b>Safari</b>. On older iPhones the Share button (⇪) is in the bottom bar: tap it, then <b>Add to Home Screen</b>.':'Use <b>Chrome</b>. If you see an <b>Install</b> banner at the bottom, you can tap that instead.';
  setTimeout(draw,60)}
function open(card){if($('ig'))return;var d=document.createElement('div');d.id='ig';var inl=!!(card&&card.nodeType===1);if(inl)d.className='inl';
  d.innerHTML='<div class="igbox" role="dialog" aria-label="Put the portal on your device"><div class="ighead"><b>Put the portal on your device</b><button class="igx" aria-label="Close">✕</button></div>'+
    '<div class="igtabs"><button data-os="ios">iPhone / iPad</button><button data-os="android">Android</button></div>'+
    '<div class="igstage" id="igph"></div><div class="igcap" id="igcap"></div><div class="igdots" id="igdots"></div>'+
    '<div class="igctl"><button id="igprev" aria-label="Back">◀</button><button id="igplay">Pause</button><button id="ignext" aria-label="Next">▶</button></div><p class="ignote" id="ignote"></p></div>';
  if(inl)card.parentNode.insertBefore(d,card.nextSibling);else document.body.appendChild(d);G.play=true;
  if(!inl)d.addEventListener('click',function(e){if(e.target===d)close()});d.querySelector('.igx').onclick=close;
  d.querySelectorAll('.igtabs button').forEach(function(b){b.onclick=function(){setOS(b.dataset.os)}});
  $('igplay').onclick=function(){G.play=!G.play;this.textContent=G.play?'Pause':'Play';clear();draw()};
  $('igprev').onclick=function(){clear();G.i=(G.i-1+STEPS[G.os].length)%STEPS[G.os].length;draw()};
  $('ignext').onclick=function(){clear();G.i=(G.i+1)%STEPS[G.os].length;draw()};
  setOS(isAndroid()?'android':'ios')}
function close(){clear();var d=$('ig');if(d)d.remove()}
window.installGuide=function(){open()};
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
/* the button on the sign-in card (hidden when already running as the installed app) */
function addBtn(){var card=document.querySelector('#v_login .logincard');if(!card||$('ig'))return;
  var inApp=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  open(card);var h=document.querySelector('#ig .ighead b');if(h)h.textContent=inApp?'How to add this app to a device':'Put the portal on your device like an app'}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn();
})();
