/* Dzoka Visitor toolkit (lazy-loaded on first visit to #/help).
   Facts carry a source link. Prices, exchange rates and private clinics are DEMO / placeholders.
   No translation API, no keys, no sign-ups. OSM tiles load only when the visitor taps for them (never in Lite). */
(function(){
"use strict";
var D=window.DZ,DEST=D.DEST;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function dest(id){return DEST.filter(function(d){return d.id===id})[0]}
function lite(){return document.body.classList.contains("lite")}
var KEY="dzoka-kit",S={};try{S=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){S={}}
if(!S.ck)S.ck={};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---------- sources ---------- */
var SRC={
 fcdoHelp:["UK FCDO: Zimbabwe travel advice, Getting help (updated 15 Jul 2026)","https://www.gov.uk/foreign-travel-advice/zimbabwe/getting-help","FCDO getting help"],
 fcdoSafe:["UK FCDO: Zimbabwe, Safety and security","https://www.gov.uk/foreign-travel-advice/zimbabwe/safety-and-security","FCDO safety"],
 fcdoRegion:["UK FCDO: Zimbabwe, Regional risks","https://www.gov.uk/foreign-travel-advice/zimbabwe/regional-risks","FCDO regional risks"],
 fcdoHealth:["UK FCDO: Zimbabwe, Health","https://www.gov.uk/foreign-travel-advice/zimbabwe/health","FCDO health"],
 usContact:["US Embassy in Zimbabwe: Contact","https://zw.usembassy.gov/contact/","US Embassy"],
 ukEmb:["GOV.UK: British Embassy Harare","https://www.gov.uk/world/organisations/british-embassy-harare"],
 ukEtd:["GOV.UK: Get an emergency travel document","https://www.gov.uk/emergency-travel-document","UK citizens: GOV.UK"],
 saEmb:["DIRCO (South Africa): South African Representation Abroad, Z","https://www.dirco.gov.za/south-african-representation-abroad-z/"],
 deEmb:["German Embassy Harare: Address and opening hours","https://harare.diplo.de/zw-en/about-us/1617226-1617226"],
 auEmb:["Australian Embassy, Zimbabwe","https://zimbabwe.embassy.gov.au/"],
 caEmb:["Government of Canada: Zimbabwe embassies and consulates","https://travel.gc.ca/assistance/embassies-consulates/zimbabwe"],
 zimImm:["Department of Immigration Zimbabwe","https://www.zimimmigration.gov.zw/","Zimbabwe Immigration"],
 wvZim:["Wikivoyage: Zimbabwe","https://en.wikivoyage.org/wiki/Zimbabwe","Wikivoyage Zimbabwe"],
 wvHarare:["Wikivoyage: Harare","https://en.wikivoyage.org/wiki/Harare","Wikivoyage Harare"],
 wvVF:["Wikivoyage: Victoria Falls","https://en.wikivoyage.org/wiki/Victoria_Falls","Wikivoyage Victoria Falls"],
 wvKariba:["Wikivoyage: Kariba","https://en.wikivoyage.org/wiki/Kariba","Wikivoyage Kariba"],
 wvHwange:["Wikivoyage: Hwange National Park","https://en.wikivoyage.org/wiki/Hwange_National_Park","Wikivoyage Hwange"],
 wvNyanga:["Wikivoyage: Nyanga National Park","https://en.wikivoyage.org/wiki/Nyanga_National_Park","Wikivoyage Nyanga"],
 wvMana:["Wikivoyage: Mana Pools National Park","https://en.wikivoyage.org/wiki/Mana_Pools_National_Park","Wikivoyage Mana Pools"],
 omSn:["Omniglot: Useful phrases in Shona","https://www.omniglot.com/language/phrases/shona.php","Omniglot Shona"],
 omNd:["Omniglot: Useful phrases in Northern Ndebele (Sindebele, Zimbabwe)","https://www.omniglot.com/language/phrases/sindebele.php","Omniglot Ndebele"],
 wikt:["Wiktionary (single-word entries)","https://en.wiktionary.org/"],
 wpHosp:["Wikipedia: List of hospitals in Zimbabwe","https://en.wikipedia.org/wiki/List_of_hospitals_in_Zimbabwe","Wikipedia list"],
 wpPari:["Wikipedia: Parirenyatwa General Hospital","https://en.wikipedia.org/wiki/Parirenyatwa_General_Hospital","Wikipedia"],
 wpMpilo:["Wikipedia: Mpilo Hospital","https://en.wikipedia.org/wiki/Mpilo_Hospital","Wikipedia"],
 wpBCH:["Wikipedia: Bulawayo Central Hospital","https://en.wikipedia.org/wiki/Bulawayo_Central_Hospital","Wikipedia"],
 wpHCH:["Wikipedia: Harare Central Hospital (Sally Mugabe Central Hospital)","https://en.wikipedia.org/wiki/Harare_Central_Hospital","Wikipedia"],
 cdcZim:["CDC Travelers' Health: Zimbabwe","https://wwwnc.cdc.gov/travel/destinations/traveler/none/zimbabwe","CDC Zimbabwe"],
 cdcFood:["CDC Yellow Book 2026: Food and water precautions","https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/food-and-water-precautions-for-travelers.html","CDC Yellow Book"],
 osm:["OpenStreetMap contributors (ODbL)","https://www.openstreetmap.org/copyright"]
};
function cite(k,short){var s=SRC[k];if(!s)return "";return '<a class="ksrc" href="'+s[1]+'" target="_blank" rel="noopener" data-src="'+k+'">'+esc(short?(s[2]||s[0].split(":")[0]):s[0])+'</a>'}
function srcLine(keys){return '<p class="note ksrcs">Source'+(keys.length>1?"s":"")+': '+keys.map(function(k){return cite(k)}).join(" · ")+'</p>'}
function demo(t){return '<span class="kdemo">DEMO</span>'+(t?" "+t:"")}

/* ---------- 1. phrasebook ---------- */
/* [cat, English, Shona, Ndebele, source keys, note]. "" = no verified translation: shown as "check with a local". */
var PH=[
 ["greet","Hello","Mhoro (to one) · Mhoroi (to several)","Salibonani","omSn omNd",""],
 ["greet","Welcome","Mauya","Siyalemukela","omSn omNd",""],
 ["greet","How are you?","Wakadini zvako? (one) · Makadini zvenyu? (several)","Unjani? (one) · Linjani? (several)","omSn omNd",""],
 ["greet","I'm fine","Ndiripo","Ngiyaphila · Ngikhona","omSn omNd",""],
 ["greet","Good morning","Mangwanani","Livukile","omSn omNd",""],
 ["greet","Good afternoon","Masikati","Litshonile","omSn omNd",""],
 ["greet","Good evening","Manheru","Litshonile","omSn omNd",""],
 ["greet","Goodbye (to someone staying)","Sara zvakanaka (one) · Sariayi zvakanaka (several)","Lisale kuhle","omSn omNd","Spelling of the Shona plural varies (often written “Sarai”). Check with a local."],
 ["greet","Thank you","Waita zvako (one) · Maita zvenyu (several)","Ngiyabonga","omSn omNd",""],
 ["greet","Pleased to meet you","Ndafara kukuziva","Kuhle ukukubona","omSn omNd",""],
 ["greet","Please","","Ngiyacela","omNd","No single-word Shona “please” in our sources. Check with a local."],
 ["greet","Excuse me","Pamusoro (one) · Pamusoroyi (several)","Uxolo","omSn omNd",""],
 ["greet","Sorry","Ndineurombo","Uxolo","omSn omNd",""],
 ["help","I don't understand","Handisi kunyaso nzwisisa","Angizwa","omSn omNd",""],
 ["help","Please speak more slowly","Ndinokumbirawo kuti musakurumidze kutaura","Khuluma kancene","omSn omNd",""],
 ["help","Please say that again","Ndinokumbirawo kuti muzvitaure futi","Phinda futhi","omSn omNd",""],
 ["help","Please write it down","Ndinokumbirawo kuti muzvinyore pasi","Bhala phansi","omSn omNd",""],
 ["help","Do you speak English?","","Uyakhuluma isikhiwa?","omNd","Our Shona source gives only “Unotaura …?” (Do you speak …?) without the word for English. Check with a local."],
 ["help","Where's the toilet?","Chimbuzi chiripi?","Ingaphi ithwelethi?","omSn omNd",""],
 ["dir","Road / path","Nzira","Indlela","wikt",""],
 ["dir","Hospital","Chipatara","","wikt","Ndebele word not in our sources. Check with a local."],
 ["dir","Where is …?","","","","Not in our verified sources for either language. Ask in English and point at the map."],
 ["food","Water","Mvura","Amanzi","wikt",""],
 ["food","Meat","Nyama","Inyama","wikt",""],
 ["food","Bread","","Isinkwa","wikt","Shona word not in our sources. Check with a local."],
 ["food","Sadza (maize-meal staple)","Sadza","","wikt wvZim","Ask for “sadza and stew/relish” (Wikivoyage). Ndebele name not in our sources."],
 ["food","Enjoy your meal","Mudye kunaka","Udle kuhle","omSn omNd",""],
 ["money","How much is this?","Chinoita marii?","Yimalini?","omSn omNd",""],
 ["money","Money","Mari","Imali","wikt",""],
 ["emerg","Help!","Ndibatsireiwo!","Nceda!","omSn omNd",""],
 ["emerg","Call the police!","Daiidzayi mapurisa!","Biza ama pholisa!","omSn omNd",""],
 ["emerg","Fire!","Moto!","Umlilo!","omSn omNd",""],
 ["emerg","Stop!","Mira!","Mana!","omSn omNd",""],
 ["emerg","Leave me alone!","Ndisiye!","Akungitshiye!","omSn omNd",""]
];
var PHCAT=[["all","All"],["greet","Greetings"],["help","Help"],["dir","Directions"],["food","Food"],["money","Money"],["emerg","Emergency"]];
/* sign helper: English sign words seen in Zimbabwe, plus verified local words */
var SIGNS=[
 ["Robot","Traffic light (southern African English; Wiktionary lists it as South African usage)","traffic light","wikt"],
 ["Kombi / combi","Shared minibus taxi. FCDO advises avoiding them if possible (often overcrowded).","","fcdoSafe"],
 ["No photography","Taking photos here is not allowed. Photographing government offices, airports, military sites and embassies is illegal.","","fcdoSafe"],
 ["Toilet / Ablutions","Toilets. Shona: chimbuzi · Ndebele: ithwelethi","chimbuzi ithwelethi","omSn omNd"],
 ["Hospital","Shona: chipatara","chipatara","wikt"],
 ["Water / Mvura / Amanzi","Water (Shona: mvura · Ndebele: amanzi). Boil tap water or buy bottled.","mvura amanzi","wikt wvZim"],
 ["Stop / Mira / Mana","Stop (Shona: mira · Ndebele: mana)","mira mana","omSn omNd"],
 ["Fire / Moto / Umlilo","Fire (Shona: moto · Ndebele: umlilo)","moto umlilo","omSn omNd"],
 ["Welcome / Mauya / Siyalemukela","Welcome (Shona: mauya · Ndebele: siyalemukela)","mauya siyalemukela","omSn omNd"],
 ["Bureau de change","Licensed currency exchange. Exchanging money anywhere else is illegal.","","fcdoSafe"],
 ["Tourist police","Officers in yellow vests around Victoria Falls town and the falls.","","wvVF"],
 ["Toll gate","Road toll point on a highway.","",""]
];
function phMatch(p,q){if(!q)return true;q=q.toLowerCase();return (p[1]+" "+p[2]+" "+p[3]).toLowerCase().indexOf(q)>=0}
function phRows(){var c=S.phcat||"all",q=(S.phq||"").trim(),L=PH.filter(function(p){return (c==="all"||p[0]===c)&&phMatch(p,q)});
 if(!L.length)return '<p class="note" id="phnone">No phrase matches “'+esc(q)+'”. Try another word, or ask in English: it is widely spoken.</p>';
 return L.map(function(p){var i=PH.indexOf(p),unsure=!p[2]||!p[3]||p[5];
  var cell=function(t,lang){return t?'<div class="phl"><span class="phlang">'+lang+'</span><b>'+esc(t)+'</b></div>':'<div class="phl"><span class="phlang">'+lang+'</span><span class="phcheck">Check with a local</span></div>'};
  return '<article class="phrow" data-ph="'+i+'"><h3>'+esc(p[1])+'</h3>'+cell(p[2],"Shona")+cell(p[3],"Ndebele")+(p[5]?'<p class="note phnote">'+(unsure?'<span class="phcheck">Check with a local.</span> ':"")+esc(p[5].replace(/ ?Check with a local\.?/,""))+'</p>':"")+
  '<div class="row"><button class="mini phshow" type="button" data-phshow="'+i+'">Show big</button>'+(p[2]?'<button class="mini phsay" type="button" data-phsay="'+i+'" data-lang="sn">&#128264; Shona</button>':"")+(p[3]?'<button class="mini phsay" type="button" data-phsay="'+i+'" data-lang="nd">&#128264; Ndebele</button>':"")+'</div>'+
  (p[4]?'<p class="note phsrc">'+p[4].split(" ").map(function(k){return cite(k,true)}).join(" · ")+'</p>':"")+'</article>'}).join("")}
function vPhrases(){
 return '<h1 class="h-title">Phrasebook</h1><p class="lede">Shona, Ndebele and English for greetings, help, directions, food, money and emergencies. English is widely spoken; a greeting in the local language is warmly received.</p>'+
 '<div class="panel" id="phtools"><label for="phsearch">Search phrases (any language)</label><input id="phsearch" type="search" autocomplete="off" placeholder="e.g. thank you, mvura, nceda" value="'+esc(S.phq||"")+'"><div class="chips" role="group" aria-label="Phrase category">'+PHCAT.map(function(c){return '<button class="chip" type="button" data-phcat="'+c[0]+'" aria-pressed="'+((S.phcat||"all")===c[0])+'">'+c[1]+'</button>'}).join("")+'</div><p class="note">“Show big” fills the screen so you can show a phrase to someone. Play-aloud uses your device’s own voice, which reads the spelling: real pronunciation may differ.</p></div>'+
 '<div id="phlist">'+phRows()+'</div>'+
 '<section class="panel" id="signhelp"><h2>Sign helper</h2><p>Type a word from a sign or notice to see what it means.</p><label for="signq">Sign or notice word</label><input id="signq" type="search" autocomplete="off" placeholder="e.g. robot, kombi, mira"><div id="signout" aria-live="polite">'+signList("")+'</div></section>'+
 srcLine(["omSn","omNd","wikt","wvZim","fcdoSafe"])+
 '<p class="note">Translations are copied from the sources above, not machine-translated. Lines marked <span class="phcheck">Check with a local</span> are missing or uncertain in our sources. Shona has singular and plural/respectful forms; use the plural form with elders.</p>'+
 '<div class="phbig" id="phbig" role="dialog" aria-modal="true" aria-label="Phrase to show" hidden><div class="phbigin"><p class="phbigen" id="phbigen"></p><p class="phbigsn" id="phbigsn"></p><p class="phbignd" id="phbignd"></p><button class="btn full" type="button" id="phbigclose">Close</button></div></div>'}
function signList(q){q=(q||"").trim().toLowerCase();var L=SIGNS.filter(function(s){return !q||(s[0]+" "+s[1]+" "+s[2]).toLowerCase().indexOf(q)>=0});
 if(!L.length)return '<p class="note" id="signnone">Not in our glossary. Ask someone nearby, or check with a local.</p>';
 return '<dl class="signs">'+L.map(function(s){return '<div class="signrow"><dt>'+esc(s[0])+'</dt><dd>'+esc(s[1])+(s[3]?' <span class="note">('+s[3].split(" ").map(function(k){return cite(k,true)}).join(", ")+')</span>':"")+'</dd></div>'}).join("")+'</dl>'}
function say(text,lang){if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return false;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text.replace(/\(.*?\)/g,"").split("·")[0]);u.lang=lang==="en"?"en-GB":"en-ZA";u.rate=.8;
 var JD=window.DZJingleDuck;u.onstart=function(){if(JD&&!u._d){u._d=1;JD.start()}};u.onend=u.onerror=function(){if(JD&&u._d){u._d=0;JD.end()}};speechSynthesis.speak(u);window.__dzSaid=text;return true}catch(e){return false}}

/* ---------- 2. night safety + emergency numbers ---------- */
var REG=[["harare","Harare"],["bulawayo","Bulawayo"],["vicfalls","Victoria Falls"],["kariba","Kariba & lakeshore"],["east","Eastern Highlands"],["parks","National parks"],["roads","Roads & rural areas"]];
/* [region, day|night|both, tip, source] */
var TIPS=[
 ["harare","day","Walking around town is generally safe where there are lots of people on the streets.","wvHarare"],
 ["harare","day","Be vigilant when leaving banks and ATMs, and do not carry or show large amounts of cash.","fcdoSafe"],
 ["harare","night","After dark avoid walking in high-density suburbs and poorly lit areas. Take a taxi or rideshare to restaurants.","wvHarare"],
 ["harare","night","Roads around State House are closed from 6pm to 6am. Do not loiter, take photos or use GPS navigation there.","fcdoSafe"],
 ["harare","night","Negotiate the taxi fare before you get in if you are not using an app.","wvHarare"],
 ["bulawayo","day","Mugging, pickpocketing and bag-snatching happen in city centres. Keep bags closed and phones out of sight.","fcdoSafe"],
 ["bulawayo","night","City-centre crime is worse after dark and street lighting can be poor: use a taxi recommended by your hotel.","fcdoSafe"],
 ["vicfalls","day","Tourist police in yellow vests patrol the town and the falls and can be trusted.","wvVF"],
 ["vicfalls","day","Touts can be aggressive; it is best to avoid them. The craft markets are safe and traders are polite.","wvVF"],
 ["vicfalls","night","Do not walk the riverside path between the falls and the Victoria Falls Hotel after dark.","wvVF"],
 ["kariba","night","Do not walk around at night: wild animals roam the town.","wvKariba"],
 ["kariba","day","Bilharzia is present in some lakes. Ask locally before swimming.","wvZim"],
 ["east","day","Rivers inside Nyanga National Park are free of bilharzia, unlike much of Zimbabwe.","wvNyanga"],
 ["east","night","Avoid driving outside main towns at night: unlit roads, stray livestock and pedestrians.","fcdoSafe"],
 ["east","day","Take care when visiting farming areas you do not know.","fcdoRegion"],
 ["parks","both","Dangerous animals are on their home turf in the parks. People have been killed. Follow your guide and park rules.","wvHwange"],
 ["parks","day","Many park roads suit only four-wheel-drive vehicles, and you can get stuck, especially in the rainy season.","wvHwange"],
 ["parks","both","Mana Pools has big populations of hippos, crocodiles, elephants and buffalo.","wvMana"],
 ["parks","night","Malaria is present in lower-lying areas in summer: sleep under a net and use repellent in the evening.","wvZim"],
 ["roads","day","Mining areas are often restricted. Turn back if you are stopped and told you cannot enter.","fcdoRegion"],
 ["roads","both","At police checkpoints, if you are asked for a bribe, be firm and politely decline.","wvZim"],
 ["roads","night","There have been serious accidents involving long-distance buses at night. Travel by day where you can.","fcdoSafe"],
 ["roads","night","Keep doors locked and windows closed, and take care at petrol stations at night.","fcdoSafe"],
 ["roads","both","Fuel and water shortages can happen. Carry extra supplies.","wvZim"]
];
/* emergency numbers: only those printed by official sources */
var EMERG=[
 ["Emergency services (ambulance, fire, police)","112","fcdoHelp","From a mobile, ask for the service you need."],
 ["NetOne mobile subscribers","114","fcdoHelp",""],
 ["From a landline","0800 3222 911","fcdoHelp",""],
 ["Zimbabwe Republic Police (Harare)","0242 777 777","usContact","Listed on the US Embassy contact page."],
 ["Fire brigade (Harare)","0242 783 981","usContact","Listed on the US Embassy contact page."]
];
function tel(n){return n.replace(/[^\d+]/g,"")}
function emergPanel(){return '<section class="panel dark" id="emerg"><h2>Emergency numbers</h2><p class="note">Tap a number to call it from your phone. Mobile and landline networks can be unreliable (FCDO).</p><ul class="emlist">'+
 EMERG.map(function(e){return '<li class="emrow"><a class="btn tel" href="tel:'+tel(e[1])+'" data-tel="'+tel(e[1])+'"><span>'+esc(e[0])+'</span><b>'+esc(e[1])+'</b></a><span class="note">'+(e[3]?esc(e[3])+" ":"")+'Source: '+cite(e[2],true)+'</span></li>'}).join("")+
 '</ul><p class="note" id="emnote">Other regional police and ambulance numbers: verify locally with your host. Private ambulance firms are not listed here. The FCDO also notes that Zimbabwe’s emergency response is limited and you may need to arrange your own transport.</p></section>'}
function vSafety(arg){var r=S.sreg||"all",t=S.stime||"all";if(arg&&REG.some(function(x){return x[0]===arg})){r=arg;S.sreg=r}
 return '<h1 class="h-title">Night safety</h1><p class="lede">Day and night tips by area, plus emergency numbers. Zimbabwe generally has a lower crime rate than its neighbours (Wikivoyage); most crime is opportunistic.</p>'+emergPanel()+
 '<div class="panel" id="safetools"><div class="chips" role="group" aria-label="Area">'+'<button class="chip" type="button" data-sreg="all" aria-pressed="'+(r==="all")+'">All areas</button>'+REG.map(function(x){return '<button class="chip" type="button" data-sreg="'+x[0]+'" aria-pressed="'+(r===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'+
 '<div class="chips seg" role="group" aria-label="Time of day">'+[["all","Day & night"],["day","&#9728; Day"],["night","&#9790; Night"]].map(function(x){return '<button class="chip" type="button" data-stime="'+x[0]+'" aria-pressed="'+(t===x[0])+'">'+x[1]+'</button>'}).join("")+'</div></div>'+
 '<div id="safelist" aria-live="polite">'+safeRows(r,t)+'</div>'+srcLine(["fcdoSafe","fcdoRegion","fcdoHelp","usContact","wvZim","wvHarare","wvVF","wvKariba","wvHwange","wvNyanga","wvMana"])}
function safeRows(r,t){var L=TIPS.filter(function(x){return (r==="all"||x[0]===r)&&(t==="all"||x[1]===t||x[1]==="both")});
 return '<p class="note" id="safecount">'+L.length+' tip'+(L.length===1?"":"s")+'</p>'+REG.filter(function(g){return r==="all"||g[0]===r}).map(function(g){var M=L.filter(function(x){return x[0]===g[0]});if(!M.length)return "";
  return '<section class="panel safecard" data-region="'+g[0]+'"><h2>'+g[1]+'</h2><ul class="tips">'+M.map(function(x){return '<li class="tip" data-time="'+x[1]+'"><span class="tipt">'+(x[1]==="night"?"&#9790; Night":x[1]==="day"?"&#9728; Day":"Any time")+'</span> '+esc(x[2])+' <span class="note">('+cite(x[3],true)+')</span></li>'}).join("")+'</ul></section>'}).join("")}

/* ---------- 3. fair prices (DEMO) ---------- */
/* [cat, item, low, high, unit, note]  all DEMO estimates in US$ */
var PR=[
 ["taxi","Short city taxi ride, daytime","2","5","per car","Wikivoyage's Harare page gives about $2–3 in the day as an example."],
 ["taxi","Short city taxi ride, after dark","4","8","per car","Wikivoyage's Harare page gives about $5 at night as an example."],
 ["taxi","Airport to city centre taxi","20","35","per car",""],
 ["taxi","Kombi (shared minibus) hop in town","0.5","1","per seat","FCDO advises avoiding kombis where possible."],
 ["taxi","Victoria Falls town to the falls entrance","3","6","per car",""],
 ["craft","Small soapstone carving","5","15","each",""],
 ["craft","Medium stone sculpture","30","80","each",""],
 ["craft","Beaded bracelet","2","6","each",""],
 ["craft","Woven basket","10","30","each",""],
 ["craft","Simple mbira (thumb piano)","25","60","each",""],
 ["meal","Sadza and stew at a local eatery","3","6","plate",""],
 ["meal","Main course in a tourist-area restaurant","10","20","plate",""],
 ["meal","Meat pie from a bakery","1","2","each",""],
 ["meal","Soft drink (can or bottle)","1","1.5","each",""],
 ["meal","Bottled water, 500 ml","0.5","1.5","each",""]
];
var PRCAT=[["all","All"],["taxi","Taxis & transport"],["craft","Crafts"],["meal","Meals & drinks"]];
function money(n){n=+n;return "US$"+(n%1?n.toFixed(2):n)}
function prRows(c){return PR.filter(function(p){return c==="all"||p[0]===c}).map(function(p){var i=PR.indexOf(p);return '<li class="prow" data-pr="'+i+'"><span><b>'+esc(p[1])+'</b><span class="note"> '+esc(p[4])+(p[5]?" · "+esc(p[5]):"")+'</span></span><span class="prange">'+demo(money(p[2])+"–"+money(p[3]))+'</span></li>'}).join("")}
function vPrices(){var c=S.pcat||"all";
 return '<h1 class="h-title">Fair prices</h1><p class="lede">Rough guide ranges so you can spot overcharging. Every price below is a <b>DEMO estimate</b>, not a real quote: prices change, and vary by town and season.</p>'+
 '<section class="panel dark" id="fairchk"><h2>Is this fair?</h2><label for="fcitem">What are you buying?</label><select id="fcitem">'+PR.map(function(p,i){return '<option value="'+i+'">'+esc(p[1])+'</option>'}).join("")+'</select><label for="fcprice">Price you were quoted (US$)</label><input id="fcprice" type="number" min="0" step="0.5" inputmode="decimal" placeholder="e.g. 10"><button class="btn full" type="button" id="fcbtn">Check the price</button><div id="fcout" aria-live="polite"></div><p class="note">Compared with DEMO ranges only. Agree the price before a ride or before you buy.</p></section>'+
 '<div class="chips" role="group" aria-label="Price category">'+PRCAT.map(function(x){return '<button class="chip" type="button" data-pcat="'+x[0]+'" aria-pressed="'+(c===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'+
 '<ul class="plist" id="plist">'+prRows(c)+'</ul>'+
 '<section class="panel" id="pricetips"><h2>Avoid being overcharged</h2><ul class="tips"><li>Agree the fare before you get into a taxi if you are not using an app ('+cite("wvHarare",true)+').</li><li>Taxis recommended by hotels are usually reliable ('+cite("fcdoSafe",true)+').</li><li>Carry small US$ notes: change is hard to find and change under US$1 may come in ZiG ('+cite("wvZim",true)+').</li><li>Bargaining at craft markets is normal. Stay friendly, and walk away politely if the price feels wrong.</li></ul></section>'}
function fairCheck(i,v){var p=PR[i];if(!p)return "";v=parseFloat(v);if(!(v>=0))return '<p class="fcres warn" id="fcres" data-verdict="none">Type the price you were quoted.</p>';
 var lo=+p[2],hi=+p[3],cls,msg,verdict;
 if(v<lo){verdict="low";cls="ok";msg="Below the DEMO range. Fine, but check what is included."}
 else if(v<=hi){verdict="fair";cls="ok";msg="Looks fair: inside the DEMO range of "+money(lo)+"–"+money(hi)+"."}
 else if(v<=hi*1.5){verdict="high";cls="warn";msg="A bit high: the DEMO range is "+money(lo)+"–"+money(hi)+". Try friendly bargaining."}
 else{verdict="toohigh";cls="bad";msg="Much higher than the DEMO range ("+money(lo)+"–"+money(hi)+"). Ask again, compare, or walk away politely."}
 return '<p class="fcres '+cls+'" id="fcres" data-verdict="'+verdict+'"><b>'+esc(money(v))+' for '+esc(p[1].toLowerCase())+':</b> '+esc(msg)+' <span class="kdemo">DEMO</span></p>'}

/* ---------- 4. money ---------- */
var ZIG=D.ZIG||26;
var MTABS=[
 ["usd","US dollars",['Most shops, taxis, restaurants and activity operators work in US dollars ('+cite("wvZim",true)+').','Small notes are the most useful. US$1 notes are hard to find but used the most; large notes are often refused ('+cite("wvZim",true)+').','ATMs often give US$100 notes, which can be hard to break ('+cite("wvZim",true)+').','It is illegal to leave Zimbabwe with cash worth more than US$2,000 ('+cite("fcdoSafe",true)+').']],
 ["zig","ZiG",['Zimbabwe Gold (ZiG, code ZWG) was introduced in April 2024 ('+cite("wvZim",true)+').','The US dollar remains legal tender alongside it ('+cite("fcdoSafe",true)+').','If your change is less than US$1 you will usually get it in ZiG ('+cite("wvZim",true)+').']],
 ["eco","EcoCash & mobile money",['EcoCash is a mobile-money wallet on an Econet SIM. You need your ID to buy the SIM and again to activate the account ('+cite("wvZim",true)+').','Some banks will only change US dollars into EcoCash because of a banknote shortage ('+cite("wvZim",true)+').','<b>Fee warning:</b> sending, paying and cashing out can each carry a fee. Check the fee on screen before you confirm.','Never share your PIN, and ignore messages asking you to “reverse” a payment.']],
 ["card","Cards",['A growing number of businesses take Visa and Mastercard, but staff may be reluctant ('+cite("wvZim",true)+').','<b>Fee warning:</b> check which currency your card is charged in ('+cite("wvZim",true)+'). Choosing your home currency at the terminal can cost more.','Most suppliers prefer US dollars cash, including some medical providers ('+cite("fcdoSafe",true)+', '+cite("fcdoHealth",true)+').','A 10% restaurant tip is often expected in cash even when you pay by card ('+cite("wvZim",true)+').']],
 ["fx","Exchange",['Exchanging foreign currency anywhere except licensed dealers, such as banks or bureaux de change, is illegal ('+cite("fcdoSafe",true)+').','Street or “black market” currency trading is illegal ('+cite("wvZim",true)+').','International money transfers into Zimbabwe are not always successful ('+cite("fcdoSafe",true)+').']]
];
var MCHK=["Small US$ notes (1s, 5s, 10s)","Tell your bank you are travelling","Know which currency your card will charge in","A second card or payment method","Cash set aside for medical costs (private clinics ask for payment first)","Passport photo-page copy (you need ID for a SIM / EcoCash)","Cash for tips"];
function vMoney(){var t=S.mtab||"usd",m=MTABS.filter(function(x){return x[0]===t})[0]||MTABS[0];
 return '<h1 class="h-title">Money</h1><p class="lede">US dollars, ZiG, EcoCash, cards and exchange: what visitors need to know. General information, not financial advice.</p>'+
 '<div class="ktabs" role="tablist" aria-label="Money topics">'+MTABS.map(function(x){return '<button class="chip" type="button" role="tab" data-mtab="'+x[0]+'" aria-selected="'+(x[0]===m[0])+'" aria-pressed="'+(x[0]===m[0])+'">'+x[1]+'</button>'}).join("")+'</div>'+
 '<section class="panel" id="mpanel" role="tabpanel"><h2>'+m[1]+'</h2><ul class="tips">'+m[2].map(function(l){return '<li>'+l+'</li>'}).join("")+'</ul></section>'+
 '<section class="panel dark" id="conv"><h2>Quick converter '+demo()+'</h2><p class="note">Uses a <b>DEMO rate of 1 US$ = '+ZIG+' ZiG</b>. Not a live or official rate: check a bank before you change money.</p><div class="convrow"><label for="cvusd">US$</label><input id="cvusd" type="number" min="0" step="1" inputmode="decimal" value="10"></div><div class="convrow"><label for="cvzig">ZiG</label><input id="cvzig" type="number" min="0" step="1" inputmode="decimal" value="'+(10*ZIG)+'"></div><p class="note" id="cvout" aria-live="polite">US$10 ≈ '+(10*ZIG)+' ZiG at the DEMO rate</p></section>'+
 checklist("money","Pre-trip money checklist",MCHK)+srcLine(["wvZim","fcdoSafe","fcdoHealth"])}
function checklist(key,title,items){var n=items.filter(function(x,i){return S.ck[key+":"+i]}).length;
 return '<section class="panel kitlist" id="ck-'+key+'"><h2>'+title+'</h2><p class="kprog" id="prog-'+key+'"><b>'+n+' of '+items.length+' done</b></p><div class="kbar"><span style="width:'+Math.round(n/items.length*100)+'%"></span></div>'+
 items.map(function(t,i){var k=key+":"+i;return '<label class="check"><input type="checkbox" data-kc="'+k+'"'+(S.ck[k]?" checked":"")+'><span>'+t+'</span></label>'}).join("")+'</section>'}

/* ---------- 5. food & water ---------- */
var FCHK=["Drink bottled water from a sealed container, or boil tap water first","Brush teeth with bottled or boiled water","Skip ice unless it was made with safe water","Choose food that is fully cooked and served steaming hot","Peel fruit yourself; avoid salads and raw vegetables","Wash hands with soap, or use sanitiser with at least 60% alcohol","Ask locally before swimming in lakes or rivers (bilharzia)","Check vaccines (hepatitis A, typhoid) and malaria tablets with a doctor before you go"];
function vFood(){return '<h1 class="h-title">Food &amp; water</h1><p class="lede">A short health brief for eating and drinking safely in Zimbabwe. Not medical advice: see a travel-health professional before you go.</p>'+
 '<section class="panel" id="fbrief"><h2>The basics</h2><ul class="tips">'+
 '<li><b>Water:</b> boil tap water before drinking. Bottled water is widely available ('+cite("wvZim",true)+').</li>'+
 '<li><b>Food:</b> fully cooked food served hot is safest. Raw salads, unpeeled fruit and unpasteurised milk carry more risk ('+cite("cdcFood",true)+').</li>'+
 '<li><b>Drinks:</b> factory-sealed bottles and cans, and tea or coffee made with just-boiled water, are generally safe ('+cite("cdcFood",true)+').</li>'+
 '<li><b>Swimming:</b> bilharzia (schistosomiasis) is in some lakes and rivers; ask locally first ('+cite("wvZim",true)+', '+cite("cdcZim",true)+').</li>'+
 '<li><b>Cholera:</b> CDC lists localised transmission in parts of Manicaland, Mashonaland Central and Midlands; it is rare in travellers. Safe food, safe water and handwashing help ('+cite("cdcZim",true)+').</li>'+
 '<li><b>Try the food:</b> sadza with stew or relish is the everyday meal, and meat pies make a cheap, safe snack from supermarkets and bakeries ('+cite("wvZim",true)+').</li></ul></section>'+
 checklist("food","Eat-and-drink checklist",FCHK)+
 '<section class="panel dark" id="fclinic"><h2>Feeling unwell?</h2><p>Dial <a href="tel:112" class="tel">112</a> from a mobile for an ambulance ('+cite("fcdoHelp",true)+'). Find the nearest public hospital to your stop:</p><a class="btn full" href="#/help/clinics" id="foodclinic">Open the hospital locator</a></section>'+
 srcLine(["wvZim","cdcFood","cdcZim","fcdoHelp"])}

/* ---------- 7. hospitals (public, verified names only; no phone numbers) ---------- */
/* [name, town, lat, lon, kind, source, exact?]  exact=1: coordinates from the Wikipedia article; otherwise town centre (approx.) */
var HOSP=[
 ["Parirenyatwa Group of Hospitals","Harare",-17.8115,31.0426,"Central hospital (public)","wpPari",1],
 ["Sally Mugabe Central Hospital (Harare Central)","Harare",-17.83,31.05,"Central hospital (public)","wpHCH",0],
 ["Mpilo Central Hospital","Bulawayo",-20.1333,28.5667,"Central hospital (public)","wpMpilo",1],
 ["Bulawayo Central Hospital","Bulawayo",-20.17,28.58,"Central hospital (public)","wpBCH",1],
 ["Victoria Falls Hospital","Victoria Falls",-17.93,25.84,"Government hospital","wpHosp",0],
 ["Kariba District Hospital","Kariba",-16.52,28.80,"District hospital (public)","wpHosp",0],
 ["Binga District Hospital","Binga",-17.62,27.34,"District hospital (public)","wpHosp",0],
 ["Victoria Chitepo Provincial Hospital","Mutare",-18.97,32.67,"Provincial hospital (public)","wpHosp",0],
 ["Nyanga District Hospital","Nyanga",-18.22,32.75,"District hospital (public)","wpHosp",0],
 ["Chipinge District Hospital","Chipinge",-20.19,32.62,"District hospital (public)","wpHosp",0],
 ["Chinhoyi Provincial Hospital","Chinhoyi",-17.36,30.20,"Provincial hospital (public)","wpHosp",0],
 ["Banket District Hospital","Banket",-17.38,30.40,"District hospital (public)","wpHosp",0],
 ["Karoi District Hospital","Karoi",-16.81,29.69,"District hospital (public)","wpHosp",0],
 ["Masvingo General Hospital","Masvingo",-20.07,30.83,"General hospital (public)","wpHosp",0],
 ["Chiredzi District Hospital","Chiredzi",-21.05,31.67,"District hospital (public)","wpHosp",0],
 ["Gwanda Provincial Hospital","Gwanda",-20.94,29.01,"Provincial hospital (public)","wpHosp",0],
 ["Gweru Provincial Hospital","Gweru",-19.45,29.82,"Provincial hospital (public)","wpHosp",0],
 ["Marondera Provincial Hospital","Marondera",-18.19,31.55,"Provincial hospital (public)","wpHosp",0]
];
/* destination coordinates (same as the planner) */
var LL={vicfalls:[-17.93,25.84],batoka:[-17.98,25.80,-14,10],greatzim:[-20.27,30.93],binga:[-17.62,27.33],kariba:[-16.52,28.76],nyanga:[-18.22,32.74],matobo:[-20.55,28.50,-6,10],chimanimani:[-19.80,32.87],hwange:[-18.70,26.90],gonarezhou:[-21.70,31.60],manapools:[-15.77,29.38],easthighlands:[-19.00,32.67],harare:[-17.83,31.05],bulawayo:[-20.15,28.58],banket:[-17.38,30.40]};
function km(a,b,c,d){var R=6371,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
function near(lat,lon,n){return HOSP.map(function(h){return {h:h,k:km(lat,lon,h[2],h[3])}}).sort(function(a,b){return a.k-b.k}).slice(0,n||3)}
function planStops(){try{var j=JSON.parse(localStorage.getItem("dzoka-plan")||"null");return (j&&j.sel||[]).filter(function(id){return LL[id]})}catch(e){return []}}
function clRows(lat,lon,label){var N=near(lat,lon,3);
 return '<section class="panel clgroup" data-from="'+esc(label)+'"><h2>Near '+esc(label)+'</h2><ol class="cllist">'+N.map(function(x,i){var h=x.h;return '<li class="clrow" data-hosp="'+esc(h[0])+'"><b>'+esc(h[0])+'</b><span class="note">'+esc(h[4])+' · '+esc(h[1])+'</span><span class="cldist">≈ '+Math.round(x.k)+' km straight line'+(h[6]?"":" (to "+esc(h[1])+" town centre)")+'</span><span class="note">Source: '+cite(h[5],true)+' · No phone number shown: ask your host or dial 112.</span></li>'}).join("")+
 '</ol><div class="clpriv"><b>Private clinic</b> <span class="kph">Demo placeholder</span><p class="note">Private clinics exist in the main towns. This is a generic placeholder, not a real business. Private clinics usually want payment before treatment, often in US$ cash ('+cite("fcdoHealth",true)+').</p></div></section>'}
function vClinics(arg){var opts='<option value="">Choose a destination…</option>'+DEST.filter(function(d){return LL[d.id]}).map(function(d){return '<option value="'+d.id+'"'+(arg===d.id?" selected":"")+'>'+esc(d.name)+'</option>'}).join("");
 var stops=planStops(),body="";
 if(arg&&LL[arg])body=clRows(LL[arg][0],LL[arg][1],dest(arg).name);
 else if(arg==="plan"){body=stops.length?stops.map(function(id){return clRows(LL[id][0],LL[id][1],dest(id).name)}).join(""):'<p class="note" id="clnoplan">Your Trip Planner has no stops yet. <a href="#/plan">Add some stops</a>, or choose a destination above.</p>'}
 return '<h1 class="h-title">Hospital locator</h1><p class="lede">The nearest major public hospitals to each destination, or to you. Distances are straight-line estimates; roads are longer.</p>'+
 '<section class="panel dark" id="cl112"><p><b>Emergency?</b> Dial <a class="tel" href="tel:112">112</a> from a mobile and ask for an ambulance. Emergency response is limited and you may need to arrange your own transport ('+cite("fcdoHealth",true)+').</p></section>'+
 '<div class="panel" id="cltools"><label for="clfrom">Nearest to a destination</label><select id="clfrom">'+opts+'</select><div class="row"><a class="btn alt" href="#/help/clinics/plan" id="clplan">My planned stops'+(stops.length?" ("+stops.length+")":"")+'</a><button class="btn ghost" type="button" id="clgeo">Use my location</button></div><p class="note" id="clgeonote">Location is used only on this device, only if you allow it, and is never sent anywhere.</p></div>'+
 '<div id="clout" aria-live="polite">'+body+'</div>'+
 '<p class="note">Only hospitals named on public sources are listed, with no phone numbers. Coordinates are the hospital’s own where Wikipedia gives them, otherwise the town centre. '+srcLine(["wpHosp","wpPari","wpMpilo","wpBCH","wpHCH","fcdoHealth"]).replace(/^<p class="note ksrcs">|<\/p>$/g,"")+'</p>'}

/* ---------- 6. offline map ---------- */
var OUT=[31.29,-22.40,31.20,-22.34,31.07,-22.31,30.92,-22.29,30.71,-22.30,30.46,-22.33,30.19,-22.29,29.90,-22.18,29.66,-22.15,29.38,-22.19,29.32,-22.16,29.24,-22.08,29.11,-22.07,29.07,-22.05,29.04,-22.02,29.02,-21.98,29.02,-21.94,29.04,-21.81,29.03,-21.80,28.99,-21.78,28.92,-21.77,28.75,-21.71,28.53,-21.65,28.18,-21.59,28.05,-21.57,28.01,-21.55,27.97,-21.51,27.91,-21.36,27.84,-21.26,27.69,-21.11,27.67,-21.06,27.68,-20.94,27.69,-20.85,27.70,-20.77,27.70,-20.69,27.69,-20.59,27.70,-20.53,27.68,-20.50,27.62,-20.48,27.47,-20.47,27.28,-20.48,27.27,-20.38,27.26,-20.23,27.22,-20.15,27.18,-20.10,27.09,-20.05,26.92,-19.99,26.68,-19.89,26.47,-19.75,26.24,-19.57,26.17,-19.54,26.08,-19.37,25.95,-19.08,25.96,-18.99,25.94,-18.94,25.81,-18.80,25.78,-18.72,25.76,-18.65,25.56,-18.44,25.49,-18.35,25.44,-18.23,25.38,-18.14,25.34,-18.10,25.28,-18.04,25.24,-17.97,25.22,-17.92,25.24,-17.84,25.26,-17.79,25.45,-17.85,25.56,-17.85,25.64,-17.82,25.74,-17.86,25.86,-17.95,26.00,-17.97,26.14,-17.91,26.33,-17.93,26.58,-18.02,26.78,-18.04,27.02,-17.96,27.24,-17.73,27.44,-17.51,27.64,-17.26,27.76,-17.06,27.93,-16.90,28.16,-16.77,28.40,-16.66,28.76,-16.53,28.83,-16.42,28.86,-16.31,28.86,-16.14,28.88,-16.04,28.91,-15.99,28.97,-15.95,29.05,-15.90,29.29,-15.78,29.49,-15.70,29.73,-15.64,29.99,-15.64,30.25,-15.64,30.40,-15.64,30.40,-15.80,30.41,-15.98,30.44,-16.00,30.63,-16.00,30.94,-16.01,31.24,-16.02,31.43,-16.15,31.49,-16.18,31.69,-16.21,31.94,-16.43,32.24,-16.45,32.45,-16.52,32.64,-16.59,32.74,-16.68,32.81,-16.70,32.90,-16.70,32.95,-16.71,32.94,-16.78,32.88,-16.88,32.88,-17.04,32.97,-17.25,32.98,-17.44,32.95,-17.77,32.96,-18.08,32.96,-18.20,32.98,-18.27,33.00,-18.31,32.99,-18.36,32.94,-18.49,32.90,-18.63,32.90,-18.69,32.88,-18.73,32.85,-18.76,32.72,-18.83,32.70,-18.87,32.70,-18.94,32.72,-19.00,32.77,-19.02,32.83,-19.06,32.85,-19.10,32.85,-19.15,32.83,-19.24,32.78,-19.39,32.83,-19.56,32.89,-19.67,32.97,-19.80,33.01,-19.87,33.00,-19.93,32.99,-19.98,32.87,-20.22,32.78,-20.36,32.67,-20.52,32.53,-20.61,32.49,-20.66,32.48,-20.71,32.48,-20.83,32.48,-20.95,32.35,-21.14,32.43,-21.30,32.41,-21.31,32.37,-21.33,32.19,-21.52,32.02,-21.70,31.89,-21.83,31.74,-21.98,31.57,-22.15,31.43,-22.30,31.29,-22.40];
var LON0=25.1,LAT0=-15.5,SC=52,K=Math.cos(19*Math.PI/180);
function px(lat,lon){return [(lon-LON0)*K*SC,(LAT0-lat)*SC]}
function vMap(arg){var sel=(arg&&LL[arg])?arg:(S.mpin&&LL[S.mpin]?S.mpin:"");var showH=S.mhosp!==false;
 var pts=[],i;for(i=0;i<OUT.length;i+=2){var p=px(OUT[i+1],OUT[i]);pts.push(p[0].toFixed(1)+" "+p[1].toFixed(1))}
 var h='<svg id="kitsvg" viewBox="-12 -12 424 388" role="group" aria-label="Offline map of Zimbabwe with a pin for every Dzoka destination" focusable="false"><path class="zwland" d="M'+pts.join("L")+'Z"/>';
 if(showH)HOSP.forEach(function(x){var q=px(x[2],x[3]);h+='<g class="khosp" transform="translate('+q[0].toFixed(1)+' '+q[1].toFixed(1)+')" aria-hidden="true"><rect x="-4" y="-4" width="8" height="8" rx="1.5"/><path d="M-2.5 0H2.5M0 -2.5V2.5"/></g>'});
 DEST.forEach(function(d){if(!LL[d.id])return;var q=px(LL[d.id][0],LL[d.id][1]),q0=q[0]+(LL[d.id][2]||0),q1=q[1]+(LL[d.id][3]||0),on=d.id===sel;
  h+='<g class="kpin'+(on?" on":"")+'" transform="translate('+q0.toFixed(1)+' '+q1.toFixed(1)+')" data-kpin="'+d.id+'" role="button" tabindex="0" aria-pressed="'+on+'" aria-label="'+esc(d.name)+'"><circle class="hit" r="14"/><circle class="dot" r="'+(on?7:5.5)+'"/></g>'});
 h+='</svg>';
 return '<h1 class="h-title">Offline map</h1><p class="lede">Every Dzoka destination on a map that is drawn in the page: it works with no map tiles and no signal once this page has loaded. Tap a pin.</p>'+
 '<div class="panel" id="kitmap">'+h+'<div class="row"><button class="chip" type="button" id="mhosp" aria-pressed="'+showH+'">&#10010; Hospitals</button><span class="note">'+DEST.filter(function(d){return LL[d.id]}).length+' destinations · '+HOSP.length+' public hospitals</span></div><div id="kmapinfo" aria-live="polite">'+mapInfo(sel)+'</div></div>'+
 '<section class="panel" id="osmbox"><h2>Street map (online)</h2><p class="note">Optional: load a small OpenStreetMap street map around the selected place. Needs a connection; not loaded in Lite mode.</p><button class="btn alt full" type="button" id="osmbtn"'+(lite()?" disabled":"")+'>'+(lite()?"Street map is off in Lite mode":"Show street map")+'</button><div id="osmwrap"></div></section>'+
 '<section class="panel dark" id="offbox"><h2>Save for offline</h2><p class="note">Keeps the toolkit, phrasebook and this map on your phone so they open without a signal. Nothing is sent anywhere.</p><button class="btn full" type="button" id="offbtn">Save for offline</button><p class="note" id="offstat" aria-live="polite">'+(S.offline?"Saved on this device.":"Not saved yet.")+'</p></section>'+
 '<p class="note">Outline: Natural Earth (public domain). Pin positions are approximate. Street map tiles &copy; '+cite("osm")+'.</p>'}
function mapInfo(id){if(!id)return '<p class="note" id="kmapnone">Tap a pin to see the place, its nearest hospital and links.</p>';var d=dest(id),n=near(LL[id][0],LL[id][1],1)[0];
 return '<div class="kmapcard" data-sel="'+id+'"><h3>'+esc(d.name)+'</h3><p class="note">'+esc(d.region)+' · '+esc(d.tag)+'</p><p class="note">Nearest public hospital: <b>'+esc(n.h[0])+'</b> (≈ '+Math.round(n.k)+' km)</p><div class="row"><a class="btn alt" href="#/d/'+id+'">Open '+esc(d.name)+'</a><a class="btn ghost" href="#/help/clinics/'+id+'">Hospitals</a></div></div>'}
function t2(lat,lon,z){var n=Math.pow(2,z),x=(lon+180)/360*n,r=lat*Math.PI/180,y=(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n;return [x,y]}
function osm(id){var w=$("#osmwrap");if(!w)return;if(lite()){w.innerHTML='<p class="note">Street map is off in Lite mode.</p>';return}
 if(!navigator.onLine){w.innerHTML='<p class="note" id="osmoff">You look offline. The drawn map above still works.</p>';return}
 var l=LL[id]||LL.harare,z=12,t=t2(l[0],l[1],z),cx=Math.floor(t[0]),cy=Math.floor(t[1]),fx=t[0]-cx,fy=t[1]-cy,img="";
 for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++)img+='<img class="osmt" alt="" width="128" height="128" loading="lazy" src="https://tile.openstreetmap.org/'+z+'/'+(cx+dx)+'/'+(cy+dy)+'.png" style="left:'+((dx+1)*128)+'px;top:'+((dy+1)*128)+'px">';
 w.innerHTML='<div class="osm" id="osm" role="img" aria-label="Street map around '+esc((dest(id)||{name:"Harare"}).name)+'"><div class="osmin">'+img+'<span class="osmpin" style="left:'+(128+fx*128)+'px;top:'+(128+fy*128)+'px"></span></div></div><p class="note osmcredit">Map data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>. 9 tiles, loaded once on request.</p>'}
var CACHE=["./","index.html","style.css","app.js","data.js","credits.js","toolkit.js","plan.js","voice.js","fonts/manrope-latin-var.woff2","brand/dzoka-icon.svg","brand/dzoka-icon-light.svg"];
function offline(){var st=$("#offstat");try{localStorage.setItem("dzoka-kit-offline","1")}catch(e){}S.offline=true;save();
 if(!("serviceWorker" in navigator)){if(st)st.textContent="This browser cannot keep pages offline, but the drawn map still works without tiles once loaded.";return}
 if(st)st.textContent="Saving…";
 navigator.serviceWorker.register("sw.js").then(function(){if(st)st.textContent="Saved on this device. The toolkit and map will open without a signal."}).catch(function(){if(st)st.textContent="Could not save offline here. The drawn map still works without tiles once loaded."})}

/* ---------- 8. lost passport ---------- */
var PSTEPS=[
 ["Get a police report","Report the loss at the nearest police station and ask for a written report. Immigration may ask to see it when you leave, to explain why you have no proof of entry.","fcdoSafe"],
 ["Contact your embassy or high commission","Use the finder below. Tell them your name, date of birth, passport number if you know it, and travel dates.",""],
 ["Apply for an emergency travel document","Your embassy will tell you how to replace your passport or get an emergency travel document to fly home.","ukEtd"],
 ["Sort out your entry record with Zimbabwe immigration","Ask the Department of Immigration about your visa or entry stamp. Take the police report and your new document.","zimImm"],
 ["Keep copies from now on","Carry a copy of your passport photo page and visa; leave the original somewhere safe.","fcdoSafe"]
];
/* embassies: only details printed on the official page linked */
var EMB=[
 ["uk","United Kingdom","British Embassy Harare","3 Norfolk Road, Mount Pleasant, Harare","",["FCDO London (24 hours)","+44 20 7008 5000"],"ukEmb","Emergency travel document: "+'<a href="'+SRC.ukEtd[1]+'" target="_blank" rel="noopener">gov.uk/emergency-travel-document</a>'],
 ["us","United States","U.S. Embassy Harare","2 Lorraine Drive, Bluffhill, Harare","+263 867 701 1000",null,"usContact","Lost US passports are replaced by the embassy’s consular section."],
 ["za","South Africa","South African Embassy, Harare","7 Elcombe Road, Belgravia, Harare","+263 242 251 843",null,"saEmb",""],
 ["de","Germany","Embassy of the Federal Republic of Germany, Harare","30 Ceres Road, Avondale, Harare","+263 242 308 655",["Emergency, outside opening hours (German citizens)","+263 772 568 343"],"deEmb",""],
 ["au","Australia","Australian Embassy, Harare","1 Green Close, Borrowdale, Harare","+263 861 200 2100",["Emergency (Canberra)","+61 2 6261 3305"],"auEmb",""],
 ["ca","Canada","Embassy of Canada, Harare","45 Baines Avenue, Harare","+263 86 7700 8600",null,"caEmb","Emergency consular help is available 24/7."]
];
function vPass(){var n=PSTEPS.filter(function(x,i){return S.ck["pass:"+i]}).length,nat=S.nat||"";
 return '<h1 class="h-title">Lost passport</h1><p class="lede">Step by step: police report, embassy, emergency travel document and Zimbabwe immigration. Tick each step as you go; ticks stay on this device.</p>'+
 '<section class="panel kitlist" id="ck-pass"><p class="kprog" id="prog-pass"><b>'+n+' of '+PSTEPS.length+' steps done</b></p><div class="kbar"><span style="width:'+Math.round(n/PSTEPS.length*100)+'%"></span></div><ol class="psteps">'+
 PSTEPS.map(function(s,i){var k="pass:"+i;return '<li class="pstep'+(S.ck[k]?" done":"")+'"><label class="check"><input type="checkbox" data-kc="'+k+'"'+(S.ck[k]?" checked":"")+'><span><b>'+(i+1)+'. '+esc(s[0])+'</b><br><span class="note">'+esc(s[1])+(s[2]?' ('+cite(s[2],true)+')':"")+'</span></span></label></li>'}).join("")+'</ol></section>'+
 '<section class="panel dark" id="embfind"><h2>Embassy finder</h2><label for="natsel">Your nationality</label><select id="natsel"><option value="">Choose…</option>'+EMB.map(function(e){return '<option value="'+e[0]+'"'+(nat===e[0]?" selected":"")+'>'+esc(e[1])+'</option>'}).join("")+'<option value="other"'+(nat==="other"?" selected":"")+'>Another country</option></select><div id="natout" aria-live="polite">'+embCard(nat)+'</div></section>'+
 '<p class="note">Addresses and numbers are copied from each government’s official page (linked). Check the page before you go: details can change.</p>'}
function embCard(c){if(!c)return '<p class="note">Choose your nationality to see your embassy.</p>';
 if(c==="other")return '<div class="embcard" data-emb="other"><p>We only list embassies we could verify on an official government page. <b>Check your government’s travel site</b> for your nearest embassy or consulate in Zimbabwe.</p></div>';
 var e=EMB.filter(function(x){return x[0]===c})[0];if(!e)return "";
 return '<div class="embcard" data-emb="'+e[0]+'"><h3>'+esc(e[2])+'</h3><p>'+esc(e[3])+'</p>'+(e[4]?'<p><a class="btn alt tel" href="tel:'+tel(e[4])+'">Call '+esc(e[4])+'</a></p>':"")+(e[5]?'<p class="note">'+esc(e[5][0])+': <a class="tel" href="tel:'+tel(e[5][1])+'">'+esc(e[5][1])+'</a></p>':"")+(e[7]?'<p class="note">'+e[7]+'</p>':"")+'<p class="note">Official page: '+cite(e[6])+'</p></div>'}

/* ---------- 9. etiquette ---------- */
var ET=[
 ["greet","Greetings",['Greet and acknowledge people when you enter a space, before you ask for anything ('+cite("wvZim",true)+').','In small towns and villages people exchange pleasantries as they pass; a simple hello or “how are you?” is enough ('+cite("wvZim",true)+').','In rural areas, support your right forearm with your left hand when you shake hands or hand over something valuable. A firm, polite handshake is fine for visitors ('+cite("wvZim",true)+').','Respect for elders matters: avoid contradicting or publicly disagreeing with older people ('+cite("wvZim",true)+').']],
 ["dress","Dress",['It is illegal for civilians to wear camouflage clothing of any kind ('+cite("fcdoSafe",true)+').','For villages, churches and ceremonies, ask your guide or host what to wear.']],
 ["tip","Tipping",['Tipping is not expected everywhere; a 10% restaurant tip is common where no service charge has been added ('+cite("wvZim",true)+').','Tips are often expected in cash, even if you pay the bill by card ('+cite("wvZim",true)+').']],
 ["photo","Photography",['It is illegal to photograph government offices, airports, military sites, political party offices, official residences and embassies without permission ('+cite("fcdoSafe",true)+').','No photos around State House in Harare; the roads there close from 6pm to 6am ('+cite("fcdoSafe",true)+').','Posting photos or comments online can be treated as journalism, which needs accreditation ('+cite("fcdoSafe",true)+').','Ask people before you take their picture.']],
 ["village","Villages & sacred sites",['Go with a local guide and follow their lead on where to walk and what not to touch.','Ask before taking photos at shrines, graves or ceremonies; some places are not for cameras.','Greet the elders first; learning a few Shona or Ndebele phrases goes a long way with older and rural people ('+cite("wvZim",true)+').','Avoid political discussions: locals generally avoid them ('+cite("wvZim",true)+').']]
];
var QUIZ=[
 ["Wearing camouflage clothing is fine for tourists.",false,"It is illegal for civilians to wear camouflage in Zimbabwe (FCDO)."],
 ["You can photograph airports and government buildings if no one stops you.",false,"Photographing government offices, airports and military sites is illegal without permission (FCDO)."],
 ["In rural areas, supporting your right forearm with your left hand during a handshake shows respect.",true,"It signals the “weight” of the greeting or gift (Wikivoyage)."],
 ["Restaurant tips are often expected in cash, even when you pay by card.",true,"Wikivoyage notes the 10% tip is often paid in cash."],
 ["Changing money with a street dealer is legal if the rate is good.",false,"Only licensed dealers such as banks or bureaux de change may exchange currency (FCDO)."],
 ["It is polite to greet people before asking them for directions.",true,"Greeting first is expected (Wikivoyage)."]
];
function vEtiq(){var t=S.etab||"greet",m=ET.filter(function(x){return x[0]===t})[0]||ET[0],q=S.quiz||{};var score=QUIZ.filter(function(x,i){return q[i]!==undefined&&q[i]===x[1]}).length,ans=Object.keys(q).length;
 return '<h1 class="h-title">Etiquette</h1><p class="lede">Greetings, dress, tipping, photography and visiting villages or sacred sites. Visitors are not expected to know every custom; trying is appreciated.</p>'+
 '<div class="ktabs" role="tablist" aria-label="Etiquette topics">'+ET.map(function(x){return '<button class="chip" type="button" role="tab" data-etab="'+x[0]+'" aria-selected="'+(x[0]===m[0])+'" aria-pressed="'+(x[0]===m[0])+'">'+x[1]+'</button>'}).join("")+'</div>'+
 '<section class="panel" id="epanel" role="tabpanel"><h2>'+m[1]+'</h2><ul class="tips">'+m[2].map(function(l){return '<li>'+l+'</li>'}).join("")+'</ul></section>'+
 '<section class="panel dark" id="quiz"><h2>Did you know? Quick quiz</h2><p class="note">Tap a card, then answer true or false.</p><div class="flips">'+QUIZ.map(function(x,i){var a=q[i],done=a!==undefined,right=done&&a===x[1];
  return '<div class="flip'+(done?" done":"")+'" data-q="'+i+'"><p class="fq">'+esc(x[0])+'</p>'+(done?'<p class="fa '+(right?"ok":"bad")+'"><b>'+(right?"Correct":"Not quite")+':</b> '+(x[1]?"True":"False")+'. '+esc(x[2])+'</p>':'<div class="row"><button class="mini" type="button" data-qa="'+i+':1">True</button><button class="mini" type="button" data-qa="'+i+':0">False</button></div>')+'</div>'}).join("")+
 '</div><p class="kprog" id="qscore"><b>'+score+' of '+QUIZ.length+' correct</b>'+(ans?' · '+ans+' answered':"")+'</p><button class="mini" type="button" id="qreset">Start again</button></section>'+srcLine(["wvZim","fcdoSafe"])}

/* ---------- hub ---------- */
var FEAT=[
 ["phrases","Phrasebook","&#128172;","Shona, Ndebele and English phrases, big show-to-someone cards, play-aloud and a sign helper."],
 ["safety","Night safety","&#9790;","Day and night tips by area, and emergency numbers you can tap to call."],
 ["prices","Fair prices","&#9878;","Example taxi, craft and meal ranges (DEMO) and an “is this fair?” checker."],
 ["money","Money","&#128181;","US dollars, ZiG, EcoCash, cards, exchange, a DEMO converter and a checklist."],
 ["food","Food & water","&#128167;","Eat and drink safely, with a checklist and a link to the hospital locator."],
 ["map","Offline map","&#128506;","Every destination on a map that works without tiles or signal."],
 ["clinics","Hospital locator","&#10010;","Nearest major public hospitals to each stop, or to you."],
 ["passport","Lost passport","&#128706;","Step-by-step with ticks, plus an embassy finder."],
 ["etiquette","Etiquette","&#129309;","Greetings, dress, tipping, photo rules and a quick quiz."]
];
function vHub(){return '<h1 class="h-title">Visitor toolkit</h1><p class="lede">Practical help for your trip: language, safety, money, health and what to do if things go wrong. Facts are linked to their sources; example prices and rates are marked DEMO.</p>'+
 '<div class="kitgrid" id="kithub">'+FEAT.map(function(f){return '<a class="kitcard" href="#/help/'+f[0]+'" data-kit="'+f[0]+'"><span class="kico" aria-hidden="true">'+f[2]+'</span><span><b>'+esc(f[1])+'</b><span class="note">'+esc(f[3])+'</span></span></a>'}).join("")+'</div>'+
 '<section class="panel dark" id="hub112"><p><b>Emergency:</b> dial <a class="tel" href="tel:112">112</a> from a mobile (ambulance, fire, police). Source: '+cite("fcdoHelp",true)+'</p></section>'}

var VIEWS={phrases:vPhrases,safety:vSafety,prices:vPrices,money:vMoney,food:vFood,map:vMap,clinics:vClinics,passport:vPass,etiquette:vEtiq};
var cur="";
function parts(){return (location.hash||"").replace(/^#\/?/,"").split("/")}
function view(arg){cur=VIEWS[arg]?arg:"";var a2=parts()[2];var back=cur?'<button class="back" data-go="#/help">&larr; Visitor toolkit</button>':'<button class="back" data-go="#/explore">&larr; Explore</button>';
 return back+'<div id="kit" data-kit="'+(cur||"hub")+'">'+(cur?VIEWS[cur](a2):vHub())+'</div>'}
function rer(){var k=$("#kit");if(!k)return;k.innerHTML=(cur?VIEWS[cur](parts()[2]):vHub())}
function prog(key,total){var n=0;for(var i=0;i<total;i++)if(S.ck[key+":"+i])n++;var p=$("#prog-"+key);if(p)p.innerHTML="<b>"+n+" of "+total+(key==="pass"?" steps":"")+" done</b>";var b=$("#ck-"+key+" .kbar span");if(b)b.style.width=Math.round(n/total*100)+"%"}
var bound=false;
function bind(){if(bound)return;bound=true;var app=$("#app");
 app.addEventListener("click",function(e){if(!$("#kit"))return;var b;
  if((b=e.target.closest("[data-phcat]"))){S.phcat=b.dataset.phcat;save();$$("[data-phcat]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});$("#phlist").innerHTML=phRows();return}
  if((b=e.target.closest("[data-phshow]"))){var p=PH[+b.dataset.phshow],o=$("#phbig");$("#phbigen").textContent=p[1];$("#phbigsn").textContent=p[2]?"Shona: "+p[2]:"Shona: check with a local";$("#phbignd").textContent=p[3]?"Ndebele: "+p[3]:"Ndebele: check with a local";o.hidden=false;document.body.classList.add("kitbig");$("#phbigclose").focus();return}
  if(e.target.closest("#phbigclose")||e.target.id==="phbig"){$("#phbig").hidden=true;document.body.classList.remove("kitbig");return}
  if((b=e.target.closest("[data-phsay]"))){var q=PH[+b.dataset.phsay],ok=say(b.dataset.lang==="nd"?q[3]:q[2],b.dataset.lang);b.setAttribute("data-said",ok?"1":"0");if(!ok)b.textContent="No voice on this device";return}
  if((b=e.target.closest("[data-sreg]"))){S.sreg=b.dataset.sreg;save();$$("[data-sreg]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});$("#safelist").innerHTML=safeRows(S.sreg,S.stime||"all");return}
  if((b=e.target.closest("[data-stime]"))){S.stime=b.dataset.stime;save();$$("[data-stime]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});$("#safelist").innerHTML=safeRows(S.sreg||"all",S.stime);return}
  if((b=e.target.closest("[data-pcat]"))){S.pcat=b.dataset.pcat;save();$$("[data-pcat]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))});$("#plist").innerHTML=prRows(S.pcat);return}
  if((b=e.target.closest(".prow"))){var sel=$("#fcitem");if(sel){sel.value=b.dataset.pr;$("#fcprice").focus()}return}
  if(e.target.closest("#fcbtn")){$("#fcout").innerHTML=fairCheck(+$("#fcitem").value,$("#fcprice").value);return}
  if((b=e.target.closest("[data-mtab]"))){S.mtab=b.dataset.mtab;save();rer();var t=$('[data-mtab="'+S.mtab+'"]');if(t)t.focus();return}
  if((b=e.target.closest("[data-etab]"))){S.etab=b.dataset.etab;save();rer();var t2=$('[data-etab="'+S.etab+'"]');if(t2)t2.focus();return}
  if((b=e.target.closest("[data-qa]"))){var a=b.dataset.qa.split(":");S.quiz=S.quiz||{};S.quiz[a[0]]=a[1]==="1";save();rer();var f=$('.flip[data-q="'+a[0]+'"]');if(f)f.scrollIntoView({block:"nearest"});return}
  if(e.target.closest("#qreset")){S.quiz={};save();rer();return}
  if((b=e.target.closest("[data-kpin]"))){pickPin(b.dataset.kpin);return}
  if(e.target.closest("#mhosp")){S.mhosp=S.mhosp===false;save();rer();return}
  if(e.target.closest("#osmbtn")){osm(S.mpin||"harare");return}
  if(e.target.closest("#offbtn")){offline();return}
  if(e.target.closest("#clgeo")){geo();return}
 });
 app.addEventListener("keydown",function(e){var b=e.target.closest&&e.target.closest("[data-kpin]");if(b&&(e.key==="Enter"||e.key===" ")){e.preventDefault();pickPin(b.dataset.kpin)}
  if(e.key==="Escape"&&$("#phbig")&&!$("#phbig").hidden){$("#phbig").hidden=true;document.body.classList.remove("kitbig")}});
 app.addEventListener("input",function(e){if(!$("#kit"))return;var id=e.target.id;
  if(id==="phsearch"){S.phq=e.target.value;$("#phlist").innerHTML=phRows()}
  else if(id==="signq"){$("#signout").innerHTML=signList(e.target.value)}
  else if(id==="cvusd"){var v=parseFloat(e.target.value)||0;$("#cvzig").value=Math.round(v*ZIG*100)/100;$("#cvout").textContent="US$"+v+" ≈ "+(Math.round(v*ZIG*100)/100)+" ZiG at the DEMO rate"}
  else if(id==="cvzig"){var z=parseFloat(e.target.value)||0,u=Math.round(z/ZIG*100)/100;$("#cvusd").value=u;$("#cvout").textContent=z+" ZiG ≈ US$"+u+" at the DEMO rate"}
  else if(id==="fcprice"&&$("#fcres")){$("#fcout").innerHTML=fairCheck(+$("#fcitem").value,e.target.value)}});
 app.addEventListener("change",function(e){if(!$("#kit"))return;var k=e.target.dataset&&e.target.dataset.kc;
  if(k){S.ck[k]=e.target.checked;save();var key=k.split(":")[0];prog(key,key==="money"?MCHK.length:key==="food"?FCHK.length:PSTEPS.length);var li=e.target.closest(".pstep");if(li)li.classList.toggle("done",e.target.checked);return}
  if(e.target.id==="natsel"){S.nat=e.target.value;save();$("#natout").innerHTML=embCard(S.nat);return}
  if(e.target.id==="clfrom"&&e.target.value){location.hash="#/help/clinics/"+e.target.value;return}
  if(e.target.id==="fcitem"&&$("#fcres")){$("#fcout").innerHTML=fairCheck(+e.target.value,$("#fcprice").value)}});
 window.addEventListener("online",function(){var b=$("#osmbtn");if(b&&!lite())b.disabled=false});
}
function pickPin(id){S.mpin=id;save();$$("[data-kpin]").forEach(function(g){var on=g.dataset.kpin===id;g.classList.toggle("on",on);g.setAttribute("aria-pressed",String(on));var c=g.querySelector(".dot");if(c)c.setAttribute("r",on?7:5.5)});$("#kmapinfo").innerHTML=mapInfo(id);if($("#osm"))osm(id)}
function geo(){var n=$("#clgeonote");if(!navigator.geolocation){n.textContent="Location is not available on this device. Choose a destination instead.";return}
 n.textContent="Asking for your location…";
 navigator.geolocation.getCurrentPosition(function(p){n.textContent="Using your location on this device only.";$("#clout").innerHTML=clRows(p.coords.latitude,p.coords.longitude,"your location")},function(){n.textContent="Location was not shared. Choose a destination instead."},{timeout:10000,maximumAge:600000})}
function liteSync(){var b=$("#osmbtn");if(!b)return;b.disabled=lite();b.textContent=lite()?"Street map is off in Lite mode":"Show street map";if(lite()&&$("#osm"))$("#osmwrap").innerHTML='<p class="note">Street map is off in Lite mode.</p>'}
window.DZKit={view:view,bind:bind,liteSync:liteSync,feats:FEAT.map(function(f){return f[0]}),
 state:function(){return S},hosp:HOSP,emerg:EMERG,emb:EMB,phrases:PH,near:near,fair:function(i,v){var d=document.createElement("div");d.innerHTML=fairCheck(i,v);var r=d.firstChild;return r?r.getAttribute("data-verdict"):null},
 safetyRegion:function(id){var m={vicfalls:"vicfalls",batoka:"vicfalls",kariba:"kariba",binga:"kariba",hwange:"parks",manapools:"parks",gonarezhou:"parks",matobo:"parks",nyanga:"east",chimanimani:"east",easthighlands:"east",harare:"harare",banket:"roads",bulawayo:"bulawayo",greatzim:"roads"};return m[id]||"all"}};
})();
