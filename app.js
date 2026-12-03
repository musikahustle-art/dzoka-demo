(function(){
"use strict";
var ZIG=26; // example rate, assumption
var VAT_RATE=0.155, VAT_THRESHOLD=25000;
var CITIES=["Harare","Bulawayo","Victoria Falls","Banket"];
var STAYS=[
{id:1,name:"Avondale Garden Cottage",city:"Harare",kind:"harare",price:65,reg:"ZTA-DEMO-0001",cat:"Self-catering cottage",exp:"31 Mar 2027",host:"Tendai M.",blurb:"Quiet cottage under jacaranda trees, 10 minutes from the CBD. Solar backup and fast Wi-Fi.",am:["Wi-Fi","Solar backup","Garden","Parking"]},
{id:2,name:"Borrowdale Lodge",city:"Harare",kind:"harare2",price:95,reg:"ZTA-DEMO-0002",cat:"Lodge",exp:"30 Jun 2027",host:"Rudo & Farai",blurb:"Six-room lodge with a pool, breakfast on the veranda and airport transfers on request.",am:["Pool","Breakfast","Airport transfer","Wi-Fi"]},
{id:3,name:"Matsheumhlope Guesthouse",city:"Bulawayo",kind:"bulawayo",price:55,reg:"ZTA-DEMO-0003",cat:"Guesthouse",exp:"15 Nov 2027",host:"Nomsa D.",blurb:"Family-run guesthouse near the granite hills, close to the railway museum and Centenary Park.",am:["Breakfast","Wi-Fi","Secure parking","Braai area"]},
{id:4,name:"Mist View Lodge",city:"Victoria Falls",kind:"falls",price:140,reg:"ZTA-DEMO-0004",cat:"Lodge",exp:"28 Feb 2027",host:"Chipo & Dan",blurb:"Hear the Falls from your deck. Ten minutes from the rainforest entrance, sunset drinks included.",am:["Deck","Pool","Breakfast","Transfers"]},
{id:5,name:"Zambezi Riverside Tents",city:"Victoria Falls",kind:"river",price:120,reg:"ZTA-DEMO-0005",cat:"Tented camp",exp:"31 Aug 2027",host:"Blessing K.",blurb:"Six safari tents on the riverbank with private decks. Elephants walk through at dusk.",am:["River deck","Breakfast","Guide on call","Solar power"]},
{id:6,name:"Maize Valley Farm Stay",city:"Banket",kind:"farm",price:48,reg:"ZTA-DEMO-0006",cat:"Farm stay",exp:"30 Sep 2027",host:"Tinashe & Mary",blurb:"Working maize and horticulture farm, 15 minutes from Banket. Pick your own vegetables, farm dinners, early sunrises.",am:["Farm dinner","Tours","Wi-Fi at house","Parking"]}
];
var FOOD=[
{id:1,name:"Mbuya's Kitchen",city:"Harare",type:"Traditional Zimbabwean",hours:"Tue to Sun, 11:00 to 21:00",menu:[["Sadza, beef stew and covo",6.5],["Road runner chicken, peanut butter greens",7],["Mazondo (cow heel) pot",8],["Maheu or ginger beer",1.5]]},
{id:2,name:"Braai & Bantu",city:"Bulawayo",type:"Braai grill",hours:"Daily, 12:00 to 22:00",menu:[["Mixed braai platter for two",18],["Boerewors roll and chips",5],["Umngqusho and grilled bream",9],["Amarula malva pudding",4]]},
{id:3,name:"Falls Table",city:"Victoria Falls",type:"Contemporary African",hours:"Daily, 07:00 to 23:00",menu:[["Kapenta tacos",9],["Crocodile tail skewers",14],["Zambezi bream, sweet potato mash",16],["Baobab sorbet",5]]},
{id:4,name:"The Farm Table",city:"Banket",type:"Farm-to-table",hours:"Fri to Sun, 10:00 to 17:00",menu:[["Farm breakfast: eggs, tomato, bread",6],["Garden vegetable relish plate",5],["Slow-cooked goat, sadza",10],["Fresh lemon and mint cooler",2]]}
];
var ACTS=[
{id:1,name:"Victoria Falls Guided Walk and Rainforest",type:"Attraction",city:"Victoria Falls",dur:"3 hours",price:30,desc:"Walk the rim with a local guide, learn the Mosi-oa-Tunya story, bring a raincoat."},
{id:2,name:"Great Zimbabwe Heritage Tour",type:"Cultural experience",city:"Masvingo",dur:"Full day",price:45,desc:"Guided tour of the stone ruins, a local storyteller and a traditional lunch."},
{id:3,name:"Sunset Cruise on the Zambezi",type:"Activity",city:"Victoria Falls",dur:"2 hours",price:55,desc:"Open boat cruise with drinks and snacks, hippos and birdlife along the bank."}
];
var PAY=[["ecocash","EcoCash","Mobile wallet"],["innbucks","InnBucks","Mobile wallet"],["zipit","ZIPIT","Bank to bank"],["card","Card","Visa / Mastercard"]];
var $=function(s,r){return (r||document).querySelector(s)};
var app=$("#app");
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var state={city:"All",book:{in:"",out:"",guests:2,method:"ecocash"},host:{name:"",email:"",reg:"",cat:"Guesthouse",exp:"",file:""},receipt:null,checks:{}};
function usd(n){return "US$"+n.toLocaleString("en-US",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function zig(n){return "ZiG "+Math.round(n*ZIG).toLocaleString("en-US")}

/* illustrated placeholders */
function svg(parts,label){return '<svg class="art" viewBox="0 0 320 180" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg">'+parts+'<text x="8" y="172" font-family="Impact,sans-serif" font-size="10" fill="#fff6e6" opacity=".8">'+esc(label)+' · illustration</text></svg>'}
function sky(a,b){return '<defs><linearGradient id="g'+a.slice(1)+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="320" height="180" fill="url(#g'+a.slice(1)+')"/>'}
function house(x,y,w,c,roof){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="46" fill="'+c+'" stroke="#1C1208" stroke-width="2"/><polygon points="'+(x-6)+','+y+' '+(x+w/2)+','+(y-26)+' '+(x+w+6)+','+y+'" fill="'+roof+'" stroke="#1C1208" stroke-width="2"/><rect x="'+(x+w/2-8)+'" y="'+(y+18)+'" width="16" height="28" fill="#1C1208"/><rect x="'+(x+8)+'" y="'+(y+12)+'" width="14" height="14" fill="#FFC22E"/><rect x="'+(x+w-22)+'" y="'+(y+12)+'" width="14" height="14" fill="#FFC22E"/>'}
function exterior(k,label){
 var p="";
 if(k==="harare"||k==="harare2"){p=sky("#FF9A4A","#FFE3B0")+'<circle cx="250" cy="50" r="22" fill="#FFC22E"/><rect y="132" width="320" height="48" fill="#3E7D3A"/><circle cx="50" cy="90" r="34" fill="#9B6BD6"/><rect x="46" y="110" width="8" height="40" fill="#5A3A1A"/><circle cx="285" cy="96" r="28" fill="#B58CE6"/>'+house(105,86,110,k==="harare"?"#FFF3DC":"#F4D9B0","#C0522B");}
 else if(k==="bulawayo"){p=sky("#FFB070","#FFE9C2")+'<ellipse cx="80" cy="130" rx="90" ry="46" fill="#8F7A66" stroke="#1C1208" stroke-width="2"/><ellipse cx="250" cy="135" rx="80" ry="34" fill="#A08B76"/><rect y="142" width="320" height="38" fill="#C99A55"/>'+house(120,94,100,"#FFF3DC","#7A3E1E");}
 else if(k==="falls"){p=sky("#2FA6C8","#BFE3EA")+'<rect x="0" y="86" width="320" height="94" fill="#2E7D4A"/><rect x="60" y="60" width="26" height="70" fill="#FFFFFF" opacity=".9"/><rect x="90" y="52" width="20" height="78" fill="#FFFFFF" opacity=".8"/><ellipse cx="85" cy="50" rx="46" ry="22" fill="#fff" opacity=".7"/>'+house(180,104,100,"#F4D9B0","#2A5C3A");}
 else if(k==="river"){p=sky("#FF7A1A","#FFD9A0")+'<circle cx="160" cy="84" r="30" fill="#FFC22E"/><rect y="118" width="320" height="62" fill="#1F8AA8"/><rect y="110" width="320" height="10" fill="#2E7D4A"/><polygon points="40,110 80,66 120,110" fill="#E8D5A8" stroke="#1C1208" stroke-width="2"/><polygon points="200,110 245,60 290,110" fill="#E8D5A8" stroke="#1C1208" stroke-width="2"/><rect x="236" y="90" width="16" height="20" fill="#1C1208"/>';}
 else {p=sky("#FF8A3C","#FFE2A8")+'<circle cx="60" cy="48" r="22" fill="#FFC22E"/><rect y="104" width="320" height="76" fill="#C9A23A"/>'+[0,1,2,3,4,5,6,7,8,9,10,11].map(function(i){return '<path d="M'+(i*28+6)+' 180 L'+(i*28+6)+' 112" stroke="#4E8C2A" stroke-width="5"/><path d="M'+(i*28+6)+' 130 l-10 -10 M'+(i*28+6)+' 140 l10 -10" stroke="#4E8C2A" stroke-width="3"/>'}).join("")+house(190,70,90,"#FFF3DC","#A83A2A");}
 return svg(p,label+" · outside");
}
function room(label){return svg(sky("#3B2A4A","#7A4F3A")+'<rect x="40" y="96" width="170" height="44" fill="#FFF3DC" stroke="#1C1208" stroke-width="2"/><rect x="40" y="82" width="30" height="58" fill="#FF7A1A" stroke="#1C1208" stroke-width="2"/><rect x="80" y="100" width="50" height="14" fill="#2FE0C8"/><rect x="236" y="40" width="50" height="60" fill="#FFC22E" stroke="#1C1208" stroke-width="2"/><rect y="140" width="320" height="40" fill="#5A3A1A"/>',label+" · room")}
function view(k,label){var c=k==="falls"?["#2FA6C8","#E8F6F8"]:k==="river"?["#1F8AA8","#FFD9A0"]:k==="farm"?["#FF8A3C","#C9A23A"]:["#FF9A4A","#9B6BD6"];return svg(sky(c[0],c[1])+'<circle cx="230" cy="70" r="26" fill="#FFC22E" opacity=".9"/><path d="M0 130 Q80 100 160 126 T320 120 L320 180 L0 180Z" fill="#2E5D3A"/>',label+" · view")}
function gallery(s){return '<div class="gal" id="gal" aria-label="Photo gallery, 3 illustrated images">'+exterior(s.kind,s.name)+room(s.name)+view(s.kind,s.name)+'</div><div class="dots">Swipe: 1 outside · 2 room · 3 view (illustrated placeholders)</div>'}
function badge(s){return '<div class="badge" data-reg="'+s.reg+'"><b>ZTA REGISTERED · '+esc(s.cat)+'</b>Reg no. '+s.reg+' <span class="demo">DEMO ONLY</span><br>Expires '+s.exp+' · invented number, not a real registration</div>'}

/* views */
var V={};
V.stays=function(){
 var list=STAYS.filter(function(s){return state.city==="All"||s.city===state.city});
 var chips='<button class="chip" data-city="All" aria-pressed="'+(state.city==="All")+'">All <b>('+STAYS.length+')</b></button>'+CITIES.map(function(c){var n=STAYS.filter(function(s){return s.city===c}).length;return '<button class="chip" data-city="'+c+'" aria-pressed="'+(state.city===c)+'">'+c+' <b>('+n+')</b></button>'}).join("");
 return '<h1 class="h-title">Stays you can trust</h1><p class="lede">Only hosts registered with the Zimbabwe Tourism Authority (ZTA) appear here. Demo numbers only.</p><div class="chips" role="group" aria-label="Filter by area">'+chips+'</div><p class="note" id="count" style="color:var(--mist)">Showing '+list.length+' of '+STAYS.length+' stays'+(state.city==="All"?"":" in "+state.city)+'</p>'+
 list.map(function(s){return '<article class="flyer stay" data-stay="'+s.id+'">'+exterior(s.kind,s.name)+'<div class="pad"><h2>'+esc(s.name)+'</h2><p class="meta">'+s.city+(s.city==="Banket"?" · rural Mashonaland West":"")+' · host '+esc(s.host)+'</p>'+badge(s)+'<div class="row" style="justify-content:space-between"><div class="price">'+usd(s.price)+'<small> / night · '+zig(s.price)+'</small></div><a class="btn" href="#/stay/'+s.id+'">View</a></div></div></article>'}).join("");
};
V.stay=function(id){var s=STAYS.filter(function(x){return x.id==id})[0];if(!s)return V.stays();
 return '<button class="back" data-go="#/stays">&larr; All stays</button><article class="flyer" id="detail">'+gallery(s)+'<div class="pad"><h1 style="font-size:30px">'+esc(s.name)+'</h1><p class="meta">'+s.city+' · host '+esc(s.host)+'</p>'+badge(s)+'<p>'+esc(s.blurb)+'</p><p class="meta">'+s.am.map(esc).join(" · ")+'</p><div class="price">'+usd(s.price)+'<small> / night · about '+zig(s.price)+' (example rate ZiG '+ZIG+' per US$, assumption)</small></div><p class="never">Dzoka never holds your money. You pay the host through Pesepay.</p><a class="btn full" id="bookbtn" href="#/book/'+s.id+'">Book this stay</a></div></article>'};
function nights(){var a=new Date(state.book.in),b=new Date(state.book.out);var n=Math.round((b-a)/864e5);return n>0?n:0}
V.book=function(id){var s=STAYS.filter(function(x){return x.id==id})[0];if(!s)return V.stays();
 if(!state.book.in){var d=new Date(Date.now()+7*864e5),e=new Date(Date.now()+10*864e5);state.book.in=d.toISOString().slice(0,10);state.book.out=e.toISOString().slice(0,10)}
 return '<button class="back" data-go="#/stay/'+s.id+'">&larr; Back to listing</button><h1 class="h-title">Book: '+esc(s.name)+'</h1><form class="panel" id="bookform" data-stay="'+s.id+'"><label for="din">Check-in</label><input id="din" type="date" value="'+state.book.in+'" required><label for="dout">Check-out</label><input id="dout" type="date" value="'+state.book.out+'" required><label for="gst">Guests</label><select id="gst">'+[1,2,3,4,5,6].map(function(n){return '<option'+(n==state.book.guests?" selected":"")+'>'+n+'</option>'}).join("")+'</select><label>Pay with (via Pesepay)</label><div class="methods">'+PAY.map(function(m){return '<button type="button" class="method" data-method="'+m[0]+'" aria-pressed="'+(state.book.method===m[0])+'">'+m[1]+'<small>'+m[2]+'</small></button>'}).join("")+'</div><p class="never">Dzoka never holds money. Payment goes straight to the host through Pesepay.</p><p id="err" class="note" role="alert" style="color:#b00020;font-weight:700"></p><button class="btn full" type="submit" id="topay">Continue to Pesepay</button></form>'};
V.pay=function(){var r=state.receipt;if(!r)return V.stays();var s=STAYS.filter(function(x){return x.id==r.stay})[0],total=s.price*r.nights;var m=PAY.filter(function(p){return p[0]===r.method})[0];
 var f={ecocash:'<label for="f1">EcoCash number</label><input id="f1" inputmode="tel" value="077 000 0000" aria-label="EcoCash number">',innbucks:'<label for="f1">InnBucks number</label><input id="f1" inputmode="tel" value="078 000 0000" aria-label="InnBucks number">',zipit:'<label for="f1">Your bank</label><select id="f1"><option>Example Bank A</option><option>Example Bank B</option></select><label for="f2">Account number</label><input id="f2" value="0000000000">',card:'<p class="note"><b>Demo: do not type real card details.</b></p><label for="f1">Card number</label><input id="f1" inputmode="numeric" value="4242 4242 4242 4242"><div class="row"><div style="flex:1"><label for="f2">Expiry</label><input id="f2" value="12/30"></div><div style="flex:1"><label for="f3">CVV</label><input id="f3" value="000"></div></div>'}[r.method];
 return '<h1 class="h-title">Pesepay checkout</h1><div class="panel dark" id="peseshell"><p class="note" style="margin-top:0"><b>MOCK Pesepay page.</b> In the real app you would be redirected to Pesepay. Nothing here is sent anywhere.</p></div><div class="panel" id="checkout"><h2>'+esc(s.name)+'</h2><p class="meta">'+r.nights+' night'+(r.nights>1?"s":"")+' · '+r.guests+' guest'+(r.guests>1?"s":"")+' · '+r.in+' to '+r.out+'</p><p class="price">Total '+usd(total)+' <small>(about '+zig(total)+')</small></p><p>Paying with <b>'+m[1]+'</b></p>'+f+'<p class="never">Dzoka never holds money. This payment goes straight to the host ('+esc(s.host)+') through Pesepay.</p><button class="btn full" id="paynow">Pay '+usd(total)+' (mock)</button></div>'};
V.done=function(){var r=state.receipt;if(!r||!r.ref)return V.stays();var s=STAYS.filter(function(x){return x.id==r.stay})[0];
 return '<div class="panel" id="confirm"><div class="ok">BOOKED!</div><h2>'+esc(s.name)+'</h2><p>Reference <b>'+r.ref+'</b> (demo)</p><p>'+r.in+' to '+r.out+' · '+r.guests+' guest(s) · paid by '+r.method+'</p>'+badge(s)+'<p class="never">Paid through Pesepay straight to the host. Dzoka never held this money. No real payment was made.</p><a class="btn" href="#/stays">Back to stays</a></div>'};
V.redirect=function(){return '<div class="panel dark" style="text-align:center" id="redir"><h2>Redirecting to Pesepay&hellip;</h2><div class="spin"></div><p class="note">Mock redirect. Opening the secure Pesepay page (not real).</p></div>'};
V.food=function(){return '<h1 class="h-title">Eat well</h1><p class="lede">4 restaurants with menus, opening hours and table booking (demo).</p>'+FOOD.map(function(f){return '<article class="flyer rest" data-rest="'+f.id+'"><div class="pad"><h2>'+esc(f.name)+'</h2><p class="meta">'+f.city+' · '+f.type+'</p><p><b>Hours:</b> '+f.hours+'</p><ul class="menu">'+f.menu.map(function(m){return '<li><span>'+esc(m[0])+'</span><b>'+usd(m[1])+'</b></li>'}).join("")+'</ul><div class="rbook" id="rb'+f.id+'"><button class="btn alt" data-rbook="'+f.id+'" style="margin-top:10px">Book a table</button></div></div></article>'}).join("")};
V.do=function(){return '<h1 class="h-title">Things to do</h1><p class="lede">3 experiences: attractions, activities and culture.</p>'+ACTS.map(function(a){return '<article class="flyer act" data-act="'+a.id+'"><div class="pad"><h2>'+esc(a.name)+'</h2><p class="meta">'+a.type+' · '+a.city+' · '+a.dur+'</p><p>'+esc(a.desc)+'</p><div class="row" style="justify-content:space-between"><div class="price">'+usd(a.price)+'<small> / person</small></div><button class="btn alt" data-abook="'+a.id+'">Reserve</button></div><p class="note" id="ab'+a.id+'" role="status"></p></div></article>'}).join("")};
V.payments=function(){return '<h1 class="h-title">Payments</h1><div class="never" style="font-size:17px">Dzoka never holds money. Every payment goes straight to the host through Pesepay.</div><div class="panel"><h2>Pay your way</h2><div class="methods">'+PAY.map(function(m){return '<div class="method" style="cursor:default">'+m[1]+'<small>'+m[2]+'</small></div>'}).join("")+'</div><ol class="steps"><li>Pick a stay and your dates in Dzoka.</li><li>Dzoka sends you to Pesepay (mock in this demo).</li><li>You pay with EcoCash, InnBucks, ZIPIT or card.</li><li>Pesepay pays the host. Dzoka only gets the booking confirmation.</li></ol><p class="note">Demo only: no real Pesepay calls, keys or money. Final fees and settlement terms would come from Pesepay.</p></div>'};
V.host=function(){return '<h1 class="h-title">Host with Dzoka</h1><p class="lede">Sign up, add your ZTA licence, then track reporting and VAT.</p><form class="panel" id="hostform"><label for="hn">Your name or business</label><input id="hn" required value="'+esc(state.host.name)+'" autocomplete="off"><label for="he">Email</label><input id="he" type="email" required value="'+esc(state.host.email)+'" autocomplete="off"><p class="note">Demo: nothing is saved or sent.</p><button class="btn full" type="submit" id="hostnext">Create host account</button></form>'};
V.licence=function(){return '<button class="back" data-go="#/host">&larr; Back</button><h1 class="h-title">ZTA licence details</h1><form class="panel" id="licform"><p class="note" style="margin-top:0">Use a demo number like ZTA-DEMO-0007. Do not enter a real registration number into this demo.</p><label for="lr">ZTA registration number</label><input id="lr" required placeholder="ZTA-DEMO-0007" value="'+esc(state.host.reg)+'"><label for="lc">Category</label><select id="lc">'+["Guesthouse","Lodge","Self-catering cottage","Tented camp","Farm stay","Hotel"].map(function(c){return '<option'+(state.host.cat===c?" selected":"")+'>'+c+'</option>'}).join("")+'</select><label for="le">Licence expiry</label><input id="le" type="date" required value="'+esc(state.host.exp)+'"><label for="lf">Licence document</label><input id="lf" type="file" accept="image/*,.pdf"><p class="note">Upload placeholder: the file stays on your phone in this demo.</p><button class="btn full" type="submit" id="licsave">Save and view dashboard</button></form>'};
var CHECKS=[["Guest register up to date","Keep a record of every guest and stay, as your ZTA conditions require."],["ZTA levy return","Prepare the quarterly tourism levy return and keep the proof of payment."],["Occupancy and revenue stats","Submit nights sold, rooms available and revenue for the quarter."],["Licence still valid","Check your ZTA registration expiry date and renew early."],["VAT return (if registered)","File and pay VAT with ZIMRA for each tax period."]];
var QS=[["Q1",4200],["Q2",5100],["Q3",7800],["Q4 (so far)",6300]];
V.dash=function(){var h=state.host;var tot=QS.reduce(function(a,q){return a+q[1]},0),pct=Math.min(100,Math.round(tot/VAT_THRESHOLD*100));
 var done=CHECKS.filter(function(c,i){return state.checks[i]}).length;
 return '<h1 class="h-title">Host dashboard</h1><div class="panel dark"><b>'+esc(h.name||"Demo host")+'</b><br>'+(h.reg?'<div class="badge" style="margin-top:8px" id="hostbadge"><b>ZTA REGISTERED · '+esc(h.cat)+'</b>Reg no. '+esc(h.reg)+' <span class="demo">DEMO ONLY</span><br>Expires '+esc(h.exp||"not set")+'</div>':"")+'</div>'+
 '<section class="panel" id="checklist"><h2>Quarterly reporting checklist</h2><p class="note">Illustrative only, not legal advice. Check your actual obligations with ZTA and ZIMRA.</p><p id="prog"><b>'+done+' of '+CHECKS.length+' done</b></p>'+CHECKS.map(function(c,i){return '<label class="check"><input type="checkbox" data-check="'+i+'"'+(state.checks[i]?" checked":"")+'><span><b>'+c[0]+'</b><br><span class="note">'+c[1]+'</span></span></label>'}).join("")+'</section>'+
 '<section class="panel" id="vat"><h2>VAT tracker</h2><p class="note"><b>EXAMPLE DATA.</b> Compulsory registration: taxable supplies above or expected above US$25,000 in 12 months (ZIMRA, in force since 1 Jan 2024). Standard VAT rate 15.5% from 1 Jan 2026. Check the current figures with ZIMRA.</p><p>Rolling 12-month revenue (example): <b>'+usd(tot)+'</b> of '+usd(VAT_THRESHOLD)+' threshold</p><div class="bar" role="img" aria-label="'+pct+' percent of VAT threshold"><i style="width:'+pct+'%"></i></div><p id="vatpct"><b>'+pct+'%</b> of threshold. '+(pct>=100?"Over: you must register.":"Under the threshold: registering is voluntary. Keep watching.")+'</p><table><tr><th>Quarter</th><th>Revenue</th><th>VAT @15.5% (if registered)</th></tr>'+QS.map(function(q){return '<tr><td>'+q[0]+'</td><td>'+usd(q[1])+'</td><td>'+usd(Math.round(q[1]*VAT_RATE*100)/100)+'</td></tr>'}).join("")+'</table><p class="note">All figures are example data, not tax advice. VAT shown as 15.5% of revenue, treating revenue as exclusive of VAT.</p></section>'};

/* router */
var TAB={stays:"stays",stay:"stays",book:"stays",pay:"stays",done:"stays",redirect:"stays",food:"food","do":"do",payments:"payments",host:"host",licence:"host",dash:"host"};
var redirTimer=null;
function route(){
 clearTimeout(redirTimer);
 var h=(location.hash||"#/stays").replace(/^#\/?/,"").split("/"),name=h[0]||"stays";
 if(name==="host"&&h[1])name=h[1]==="licence"?"licence":"dash";
 if(!V[name])name="stays";
 app.innerHTML=V[name](h[1]);
 var t=TAB[name];
 Array.prototype.forEach.call(document.querySelectorAll("#tabs a"),function(a){if(a.dataset.tab===t)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 window.scrollTo(0,0);
 if(name==="redirect")redirTimer=setTimeout(function(){location.hash="#/pay"},1400);
}
window.addEventListener("hashchange",route);
app.addEventListener("click",function(e){
 var t=e.target.closest("[data-city],[data-go],[data-method],[data-rbook],[data-abook],[data-rconfirm]");if(!t)return;
 if(t.dataset.city){state.city=t.dataset.city;app.innerHTML=V.stays()}
 else if(t.dataset.go){location.hash=t.dataset.go}
 else if(t.dataset.method){state.book.method=t.dataset.method;Array.prototype.forEach.call(app.querySelectorAll("[data-method]"),function(b){b.setAttribute("aria-pressed",String(b===t))})}
 else if(t.dataset.rbook){var id=t.dataset.rbook;$("#rb"+id).innerHTML='<label for="rt'+id+'">Time</label><select id="rt'+id+'"><option>12:30</option><option>13:30</option><option>19:00</option><option>20:00</option></select><label for="rp'+id+'">Party size</label><select id="rp'+id+'"><option>2</option><option>4</option><option>6</option></select><button class="btn" data-rconfirm="'+id+'" style="margin-top:10px">Confirm booking</button>'}
 else if(t.dataset.rconfirm){var i=t.dataset.rconfirm;$("#rb"+i).innerHTML='<p class="never" role="status" data-confirmed="rest">Table booked for '+esc($("#rp"+i).value)+' at '+esc($("#rt"+i).value)+'. Demo only. Pay at the restaurant.</p>'}
 else if(t.dataset.abook){$("#ab"+t.dataset.abook).innerHTML='<b data-confirmed="act">Reserved (demo). Pay the operator via Pesepay at checkout. Dzoka never holds money.</b>'}
});
app.addEventListener("submit",function(e){
 e.preventDefault();var f=e.target;
 if(f.id==="bookform"){state.book.in=$("#din").value;state.book.out=$("#dout").value;state.book.guests=+$("#gst").value;
  if(!nights()){$("#err").textContent="Check-out must be after check-in.";return}
  state.receipt={stay:f.dataset.stay,in:state.book.in,out:state.book.out,guests:state.book.guests,method:state.book.method,nights:nights()};location.hash="#/redirect"}
 else if(f.id==="hostform"){state.host.name=$("#hn").value;state.host.email=$("#he").value;location.hash="#/host/licence"}
 else if(f.id==="licform"){state.host.reg=$("#lr").value;state.host.cat=$("#lc").value;state.host.exp=$("#le").value;var fl=$("#lf").files;state.host.file=fl&&fl[0]?fl[0].name:"";location.hash="#/host/dash"}
});
app.addEventListener("click",function(e){
 if(e.target.id==="paynow"){var r=state.receipt;r.ref="DZK-DEMO-"+String(1000+Math.floor(Math.random()*9000));location.hash="#/done"}
});
app.addEventListener("change",function(e){
 var c=e.target.dataset&&e.target.dataset.check;if(c===undefined)return;state.checks[c]=e.target.checked;
 var n=CHECKS.filter(function(x,i){return state.checks[i]}).length;$("#prog").innerHTML="<b>"+n+" of "+CHECKS.length+" done</b>";
});
$("#lite").addEventListener("click",function(){var on=!document.body.classList.contains("lite");document.body.classList.toggle("lite",on);this.setAttribute("aria-pressed",String(on));this.textContent="Lite: "+(on?"on":"off")});
if(!location.hash)location.hash="#/stays";else route();
if(location.hash==="#/stays")route();
})();
