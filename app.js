(function(){
"use strict";
var D=window.DZ,CR=window.CREDITS||{};
var DEST=D.DEST,STAYS=D.STAYS,FOOD=D.FOOD,ACTS=D.ACTS,G=D.GROWTH,ZIG=D.ZIG,VAT_RATE=D.VAT_RATE,VAT_THRESHOLD=D.VAT_THRESHOLD;
var PAY=[["ecocash","EcoCash","Mobile wallet"],["innbucks","InnBucks","Mobile wallet"],["zipit","ZIPIT","Bank to bank"],["card","Card","Visa / Mastercard"]];
var $=function(s,r){return (r||document).querySelector(s)};
var app=$("#app");
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function dest(id){return DEST.filter(function(d){return d.id===id})[0]}
function usd(n){return "US$"+n.toLocaleString("en-US",{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function zig(n){return "ZiG "+Math.round(n*ZIG).toLocaleString("en-US")}
var state={filter:"All",book:{in:"",out:"",guests:2,method:"ecocash"},host:{name:"",email:"",reg:"",cat:"Guesthouse",exp:"",file:""},receipt:null,checks:{},trips:[]};

/* photos: local webp files, lazy loaded, credit shown on the picture */
function photo(id,cls,eager,defer){var c=CR[id];if(!c)return "";
 return '<figure class="ph '+(cls||"")+'"><img '+(defer?'data-src':'src')+'="img/'+id+'.webp" width="'+c[5]+'" height="'+c[6]+'" alt="'+esc(c[0])+'" loading="'+(eager?"eager":"lazy")+'" decoding="async"><figcaption>&copy; '+esc(c[1])+' · '+esc(c[2])+'</figcaption></figure>'}
function gallery(ids){var many=ids.length>1;
 var clone=many?photo(ids[0],"slide clone").replace('<figure class="ph slide clone"','<figure class="ph slide clone" aria-hidden="true"').replace(/alt="[^"]*"/,'alt=""'):"";
 return '<div class="galwrap"><div class="gal" id="gal" role="region" aria-roledescription="carousel" aria-label="Photo gallery">'+ids.map(function(i){return photo(i,"slide")}).join("")+clone+'</div>'+
  '<div class="dots galbar">'+(many?'<span class="galpos" aria-live="off">Photo 1 of '+ids.length+'</span> · Swipe for more photos ('+ids.length+') <button class="mini galpause" type="button" aria-pressed="false" aria-label="Pause photo reel">Pause</button><span class="jhint galhint" hidden>&#128266; Tap for sound</span>':'Photo 1 of 1')+'</div></div>'}
function badge(s){return '<div class="badge" data-reg="'+s.reg+'"><b>ZTA REGISTERED · '+esc(s.cat)+'</b>Reg no. '+s.reg+' <span class="demo">DEMO ONLY</span><br>Expires '+s.exp+' · invented number, not a real registration</div>'}
function stayPhotos(s){return s.photos||dest(s.dest).photos}

/* cards */
function stayCard(s){return '<article class="flyer stay" data-stay="'+s.id+'">'+photo(stayPhotos(s)[0],"card")+'<div class="pad"><h3>'+esc(s.name)+' <span class="mock">MOCK</span></h3><p class="meta">'+esc(s.place)+' · host '+esc(s.host)+'</p>'+badge(s)+'<div class="row between"><div class="price">'+usd(s.price)+'<small> / night · '+zig(s.price)+'</small></div><a class="btn" href="#/stay/'+s.id+'">View</a></div></div></article>'}
function foodCard(f){return '<article class="flyer rest" data-rest="'+f.id+'">'+(f.photo?photo(f.photo,"card short"):"")+'<div class="pad"><h3>'+esc(f.name)+' <span class="mock">MOCK</span></h3><p class="meta">'+esc(f.place)+' · '+f.type+'</p><p><b>Hours:</b> '+f.hours+'</p><ul class="menu">'+f.menu.map(function(m){return '<li><span>'+esc(m[0])+'</span><b>'+usd(m[1])+'</b></li>'}).join("")+'</ul><div class="rbook" id="rb'+f.id+'"><button class="btn alt" data-rbook="'+f.id+'" style="margin-top:10px">Book a table</button></div></div></article>'}
function actCard(a){return '<article class="flyer act" data-act="'+a.id+'">'+photo(a.photo,"card short")+'<div class="pad"><h3>'+esc(a.name)+(a.desc.indexOf("Mock")===0?' <span class="mock">MOCK</span>':"")+'</h3><p class="meta">'+a.type+' · '+esc(dest(a.dest).name)+' · '+a.dur+'</p><p>'+esc(a.desc)+'</p><div class="row between"><div class="price">'+usd(a.price)+'<small> / person</small></div><button class="btn alt" data-abook="'+a.id+'">Reserve</button></div><p class="note" id="ab'+a.id+'" role="status"></p></div></article>'}
function destCard(d,cls){return '<a class="dcard '+(cls||"")+'" href="#/d/'+d.id+'" data-dest="'+d.id+'">'+photo(d.photos[0],"dimg")+'<span class="dtxt"><b>'+esc(d.name)+wxChip(d.id)+vbBadge(d.id)+'</b><small>'+esc(d.tag)+'</small></span></a>'}
function heroShow(key){var h=D.HERO[key];
 return '<section class="hshow" data-show="'+key+'" data-cur="0" aria-label="'+esc(h.label)+' slideshow"><div class="hframes">'+h.frames.map(function(f,i){
  return '<a class="hf'+(i?"":" on")+'" href="'+f[3]+'" data-i="'+i+'"'+(i?' tabindex="-1" aria-hidden="true"':"")+'>'+photo(f[0],"hph",i===0,i>0)+'<span class="htxt"><i>'+esc(h.label)+'</i><b>'+esc(f[1])+(/^#\/d\//.test(f[3])?wxChip(f[3].split("/")[2]):"")+'</b><small>'+esc(f[2])+'</small></span></a>'}).join("")+'</div><div class="hdots" aria-hidden="true">'+h.frames.map(function(f,i){return '<span'+(i?"":' class="on"')+'></span>'}).join("")+'</div></section>'}

function exFor(id){return D.EXAMPLES.filter(function(r){return r.dest===id||r.also.indexOf(id)>=0})}
function exCard(r){
 return '<article class="flyer example" data-example="'+r.id+'">'+photo(r.photo,"card")+'<div class="pad"><p class="extag">Demo placeholder · example only · real businesses appear only with their permission</p><h3>'+esc(r.name)+'</h3><p class="meta">'+esc(r.type)+' · '+esc(r.loc)+'</p><p>'+esc(r.desc)+'</p><p class="note photonote">Photo shows the destination setting, not a business.</p>'+
 '<button class="btn" type="button" disabled aria-disabled="true">Not bookable (demo)</button><p class="note">No prices or ratings are shown. This is an invented example and cannot be booked.</p></div></article>'}
function exSection(id){var l=exFor(id);if(!l.length)return "";
 return '<h2 class="h-sub" id="example-stays">Example stays (placeholders)</h2><p class="note" style="color:var(--mist)">Made-up examples of the kinds of places visitors can stay. They are not real businesses and cannot be booked here.</p>'+l.map(exCard).join("")}

/* views */
var V={};
V.explore=function(){
 var used=[];STAYS.forEach(function(s){if(used.indexOf(s.dest)<0)used.push(s.dest)});
 var list=STAYS.filter(function(s){return state.filter==="All"||s.dest===state.filter});
 var chips='<button class="chip" data-filter="All" aria-pressed="'+(state.filter==="All")+'">All <b>('+STAYS.length+')</b></button>'+used.map(function(id){var n=STAYS.filter(function(s){return s.dest===id}).length,nm=id==="nyanga"?"Nyanga":dest(id).name;return '<button class="chip" data-filter="'+id+'" aria-pressed="'+(state.filter===id)+'">'+esc(nm)+' <b>('+n+')</b></button>'}).join("");
 return '<section class="herowrap" id="hero" aria-label="Zimbabwe highlights"><div class="reelhead"><h1 class="h-title">Discover Zimbabwe</h1><span class="hbtns"><button class="mini" id="heropause" type="button" aria-pressed="false" aria-label="Pause slideshows">Pause</button><button class="mini" id="herojingle" type="button" aria-pressed="false" aria-label="Play the jingle with the slideshows">&#9834; Play with jingle</button><span class="jhint" id="jhint" hidden>&#128266; Tap for sound</span></span></div><div class="heros">'+heroShow("attractions")+heroShow("cuisine")+heroShow("live")+'</div>'+audPlayer("intro")+'<p class="note" id="heronote" style="color:var(--mist)">Three slideshows: attractions, cuisine and live experiences. Tap a picture to open it.</p><p class="explink"><a class="btn alt full" id="explink" href="#/experiences">Experiences: food, safari, bungee, rafting and more</a></p></section>'+
 '<section id="souvintro" class="panel"><h2>Souvenirs &amp; crafts</h2><p>Shona stone sculpture, beadwork, baskets, mbira and more: ideas for keepsakes and where visitors usually find them.</p><a class="btn alt full" id="souvlink" href="#/souvenirs">See souvenirs &amp; crafts</a></section>'+
 '<section id="planintro" class="panel dark"><h2>Trip Planner</h2><p>Pin places on a map of Zimbabwe, get a sensible order, and see an example cost range with a stay and activities for each stop.</p><a class="btn full" href="#/plan" id="planlink">Plan a trip</a></section>'+
 '<section id="kitintro" class="panel"><h2>Visitor toolkit</h2><p>Phrases in Shona and Ndebele, night safety and emergency numbers, fair prices, money, food and water, an offline map, hospitals, a lost-passport guide and etiquette.</p><a class="btn alt full" id="kitlink" href="#/help">Open the visitor toolkit</a></section>'+
 '<section id="browse"><h2 class="h-sub">Browse destinations</h2><div class="dgrid">'+DEST.filter(function(d){return ["vicfalls","greatzim","nyanga","hwange"].indexOf(d.id)>=0}).map(function(d){return destCard(d)}).join("")+'</div><p><a class="btn full alt" href="#/d">All destinations</a></p></section>'+
 '<section id="exintro" class="panel"><h2>Example stays (placeholders)</h2><p>Generic examples of the kinds of hotels and lodges visitors find in Harare, Victoria Falls and the Lowveld. They are placeholders, not real businesses, and cannot be booked here.</p><a class="btn alt full" href="#/examples">See '+D.EXAMPLES.length+' example stays</a></section>'+
 '<section id="stays"><h2 class="h-sub">Stays you can trust</h2><p class="lede">Only hosts registered with the Zimbabwe Tourism Authority (ZTA) appear here. Demo numbers only.</p><div class="chips" role="group" aria-label="Filter stays by destination">'+chips+'</div><p class="note" id="count" style="color:var(--mist)">Showing '+list.length+' of '+STAYS.length+' stays'+(state.filter==="All"?"":" in "+dest(state.filter).name)+'</p>'+list.map(stayCard).join("")+'</section>'+
 '<p class="note" style="color:var(--mist)">Things to do, food and payments live inside each destination and stay. <a href="#/credits">Photo credits</a></p>';
};
V.examples=function(){var seen=[],out="";D.EXAMPLES.forEach(function(r){if(seen.indexOf(r.dest)<0)seen.push(r.dest)});
 seen.forEach(function(id){var d=dest(id);out+='<h2 class="h-sub">'+esc(d.name)+' <a class="mini" href="#/d/'+d.id+'">Open page</a></h2>'+D.EXAMPLES.filter(function(r){return r.dest===id}).map(exCard).join("")});
 return '<button class="back" data-go="#/explore">&larr; Explore</button><h1 class="h-title">Example stays (placeholders)</h1><div class="panel dark" id="examplenote"><p class="note" style="margin-top:0"><b>Invented examples.</b> Nothing on this page is a real business, and nothing can be booked. No ZTA badges, prices or ratings are shown. Real hotels, lodges and operators will appear only after they give permission or agree a listing partnership (see <a href="#/host/growth" style="color:var(--spray)">Growth &amp; Partnerships</a>).</p></div>'+out};
V.dests=function(){var a=DEST.filter(function(d){return d.reel}),b=DEST.filter(function(d){return !d.reel});
 return '<h1 class="h-title">Destinations</h1><p class="lede">Pick a place. Each page covers what it is, the best time, how to get there, and stays, things to do and food nearby.</p><h2 class="h-sub">Highlights</h2><div class="dgrid" id="dlist">'+a.map(function(d){return destCard(d)}).join("")+'</div><h2 class="h-sub">Cities and rural stays</h2><div class="dgrid">'+b.map(function(d){return destCard(d)}).join("")+'</div><p><a class="btn full alt" href="#/examples">Example stays (placeholders)</a></p>'};
V.d=function(id){var d=dest(id);if(!d)return V.dests();
 var st=STAYS.filter(function(s){return s.dest===d.id}),ac=ACTS.filter(function(a){return a.dest===d.id}),fd=FOOD.filter(function(f){return f.dest===d.id});
 var sec=function(i,t,b){return '<section class="panel" id="'+i+'"><h2>'+t+'</h2>'+b+'</section>'};
 return (state.from==="plan"?'<button class="back" data-go="#/plan" id="backplan">&larr; Trip Planner</button>':'<button class="back" data-go="#/d">&larr; Destinations</button>')+'<article id="destpage" data-dest="'+d.id+'"><div class="flyer hero">'+gallery(d.photos)+'<div class="pad"><h1 style="font-size:32px">'+esc(d.name)+wxChip(d.id)+vbBadge(d.id)+'</h1><p class="meta">'+esc(d.region)+' · '+esc(d.tag)+'</p></div></div>'+audPlayer(d.id)+
 sec("about","About",'<p>'+esc(d.about)+'</p>')+sec("best","Best time to go",'<p>'+esc(d.best)+'</p>')+sec("how","How to get there",'<p>'+esc(d.how)+'</p><p class="note">Distances and seasons are general guides. Check before you travel.</p>')+
 kitLinks(d.id,d.name)+'<h2 class="h-sub" id="nearby-stays">Nearby stays</h2>'+(st.length?st.map(stayCard).join(""):'<p class="note" style="color:var(--mist)">No mock stays here yet. Try nearby destinations or <a href="#/explore">browse all stays</a>.</p>')+
 exSection(d.id)+
 '<h2 class="h-sub" id="nearby-do">Things to do</h2>'+(ac.length?ac.map(actCard).join(""):'<p class="note" style="color:var(--mist)">No mock activities here yet.</p>')+
 '<h2 class="h-sub" id="eat">Eat nearby</h2>'+(fd.length?fd.map(foodCard).join(""):'<p class="note" style="color:var(--mist)">No mock restaurants here yet. Ask your host about meals.</p>')+'</article>'};
function expCard(x){var d=dest(x.dest),d2=x.dest2?dest(x.dest2):null;
 return '<article class="flyer exper" data-exp="'+x.id+'">'+photo(x.photo,"card")+'<div class="pad"><p class="extype">'+esc(x.label)+'</p><h3>'+esc(x.name)+'</h3><p>'+esc(x.line)+'</p><div class="row"><a class="btn alt" href="#/d/'+d.id+'">See '+esc(d.name)+'</a>'+(d2?'<a class="btn ghost" href="#/d/'+d2.id+'">See '+esc(d2.name)+'</a>':"")+'</div></div></article>'}
V.experiences=function(){
 return '<button class="back" data-go="#/explore">&larr; Explore</button><h1 class="h-title">Things to experience</h1><p class="lede">Eleven ways to spend a day in Zimbabwe. Each links to the destination page where it happens.</p><div class="panel dark" id="expnote"><p class="note" style="margin:0">Demo content. No prices, operators or bookings are shown here: real tour companies appear only with their permission.</p></div>'+D.EXPERIENCES.map(expCard).join("")+'<p class="note"><a href="#/credits">Photo credits</a></p>'};
V.stay=function(id){var s=STAYS.filter(function(x){return x.id==id})[0];if(!s)return V.explore();var d=dest(s.dest);
 var ac=ACTS.filter(function(a){return a.dest===s.dest}),fd=FOOD.filter(function(f){return f.dest===s.dest});
 return '<button class="back" data-go="#/d/'+d.id+'">&larr; '+esc(d.name)+'</button><article class="flyer" id="detail">'+gallery(stayPhotos(s))+'<div class="pad"><h1 style="font-size:30px">'+esc(s.name)+' <span class="mock">MOCK</span></h1><p class="meta">'+esc(s.place)+' · host '+esc(s.host)+' · <a href="#/d/'+d.id+'">about '+esc(d.name)+'</a></p>'+badge(s)+'<p>'+esc(s.blurb)+'</p><p class="meta">'+s.am.map(esc).join(" · ")+'</p><div class="price">'+usd(s.price)+'<small> / night · about '+zig(s.price)+' (example rate ZiG '+ZIG+' per US$, assumption)</small></div><p class="never">Dzoka never holds your money. You pay the host through Pesepay.</p><a class="btn full" id="bookbtn" href="#/book/'+s.id+'">Book this stay</a></div></article>'+
 '<h2 class="h-sub" id="eat">Eat nearby</h2>'+(fd.length?fd.map(foodCard).join(""):'<p class="note" style="color:var(--mist)">No mock restaurants listed here yet.</p>')+
 (ac.length?'<h2 class="h-sub">Things to do nearby</h2>'+ac.map(actCard).join(""):"")};
function nights(){var a=new Date(state.book.in),b=new Date(state.book.out);var n=Math.round((b-a)/864e5);return n>0?n:0}
V.book=function(id){var s=STAYS.filter(function(x){return x.id==id})[0];if(!s)return V.explore();
 if(!state.book.in){var d=new Date(Date.now()+7*864e5),e=new Date(Date.now()+10*864e5);state.book.in=d.toISOString().slice(0,10);state.book.out=e.toISOString().slice(0,10)}
 return '<button class="back" data-go="#/stay/'+s.id+'">&larr; Back to listing</button><h1 class="h-title">Book: '+esc(s.name)+'</h1><form class="panel" id="bookform" data-stay="'+s.id+'"><label for="din">Check-in</label><input id="din" type="date" value="'+state.book.in+'" required><label for="dout">Check-out</label><input id="dout" type="date" value="'+state.book.out+'" required><label for="gst">Guests</label><select id="gst">'+[1,2,3,4,5,6].map(function(n){return '<option'+(n==state.book.guests?" selected":"")+'>'+n+'</option>'}).join("")+'</select><label>Pay with (via Pesepay)</label><div class="methods">'+PAY.map(function(m){return '<button type="button" class="method" data-method="'+m[0]+'" aria-pressed="'+(state.book.method===m[0])+'">'+m[1]+'<small>'+m[2]+'</small></button>'}).join("")+'</div><p class="never">Dzoka never holds money. Payment goes straight to the host through Pesepay.</p><p id="err" class="note" role="alert" style="color:#b00020;font-weight:700"></p><button class="btn full" type="submit" id="topay">Continue to Pesepay</button></form>'};
V.pay=function(){var r=state.receipt;if(!r)return V.explore();var s=STAYS.filter(function(x){return x.id==r.stay})[0],total=s.price*r.nights;var m=PAY.filter(function(p){return p[0]===r.method})[0];
 var f={ecocash:'<label for="f1">EcoCash number</label><input id="f1" inputmode="tel" value="077 000 0000">',innbucks:'<label for="f1">InnBucks number</label><input id="f1" inputmode="tel" value="078 000 0000">',zipit:'<label for="f1">Your bank</label><select id="f1"><option>Example Bank A</option><option>Example Bank B</option></select><label for="f2">Account number</label><input id="f2" value="0000000000">',card:'<p class="note"><b>Demo: do not type real card details.</b></p><label for="f1">Card number</label><input id="f1" inputmode="numeric" value="4242 4242 4242 4242"><div class="row"><div style="flex:1"><label for="f2">Expiry</label><input id="f2" value="12/30"></div><div style="flex:1"><label for="f3">CVV</label><input id="f3" value="000"></div></div>'}[r.method];
 return '<h1 class="h-title">Pesepay checkout</h1><div class="panel dark" id="peseshell"><p class="note" style="margin-top:0"><b>MOCK Pesepay page.</b> In the real app you would be redirected to Pesepay. Nothing here is sent anywhere.</p></div><div class="panel" id="checkout"><h2>'+esc(s.name)+'</h2><p class="meta">'+r.nights+' night'+(r.nights>1?"s":"")+' · '+r.guests+' guest'+(r.guests>1?"s":"")+' · '+r.in+' to '+r.out+'</p><p class="price">Total '+usd(total)+' <small>(about '+zig(total)+')</small></p><p>Paying with <b>'+m[1]+'</b></p>'+f+'<p class="never">Dzoka never holds money. This payment goes straight to the host ('+esc(s.host)+') through Pesepay.</p><button class="btn full" id="paynow">Pay '+usd(total)+' (mock)</button></div>'};
V.done=function(){var r=state.receipt;if(!r||!r.ref)return V.explore();var s=STAYS.filter(function(x){return x.id==r.stay})[0];
 return '<div class="panel" id="confirm"><div class="ok">BOOKED!</div><h2>'+esc(s.name)+'</h2><p>Reference <b>'+r.ref+'</b> (demo)</p><p>'+r.in+' to '+r.out+' · '+r.guests+' guest(s) · paid by '+r.method+'</p>'+badge(s)+'<p class="never">Paid through Pesepay straight to the host. Dzoka never held this money. No real payment was made.</p><div class="row"><a class="btn" href="#/trips">My trips</a><a class="btn ghost" href="#/explore">Keep exploring</a></div></div>'};
V.redirect=function(){return '<div class="panel dark" style="text-align:center" id="redir"><h2>Redirecting to Pesepay&hellip;</h2><div class="spin"></div><p class="note">Mock redirect. Opening the secure Pesepay page (not real).</p></div>'};
V.trips=function(){
 var t=state.trips.length?state.trips.map(function(x){return '<div class="check" data-trip="'+x.kind+'"><span><b>'+esc(x.title)+'</b><br><span class="note">'+esc(x.detail)+'</span></span></div>'}).join(""):'<p class="note">No trips yet. Pick a destination and book a mock stay.</p><a class="btn" href="#/explore">Explore</a>';
 return '<h1 class="h-title">Trips &amp; bookings</h1><section class="panel" id="triplist"><h2>Your trips (this session)</h2>'+t+'<p class="note">Demo only: nothing is saved and no booking is real.</p></section>'+
 '<section class="panel" id="payhow"><h2>How you pay</h2><div class="never">Dzoka never holds money. Every payment goes straight to the host through Pesepay.</div><div class="methods">'+PAY.map(function(m){return '<div class="method" style="cursor:default">'+m[1]+'<small>'+m[2]+'</small></div>'}).join("")+'</div><ol class="steps"><li>Pick a stay and your dates in Dzoka.</li><li>Dzoka sends you to Pesepay (mock in this demo).</li><li>You pay with EcoCash, InnBucks, ZIPIT or card.</li><li>Pesepay pays the host. Dzoka only gets the booking confirmation.</li></ol><p class="note">Demo only: no real Pesepay calls, keys or money. Final fees and settlement terms would come from Pesepay.</p></section>'};
V.host=function(){return '<h1 class="h-title">Host with Dzoka</h1><p class="lede">Sign up, add your ZTA licence, then track reporting and VAT.</p><form class="panel" id="hostform"><label for="hn">Your name or business</label><input id="hn" required value="'+esc(state.host.name)+'" autocomplete="off"><label for="he">Email</label><input id="he" type="email" required value="'+esc(state.host.email)+'" autocomplete="off"><p class="note">Demo: nothing is saved or sent.</p><button class="btn full" type="submit" id="hostnext">Create host account</button></form><a class="flyer growthlink" href="#/host/growth" id="growthlink"><div class="pad"><h3>Growth &amp; Partnerships brief</h3><p class="meta">How Dzoka could work with Booking.com, Expedia, Airbnb, Viator and others, and where to find visitors. Research only, with approval flags.</p></div></a>'};
V.licence=function(){return '<button class="back" data-go="#/host">&larr; Back</button><h1 class="h-title">ZTA licence details</h1><form class="panel" id="licform"><p class="note" style="margin-top:0">Use a demo number like ZTA-DEMO-0100. Do not enter a real registration number into this demo.</p><label for="lr">ZTA registration number</label><input id="lr" required placeholder="ZTA-DEMO-0100" value="'+esc(state.host.reg)+'"><label for="lc">Category</label><select id="lc">'+["Guesthouse","Lodge","Self-catering cottage","Tented camp","Farm stay","Hotel"].map(function(c){return '<option'+(state.host.cat===c?" selected":"")+'>'+c+'</option>'}).join("")+'</select><label for="le">Licence expiry</label><input id="le" type="date" required value="'+esc(state.host.exp)+'"><label for="lf">Licence document</label><input id="lf" type="file" accept="image/*,.pdf"><p class="note">Upload placeholder: the file stays on your phone in this demo.</p><button class="btn full" type="submit" id="licsave">Save and view dashboard</button></form>'};
var CHECKS=[["Guest register up to date","Keep a record of every guest and stay, as your ZTA conditions require."],["ZTA levy return","Prepare the quarterly tourism levy return and keep the proof of payment."],["Occupancy and revenue stats","Submit nights sold, rooms available and revenue for the quarter."],["Licence still valid","Check your ZTA registration expiry date and renew early."],["VAT return (if registered)","File and pay VAT with ZIMRA for each tax period."]];
var QS=[["Q1",4200],["Q2",5100],["Q3",7800],["Q4 (so far)",6300]];
V.dash=function(){var h=state.host;var tot=QS.reduce(function(a,q){return a+q[1]},0),pct=Math.min(100,Math.round(tot/VAT_THRESHOLD*100));
 var done=CHECKS.filter(function(c,i){return state.checks[i]}).length;
 return '<h1 class="h-title">Host dashboard</h1><div class="panel dark"><b>'+esc(h.name||"Demo host")+'</b><br>'+(h.reg?'<div class="badge" style="margin-top:8px" id="hostbadge"><b>ZTA REGISTERED · '+esc(h.cat)+'</b>Reg no. '+esc(h.reg)+' <span class="demo">DEMO ONLY</span><br>Expires '+esc(h.exp||"not set")+'</div>':"")+'</div>'+
 '<section class="panel" id="checklist"><h2>Quarterly reporting checklist</h2><p class="note">Illustrative only, not legal advice. Check your actual obligations with ZTA and ZIMRA.</p><p id="prog"><b>'+done+' of '+CHECKS.length+' done</b></p>'+CHECKS.map(function(c,i){return '<label class="check"><input type="checkbox" data-check="'+i+'"'+(state.checks[i]?" checked":"")+'><span><b>'+c[0]+'</b><br><span class="note">'+c[1]+'</span></span></label>'}).join("")+'</section>'+
 '<section class="panel" id="vat"><h2>VAT tracker</h2><p class="note"><b>EXAMPLE DATA.</b> Compulsory registration: taxable supplies above or expected above US$25,000 in 12 months (ZIMRA, in force since 1 Jan 2024). Standard VAT rate 15.5% from 1 Jan 2026. Check the current figures with ZIMRA.</p><p>Rolling 12-month revenue (example): <b>'+usd(tot)+'</b> of '+usd(VAT_THRESHOLD)+' threshold</p><div class="bar" role="img" aria-label="'+pct+' percent of VAT threshold"><i style="width:'+pct+'%"></i></div><p id="vatpct"><b>'+pct+'%</b> of threshold. '+(pct>=100?"Over: you must register.":"Under the threshold: registering is voluntary. Keep watching.")+'</p><table><tr><th>Quarter</th><th>Revenue</th><th>VAT @15.5% (if registered)</th></tr>'+QS.map(function(q){return '<tr><td>'+q[0]+'</td><td>'+usd(q[1])+'</td><td>'+usd(Math.round(q[1]*VAT_RATE*100)/100)+'</td></tr>'}).join("")+'</table><p class="note">All figures are example data, not tax advice. VAT shown as 15.5% of revenue, treating revenue as exclusive of VAT.</p></section><a class="btn full alt" href="#/host/growth">Growth &amp; Partnerships brief</a>'};
V.growth=function(){
 var fl='<span class="flag">APPROVAL NEEDED</span>';
 return '<button class="back" data-go="#/host">&larr; Host</button><h1 class="h-title">Growth &amp; Partnerships</h1><div class="panel dark" id="growth"><p class="note" style="margin-top:0"><b>Research only, updated '+G.updated+'.</b> Nothing was signed up for, applied to, posted or contacted. Every step marked '+fl+' needs Elton\'s explicit go-ahead first. Not legal or tax advice. Full brief: <b>PARTNERSHIPS.md</b> in the repo.</p></div>'+
 '<section class="panel"><h2>Top findings</h2><ol class="steps">'+G.top.map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ol></section>'+
 '<section class="panel" id="plat"><h2>Platforms</h2>'+G.plat.map(function(p){return '<div class="check"><span><b>'+esc(p[0])+'</b><br><span class="note"><b>Affiliate:</b> '+esc(p[1])+'<br><b>Listing:</b> '+esc(p[2])+'<br><b>Connectivity:</b> '+esc(p[3])+'</span></span></div>'}).join("")+'<p class="note">Several rates come from third-party write-ups. Confirm in each programme\'s terms.</p></section>'+
 '<section class="panel" id="chan"><h2>Ways to reach visitors</h2>'+G.chan.map(function(c){return '<div class="check"><span><b>'+esc(c[0])+'</b> '+fl+'<br><span class="note">'+esc(c[1])+'<br>Needs approval for: '+esc(c[2])+'</span></span></div>'}).join("")+'</section>'+
 '<section class="panel" id="approvals"><h2>Steps that need Elton\'s approval</h2><ul class="menu">'+G.steps.map(function(s){return '<li><span><b>'+esc(s[0])+'</b><br><span class="note">'+esc(s[1])+'</span></span>'+fl+'</li>'}).join("")+'</ul></section>'};
V.souvenirs=function(){var L=D.SOUVENIRS||[];
 return '<button class="back" data-go="#/explore">&larr; Explore</button><h1 class="h-title">Souvenirs &amp; crafts</h1>'+
 '<p class="lede">Handmade crafts that make lovely keepsakes from Zimbabwe. Prices are <b>example data</b> to give a rough idea only; real prices vary with size, material and bargaining.</p>'+
 '<div class="svgrid" id="souvenirs">'+L.map(function(s){return '<article class="flyer svcard" data-souvenir="'+s.id+'">'+photo(s.photo,"card short")+
  '<div class="pad"><h2>'+esc(s.name)+'</h2><p>'+esc(s.desc)+'</p><p class="svwhere"><b>Where to find them:</b> '+esc(s.where)+'</p>'+
  '<p class="svprice"><span class="demodemo">EXAMPLE</span> '+esc(s.price)+'</p></div></article>'}).join("")+'</div>'+
 '<div class="panel" id="svnote"><h2>Buying souvenirs</h2><p>Buy from licensed sellers and keep your receipt. Rules on taking large stone or wooden carvings out of the country can apply, so check the current export rules before you buy a big piece, and ask the seller for any paperwork.</p><p class="note">Places named here are general areas, not particular shops. Nothing here is for sale through Dzoka.</p></div>'};
V.credits=function(){var ids=Object.keys(CR);
 return '<button class="back" data-go="#/explore">&larr; Explore</button><h1 class="h-title">Photo credits</h1><div class="panel" id="credits"><p class="note" style="margin-top:0">All '+ids.length+' photos come from <b>Wikimedia Commons</b> under free licences (CC BY, CC BY-SA, CC0 or public domain). Files are stored on this site, never hotlinked. Photos were cropped, resized and compressed; adapted photos keep their original licences. Some pictures show nearby places, or only the setting, as captioned.</p><ol class="creds">'+ids.map(function(i){var c=CR[i];return '<li data-credit="'+i+'"><b>'+esc(c[0])+'</b><br>Author: '+esc(c[1])+' · Licence: <a href="'+esc(c[3])+'" rel="noopener" target="_blank">'+esc(c[2])+'</a> · <a href="'+esc(c[4])+'" rel="noopener" target="_blank">Source</a></li>'}).join("")+'</ol><p class="note" id="jinglecredit">Jingle: &lsquo;Dzoka kuZimbabwe&rsquo;, &copy; Elton Bryce / Dzoka, used with permission</p></div>'};

/* hero slideshows: one shared timer, crossfade by opacity, first frame eager, others load just before they show */
var heroT=0,heroOn=null;
function stopHero(){clearInterval(heroT);heroT=0;heroOn=null}
document.addEventListener("visibilitychange",function(){if(!heroOn)return;if(document.hidden){clearInterval(heroT);heroT=0}else if(!heroT&&!heroOn.paused())heroT=setInterval(heroOn.tick,5000)});
function startHero(){
 var root=$("#hero");if(!root)return;
 var shows=[].slice.call(root.querySelectorAll(".hshow")),btn=$("#heropause");
 var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 var userPaused=rm||document.body.classList.contains("lite"),hold=false;
 function setBtn(){btn.textContent=userPaused?"Play":"Pause";btn.setAttribute("aria-label",userPaused?"Play slideshows":"Pause slideshows");btn.setAttribute("aria-pressed",String(userPaused))}
 function load(show,i){var f=show.querySelectorAll(".hf")[i],im=f&&f.querySelector("img[data-src]");if(im){im.src=im.getAttribute("data-src");im.removeAttribute("data-src")}}
 var SLIDE_MS=700;
 function ready(f){var im=f.querySelector("img");return !im||(!im.getAttribute("data-src")&&im.complete&&im.naturalWidth>0)}
 function cut(f){f.style.transition="none"}
 function unc(f){f.style.transition=""}
 /* Finish any slide still running on this slideshow at once (without motion). */
 function settle(s){var t=s._t;if(!t)return;s._t=null;clearTimeout(t.timer);finish(s,t)}
 function finish(s,t){var fr=s.querySelectorAll(".hf"),o=fr[t.o],nw=fr[t.n];
  cut(o);cut(nw);
  o.classList.remove("on","away","back");
  nw.classList.remove("back","go","on-stage");nw.classList.add("on");
  void nw.offsetWidth;unc(o);unc(nw)}
 /* Slide: the new photo enters from the right (or left when going back) and pushes the old one out. Transform-only.
    Wrapping from the last frame to the first uses the same forward direction, so there is no rewind sweep. */
 function slide(s,n,dir){var fr=s.querySelectorAll(".hf"),dots=s.querySelectorAll(".hdots span"),c=+s.dataset.cur,o=fr[c],nw=fr[n],still=rm||document.body.classList.contains("lite");
  settle(s);load(s,n);
  if(!still){
   cut(nw);cut(o);
   nw.classList.toggle("back",dir<0);nw.classList.add("go");   /* park the new photo off-screen, visible, no motion */
   void nw.offsetWidth;
   unc(nw);unc(o);
   o.classList.add("away");if(dir<0)o.classList.add("back");
   nw.classList.add("on-stage");
   var t={o:c,n:n};s._t=t;t.timer=setTimeout(function(){s._t=null;finish(s,t)},SLIDE_MS+60)
  }else{o.classList.remove("on");nw.classList.add("on")}
  o.setAttribute("tabindex","-1");o.setAttribute("aria-hidden","true");nw.removeAttribute("tabindex");nw.removeAttribute("aria-hidden");
  dots[c].classList.remove("on");dots[n].classList.add("on");s.dataset.cur=n;
  load(s,(n+1)%fr.length)}
 function show(s,n){slide(s,n,1)}
 function step(dir){shows.forEach(function(s){var fr=s.querySelectorAll(".hf"),n=(+s.dataset.cur+dir+fr.length)%fr.length;
   if(!ready(fr[n])){load(s,n);return}   /* never slide to an image that has not loaded */
   slide(s,n,dir)})}
 function tick(){if(userPaused||hold||document.hidden)return;step(1)}
 function sync(){if(userPaused||document.hidden){clearInterval(heroT);heroT=0}else if(!heroT)heroT=setInterval(tick,5000)}
 setBtn();
 btn.addEventListener("click",function(){userPaused=!userPaused;setBtn();sync()});
 var hs=root.querySelector(".heros")||root;   /* hover or keyboard focus on the photos holds; the Pause button itself does not */
 hs.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")hold=true},true);
 hs.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse")hold=false},true);
 hs.addEventListener("focusin",function(){hold=true});hs.addEventListener("focusout",function(){hold=false});
 /* optional touch swipe: left = next, right = previous; auto-advance does not depend on it */
 var sx=0,sy=0,st=0;
 hs.addEventListener("touchstart",function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY;st=Date.now()},{passive:true});
 hs.addEventListener("touchend",function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.3||Date.now()-st>900)return;
  var a=e.target.closest&&e.target.closest("a.hf");if(a){a._swiped=Date.now()}
  step(dx<0?1:-1)},{passive:true});
 hs.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a.hf");if(a&&a._swiped&&Date.now()-a._swiped<400){e.preventDefault();e.stopPropagation();a._swiped=0}},true);
 heroOn={tick:tick,paused:function(){return userPaused}};
 if(!userPaused){var pre=function(){shows.forEach(function(s){load(s,1)})};if(document.readyState==="complete")setTimeout(pre,400);else window.addEventListener("load",function(){setTimeout(pre,400)},{once:true})}
 sync()}

/* trip planner: plan.js loads on first visit to #/plan so it adds nothing to the first page load */
var planLoading=false;
V.plan=function(){if(window.DZPlan)return window.DZPlan.view();
 if(!planLoading){planLoading=true;var sc=document.createElement("script");sc.src="plan.js";sc.onload=function(){planLoading=false;if(/^#\/plan/.test(location.hash))route()};sc.onerror=function(){planLoading=false;var a=$("#plannote");if(a)a.textContent="The planner could not load. Check your connection and try again."};document.head.appendChild(sc)}
 return '<button class="back" data-go="#/explore">&larr; Explore</button><h1 class="h-title">Trip Planner</h1><p class="note" id="plannote" role="status">Loading the planner&hellip;</p>'};
/* visitor toolkit: toolkit.js loads on first visit to #/help */
var kitLoading=false;
V.help=function(arg){if(window.DZKit)return window.DZKit.view(arg);
 if(!kitLoading){kitLoading=true;var sc=document.createElement("script");sc.src="toolkit.js";sc.onload=function(){kitLoading=false;if(/^#\/help/.test(location.hash))route()};sc.onerror=function(){kitLoading=false;var a=$("#kitnote");if(a)a.textContent="The toolkit could not load. Check your connection and try again."};document.head.appendChild(sc)}
 return '<button class="back" data-go="#/explore">&larr; Explore</button><h1 class="h-title">Visitor toolkit</h1><p class="note" id="kitnote" role="status">Loading the toolkit&hellip;</p>'};
var KIT_REG={vicfalls:"vicfalls",batoka:"vicfalls",kariba:"kariba",binga:"kariba",hwange:"parks",manapools:"parks",gonarezhou:"parks",matobo:"parks",nyanga:"east",chimanimani:"east",easthighlands:"east",harare:"harare",banket:"roads",bulawayo:"bulawayo",greatzim:"roads"};
function kitLinks(id,name){return '<section class="panel" id="kitlinks"><h2>Travel help for '+esc(name)+'</h2><div class="kitlinks"><a class="chip" href="#/help/safety/'+(KIT_REG[id]||"")+'" id="kl-safety">&#9790; Night safety</a><a class="chip" href="#/help/clinics/'+id+'" id="kl-clinics">&#10010; Nearest hospitals</a><a class="chip" href="#/help/map/'+id+'" id="kl-map">&#128506; Offline map</a><a class="chip" href="#/help/phrases" id="kl-phrases">&#128172; Phrases</a><a class="chip" href="#/help/prices" id="kl-prices">&#9878; Fair prices</a></div></section>'}
/* audio guides: recorded narration (edge-tts, en-ZA-LeahNeural). The file is only requested when Play is tapped (no src until then). */
var AUD_EL=null;
function audStop(){if(AUD_EL){try{AUD_EL.pause()}catch(e){}AUD_EL=null}}
function audFmt(s){s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2)}
function audPlayer(key){var a=D.AUDIO&&D.AUDIO[key];if(!a)return "";
 var label=key==="intro"?"Welcome to Zimbabwe":"Listen";
 var btn=key==="intro"?"Welcome to Zimbabwe: "+a.secs+"-second audio intro":"Listen: "+a.secs+"-second audio guide";
 return '<div class="aguide" data-audio="'+a.file+'" data-secs="'+a.secs+'">'+
  '<div class="agrow"><button class="btn agbtn" type="button" data-ag="toggle" aria-pressed="false"><span class="agic" aria-hidden="true">&#9654;</span> <span class="aglbl">'+btn+'</span></button></div>'+
  '<div class="agprog" hidden><div class="agbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Audio progress"><i></i></div><span class="agtime">0:00 / '+audFmt(a.secs)+'</span></div>'+
  '<p class="agtag"><span class="demodemo">AI voice</span> Narration uses an AI-generated voice, made for this demo.</p>'+
  '<details class="agtr"><summary>Read the transcript</summary><p>'+esc(a.script)+'</p></details></div>'}
function audBind(){
 Array.prototype.forEach.call(document.querySelectorAll(".aguide"),function(box){
  var btn=box.querySelector(".agbtn"),lbl=box.querySelector(".aglbl"),ic=box.querySelector(".agic"),prog=box.querySelector(".agprog"),bar=box.querySelector(".agbar"),fill=bar.querySelector("i"),tm=box.querySelector(".agtime");
  var secs=+box.dataset.secs,idle=lbl.textContent,au=null;
  function ui(playing){btn.setAttribute("aria-pressed",String(playing));ic.innerHTML=playing?"&#10074;&#10074;":"&#9654;";lbl.textContent=playing?"Pause":(au&&au.currentTime>0&&!au.ended?"Resume":idle)}
  btn.addEventListener("click",function(){
   if(!au){au=new Audio();au.preload="none";au.src=box.dataset.audio;au._dzGuide=true;AUD_EL=au;
    ["play","pause","ended","emptied","abort"].forEach(function(n){au.addEventListener(n,jgMedia)});
    au.addEventListener("timeupdate",function(){var d=au.duration&&isFinite(au.duration)?au.duration:secs,p=Math.min(100,au.currentTime/d*100);fill.style.width=p+"%";bar.setAttribute("aria-valuenow",String(Math.round(p)));tm.textContent=audFmt(au.currentTime)+" / "+audFmt(d)});
    au.addEventListener("loadedmetadata",function(){if(isFinite(au.duration))tm.textContent=audFmt(au.currentTime)+" / "+audFmt(au.duration)});
    au.addEventListener("ended",function(){ui(false);lbl.textContent=idle;fill.style.width="0%"});
    au.addEventListener("pause",function(){if(!au.ended)ui(false)});
    au.addEventListener("play",function(){ui(true)});
    au.addEventListener("error",function(){lbl.textContent="Audio could not load. Read the transcript below."})}
   if(AUD_EL&&AUD_EL!==au){try{AUD_EL.pause()}catch(e){}}
   AUD_EL=au;
   if(au.paused){var p=au.play();if(p&&p.catch)p.catch(function(){})}else au.pause()});
  prog.hidden=false})}
/* Live weather chips (Open-Meteo, CC BY 4.0). One batched request after page load, cached 30 min, skipped in Lite mode, hidden on any error. */
var WX_LOCS=[["vicfalls",-17.9243,25.8572],["batoka",-17.9310,25.8300],["greatzim",-20.2674,30.9338],["binga",-17.6200,27.3400],["kariba",-16.5167,28.8000],["nyanga",-18.2167,32.7500],["matobo",-20.5500,28.5100],["chimanimani",-19.8000,32.8667],["hwange",-18.7300,26.9500],["gonarezhou",-21.6700,31.6300],["manapools",-15.7300,29.3700],["easthighlands",-18.9700,32.6700],["harare",-17.8292,31.0522],["bulawayo",-20.1500,28.5800],["banket",-17.3833,30.4000]];
var WX_KEY="dzoka-wx",WX_TTL=30*60*1000,wxData=null;
function wxIcon(code,day){
 if(code===0)return day?["☀","Clear sky"]:["☾","Clear sky"];
 if(code===1)return day?["🌤","Mainly clear"]:["☾","Mainly clear"];
 if(code===2)return ["⛅","Partly cloudy"];
 if(code===3)return ["☁","Overcast"];
 if(code===45||code===48)return ["🌫","Fog"];
 if(code>=51&&code<=57)return ["🌦","Drizzle"];
 if(code>=61&&code<=67)return ["🌧","Rain"];
 if(code>=71&&code<=77)return ["🌨","Snow"];
 if(code>=80&&code<=82)return ["🌦","Rain showers"];
 if(code===85||code===86)return ["🌨","Snow showers"];
 if(code>=95)return ["⛈","Thunderstorm"];
 return ["☁","Cloudy"]}
function wxChip(id){if(!id)return "";return '<span class="wx" data-wx="'+id+'" hidden></span>'}
function wxFill(){
 var on=!!wxData&&!document.body.classList.contains("lite");
 Array.prototype.forEach.call(document.querySelectorAll("[data-wx]"),function(el){
  var w=on&&wxData[el.getAttribute("data-wx")];
  if(!w){el.hidden=true;el.innerHTML="";return}
  var ic=wxIcon(w.c,w.d),t=Math.round(w.t);
  el.innerHTML='<span aria-hidden="true">'+ic[0]+'</span> '+t+'°C<span class="sr">. Weather now: '+ic[1]+', '+t+' degrees Celsius</span>';
  el.title="Live weather from Open-Meteo";el.hidden=false})}
function wxStore(d){try{localStorage.setItem(WX_KEY,JSON.stringify({at:Date.now(),d:d}))}catch(e){}}
function wxCached(){try{var j=JSON.parse(localStorage.getItem(WX_KEY)||"null");if(j&&j.d&&Date.now()-j.at<WX_TTL)return j.d}catch(e){}return null}
function wxFetch(){
 if(document.body.classList.contains("lite")||!window.fetch)return;
 var c=wxCached();if(c){wxData=c;wxFill();return}
 var u="https://api.open-meteo.com/v1/forecast?latitude="+WX_LOCS.map(function(l){return l[1]}).join(",")+"&longitude="+WX_LOCS.map(function(l){return l[2]}).join(",")+"&current=temperature_2m,weather_code,is_day&timezone=Africa%2FHarare";
 var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort()},12000);
 fetch(u,ctl?{signal:ctl.signal}:{}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
  clearTimeout(to);var a=Array.isArray(j)?j:[j],d={};
  WX_LOCS.forEach(function(l,i){var x=a[i]&&a[i].current;if(x&&typeof x.temperature_2m==="number")d[l[0]]={t:x.temperature_2m,c:x.weather_code,d:x.is_day}});
  if(!Object.keys(d).length)return;wxData=d;wxStore(d);wxFill()}).catch(function(){clearTimeout(to)})}
window.DZWx={chip:wxChip,fill:wxFill};
/* Simulated visitor/booking badges (demo). Made-up numbers from a seeded generator: they drift every few seconds,
   popular places run higher, Harare follows a time-of-day curve, and "booked today" only rises within a Harare day.
   One shared timer; paused while the tab is hidden; frozen for reduced motion and Lite mode. */
var VB_IDS=["vicfalls","kariba","hwange","manapools","nyanga","easthighlands","harare","banket"];
var VB_BASE={vicfalls:[46,14],kariba:[28,8],hwange:[31,9],manapools:[22,6],nyanga:[18,5],easthighlands:[16,4],harare:[34,10],banket:[9,2]};
var vbT=0,vbTick=0;
function vbHash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function vbRand(seed){var t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
function vbNow(){var d=new Date(),p={};
 try{new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Harare",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(d).forEach(function(x){p[x.type]=x.value})}
 catch(e){p={year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),hour:(d.getUTCHours()+2)%24,minute:d.getUTCMinutes()}}
 var h=(+p.hour)%24,m=+p.minute;return {day:p.year+"-"+p.month+"-"+p.day,mins:h*60+m,hour:h+m/60}}
function vbVals(id){
 var n=vbNow(),b=VB_BASE[id],seed=vbHash(id+"|"+n.day),slot=Math.floor(n.mins/5);
 var tod=id==="harare"?0.55+0.45*Math.max(0,Math.sin(Math.PI*(n.hour-6)/15)):1;
 var drift=(vbRand(seed+slot*7919)-0.5)*0.3+(vbRand(seed+vbTick*104729)-0.5)*0.16;
 var viewing=Math.max(1,Math.round(b[0]*tod*(1+drift)));
 var dayShare=Math.min(1,Math.max(0,(n.mins-300)/960));
 /* booked today = highest value reached so far today, so it only rises (resets with the Harare date in the seed) */
 var booked=0;for(var k=0;k<=slot;k++)booked=Math.max(booked,Math.round(b[1]*(0.15+0.85*Math.min(1,Math.max(0,(k*5-300)/960)))*(0.85+0.3*vbRand(seed+k*31))));
 return {v:viewing,b:booked}}
function vbBadge(id){if(VB_IDS.indexOf(id)<0)return "";
 return '<span class="vb" data-vb="'+id+'" title="Simulated demo activity, not real visitor or booking data"><span class="vbdot" aria-hidden="true">●</span> <span data-vbv></span> viewing · <span data-vbb></span> booked today <span class="demodemo">DEMO</span></span>'}
function vbFill(){Array.prototype.forEach.call(document.querySelectorAll("[data-vb]"),function(el){var x=vbVals(el.getAttribute("data-vb"));
  el.querySelector("[data-vbv]").textContent=x.v;el.querySelector("[data-vbb]").textContent=x.b})}
function vbStill(){return (window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)||document.body.classList.contains("lite")}
function vbSync(){var run=!document.hidden&&!vbStill()&&document.querySelector("[data-vb]");
 if(run&&!vbT)vbT=setInterval(function(){vbTick++;vbFill()},4000);
 if(!run&&vbT){clearInterval(vbT);vbT=0}}
document.addEventListener("visibilitychange",vbSync);
window.DZVb={badge:vbBadge,fill:vbFill,sync:vbSync,vals:vbVals};
/* Photo reels (destination and stay galleries): continuous auto-advance with the same horizontal sliding motion,
   using native scroll-snap + smooth scrollTo (no layout animation). A clone of the first photo sits at the end so the
   loop always moves forward: last -> clone (looks like the first) -> instant jump back to the real first photo.
   Pauses on a hidden tab, on hover / keyboard focus, while a finger is on it, and with its own Pause button.
   Static in reduced-motion and Lite (Lite hides galleries entirely). While a reel is on screen and cycling, the
   jingle plays as its background music (see jgReel). */
var REEL_MS=5000,reelT=0,reels=[],reelIO=null;
function reelStill(){return vbStill()}
function reelStop(){clearInterval(reelT);reelT=0;if(reelIO){try{reelIO.disconnect()}catch(e){}reelIO=null}reels=[];jgReelOn=false}
function reelCycling(r){return !!r&&!r.user&&!reelStill()&&!document.hidden}
function reelMusic(){var r=reels[0];return !!r&&reelCycling(r)&&r.vis}
function reelUI(r){if(r.btn){r.btn.setAttribute("aria-pressed",String(r.user));r.btn.textContent=r.user?"Play":"Pause";r.btn.setAttribute("aria-label",(r.user?"Play":"Pause")+" photo reel")}
 if(r.pos)r.pos.textContent="Photo "+(r.i+1)+" of "+r.n}
function reelImg(r,k){var f=r.g.querySelectorAll(".ph.slide")[k];return f&&f.querySelector("img")}
function reelReady(r,k){var im=reelImg(r,k);if(!im)return false;if(im.loading==="lazy")im.loading="eager";return im.complete&&im.naturalWidth>0}
function reelTick(){var now=Date.now();reels.forEach(function(r){
  if(!reelCycling(r)||r.hold||r.touch||now-r.last<REEL_MS-60)return;
  var next=r.i+1;                                   /* r.i===n-1 -> the clone at index n */
  reelReady(r,(next+1)%r.n);                        /* warm the photo after next */
  if(!reelReady(r,next%r.n)&&!reelReady(r,next))return; /* never slide to an unloaded photo */
  r.last=now;r.auto=true;r.g.scrollTo({left:next*r.g.clientWidth,behavior:"smooth"})})}
function reelSettle(r){var w=r.g.clientWidth||1,k=Math.round(r.g.scrollLeft/w);
 if(k>=r.n){r.g.style.scrollSnapType="none";r.g.style.scrollBehavior="auto";r.g.scrollLeft=0;void r.g.offsetWidth;r.g.style.scrollSnapType="";r.g.style.scrollBehavior="";k=0;r.wraps=(r.wraps||0)+1}
 if(k!==r.i){r.i=k;if(!r.auto)r.last=Date.now()}r.auto=false;reelUI(r)}
function reelInit(){
 var g=document.getElementById("gal");if(!g)return;
 var n=g.querySelectorAll(".ph.slide:not(.clone)").length;if(n<2)return;
 var box=g.parentNode,r={g:g,n:n,i:0,user:false,hold:false,touch:false,last:Date.now(),btn:box.querySelector(".galpause"),pos:box.querySelector(".galpos"),wraps:0,auto:false};
 var rc=g.getBoundingClientRect();r.vis=rc.bottom>0&&rc.top<innerHeight&&rc.width>0;
 reels=[r];g._reel=r;
 box.addEventListener("mouseenter",function(){r.hold=true});box.addEventListener("mouseleave",function(){r.hold=false;r.last=Date.now()});
 box.addEventListener("focusin",function(e){if(e.target!==r.btn)r.hold=true});box.addEventListener("focusout",function(){r.hold=false});
 g.addEventListener("touchstart",function(){r.touch=true},{passive:true});
 g.addEventListener("touchend",function(){r.touch=false;r.last=Date.now()},{passive:true});
 g.addEventListener("pointerdown",function(){r.last=Date.now()});
 var st=0;g.addEventListener("scroll",function(){clearTimeout(st);st=setTimeout(function(){reelSettle(r)},140)},{passive:true});
 if(r.btn)r.btn.addEventListener("click",function(){r.user=!r.user;r.last=Date.now();reelUI(r);jgReel(reelMusic())});
 if(window.IntersectionObserver){reelIO=new IntersectionObserver(function(es){es.forEach(function(e){r.vis=e.isIntersecting&&e.intersectionRatio>=0.35});jgReel(reelMusic())},{threshold:[0,0.35,0.6]});reelIO.observe(g)}
 reelUI(r);jgReelOn=reelMusic();
 if(!reelStill())reelT=setInterval(reelTick,250)}
function reelCheck(){var r=reels[0];if(!r)return;clearInterval(reelT);reelT=0;if(!reelStill())reelT=setInterval(reelTick,250);r.last=Date.now();jgReel(reelMusic())}
document.addEventListener("visibilitychange",function(){if(reels[0]){reels[0].last=Date.now();jgReel(reelMusic())}});
window.DZReelState=function(){var r=reels[0];return r?{i:r.i,n:r.n,user:r.user,vis:r.vis,wraps:r.wraps,cycling:reelCycling(r),timer:!!reelT}:null};
/* Dzoka jingle ("Dzoka kuZimbabwe", (c) Elton Bryce / Dzoka, used with permission).
   A) Front page (#/explore, hero slideshows): tries to start the short chorus loop with the slideshows. If the browser
      blocks autoplay, it starts on the first real interaction (pointerdown / keydown / touchend; not scrolling) and shows
      a "Tap for sound" hint meanwhile. Leaving the front page stops it unless the visitor switched it on themselves.
   B) Other pages: never auto-plays; only the header "Jingle" button starts or stops the full song.
   Both controls share one audio element and one state. Ducks to 20% while an audio guide, the welcome intro or
   voice-planner speech is playing. Files are never requested before needed (preload="none"; on the front page the
   loop is only requested when playback is attempted or the visitor taps a jingle button). */
var JG_KEY="dzoka-jingle",JG_LOOP="audio/dzoka-jingle-loop.opus",JG_FULL="audio/dzoka-jingle.opus",JG_VOL=0.55,JG_DUCK=0.2;
var jgReelOn=false,jgAudio=null,jgSrc="",jgPref=null,jgPlaying=false,jgAuto=false,jgWaiting=false,jgFront=false,jgDucks=0,jgFade=0;
try{jgPref=localStorage.getItem(JG_KEY)}catch(e){}
function jgSave(){try{if(jgPref)localStorage.setItem(JG_KEY,jgPref);else localStorage.removeItem(JG_KEY)}catch(e){}}
function jgStill(){return (window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)||document.body.classList.contains("lite")}
function jgEl(){if(!jgAudio){jgAudio=new Audio();jgAudio.preload="none";jgAudio.loop=true;jgAudio.volume=JG_VOL;
  jgAudio.addEventListener("playing",function(){jgPlaying=true;jgUI()});
  jgAudio.addEventListener("pause",function(){jgPlaying=false;jgUI()})}return jgAudio}
function jgSetSrc(src){var a=jgEl();if(jgSrc!==src){var was=!a.paused;jgSrc=src;a.src=src;if(was)a.play().catch(function(){})}}
function jgTargetVol(){return jgDucks>0?JG_VOL*JG_DUCK:JG_VOL}
function jgFadeTo(v){var a=jgEl();clearInterval(jgFade);var from=a.volume,steps=8,i=0;
 if(Math.abs(from-v)<0.005){a.volume=v;return}
 jgFade=setInterval(function(){i++;a.volume=Math.max(0,Math.min(1,from+(v-from)*i/steps));if(i>=steps)clearInterval(jgFade)},40)}
function jgDuckStart(){jgDucks++;if(jgAudio)jgFadeTo(jgTargetVol())}
function jgDuckEnd(){jgDucks=Math.max(0,jgDucks-1);if(jgAudio)jgFadeTo(jgTargetVol())}
window.DZJingleDuck={start:jgDuckStart,end:jgDuckEnd};
/* debug/test hook: read-only state */
window.DZJingleState=function(){return {paused:jgAudio?jgAudio.paused:null,src:jgSrc.replace("audio/",""),auto:jgAuto,waiting:jgWaiting,front:jgFront,pref:jgPref,ducks:jgDucks,vol:jgAudio?Math.round(jgAudio.volume*1000)/1000:null,t:jgAudio?Math.round(jgAudio.currentTime*10)/10:null,preload:jgAudio?jgAudio.preload:null}};
function jgPlay(src,auto){
 var a=jgEl();jgSetSrc(src);a.volume=jgTargetVol();
 var p=a.play();
 if(p&&p.then){p.then(function(){
   if(auto&&(!jgWantAuto()||jgStill()||jgPref==="off")){try{a.pause()}catch(e){}} /* started late after leaving front / reel / Lite / turned off */
   jgAuto=!!auto&&!a.paused;jgWaiting=false;jgDisarmIfPlaying();jgUI()}).catch(function(){if(auto&&jgWantAuto()&&!jgStill()&&jgPref!=="off"){jgWaiting=true;jgArmGesture()}jgUI()})}
 else{jgAuto=!!auto;jgUI()}}
function jgWantAuto(){return jgFront||jgReelOn}
function jgFadeOut(){var a=jgAudio;if(!a||a.paused){jgAuto=false;jgUI();return}jgFadeTo(0);setTimeout(function(){if(!jgWantAuto()||jgPref==="off"||jgStill()){try{a.pause()}catch(e){}jgAuto=false;a.volume=jgTargetVol();jgUI()}else jgFadeTo(jgTargetVol())},380)}
/* reel music: on non-front pages, the jingle plays while a photo reel is on screen and cycling */
function jgReel(on){jgReelOn=!!on;if(jgFront){jgUI();return}
 if(jgReelOn){if(jgPref!=="off"&&!jgStill()&&(!jgAudio||jgAudio.paused))jgPlay(JG_LOOP,true);else if(jgAudio&&!jgAudio.paused&&jgAuto)jgFadeTo(jgTargetVol())}
 else{jgWaiting=false;jgDisarmGesture();if(jgAuto&&jgPref!=="on")jgFadeOut()}
 jgUI()}
function jgPause(){if(jgAudio){try{jgAudio.pause()}catch(e){}}jgAuto=false;jgUI()}
/* first-interaction fallback when autoplay is blocked */
function jgGesture(e){
 if(e.type==="keydown"&&(e.key==="Tab"||e.metaKey||e.ctrlKey||e.altKey))return;
 jgDisarmGesture();
 if(!jgWaiting||!jgWantAuto()||jgPref==="off"||jgStill()){jgWaiting=false;jgUI();return}
 /* a tap on a jingle button is handled by that button */
 var t=e.target;if(t&&t.closest&&t.closest("#jingle,#herojingle")){jgWaiting=false;jgUI();return}
 jgPlay(JG_LOOP,true)}
function jgDisarmIfPlaying(){if(jgAudio&&!jgAudio.paused)jgDisarmGesture()}
function jgArmGesture(){["pointerdown","keydown","touchend"].forEach(function(n){document.addEventListener(n,jgGesture,true)})}
function jgDisarmGesture(){["pointerdown","keydown","touchend"].forEach(function(n){document.removeEventListener(n,jgGesture,true)})}
/* user pressed one of the two controls */
function jgToggle(){
 if(jgAudio&&!jgAudio.paused){jgPref="off";jgSave();jgWaiting=false;jgDisarmGesture();jgPause();return}
 jgPref="on";jgSave();jgWaiting=false;jgDisarmGesture();
 jgPlay(jgFront?JG_LOOP:JG_FULL,false)}
function jgUI(){
 var on=!!jgAudio&&!jgAudio.paused;
 var h=$("#jingle");if(h){h.setAttribute("aria-pressed",String(on));h.innerHTML="&#9834; Jingle: "+(on?"on":"off");h.setAttribute("aria-label",(on?"Stop":"Play")+" the Dzoka jingle")}
 var hb=$("#herojingle");if(hb){hb.setAttribute("aria-pressed",String(on));hb.innerHTML=on?"&#9834; Jingle: on":"&#9834; Play with jingle";hb.setAttribute("aria-label",(on?"Stop":"Play")+" the jingle with the slideshows")}
 var hint=$("#jhint");if(hint)hint.hidden=!(jgWaiting&&jgFront&&!on);
 var gh=document.querySelector(".galhint");if(gh)gh.hidden=!(jgWaiting&&jgReelOn&&!jgFront&&!on)}
function jgRoute(isFront){
 var wasFront=jgFront;jgFront=isFront;
 if(isFront&&jgStill()&&jgAuto&&jgPref!=="on"){jgPause();jgWaiting=false;jgDisarmGesture()} /* Lite / reduced motion: no auto jingle */
 if(isFront){
  if(!wasFront||!jgAudio||jgAudio.paused){
   if(jgPref!=="off"&&!jgStill()&&(!jgAudio||jgAudio.paused))jgPlay(JG_LOOP,true);
   else if(jgPref==="on"&&jgAudio&&jgAudio.paused&&!jgStill())jgPlay(JG_LOOP,false);
  }
 }else{
  if(jgReelOn){jgReel(true);return}  /* a photo reel is on screen: it keeps (or starts) the jingle */
  jgWaiting=false;jgDisarmGesture();
  if(jgAuto&&jgPref!=="on")jgPause(); /* auto-started on the front page / a reel: stop when leaving */
  else if(jgAudio&&!jgAudio.paused&&jgSrc===JG_LOOP&&jgPref==="on")jgSetSrc(JG_FULL); /* user switched it on: keep playing, full song */
 }
 jgUI()}
/* router */
var TAB={explore:"explore",examples:"explore",experiences:"explore",stay:"explore",dests:"dests",d:"dests",trips:"trips",book:"trips",redirect:"trips",pay:"trips",done:"trips",host:"host",licence:"host",dash:"host",growth:"host",credits:"explore",plan:"explore",souvenirs:"explore",help:"help"};
var redirTimer=null;
var ALIAS={real:"examples",stays:"explore",food:"d","do":"d",payments:"trips"};
function route(){
 clearTimeout(redirTimer);stopHero();audStop();reelStop();
 var h=(location.hash||"#/explore").replace(/^#\/?/,"").split("/"),name=h[0]||"explore",arg=h[1];
 if(ALIAS[name])name=ALIAS[name];
 if(name==="host"&&arg)name=arg==="licence"?"licence":arg==="growth"?"growth":"dash";
 if(name==="d"&&!arg)name="dests";
 if(!V[name])name="explore";
 app.innerHTML=V[name](arg);
 var t=TAB[name];
 Array.prototype.forEach.call(document.querySelectorAll("#tabs a"),function(a){if(a.dataset.tab===t)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 window.scrollTo(0,0);
 if(name!=="d")state.from=null;
 if(name==="help"&&window.DZKit)window.DZKit.bind();
 if(name==="plan"&&window.DZPlan)window.DZPlan.bind();
 if(name!=="plan"&&window.DZPlan&&window.DZPlan.voiceSync)window.DZPlan.voiceSync();
 audBind();
 if(name==="explore")startHero();
 wxFill();vbFill();vbSync();
 reelInit();
 jgRoute(name==="explore");
 if(name==="redirect")redirTimer=setTimeout(function(){location.hash="#/pay"},1400);
}
window.addEventListener("hashchange",route);
/* duck jingle while an audio guide or the welcome intro plays */
function jgMedia(e){var m=e.target;if(!m||m.tagName!=="AUDIO"||m===jgAudio)return;
 if(!m._dzGuide||!(m instanceof HTMLMediaElement))return; /* audio guides and the welcome intro */
 if(e.type==="play"){if(!m._jgDuck){m._jgDuck=true;jgDuckStart()}}
 else if(m._jgDuck){m._jgDuck=false;jgDuckEnd()}}

document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#jingle,#herojingle");if(b)jgToggle()});
app.addEventListener("click",function(e){var fa=e.target.closest("a[data-from]");if(fa)state.from=fa.dataset.from});
app.addEventListener("click",function(e){
 var t=e.target.closest("[data-filter],[data-go],[data-method],[data-rbook],[data-abook],[data-rconfirm]");if(!t)return;
 if(t.dataset.filter){state.filter=t.dataset.filter;stopHero();var y=window.scrollY;app.innerHTML=V.explore();startHero();audBind();jgRoute(true);window.scrollTo(0,y)}
 else if(t.dataset.go){location.hash=t.dataset.go}
 else if(t.dataset.method){state.book.method=t.dataset.method;Array.prototype.forEach.call(app.querySelectorAll("[data-method]"),function(b){b.setAttribute("aria-pressed",String(b===t))})}
 else if(t.dataset.rbook){var id=t.dataset.rbook;$("#rb"+id).innerHTML='<label for="rt'+id+'">Time</label><select id="rt'+id+'"><option>12:30</option><option>13:30</option><option>19:00</option><option>20:00</option></select><label for="rp'+id+'">Party size</label><select id="rp'+id+'"><option>2</option><option>4</option><option>6</option></select><button class="btn" data-rconfirm="'+id+'" style="margin-top:10px">Confirm booking</button>'}
 else if(t.dataset.rconfirm){var i=t.dataset.rconfirm,f=FOOD.filter(function(x){return x.id==i})[0],party=$("#rp"+i).value,tm=$("#rt"+i).value;$("#rb"+i).innerHTML='<p class="never" role="status" data-confirmed="rest">Table booked for '+esc(party)+' at '+esc(tm)+'. Demo only. Pay at the restaurant.</p>';state.trips.push({kind:"table",title:"Table at "+f.name,detail:f.place+" · party of "+party+" at "+tm+" (demo)"})}
 else if(t.dataset.abook){var a=ACTS.filter(function(x){return x.id==t.dataset.abook})[0];$("#ab"+a.id).innerHTML='<b data-confirmed="act">Reserved (demo). Pay the operator via Pesepay at checkout. Dzoka never holds money.</b>';state.trips.push({kind:"activity",title:a.name,detail:dest(a.dest).name+" · "+usd(a.price)+" per person (demo)"})}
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
 if(e.target.id==="paynow"){var r=state.receipt;r.ref="DZK-DEMO-"+String(1000+Math.floor(Math.random()*9000));var s=STAYS.filter(function(x){return x.id==r.stay})[0];state.trips.push({kind:"stay",title:s.name+" ("+r.ref+")",detail:s.place+" · "+r.in+" to "+r.out+" · "+r.nights+" night(s) · paid via "+r.method+" (mock)"});location.hash="#/done"}
});
app.addEventListener("change",function(e){
 var c=e.target.dataset&&e.target.dataset.check;if(c===undefined)return;state.checks[c]=e.target.checked;
 var n=CHECKS.filter(function(x,i){return state.checks[i]}).length;$("#prog").innerHTML="<b>"+n+" of "+CHECKS.length+" done</b>";
});
$("#lite").addEventListener("click",function(){var on=!document.body.classList.contains("lite");document.body.classList.toggle("lite",on);document.documentElement.classList.toggle("lite",on);this.setAttribute("aria-pressed",String(on));this.textContent="Lite: "+(on?"on":"off");if($("#hero"))route();wxFill();vbSync();reelCheck();if(window.DZKit)window.DZKit.liteSync()});
(function(){var go=function(){setTimeout(wxFetch,1500)};if(document.readyState==="complete")go();else window.addEventListener("load",go)})();
/* theme: dark (default), light, sand. Set early by an inline script in index.html; saved in localStorage; ?theme=light|sand links work */
var THEMES={dark:"#0E0907",light:"#FBF7F0",sand:"#E6DCCB"};
function setTheme(t,save){if(!THEMES[t])t="sand";var h=document.documentElement;h.setAttribute("data-theme",t);
 Array.prototype.forEach.call(document.querySelectorAll("[data-theme-set]"),function(b){b.setAttribute("aria-pressed",String(b.dataset.themeSet===t))});
 var m=$("#tcolor");if(m)m.setAttribute("content",THEMES[t]);
 if(save){try{localStorage.setItem("dzoka-theme",t)}catch(e){}}}
$("#themes").addEventListener("click",function(e){var b=e.target.closest("[data-theme-set]");if(b)setTheme(b.dataset.themeSet,true)});
setTheme(document.documentElement.getAttribute("data-theme"),false);
if(!location.hash)location.hash="#/explore";else route();
})();
