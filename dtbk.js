/* ===== Drive-thru backups in Reports > Drive-thru backups =====
   Source: Solink "Window dwell time over 60 sec" texts to the store RingCentral line, Nov 13 - Dec 31, 2026.
   Only summary counts live here (no texts, no phone numbers, no staff data).
   Open hours = Mon-Sat 6a-10p. Thanksgiving and Christmas left out. A text with more than one alert counts once.
   Green boxes in the heat map: binomial test vs the normal hour rate (p0), 5% false-discovery rate (Benjamini-Hochberg). */
(function(){
var D={"p0":0.245,"nd":{"Mon":7,"Tue":7,"Wed":7,"Thu":6,"Fri":6,"Sat":7},
"grid":{"Mon":[[0,0],[0,0],[0,0],[3,0],[2,0],[5,0],[7,1],[5,0],[2,0],[0,0],[0,0],[3,0],[1,0],[1,0],[0,0],[0,0]],"Tue":[[0,0],[2,0],[0,0],[2,0],[1,0],[4,0],[6,1],[3,0],[2,0],[0,0],[1,0],[0,0],[0,0],[1,0],[0,0],[0,0]],"Wed":[[1,0],[0,0],[0,0],[2,0],[2,0],[6,1],[6,1],[4,0],[3,0],[1,0],[2,0],[3,0],[2,0],[0,0],[0,0],[0,0]],"Thu":[[0,0],[0,0],[0,0],[0,0],[2,0],[2,0],[5,0],[3,0],[0,0],[0,0],[0,0],[3,0],[3,0],[1,0],[0,0],[0,0]],"Fri":[[1,0],[2,0],[1,0],[3,0],[2,0],[3,0],[3,0],[1,0],[0,0],[0,0],[2,0],[5,0],[3,0],[0,0],[0,0],[0,0]],"Sat":[[0,0],[0,0],[3,0],[6,1],[4,0],[2,0],[3,0],[1,0],[2,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[2,0]]},
"hh":[2,0,1,3,1,4,6,20,19,5,14,27,49,25,18,15,7,7,1,1,5,1,9,21,10,9,4,1,1,0,1,1],
"wk":[["2026-11-09",14,2],["2026-11-16",64,6],["2026-11-23",59,5],["2026-11-30",44,6],["2026-12-07",23,6],["2026-12-14",17,6],["2026-12-21",37,5],["2026-12-28",30,4]],
"top":[["2026-11-21","Sat",32],["2026-11-25","Wed",29],["2026-12-05","Sat",15],["2026-11-23","Mon",14],["2026-11-20","Fri",13]],
"total":288,"days":40,"out":15};
var W=['Mon','Tue','Wed','Thu','Fri','Sat'];
function hr(h){return(h%12||12)+(h<12?'a':'p')}
function hhl(i){var h=6+Math.floor(i/2),m=i%2?'30':'00';return(h%12||12)+':'+m+(h<12?'a':'p')}
function md(s){var t=new Date(s+'T12:00:00');return t.toLocaleDateString('en-US',{month:'short',day:'numeric'})}
function lv(){return window.LV?LV():0}
function bars(vals,labs,tip,every,hi){var mx=Math.max.apply(null,vals)||1;
  return'<div class="dtbars" style="grid-template-columns:repeat('+vals.length+',1fr)">'+vals.map(function(v,i){
    return'<div class="dtb'+(hi&&hi(i)?' hi':'')+'" title="'+esc(tip(i,v))+'"><i style="height:'+Math.round(v/mx*100)+'%"></i><span>'+(i%every?'':esc(labs[i]))+'</span></div>'}).join('')+'</div>'}
function render(){var box=$('dtbrep');if(!box)return;var h='';
  h+='<p class="dtwhat">A <b>drive-off alert</b> is a text from the camera system. It comes when the line of cars reaches out to TigerTown Parkway and our entrance has not been clear for more than a minute. '+
     'This matters. A long line that blocks the entrance is the number one thing that makes guests go somewhere else, because it blocks <b>every</b> way to buy from us. It also helps show how well we handle our volume.</p><p class="dtwhat"><b>An alert does not always mean we did something wrong.</b> We can do everything right and still get an alert, because some times we are simply very, very busy. Look for patterns over many days, not one alert.</p>';
  h+='<p class="dtwhat"><b>What to look for:</b> dark boxes and tall bars are the times the line backs up most. Green outline = it happens on almost every one of those days, more than chance (statistically significant).</p>';
  var lunch=0;D.hh.forEach(function(v,i){if(i>=10&&i<16)lunch+=v});
  h+='<div class="cemgrid">'+
    '<div class="cemt"><b>Alerts in open hours</b><div class="v">'+D.total+'</div><small>'+D.days+' open days, Nov 13 – Dec 31</small></div>'+
    '<div class="cemt"><b>Per open day</b><div class="v">'+(D.total/D.days).toFixed(1)+'</div><small>Average</small></div>'+
    '<div class="cemt"><b>11a – 2p</b><div class="v">'+Math.round(lunch/D.total*100)+'%</div><small>3 of our 16 hours</small></div>'+
    '<div class="cemt"><b>Worst half hour</b><div class="v">12:00</div><small>'+D.hh[12]+' alerts at 12:00 – 12:30p</small></div></div>';
  h+='<h4 class="repgrp">How often each hour backs up</h4><p class="small" style="margin:0 0 6px">Each box: how many of those days had at least one alert in that hour (for example 7/7 = every Monday).</p>';
  h+='<div class="dtheatw"><table class="dtheat"><thead><tr><th></th>';for(var x=6;x<22;x++)h+='<th>'+hr(x)+'</th>';h+='</tr></thead><tbody>';
  W.forEach(function(w){var n=D.nd[w];h+='<tr><th>'+w+'</th>';D.grid[w].forEach(function(c,i){var p=c[0]/n;
    h+='<td class="'+(c[1]?'sig':'')+'" style="--p:'+Math.round(p*100)+'%" title="'+w+' '+hr(6+i)+': '+c[0]+' of '+n+' days'+(c[1]?' (significant)':'')+'">'+(c[0]?c[0]+'/'+n:'')+'</td>'});h+='</tr>'});
  h+='</tbody></table></div>';
  h+='<div class="dtkey"><span><i style="--p:0%"></i>never</span><span><i style="--p:50%"></i>half the days</span><span><i style="--p:100%"></i>every day</span><span><i class="sig" style="--p:100%"></i>significant</span></div>';
  h+='<h4 class="repgrp">Alerts by half hour (all days)</h4><p class="small" style="margin:0 0 6px">Lunch (11:30a – 1:30p) is the big peak. Smaller peaks at 9:30 – 10:30a and 5:30 – 6p.</p>';
  h+=bars(D.hh,D.hh.map(function(v,i){return hr(6+i/2)}),function(i,v){return hhl(i)+': '+v+' alerts'},4,function(i){return i>=11&&i<=14});
  h+='<h4 class="repgrp">Alerts per open day, by week</h4><p class="small" style="margin:0 0 6px">Weeks start on Monday. Late November was the worst. Mid-December was the best.</p>';
  h+=bars(D.wk.map(function(x){return x[1]/x[2]}),D.wk.map(function(x){return md(x[0])}),function(i,v){return'Week of '+md(D.wk[i][0])+': '+v.toFixed(1)+' a day ('+D.wk[i][1]+' alerts, '+D.wk[i][2]+' days)'},1);
  h+='<h4 class="repgrp">Busiest days</h4><p class="small" style="margin:0 0 6px">Two days were far worse than the rest. Day of the week by itself does not matter much (not significant).</p>';
  h+='<table class="dttop"><thead><tr><th>Date</th><th>Day</th><th class="num">Alerts</th></tr></thead><tbody>'+D.top.map(function(t){return'<tr><td>'+md(t[0])+'</td><td>'+t[1]+'</td><td class="num"><b>'+t[2]+'</b></td></tr>'}).join('')+'</tbody></table>';
  h+='<details class="dtnote"><summary>How this was counted</summary><p class="small">From the store RingCentral text log. Open hours are Mon – Sat, 6a – 10p. Thanksgiving and Christmas are left out ('+D.out+' alerts outside open hours were dropped). A text that holds more than one alert counts as one. The log starts Nov 13. "Significant" = a binomial test against the normal rate (an alert in '+Math.round(D.p0*100)+'% of open hours), with a 5% false-discovery rate. This is a snapshot: it does not update by itself.</p></details>';
  box.innerHTML=h}
window.dtbShow=function(){if(lv()<2)return;render()};
})();
