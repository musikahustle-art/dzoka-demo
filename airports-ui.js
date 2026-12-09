/* Dzoka: "Airports & getting here" (lazy-loaded with airports.js on #/airports and on destination pages). Demo content, no backend. */
(function(){
"use strict";
var D=window.DZ,A=D.AIRPORTS,L=A.list,DEST=D.DEST;
var byId={};L.forEach(function(e){byId[e.id]=e});
var TL={};A.types.forEach(function(t){TL[t[0]]=t[1]});
var SRCN={A:"ACZ",W:"Wikipedia",O:"OurAirports",C:"CAAZ"};
var S={q:"",type:"all",prov:"all",minor:false,sel:""};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function dest(id){for(var i=0;i<DEST.length;i++)if(DEST[i].id===id)return DEST[i]}
function short(id){var d=dest(id);return d?d.name.replace(/:.*$/,""):id}
function deg(v,pos,neg){return Math.abs(v).toFixed(4)+"\u00b0"+(v<0?neg:pos)}
function coords(e){return deg(e.lat,"N","S")+", "+deg(e.lon,"E","W")}
function codes(e){var c=[];if(e.icao)c.push("ICAO "+e.icao);if(e.iata)c.push("IATA "+e.iata);return c.length?c.join(" \u00b7 "):"No ICAO or IATA code on record"}
function srcs(e){return e.src.split("").map(function(c){return SRCN[c]}).join(", ")}
function match(e){
 if(!S.minor&&e.tier===2&&S.sel!==e.id)return false;
 if(S.type!=="all"&&e.type!==S.type)return false;
 if(S.prov!=="all"&&e.prov!==S.prov)return false;
 var q=S.q.trim().toLowerCase();if(!q)return true;
 var hay=(e.name+" "+e.icao+" "+e.iata+" "+e.place+" "+e.prov+" "+e.note+" "+TL[e.type]+" "+e.serves.map(short).join(" ")).toLowerCase();
 return q.split(/\s+/).every(function(w){return hay.indexOf(w)>=0})}
function list(){return L.filter(match)}
/* map: Zimbabwe outline (Natural Earth 50m, public domain, same as the trip planner) and a dot per listed airport */
var LON0=25.1,LAT0=-15.5,SC=52,K=Math.cos(19*Math.PI/180);
function px(lat,lon){return [(lon-LON0)*K*SC,(LAT0-lat)*SC]}
function mapHTML(items){
 var o=A.outline,pts=[],i;for(i=0;i<o.length;i+=2){var p=px(o[i+1],o[i]);pts.push(p[0].toFixed(1)+" "+p[1].toFixed(1))}
 var h='<svg id="apmap" viewBox="-12 -12 424 388" role="group" aria-label="Map of Zimbabwe with a dot for each airport listed. Tap a dot to open its card." focusable="false"><path class="zwland" d="M'+pts.join("L")+'Z"/>';
 items.slice().sort(function(a,b){return (a.tier-b.tier)||(b.lat-a.lat)}).forEach(function(e){var p=px(e.lat,e.lon);
  h+='<a href="#/airports/'+e.id+'" class="apdot ap-'+e.type+(e.tier===2?" minor":"")+(S.sel===e.id?" on":"")+'" data-ap="'+e.id+'" aria-label="'+esc(e.name)+', '+esc(TL[e.type])+'"><title>'+esc(e.name)+'</title><circle class="hit" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(e.tier===1?11:6)+'"/>'+
   (e.type==="intl"?'<rect class="dot" x="'+(p[0]-6).toFixed(1)+'" y="'+(p[1]-6).toFixed(1)+'" width="12" height="12" transform="rotate(45 '+p[0].toFixed(1)+' '+p[1].toFixed(1)+')"/>':'<circle class="dot" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(e.tier===1?(e.type==="dom"?6:4.5):2.6)+'"/>')+'</a>'});
 return h+'</svg>'}
function legend(){return '<ul class="aplegend" aria-label="Map key">'+A.types.map(function(t){return '<li><i class="ap-'+t[0]+(t[0]==="intl"?" dia":"")+'"></i>'+esc(t[1])+'</li>'}).join("")+'</ul>'}
function card(e){
 var sv=e.serves.length?'<p class="apserves"><b>Serves:</b> '+e.serves.map(function(id){return '<a href="#/d/'+id+'" data-from="airports">'+esc(short(id))+'</a>'}).join(", ")+'</p>':"";
 var flags='<span class="aptype ap-'+e.type+'">'+esc(TL[e.type])+'</span>'+(e.type==="private"?' <span class="mock">PRIVATE</span>':"")+(e.type==="mil"?' <span class="mock">MILITARY</span>':"")+(e.unc?' <span class="mock apunc">CHECK STATUS</span>':"");
 var q=encodeURIComponent(e.lat+","+e.lon);
 return '<article class="flyer apcard'+(S.sel===e.id?" sel":"")+'" id="ap-'+e.id+'" data-airport="'+e.id+'" data-type="'+e.type+'" data-prov="'+esc(e.prov)+'"><div class="pad"><p class="apflags">'+flags+'</p><h2>'+esc(e.name)+'</h2>'+
  '<p class="meta apmeta">'+(e.place&&e.place!==e.prov?esc(e.place)+" \u00b7 ":"")+esc(e.prov)+' \u00b7 '+esc(codes(e))+'</p>'+
  '<p class="apnote">'+esc(e.note)+'</p>'+sv+
  '<p class="apcoord"><b>Coordinates:</b> <span class="apll">'+coords(e)+'</span> \u00b7 <a href="https://www.openstreetmap.org/?mlat='+e.lat+'&amp;mlon='+e.lon+'#map=12/'+e.lat+'/'+e.lon+'" rel="noopener" target="_blank">Map</a></p>'+
  '<p class="note apsrc">Listed by: '+esc(srcs(e))+'</p></div></article>'}
function coordList(items){
 return '<details class="panel apcl" id="apcoords"><summary>Coordinates list ('+items.length+')</summary><div class="apcltab" role="region" aria-label="Airport coordinates" tabindex="0"><table><thead><tr><th scope="col">Name</th><th scope="col">Codes</th><th scope="col">Latitude, longitude</th></tr></thead><tbody>'+
 items.map(function(e){return '<tr><th scope="row"><a href="#/airports/'+e.id+'">'+esc(e.name)+'</a></th><td>'+esc([e.icao,e.iata].filter(Boolean).join(" / ")||"-")+'</td><td>'+e.lat.toFixed(4)+', '+e.lon.toFixed(4)+'</td></tr>'}).join("")+'</tbody></table></div></details>'}
function results(){
 var items=list(),hidden=L.filter(function(e){return e.tier===2}).length;
 var msg=items.length+(items.length===1?" airport or airstrip":" airports and airstrips")+(S.minor?"":" ("+hidden+" minor strips hidden)");
 return '<p class="note" id="apcount" role="status" aria-live="polite">'+msg+'</p>'+
  '<div id="apmapwrap">'+mapHTML(items)+legend()+'</div>'+
  (items.length?'<div class="apgrid" id="aplist">'+items.map(card).join("")+'</div>':'<div class="panel" id="apnone"><p>Nothing matches. Clear the search or choose All types and All regions.</p></div>')+
  coordList(items)}
function landing(){
 return '<h2 class="h-sub" id="aplanding-h">Where to land</h2><p class="lede">The closest airport on record to each Dzoka place, measured in a straight line. Roads are longer; ask your host or operator how to get from the airport.</p><ul class="aplanding" id="aplanding">'+
  DEST.filter(function(d){return A.near[d.id]}).map(function(d){var n=A.near[d.id],e=byId[n.main];
   return '<li data-dest="'+d.id+'"><a class="apland" href="#/d/'+d.id+'" data-from="airports"><b>'+esc(short(d.id))+'</b></a><span>Nearest airport: <a href="#/airports/'+e.id+'">'+esc(e.name.replace(/ International Airport| Airport/,""))+(e.iata?" ("+e.iata+")":"")+'</a>, about '+n.d+' km</span></li>'}).join("")+'</ul>'}
function view(arg){
 if(arg&&byId[arg]){S.sel=arg;if(byId[arg].tier===2)S.minor=true}else S.sel="";
 var chips='<button class="chip" type="button" data-aptype="all" aria-pressed="'+(S.type==="all")+'">All types</button>'+A.types.map(function(t){return '<button class="chip" type="button" data-aptype="'+t[0]+'" aria-pressed="'+(S.type===t[0])+'">'+esc(t[1])+'</button>'}).join("");
 var total=L.filter(function(e){return e.tier===2}).length;
 return '<button class="back" data-go="#/explore">&larr; Explore</button><h1 class="h-title">Airports &amp; getting here</h1>'+
 '<p class="lede">Every airport and airstrip on record in Zimbabwe, with the places each one serves. Use it to pick where to land, then check current schedules with the airport or your travel agent.</p>'+
 '<section class="panel" id="apinfo"><h2>Before you plan</h2><ul class="aplist"><li>Zimbabwe has three international airports: Harare (Robert Gabriel Mugabe), Bulawayo (Joshua Mqabuko Nkomo) and Victoria Falls.</li><li>Dzoka does not show airlines, routes, fares or timetables. Check current schedules before you plan.</li><li>Park, lodge and community airstrips are normally used through a licensed operator or lodge. Private strips and military bases are not for general visitors.</li><li>Check visa, passport and health requirements with official sources before you travel.</li></ul><p class="note">Sources: Airports Company of Zimbabwe, Wikipedia, OurAirports open data and the Civil Aviation Authority of Zimbabwe, cross-checked. Entries marked CHECK STATUS are uncertain. Demo content.</p></section>'+
 landing()+
 '<h2 class="h-sub" id="apfind-h">Find an airport</h2>'+
 '<div class="vrow apsearch"><input id="apsearch" type="search" placeholder="Search name, code, town or place" aria-label="Search airports and airstrips" value="'+esc(S.q)+'" autocomplete="off"></div>'+
 '<div class="chips" id="aptypes" role="group" aria-label="Filter by type">'+chips+'</div>'+
 '<label class="aplabel" for="approv">Region</label><select id="approv" aria-label="Filter by region"><option value="all">All regions</option>'+A.provinces.map(function(p){return '<option value="'+esc(p)+'"'+(S.prov===p?" selected":"")+'>'+esc(p)+'</option>'}).join("")+'</select>'+
 '<label class="check apminor"><input type="checkbox" id="apminor"'+(S.minor?" checked":"")+'><span>Include minor strips on record ('+total+', mostly farm, estate, mine or lodge strips, unverified)</span></label>'+
 '<div id="apresults">'+results()+'</div>'}
function refresh(){var r=document.getElementById("apresults");if(r)r.innerHTML=results();
 var t=document.getElementById("aptypes");if(t)Array.prototype.forEach.call(t.querySelectorAll("[data-aptype]"),function(b){b.setAttribute("aria-pressed",String(b.dataset.aptype===S.type))})}
var bound=null;
function bind(arg){
 var app=document.getElementById("app");
 if(bound!==app){bound=app;
  app.addEventListener("input",function(e){if(e.target.id==="apsearch"){S.q=e.target.value;S.sel="";refresh()}});
  app.addEventListener("change",function(e){if(e.target.id==="approv"){S.prov=e.target.value;S.sel="";refresh()}if(e.target.id==="apminor"){S.minor=e.target.checked;S.sel="";refresh()}});
  app.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-aptype]");if(b){S.type=b.dataset.aptype;S.sel="";refresh()}})}
 if(arg&&byId[arg]){var c=document.getElementById("ap-"+arg);if(c){var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  try{c.scrollIntoView({block:"center",behavior:"auto"})}catch(x){c.scrollIntoView()}if(!c.hasAttribute("tabindex"))c.setAttribute("tabindex","-1");c.focus({preventScroll:true})}}}
/* "Nearest airport" line on destination pages */
function nearHTML(id){var n=A.near[id];if(!n)return "";var e=byId[n.main];
 var h='<p class="nearap" id="nearap" data-dest="'+id+'"><b>Nearest airport:</b> <a href="#/airports/'+e.id+'">'+esc(e.name)+(e.iata?" ("+e.iata+")":"")+'</a>, about '+n.d+' km in a straight line.',cl=[],ot=[];
 n.also.forEach(function(a,i){var x=byId[a],t='<a href="#/airports/'+x.id+'">'+esc(x.name.replace(/ Airport$/,""))+'</a> (about '+n.alsod[i]+' km)';(n.alsod[i]<n.d?cl:ot).push(t)});
 if(cl.length)h+=' <span class="nearalso">Closer airstrips: '+cl.join(", ")+'. Check access with your host or operator first.</span>';
 if(ot.length)h+=' <span class="nearalso">Other options: '+ot.join(", ")+'.</span>';
 return h+' <a href="#/airports">All airports &amp; getting here</a></p>'}
function fill(){var p=document.getElementById("nearap");if(!p)return;var id=p.dataset.dest,h=nearHTML(id);if(h)p.outerHTML=h}
window.DZAir={view:view,bind:bind,fill:fill,data:A};
})();
