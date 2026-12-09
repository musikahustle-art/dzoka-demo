/* Voice (demo) for the Trip Planner. Loaded only when the "Voice (demo)" toggle is switched on.
   Speech in: Web Speech API (SpeechRecognition / webkitSpeechRecognition), started only when the mic is tapped.
   Speech out: browser speechSynthesis. Parsing happens on this device; no external speech service is used. */
(function(){
"use strict";
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,a:1,an:1};
var ALIAS={vicfalls:["victoria falls","vic falls","mosi oa tunya","the falls"],batoka:["batoka gorge","batoka"],greatzim:["great zimbabwe"],
 binga:["binga lakeshore","binga"],kariba:["lake kariba","kariba"],nyanga:["nyanga"],matobo:["matobo hills","matobo","matopos"],
 chimanimani:["chimanimani"],hwange:["hwange national park","hwange"],gonarezhou:["chiredzi and gonarezhou","gonarezhou","chiredzi"],
 manapools:["mana pools","mana"],easthighlands:["eastern highlands","the highlands"],harare:["harare"],bulawayo:["bulawayo"],banket:["banket"]};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function norm(t){return " "+String(t).toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9$ ]+/g," ").replace(/\s+/g," ").trim()+" "}
function places(){return window.DZPlan&&window.DZPlan.places?window.DZPlan.places():[]}
function nameOf(id){var l=places();for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i].short;return id}
/* find every known place mentioned, in the order spoken */
function findPlaces(t){
 var hits=[];places().forEach(function(p){
  var al=(ALIAS[p.id]||[]).concat([p.short.toLowerCase()]);
  al.forEach(function(a){var i=t.indexOf(" "+a+" ");if(i>=0)hits.push({id:p.id,at:i,len:a.length})})});
 hits.sort(function(a,b){return a.at-b.at||b.len-a.len});
 var out=[],used=[];
 hits.forEach(function(h){if(used.some(function(u){return h.at<u.at+u.len+2&&u.at<h.at+h.len+2}))return;used.push(h);out.push(h.id)});
 return out}
function num(w){if(/^\d+$/.test(w))return +w;return NUM[w]||0}
function list(ids){var n=ids.map(nameOf);return n.length<2?n.join(""):n.slice(0,-1).join(", ")+" and "+n[n.length-1]}
function money(n){return "US$"+Math.round(n).toLocaleString("en-US")}
function totalReply(){
 var P=window.DZPlan.state(),t=window.DZPlan.totals();
 if(!P.sel.length)return "Your plan is empty. Say “add Victoria Falls” to start.";
 var cost=t.lo===t.hi?money(t.lo):money(t.lo)+" to "+money(t.hi);
 return "Your plan has "+P.sel.length+" stop"+(P.sel.length===1?"":"s")+" over "+t.days+" day"+(t.days===1?"":"s")+": "+list(P.sel)+". Estimated cost "+cost+" (example prices)."}
var HELP="Try “plan a trip to Victoria Falls”, “add Kariba”, “remove Hwange”, “three days in Mana Pools”, “what’s the total” or “clear the plan”.";
/* returns {reply, changed} */
function parse(text){
 var t=norm(text),ids=findPlaces(t),P=window.DZPlan.state();
 if(/\b(clear|reset|start over|empty)\b/.test(t)&&!/\bclear sky\b/.test(t)){
  if(!P.sel.length)return {reply:"Your plan is already empty."};
  window.DZPlan.clear();return {reply:"Plan cleared. Where would you like to go?",changed:1}}
 if(/\b(total|totals|how much|cost)\b/.test(t)&&!/\badd\b/.test(t))return {reply:totalReply()};
 if(/\b(help|what can i say|commands)\b/.test(t))return {reply:HELP};
 if(/\b(remove|delete|drop|take out|take off)\b/.test(t)){
  if(!ids.length)return {reply:"Which place should I remove? "+HELP};
  var gone=[],miss=[];ids.forEach(function(id){(window.DZPlan.remove(id)?gone:miss).push(id)});
  var r=gone.length?"Removed "+list(gone)+" from your plan.":"";
  if(miss.length)r+=(r?" ":"")+list(miss)+(miss.length===1?" was":" were")+" not in your plan.";
  return {reply:r+" "+(window.DZPlan.state().sel.length?totalReply():"Your plan is now empty."),changed:gone.length}}
 var dm=t.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen)\s+(day|days|night|nights)\b/);
 if(dm&&ids.length){
  var n=Math.max(1,Math.min(14,num(dm[1]))),id=ids[0],added=window.DZPlan.setDays(id,n);
  var extra="";if(ids.length>1){ids.slice(1).forEach(function(x){window.DZPlan.add(x)});extra=" Also added "+list(ids.slice(1))+"."}
  return {reply:(added?"Added ":"Set ")+nameOf(id)+(added?" with ":" to ")+n+" day"+(n===1?"":"s")+"."+extra+" "+totalReply(),changed:1}}
 if(/\b(add|plan|trip|go|visit|include|put|take me|want|see)\b/.test(t)||ids.length){
  if(!ids.length)return {reply:"Sorry, I didn't catch a place I know. "+HELP};
  var isPlan=/\b(plan|trip)\b/.test(t);
  if(isPlan&&P.sel.length){window.DZPlan.clear()}
  var added=[],had=[];ids.forEach(function(id){(window.DZPlan.add(id)?added:had).push(id)});
  var r;
  if(isPlan)r="Here's your trip"+(added.length?" to "+list(added):"")+".";
  else if(added.length)r="Added "+list(added)+" to your plan.";
  else r="";
  if(!isPlan&&had.length)r+=(r?" ":"")+list(had)+(had.length===1?" is":" are")+" already in your plan.";
  return {reply:r.trim()+" "+totalReply(),changed:1}}
 return {reply:"Sorry, I didn't understand that. "+HELP}}

/* panel */
var panel,rec=null,listening=false;
function log(heard,reply){
 var l=panel.querySelector("#vlog"),d=document.createElement("div");d.className="ventry";
 d.innerHTML=(heard?'<p class="vheard"><span>You said:</span> “'+esc(heard)+'”</p>':"")+'<p class="vreply"><span>Planner:</span> '+esc(reply)+"</p>";
 l.appendChild(d);while(l.children.length>6)l.removeChild(l.firstChild);l.scrollTop=l.scrollHeight}
function speak(t){
 if(!window.speechSynthesis)return;
 try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t.replace(/[“”]/g,""));u.lang="en-ZA";u.rate=1;
  /* duck the jingle while the planner speaks */
  u.onstart=function(){var JD=window.DZJingleDuck;if(JD&&!u._jd){u._jd=true;JD.start()}};
  u.onend=u.onerror=function(){var JD=window.DZJingleDuck;if(JD&&u._jd){u._jd=false;JD.end()}};
  speechSynthesis.speak(u)}catch(e){}}
function handle(text){
 text=String(text||"").trim();if(!text)return;
 var r;try{r=parse(text)}catch(e){r={reply:"Sorry, something went wrong with that command."}}
 log(text,r.reply);speak(r.reply)}
function setMic(on){listening=on;var m=panel.querySelector("#vmic");if(!m)return;m.setAttribute("aria-pressed",String(on));m.classList.toggle("on",on);m.querySelector(".vml").textContent=on?"Listening… tap to stop":"Tap to speak"}
function mic(){
 if(!SR)return;
 if(listening&&rec){try{rec.stop()}catch(e){}return}
 rec=new SR();rec.lang="en-ZA";rec.interimResults=false;rec.maxAlternatives=1;rec.continuous=false;
 rec.onstart=function(){setMic(true)};
 rec.onresult=function(e){var t=e.results&&e.results[0]&&e.results[0][0]&&e.results[0][0].transcript;handle(t)};
 rec.onerror=function(e){var m=e.error==="not-allowed"||e.error==="service-not-allowed"?"Microphone access was blocked. You can type a command instead.":e.error==="no-speech"?"I didn't hear anything. Tap the mic and try again, or type a command.":"Speech recognition had a problem ("+e.error+"). You can type a command instead.";log("",m)};
 rec.onend=function(){setMic(false)};
 try{rec.start()}catch(e){setMic(false)}}
function build(host){
 panel=document.createElement("section");panel.className="vpanel";panel.id="vpanel";panel.setAttribute("aria-label","Voice commands (demo)");
 panel.innerHTML='<div class="vhead"><b>Voice commands</b> <span class="demodemo">DEMO</span></div>'+
  (SR?'<button type="button" class="btn vmic" id="vmic" aria-pressed="false"><span aria-hidden="true">🎤</span> <span class="vml">Tap to speak</span></button>'
     :'<p class="note vnosr">Speech recognition isn\'t available in this browser, so the mic is hidden. Type a command below; it uses the same on-device parser.</p>')+
  '<form class="vform" id="vform"><label for="vtext">Or type a command</label><div class="vrow"><input id="vtext" type="text" autocomplete="off" placeholder="e.g. add Kariba"><button class="btn" type="submit">Go</button></div></form>'+
  '<div class="vlog" id="vlog" role="log" aria-live="polite"></div>'+
  '<p class="note vhelp">'+esc(HELP)+' Speech is recognised by your browser and replies use your device\'s built-in voice.</p>';
 host.appendChild(panel);
 panel.querySelector("#vform").addEventListener("submit",function(e){e.preventDefault();var i=panel.querySelector("#vtext");handle(i.value);i.value=""});
 var m=panel.querySelector("#vmic");if(m)m.addEventListener("click",mic)}
window.DZVoice={
 mount:function(host){if(!panel||!panel.isConnected)build(host);else if(panel.parentNode!==host)host.appendChild(panel)},
 unmount:function(){if(rec&&listening){try{rec.stop()}catch(e){}}if(window.speechSynthesis){try{speechSynthesis.cancel()}catch(e){}}if(panel&&panel.parentNode)panel.parentNode.removeChild(panel)},
 parse:parse,handle:handle,hasRecognition:!!SR};
})();
