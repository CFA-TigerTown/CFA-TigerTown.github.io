/* ===== Resources: what the store offers the team (Dec 30 2026) =====
   Everyone signed in can open it (not the setup iPads). RightNow Media @ Work invite and the
   Ability Assist (EAP) flyer, both shown right on the page.
   To add one later: put the picture next to this file and add a card in rsShow. */
(function(){
var JOIN='https://app.rightnowmedia.org/join/CFATigertown',SITE='https://www.guidanceresources.com',
    BEN='https://mygearedup.com/wp-login.php?redirect_to=https%3A%2F%2Fmygearedup.com%2Flogin%2F';
var CSS='#v_rs .card{overflow:hidden}#v_rs h3{margin:0 0 6px}#v_rs p{margin:0 0 12px}#v_rs .rsimg{display:block;width:calc(100% + 28px);max-width:none;height:auto;margin:14px -14px 0}'+
  '#v_rs .rsgo{display:flex;flex-wrap:wrap;gap:8px}#v_rs .rsgo a,#v_rs .rsgo button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 16px;border-radius:12px;border:1px solid var(--edge);background:var(--card);color:var(--text);font:inherit;font-weight:700;text-decoration:none;cursor:pointer}'+
  '#v_rs .rsgo .rsp{background:var(--accent);border-color:var(--accent);color:#fff}#v_rs .rsgo a:focus-visible,#v_rs .rsgo button:focus-visible,#v_rs .rslink:focus-visible{outline:3px solid var(--text);outline-offset:2px}'+
  '#v_rs .rslink{display:block}#v_rs ul,#v_rs ol{margin:0 0 12px;padding-left:20px;line-height:1.5}#v_rs li{margin:0 0 4px}'+
  '@media(min-width:760px){#v_rs .rsimg{width:100%;max-width:640px;margin:14px auto 0}}';
function copy(){(navigator.clipboard?navigator.clipboard.writeText(JOIN):Promise.reject()).then(function(){toast('Link copied.')},function(){window.prompt('Copy this link:',JOIN)})}
window.rsShow=function(){var box=$('v_rs');if(!box||box.dataset.done)return;box.dataset.done=1;
  if(!$('rscss')){var st=document.createElement('style');st.id='rscss';st.textContent=CSS;document.head.appendChild(st)}
  box.innerHTML='<div class="card" id="rs_eap"><h3>Ability Assist: counseling and support</h3><p>Talk to a professional when life gets hard. Every team member can use it, and so can your dependents. Offered through The Hartford.</p>'+
      '<div class="rsgo"><a class="rsp" href="tel:+18009643577">Call 800-964-3577</a><a href="'+SITE+'" target="_blank" rel="noopener">Open the website</a></div>'+
      '<p style="margin:14px 0 4px"><b>What it can help with</b></p><ul><li><b>Emotional and work-life:</b> stress, relationships, grief. Up to three face-to-face counseling sessions per occurrence per year.</li><li><b>Money:</b> budgets, debt, taxes, saving for college, by phone.</li><li><b>Legal:</b> talk to an attorney by phone.</li><li><b>Health care:</b> help with bills, claims and what is covered.</li></ul>'+
      '<p style="margin:0 0 4px"><b>First time on the website?</b></p><ol><li>Tap <b>Register</b>.</li><li>Organization Web ID: <b>HLF902</b></li><li>Company Name, at the bottom of the personalization page: <b>ABILI</b></li><li>Select <b>Ability Assist program</b>, then make your own user name and password.</li></ol>'+
      '<p class="small" style="margin:0">In an emergency, call 911. For a mental health crisis, call or text 988 any time.</p>'+
      '<img class="rsimg" src="res-eap-1.webp" width="1488" height="1925" loading="lazy" alt="Ability Assist flyer, page 1: how to call, how to use the website and first-time registration. The same details are written above.">'+
      '<img class="rsimg" src="res-eap-2.webp" width="1488" height="1925" loading="lazy" alt="Ability Assist flyer, page 2: emotional or work-life counseling, financial information, legal support and health care navigation, with The Hartford terms."></div>'+
    '<div class="card" id="rs_rnm"><h3>RightNow Media @ Work</h3><p>A free video library for the team, with help for work and for home.</p>'+
      '<div class="rsgo"><a class="rsp" href="'+JOIN+'" target="_blank" rel="noopener">Join RightNow Media</a><button type="button" id="rs_copy">Copy link</button></div>'+
      '<a class="rslink" href="'+JOIN+'" target="_blank" rel="noopener"><img class="rsimg" src="res-rightnow.webp" width="1620" height="2460" alt="RightNow Media @ Work: your free video library for work and home. More than 25,000 videos on leadership, communication, handling conflict, guest service, marriage, parenting, money and mental health, plus shows for kids. Faith-based and optional. Join free at app.rightnowmedia.org/join/CFATigertown."></a></div>'+
    '<div class="card" id="rs_ben"><h3>Your benefits</h3><p>Use My Gear’d Up to view and manage your benefits. First time there? Tap <b>Claim your account</b>.</p>'+
      '<div class="rsgo"><a class="rsp" href="'+BEN+'" target="_blank" rel="noopener">View and manage benefits</a></div></div>';
  $('rs_copy').onclick=copy};
/* the app may open straight on #resources before this file loaded */
if($('v_rs')&&!$('v_rs').hidden)window.rsShow();
})();
