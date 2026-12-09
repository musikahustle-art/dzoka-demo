/* Dzoka Trip Planner (lazy-loaded). Example data only. No libraries, no map tiles. */
(function(){
"use strict";
var D=window.DZ,DEST=D.DEST,STAYS=D.STAYS.filter(function(s){return /^ZTA-DEMO-/.test(s.reg)}),ACTS=D.ACTS,EXPS=D.EXPERIENCES;
/* Zimbabwe outline: lon,lat pairs (Natural Earth 50m, public domain) */
var OUT=[31.29,-22.40,31.20,-22.34,31.07,-22.31,30.92,-22.29,30.71,-22.30,30.46,-22.33,30.19,-22.29,29.90,-22.18,29.66,-22.15,29.38,-22.19,29.32,-22.16,29.24,-22.08,29.11,-22.07,29.07,-22.05,29.04,-22.02,29.02,-21.98,29.02,-21.94,29.04,-21.81,29.03,-21.80,28.99,-21.78,28.92,-21.77,28.75,-21.71,28.53,-21.65,28.18,-21.59,28.05,-21.57,28.01,-21.55,27.97,-21.51,27.91,-21.36,27.84,-21.26,27.69,-21.11,27.67,-21.06,27.68,-20.94,27.69,-20.85,27.70,-20.77,27.70,-20.69,27.69,-20.59,27.70,-20.53,27.68,-20.50,27.62,-20.48,27.47,-20.47,27.28,-20.48,27.27,-20.38,27.26,-20.23,27.22,-20.15,27.18,-20.10,27.09,-20.05,26.92,-19.99,26.68,-19.89,26.47,-19.75,26.24,-19.57,26.17,-19.54,26.08,-19.37,25.95,-19.08,25.96,-18.99,25.94,-18.94,25.81,-18.80,25.78,-18.72,25.76,-18.65,25.56,-18.44,25.49,-18.35,25.44,-18.23,25.38,-18.14,25.34,-18.10,25.28,-18.04,25.24,-17.97,25.22,-17.92,25.24,-17.84,25.26,-17.79,25.45,-17.85,25.56,-17.85,25.64,-17.82,25.74,-17.86,25.86,-17.95,26.00,-17.97,26.14,-17.91,26.33,-17.93,26.58,-18.02,26.78,-18.04,27.02,-17.96,27.24,-17.73,27.44,-17.51,27.64,-17.26,27.76,-17.06,27.93,-16.90,28.16,-16.77,28.40,-16.66,28.76,-16.53,28.83,-16.42,28.86,-16.31,28.86,-16.14,28.88,-16.04,28.91,-15.99,28.97,-15.95,29.05,-15.90,29.29,-15.78,29.49,-15.70,29.73,-15.64,29.99,-15.64,30.25,-15.64,30.40,-15.64,30.40,-15.80,30.41,-15.98,30.44,-16.00,30.63,-16.00,30.94,-16.01,31.24,-16.02,31.43,-16.15,31.49,-16.18,31.69,-16.21,31.94,-16.43,32.24,-16.45,32.45,-16.52,32.64,-16.59,32.74,-16.68,32.81,-16.70,32.90,-16.70,32.95,-16.71,32.94,-16.78,32.88,-16.88,32.88,-17.04,32.97,-17.25,32.98,-17.44,32.95,-17.77,32.96,-18.08,32.96,-18.20,32.98,-18.27,33.00,-18.31,32.99,-18.36,32.94,-18.49,32.90,-18.63,32.90,-18.69,32.88,-18.73,32.85,-18.76,32.72,-18.83,32.70,-18.87,32.70,-18.94,32.72,-19.00,32.77,-19.02,32.83,-19.06,32.85,-19.10,32.85,-19.15,32.83,-19.24,32.78,-19.39,32.83,-19.56,32.89,-19.67,32.97,-19.80,33.01,-19.87,33.00,-19.93,32.99,-19.98,32.87,-20.22,32.78,-20.36,32.67,-20.52,32.53,-20.61,32.49,-20.66,32.48,-20.71,32.48,-20.83,32.48,-20.95,32.35,-21.14,32.43,-21.30,32.41,-21.31,32.37,-21.33,32.19,-21.52,32.02,-21.70,31.89,-21.83,31.74,-21.98,31.57,-22.15,31.43,-22.30,31.29,-22.40];
/* real coordinates [lat,lon]; nx/ny = small pixel nudge so close pins do not sit on top of each other */
var LL={vicfalls:[-17.93,25.84],batoka:[-17.98,25.80,-14,10],greatzim:[-20.27,30.93],binga:[-17.62,27.33],kariba:[-16.52,28.76],nyanga:[-18.22,32.74],matobo:[-20.55,28.50,-6,10],chimanimani:[-19.80,32.87],hwange:[-18.70,26.90],gonarezhou:[-21.70,31.60],manapools:[-15.77,29.38],easthighlands:[-19.00,32.67],harare:[-17.83,31.05],bulawayo:[-20.15,28.58],banket:[-17.38,30.40]};
var LON0=25.1,LAT0=-15.5,S=52,K=Math.cos(19*Math.PI/180);
function px(lat,lon){return [(lon-LON0)*K*S,(LAT0-lat)*S]}
function pin(id){var l=LL[id],p=px(l[0],l[1]);return [p[0]+(l[2]||0),p[1]+(l[3]||0)]}
/* flights exist only on these routes: [hours, low US$, high US$, charter?] */
var FL={"harare|vicfalls":[1.5,150,260],"bulawayo|harare":[1,90,160],"bulawayo|vicfalls":[1,110,200],"harare|kariba":[0.75,300,480,1]};
function fkey(a,b){return a<b?a+"|"+b:b+"|"+a}
/* road km where the destination pages give them; other pairs use straight line x1.3 */
var ROAD={"harare|vicfalls":880,"bulawayo|harare":440,"bulawayo|vicfalls":440,"harare|kariba":365,"harare|nyanga":270,"greatzim|harare":290,"bulawayo|matobo":35,"banket|harare":90,"hwange|vicfalls":190,"harare|manapools":400,"easthighlands|harare":260,"chimanimani|easthighlands":150};
var ROAD_LO=0.05,ROAD_HI=0.14,ROAD_F=1.3,KMH=65,STAY_UP=1.2,ACT_UP=1.25;
/* experiences with no priced activity listing get an example price here */
var EXTRA={cuisine:12,bungee:160,heli:180,dance:25,fishing:60,canoe:110};
var voiceOn=false,voiceLoading=false;
function voiceSync(){var host=document.getElementById("voicehost");
 if(!host){if(window.DZVoice)window.DZVoice.unmount();return}
 if(!voiceOn){if(window.DZVoice)window.DZVoice.unmount();return}
 if(window.DZVoice){window.DZVoice.mount(host);return}
 if(voiceLoading)return;voiceLoading=true;var sc=document.createElement("script");sc.src="voice.js";
 sc.onload=function(){voiceLoading=false;var h=document.getElementById("voicehost");if(voiceOn&&h&&window.DZVoice)window.DZVoice.mount(h)};
 sc.onerror=function(){voiceLoading=false;host.textContent="The voice demo could not load."};document.head.appendChild(sc)}
var KEY="dzoka-plan",P={start:"harare",sel:[],manual:false,stops:{},q:"",peek:""};
function dest(id){for(var i=0;i<DEST.length;i++)if(DEST[i].id===id)return DEST[i]}
function short(id){return dest(id).name.replace(/:.*$/,"")}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function $(n){return "US$"+Math.round(n).toLocaleString("en-US")}
function range(a,b){a=Math.round(a);b=Math.round(b);return a===b?$(a):$(a)+" to "+$(b)}
function hrs(h){if(h<0.75)return "under 1 h";var r=Math.round(h*2)/2,w=Math.floor(r),f=r-w;return f?(w?w+" h 30 min":"30 min"):w+" h"}
function acts(id){var l=ACTS.filter(function(a){return a.dest===id}).map(function(a){return {k:"a"+a.id,name:a.name,price:a.price,dur:a.dur}});
 EXPS.forEach(function(e){if((e.dest===id||e.dest2===id)&&EXTRA[e.id]!==undefined)l.push({k:"x"+e.id,name:e.name,price:EXTRA[e.id],dur:"example price"})});return l}
function stays(id){return STAYS.filter(function(s){return s.dest===id})}
function km(a,b){var A=LL[a],B=LL[b],r=Math.PI/180,dl=(B[0]-A[0])*r,dn=(B[1]-A[1])*r,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(A[0]*r)*Math.cos(B[0]*r)*Math.sin(dn/2)*Math.sin(dn/2);return 6371*2*Math.asin(Math.sqrt(x))}
function nn(list,start){var rem=list.slice(),res=[],cur=start,i=rem.indexOf(start);if(i>=0){res.push(start);rem.splice(i,1)}
 while(rem.length){var b=0,bd=1e9;rem.forEach(function(id,j){var d=km(cur,id);if(d<bd){bd=d;b=j}});cur=rem.splice(b,1)[0];res.push(cur)}return res}
function leg(a,b){var rk=ROAD[fkey(a,b)]||Math.max(10,Math.round(km(a,b)*ROAD_F/5)*5),rh=rk/KMH,f=FL[fkey(a,b)];
 var o={from:a,to:b,km:rk,rh:rh,rlo:rk*ROAD_LO,rhi:rk*ROAD_HI};
 if(f){o.fl=f;o.lo=f[1];o.hi=f[2]}else{o.lo=o.rlo;o.hi=o.rhi}return o}
function legs(){var out=[],prev=P.start;P.sel.forEach(function(id,i){if(i===0&&id===P.start){prev=id;return}out.push(leg(prev,id));prev=id});return out}
function stop(id){var s=P.stops[id];if(!s)s=P.stops[id]={days:2,stay:0,acts:[]};return s}
function save(){try{localStorage.setItem(KEY,JSON.stringify({start:P.start,sel:P.sel,manual:P.manual,stops:P.stops}))}catch(e){}}
function load(){try{var j=JSON.parse(localStorage.getItem(KEY)||"null");if(!j)return;
 if(j.start==="harare"||j.start==="vicfalls")P.start=j.start;
 P.sel=(j.sel||[]).filter(function(id,i,a){return LL[id]&&dest(id)&&a.indexOf(id)===i});P.manual=!!j.manual;
 P.sel.forEach(function(id){var s=(j.stops||{})[id]||{},o=stop(id);o.days=Math.min(14,Math.max(1,+s.days||2));
  var st=stays(id).filter(function(x){return x.id===s.stay})[0];o.stay=st?st.id:0;
  var ok=acts(id).map(function(a){return a.k});o.acts=(s.acts||[]).filter(function(k){return ok.indexOf(k)>=0})})}catch(e){}}
function totals(){var days=0,sl=0,sh=0,al=0,ah=0,tl=0,th=0,rh=0,fh=0;
 P.sel.forEach(function(id){var s=stop(id);days+=s.days;
  var st=stays(id).filter(function(x){return x.id===s.stay})[0];if(st){sl+=st.price*s.days;sh+=st.price*s.days*STAY_UP}
  acts(id).forEach(function(a){if(s.acts.indexOf(a.k)>=0){al+=a.price;ah+=a.price*ACT_UP}})});
 legs().forEach(function(l){tl+=l.lo;th+=l.hi;if(l.fl)fh+=l.fl[0];else rh+=l.rh});
 return {days:days,sl:sl,sh:sh,al:al,ah:ah,tl:tl,th:th,lo:sl+al+tl,hi:sh+ah+th,roadH:rh,flyH:fh}}
function reflow(){if(!P.manual)P.sel=nn(P.sel,P.start)}
function toggle(id){var i=P.sel.indexOf(id);if(i>=0)P.sel.splice(i,1);else{P.sel.push(id);stop(id)}P.peek=id;reflow();save();return i<0}
function thumb(id,w,h){return '<img class="plth" src="thumb/'+id+'.webp" width="'+w+'" height="'+h+'" loading="lazy" alt="">'}
function link(id,inner,cls){return '<a href="#/d/'+id+'" data-from="plan"'+(cls?' class="'+cls+'"':"")+' data-k="open:'+id+':'+(cls||"n")+'">'+inner+'</a>'}
function match(d){var q=P.q.trim().toLowerCase();return !q||(d.name+" "+d.region+" "+d.tag+" "+d.id).toLowerCase().indexOf(q)>=0}
function mapHTML(){
 var pts=[],i;for(i=0;i<OUT.length;i+=2){var p=px(OUT[i+1],OUT[i]);pts.push(p[0].toFixed(1)+" "+p[1].toFixed(1))}
 var h='<svg id="zwmap" viewBox="-12 -12 424 388" role="group" aria-label="Map of Zimbabwe with destination pins. Tap a pin to add or remove it." focusable="false"><path class="zwland" d="M'+pts.join("L")+'Z"/>';
 var path=[],so=pin(P.start);path.push(so);P.sel.forEach(function(id){path.push(pin(id))});
 if(path.length>1)h+='<polyline class="zwroute" points="'+path.map(function(p){return p[0].toFixed(1)+","+p[1].toFixed(1)}).join(" ")+'"/>';
 if(P.sel.indexOf(P.start)<0)h+='<g class="zwstart" transform="translate('+so[0].toFixed(1)+' '+so[1].toFixed(1)+')"><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)"/><text y="-12" text-anchor="middle">Start</text></g>';
 DEST.forEach(function(d){if(!LL[d.id])return;var p=pin(d.id),on=P.sel.indexOf(d.id)>=0,m=match(d),n=P.sel.indexOf(d.id)+1,q=P.q.trim();
  h+='<g class="zwpin'+(on?" on":"")+(m?"":" dim")+'" transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')" data-pin="'+d.id+'" data-k="pin:'+d.id+'" role="button" tabindex="0" aria-pressed="'+on+'" aria-label="'+esc(d.name)+(on?", in your plan, stop "+n+". Tap to remove.":". Tap to add.")+'"><circle class="hit" r="15"/>';
  if(on)h+='<clipPath id="cp-'+d.id+'"><circle r="14"/></clipPath><circle class="ring" r="16"/><image href="thumb/'+d.id+'.webp" x="-14" y="-14" width="28" height="28" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp-'+d.id+')"/><circle class="num" cx="13" cy="-13" r="8"/><text class="numt" x="13" y="-9.5" text-anchor="middle">'+n+'</text>';
  else h+='<circle class="dot" r="6"/>';
  if(on||(q&&m))h+='<text class="lbl" y="'+(on?30:-12)+'" text-anchor="middle">'+esc(d.name.replace(/:.*$/,""))+'</text>';
  h+='</g>'});
 return h+'</svg>'}
function peekHTML(){var d=P.peek&&dest(P.peek);if(!d)return '<p class="note" id="plhint">Tap a pin to add or remove a place. Its photo and a link to the full page show here.</p>';
 var on=P.sel.indexOf(d.id)>=0;
 return '<div class="plpeek">'+link(d.id,thumb(d.id,72,48),"plthl")+'<span class="plname">'+link(d.id,'<b>'+esc(d.name)+'</b>')+'<br><small>'+esc(d.region)+'</small></span><button class="mini" type="button" data-add="'+d.id+'" data-k="peek:'+d.id+'" aria-pressed="'+on+'">'+(on?"Remove":"Add")+'</button></div>'}
function listHTML(){var l=DEST.filter(function(d){return LL[d.id]&&match(d)});
 if(!l.length)return '<p class="note" role="status">No destination matches "'+esc(P.q)+'".</p>';
 return '<ul class="pllist">'+l.map(function(d){var on=P.sel.indexOf(d.id)>=0,n=stays(d.id).length;
  return '<li class="plrow" data-row="'+d.id+'">'+link(d.id,thumb(d.id,72,48),"plthl")+'<span class="plname">'+link(d.id,'<b>'+esc(d.name)+'</b>')+'<br><small>'+esc(d.region)+' · '+(n?n+" stay"+(n>1?"s":"")+" listed":"none listed yet")+'</small></span><button class="mini" type="button" data-add="'+d.id+'" data-k="add:'+d.id+'" aria-pressed="'+on+'" aria-label="'+(on?"Remove ":"Add ")+esc(d.name)+(on?" from":" to")+' plan">'+(on?"Remove":"Add")+'</button></li>'}).join("")+'</ul>'}
function legHTML(l){var a=short(l.from),b=short(l.to),h;
 if(l.fl)h='<b>Flight</b>'+(l.fl[3]?' (charter)':'')+': about '+hrs(l.fl[0])+', '+range(l.fl[1],l.fl[2])+'.<br>By road instead: about '+l.km+' km, '+hrs(l.rh)+'.';
 else h='<b>Road, bus or self-drive</b>: about '+l.km+' km, '+hrs(l.rh)+', '+range(l.rlo,l.rhi)+'.';
 return '<div class="plleg"><span aria-hidden="true">&darr;</span> <span><b>'+esc(a)+'</b> to <b>'+esc(b)+'</b><br>'+h+' <em>Indicative, check before travel.</em></span></div>'}
function stopHTML(id,i){var d=dest(id),s=stop(id),st=stays(id),as=acts(id),n=P.sel.length,cur=st.filter(function(x){return x.id===s.stay})[0],sub=0,subh=0;
 if(cur){sub+=cur.price*s.days;subh+=cur.price*s.days*STAY_UP}as.forEach(function(a){if(s.acts.indexOf(a.k)>=0){sub+=a.price;subh+=a.price*ACT_UP}});
 var days='';for(var k=1;k<=14;k++)days+='<option value="'+k+'"'+(k===s.days?" selected":"")+'>'+k+(k===1?" day":" days")+'</option>';
 var stayHTML=st.length?'<label for="ps-'+id+'">Stay (ZTA-registered demo listings)</label><select id="ps-'+id+'" data-stay="'+id+'" data-k="stay:'+id+'"><option value="0">No stay chosen</option>'+st.map(function(x){return '<option value="'+x.id+'"'+(x.id===s.stay?" selected":"")+'>'+esc(x.name)+' · '+$(x.price)+'/night · '+esc(x.reg)+'</option>'}).join("")+'</select>':'<p class="note" style="margin:6px 0">Stay: none listed yet.</p>';
 var actHTML=as.length?'<fieldset class="placts"><legend>Activities</legend>'+as.map(function(a){return '<label class="check"><input type="checkbox" data-act="'+id+'" value="'+a.k+'" data-k="act:'+id+':'+a.k+'"'+(s.acts.indexOf(a.k)>=0?" checked":"")+'><span>'+esc(a.name)+'<br><span class="note">'+$(a.price)+' per person · '+esc(a.dur)+'</span></span></label>'}).join("")+'</fieldset>':'<p class="note" style="margin:6px 0">Activities: none listed yet.</p>';
 return '<li class="plstop panel" data-stop="'+id+'"><div class="plhead"><span class="plno" aria-hidden="true">'+(i+1)+'</span>'+link(id,thumb(id,72,48),"plthl")+'<span class="plname">'+link(id,'<b>'+esc(d.name)+'</b>')+(window.DZWx?window.DZWx.chip(id):"")+(window.DZVb?window.DZVb.badge(id):"")+'<br><small>Stop '+(i+1)+' of '+n+'</small></span></div>'+
  '<div class="plctl"><button class="mini" type="button" data-up="'+id+'" data-k="up:'+id+'"'+(i===0?" disabled":"")+' aria-label="Move '+esc(d.name)+' earlier">&uarr; Earlier</button><button class="mini" type="button" data-down="'+id+'" data-k="down:'+id+'"'+(i===n-1?" disabled":"")+' aria-label="Move '+esc(d.name)+' later">&darr; Later</button><button class="mini" type="button" data-rm="'+id+'" data-k="rm:'+id+'" aria-label="Remove '+esc(d.name)+'">Remove</button></div>'+
  '<label for="pd-'+id+'">Days here</label><select id="pd-'+id+'" data-days="'+id+'" data-k="days:'+id+'">'+days+'</select>'+stayHTML+actHTML+
  '<p class="plsub">Stop cost: <b>'+(sub?range(sub,subh):"nothing picked yet")+'</b></p></li>'}
var LEGS=[];
function itinHTML(){LEGS=legs();
 var so=dest(P.start).name,hasStart=P.sel[0]===P.start;
 var h='<div class="plstartsel" role="group" aria-label="Start the trip from"><span>Start from</span> <button type="button" class="chip" data-start="harare" aria-pressed="'+(P.start==="harare")+'">Harare</button><button type="button" class="chip" data-start="vicfalls" aria-pressed="'+(P.start==="vicfalls")+'">Victoria Falls</button></div>';
 if(!P.sel.length)return h+'<p class="note" id="plempty">No stops yet. Tap pins on the map or use Add in the list. The planner orders them from '+esc(so)+' by nearest next stop, and you can move them.</p>';
 var li=[];if(!hasStart)li.push('<li class="plorigin"><b>Start: '+esc(so)+'</b> (not a stop; add it to the map to stay here)</li>');
 /* legs array lines up with stops: when the start is stop 1 there is no leg before it */
 var off=hasStart?-1:0,out='';P.sel.forEach(function(id,i){var l=LEGS[i+off];out+=(l?'<li class="plconn">'+legHTML(l)+'</li>':'')+stopHTML(id,i)});
 return h+'<ol class="plstops" id="plstops">'+li.join("")+out+'</ol>'+
  '<div class="plctl" style="margin-top:8px">'+(P.manual?'<button class="mini" type="button" id="plopt" data-k="opt">Re-order by nearest next stop</button>':'<span class="note" id="plauto">Ordered by nearest next stop from '+esc(so)+'. Use the arrows to change it.</span>')+'<button class="mini" type="button" id="plclear" data-k="clear">Clear plan</button></div>'}
function totHTML(){var t=totals();
 if(!P.sel.length)return '';
 return '<section class="panel dark" id="pltotals" aria-live="polite"><h2>Trip totals</h2><p class="pltd"><b id="pldays">'+t.days+' day'+(t.days===1?"":"s")+'</b> across '+P.sel.length+' stop'+(P.sel.length===1?"":"s")+(t.roadH||t.flyH?' · travel about '+(t.roadH?hrs(t.roadH)+' by road':'')+(t.roadH&&t.flyH?' and ':'')+(t.flyH?hrs(t.flyH)+' in the air':''):'')+'</p>'+
  '<p class="pltc">Estimated cost: <b id="plcost">'+range(t.lo,t.hi)+'</b></p>'+
  '<table class="pltab"><tr><th>Stays</th><td>'+range(t.sl,t.sh)+'</td></tr><tr><th>Activities</th><td>'+range(t.al,t.ah)+'</td></tr><tr><th>Transport</th><td>'+range(t.tl,t.th)+'</td></tr></table>'+
  '<p class="note"><b>EXAMPLE DATA, not a quote.</b> Assumptions: one traveller; nights equal the days at each stop; stay price is the listed nightly price (high end adds 20% for peak season); activities are the listed price per person (high end adds 25%); road legs run from bus (about US$0.05 per km) to self-drive fuel (about US$0.14 per km), using the road distances on the destination pages where given (otherwise straight-line distance x1.3) at about 65 km/h; flights exist only on Harare to Victoria Falls, Harare to Bulawayo, Bulawayo to Victoria Falls and a Harare to Kariba charter, with example fare ranges. Indicative, check before travel.</p></section>'}
var root=null,focusKey="";
function paint(parts){if(!root)return;var ae=document.activeElement,k=ae&&ae.getAttribute&&ae.getAttribute("data-k");
 if(parts.map){$q("#planmap").innerHTML=mapHTML();$q("#plpeek").innerHTML=peekHTML()}
 if(parts.list)$q("#pllistw").innerHTML=listHTML();
 if(parts.it){$q("#planit").innerHTML=itinHTML();$q("#plot").innerHTML=totHTML()}
 if(k&&ae!==document.body){var n=root.querySelector('[data-k="'+k+'"]');if(n&&n!==ae)n.focus()}}
function $q(s){return root.querySelector(s)}
function say(t){var e=$q("#plstatus");if(e)e.textContent=t}
function view(){load();
 return '<button class="back" data-go="#/explore">&larr; Explore</button><h1 class="h-title">Trip Planner</h1><p class="lede">Pin places on the map, get a sensible order, then pick a stay and activities for each stop. Example data only.</p><p class="plkit" id="plkit">Travel help for your stops: <a href="#/help/clinics/plan" id="plkitcl">nearest hospitals</a> · <a href="#/help/safety">night safety</a> · <a href="#/help/map">offline map</a> · <a href="#/help">visitor toolkit</a></p><div class="vtoggle"><label class="check"><input type="checkbox" id="voicetoggle"><span>Voice <span class="demodemo">DEMO</span></span></label><div id="voicehost"></div></div><section id="planner" class="panel"><label for="plq">Search destinations</label><input id="plq" type="search" placeholder="Try Kariba, Nyanga or Hwange" autocomplete="off" value="'+esc(P.q)+'"><div id="planmap" class="planmap">'+mapHTML()+'</div><div id="plpeek">'+peekHTML()+'</div><p class="sr" id="plstatus" role="status"></p><div id="pllistw">'+listHTML()+'</div></section><section class="panel" id="planitw"><h2>Your itinerary</h2><div id="planit">'+itinHTML()+'</div></section><div id="plot">'+totHTML()+'</div><p class="note">Distances, travel times and costs are approximate example figures, not quotes or timetables. Photos link to each place\'s page and its credit. <a href="#/credits">Photo credits</a></p>'}
function bind(){if(!document.getElementById("planner"))return;root=document.getElementById("app");
 var vt=document.getElementById("voicetoggle");if(vt){vt.checked=voiceOn;vt.onchange=function(){voiceOn=vt.checked;voiceSync()}}
 voiceSync();
 root.onclick=function(e){var t=e.target.closest("[data-pin],[data-add],[data-up],[data-down],[data-rm],[data-start],#plopt,#plclear");if(!t)return;act(t)};
 root.onkeydown=function(e){var t=e.target.closest&&e.target.closest("[data-pin]");if(t&&(e.key==="Enter"||e.key===" ")){e.preventDefault();act(t)}};
 root.oninput=function(e){if(e.target.id==="plq"){P.q=e.target.value;paint({map:1,list:1})}};
 root.onchange=function(e){var t=e.target,id;
  if(t.dataset.days){stop(t.dataset.days).days=+t.value}
  else if(t.dataset.stay){stop(t.dataset.stay).stay=+t.value||0}
  else if(t.dataset.act){var s=stop(t.dataset.act),i=s.acts.indexOf(t.value);if(t.checked&&i<0)s.acts.push(t.value);if(!t.checked&&i>=0)s.acts.splice(i,1)}
  else return;save();paint({it:1})}}
function act(t){var d=t.dataset,id;
 if(d.pin||d.add){id=d.pin||d.add;var on=toggle(id);say((on?"Added ":"Removed ")+dest(id).name);paint({map:1,list:1,it:1})}
 else if(d.up||d.down){id=d.up||d.down;var i=P.sel.indexOf(id),j=d.up?i-1:i+1;if(i<0||j<0||j>=P.sel.length)return;P.sel.splice(i,1);P.sel.splice(j,0,id);P.manual=true;save();say(dest(id).name+" moved to stop "+(j+1));paint({map:1,it:1})}
 else if(d.rm){P.sel.splice(P.sel.indexOf(d.rm),1);reflow();save();say("Removed "+dest(d.rm).name);paint({map:1,list:1,it:1})}
 else if(d.start){P.start=d.start;P.manual=false;reflow();save();paint({map:1,it:1})}
 else if(t.id==="plopt"){P.manual=false;reflow();save();say("Ordered by nearest next stop");paint({map:1,it:1})}
 else if(t.id==="plclear"){P.sel=[];P.stops={};P.manual=false;P.peek="";save();say("Plan cleared");paint({map:1,list:1,it:1})}}
/* small API for the voice (demo) panel in voice.js */
function apiAdd(id){if(P.sel.indexOf(id)>=0)return false;P.sel.push(id);stop(id);reflow();save();paint({map:1,list:1,it:1});return true}
function apiRemove(id){var i=P.sel.indexOf(id);if(i<0)return false;P.sel.splice(i,1);reflow();save();paint({map:1,list:1,it:1});return true}
function apiDays(id,n){var added=apiAdd(id);stop(id).days=Math.max(1,Math.min(14,n));save();paint({it:1});return added}
function apiClear(){P.sel=[];P.stops={};P.manual=false;P.peek="";save();paint({map:1,list:1,it:1})}
window.DZPlan={view:view,bind:bind,voiceSync:voiceSync,state:function(){return P},add:apiAdd,remove:apiRemove,setDays:apiDays,clear:apiClear,totals:totals,
 places:function(){return DEST.filter(function(d){return LL[d.id]}).map(function(d){return {id:d.id,name:d.name,short:short(d.id)}})}};
})();
