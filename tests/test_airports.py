"""Playwright suite for 'Airports & getting here'.
Usage: python3 tests/test_airports.py http://127.0.0.1:8833 [THEME=sand|dark|light]
Runs at 390px and 1280px. Exit code 1 if any check fails."""
import sys, os, re, json
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
URL = sys.argv[1].rstrip("/") + "/"
THEME = os.environ.get("THEME", "sand")
SHOTS = os.environ.get("SHOTS", "")  # directory for 390px screenshots (optional)
host = urlparse(URL).netloc
res = []
def ok(k, v, cond):
    res.append(bool(cond)); print(("PASS" if cond else "FAIL"), k, "|", v)

AIRLINES = ["air zimbabwe", "airlink", "ethiopian", "kenya airways", "emirates", "qatar", "south african airways", "flysafair", "fastjet", "proflight", "eswatini air", "rwandair", "turkish", "lam ", "air botswana", "air namibia", "safair", "british airways", "air malawi", "tag ", "zambia airways", "nyaradzo"]
BUSINESSES = ["barberton", "chikwenya", "pamuzinda", "sijarira lodge", "kipling", "tiger bay", "little vundu", "zisco", "hippo valley", "renco", "renroc", "lonestar", "sencol", "cam+motor", "camp selous", "gaths", "tinfields", "sun yet sen", "sanyati", "rukomeshe"]
EXPECT = {  # destination -> text that must appear in its Nearest airport line
 "vicfalls": "Victoria Falls International Airport (VFA)", "batoka": "Victoria Falls International Airport (VFA)",
 "greatzim": "Masvingo Airport (MVZ)", "binga": "Hwange National Park Airport (HWN)", "kariba": "Kariba Airport (KAB)",
 "nyanga": "Grand Reef Airport", "matobo": "Joshua Mqabuko Nkomo International Airport (BUQ)", "chimanimani": "Grand Reef Airport",
 "hwange": "Hwange National Park Airport (HWN)", "gonarezhou": "Buffalo Range Airport (BFO)", "manapools": "Kariba Airport (KAB)",
 "easthighlands": "Grand Reef Airport", "harare": "Robert Gabriel Mugabe International Airport (HRE)",
 "bulawayo": "Joshua Mqabuko Nkomo International Airport (BUQ)", "banket": "Robert Gabriel Mugabe International Airport (HRE)"}

def count(pg): return pg.locator(".apcard").count()
def ids(pg): return pg.eval_on_selector_all(".apcard", "e=>e.map(x=>x.dataset.airport)")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for W in (390, 1280):
        tag = "%s %dpx" % (THEME, W)
        ctx = b.new_context(viewport={"width": W, "height": 844})
        ctx.add_init_script("try{localStorage.setItem('dzoka-theme','%s')}catch(e){}" % THEME)
        pg = ctx.new_page(); errs = []; ext = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.on("requestfailed", lambda r: errs.append("failed " + r.url))
        pg.on("response", lambda r: ext.append(r.url) if urlparse(r.url).netloc != host and not r.url.startswith("data:") and "open-meteo" not in r.url else None)
        pg.goto(URL + "#/explore"); pg.wait_for_timeout(900)
        # --- navigation
        link = pg.locator("#airlink")
        ok(tag + " Explore has Airports link", link.get_attribute("href") if link.count() else None, link.count() == 1 and link.get_attribute("href") == "#/airports")
        ok(tag + " airports.js not loaded on first page load", [s for s in pg.eval_on_selector_all("script", "e=>e.map(s=>s.src)") if "airports" in s], not any("airports" in s for s in pg.eval_on_selector_all("script", "e=>e.map(s=>s.src)")))
        link.scroll_into_view_if_needed(); link.click(); pg.wait_for_selector(".apcard", timeout=8000)
        ok(tag + " link opens #/airports", pg.evaluate("location.hash"), pg.evaluate("location.hash") == "#/airports")
        ok(tag + " heading", pg.locator("h1").first.inner_text(), pg.locator("h1").first.inner_text() == "Airports & getting here")
        ok(tag + " Explore tab stays current", pg.eval_on_selector("#tabs a[aria-current=page]", "e=>e.textContent"), pg.eval_on_selector("#tabs a[aria-current=page]", "e=>e.textContent") == "Explore")
        ok(tag + " 'Before you plan' says check current schedules", "", "check current schedules" in pg.locator("#apinfo").inner_text().lower())
        # --- data integrity
        d = pg.evaluate("()=>{const A=window.DZ.AIRPORTS;return {list:A.list,near:A.near,dests:window.DZ.DEST.map(x=>x.id),types:A.types.map(t=>t[0]),provs:A.provinces}}")
        L = d["list"]
        ok(tag + " ids unique", len(L), len({e['id'] for e in L}) == len(L))
        need = ["id", "name", "place", "prov", "lat", "lon", "type", "note", "src", "serves", "tier"]
        ok(tag + " every entry has required fields and a known type and region", [e['id'] for e in L if any(k not in e for k in need) or e['type'] not in d['types'] or e['prov'] not in d['provs']], all(all(k in e for k in need) and e['type'] in d['types'] and e['prov'] in d['provs'] and e['note'] for e in L))
        ok(tag + " coordinates inside Zimbabwe bounding box", [e['id'] for e in L if not (-22.5 <= e['lat'] <= -15.5 and 25.2 <= e['lon'] <= 33.1)], all(-22.5 <= e['lat'] <= -15.5 and 25.2 <= e['lon'] <= 33.1 for e in L))
        ok(tag + " serves/near ids all exist as destinations or airports", "", all(s in d['dests'] for e in L for s in e['serves']) and all(n['main'] in {e['id'] for e in L} and all(a in {e['id'] for e in L} for a in n['also']) for n in d['near'].values()) and set(d['near']) == set(d['dests']))
        by = {e['id']: e for e in L}
        ok(tag + " 3 international airports with codes", [(e['icao'], e['iata']) for e in L if e['type'] == 'intl'], sorted((e['icao'], e['iata']) for e in L if e['type'] == 'intl') == [("FVFA", "VFA"), ("FVJN", "BUQ"), ("FVRG", "HRE")])
        want = {"kab": "KAB", "hwn": "HWN", "bfo": "BFO", "mvz": "MVZ", "uta": "UTA", "wki": "WKI", "chj": "CHJ", "bzh": "BZH", "mjw": "MJW", "gwe": "GWE"}
        ok(tag + " required named airports present with IATA", [k for k, v in want.items() if k not in by or by[k]['iata'] != v], all(k in by and by[k]['iata'] == v for k, v in want.items()))
        ok(tag + " Grand Reef, Charles Prince, Mana Pools, Gweru, Mutare entries", "", all(i in by for i in ("grf", "fvcp", "fvmn", "fvgw", "uta")) and by['fvcp']['icao'] == 'FVCP' and by['fvmn']['icao'] == 'FVMN' and by['grf']['icao'] == 'FVGR')
        ok(tag + " military bases flagged", [by[i]['type'] for i in ('gwe', 'manyame', 'fylde')], all(by[i]['type'] == 'mil' for i in ('gwe', 'manyame', 'fylde')))
        ok(tag + " private strips flagged and generically labelled", [e['name'] for e in L if e['type'] == 'private'][:3], all(e['type'] != 'private' or ('Private airstrip' in e['name'] and 'not for general visitors' in e['note'].lower()) for e in L))
        blob = json.dumps(L).lower() + pg.locator("#app").inner_text().lower()
        ok(tag + " no airline names anywhere", [a for a in AIRLINES if a in blob], not [a for a in AIRLINES if a in blob])
        ok(tag + " no business names from the source data", [a for a in BUSINESSES if a in blob], not [a for a in BUSINESSES if a in blob])
        ok(tag + " no fees, phone numbers or emails in the data", "", not re.search(r"us\$|\$\s?\d|zig|\+263|@\w+\.", json.dumps(L).lower()))
        ok(tag + " every entry has a note; tier 1 notes tell visitors about access or schedules", "", all(len(e['note']) > 40 for e in L) and all(re.search(r"schedule|access|operator|lodge|visitor|scheduled|status|service", e['note'], re.I) for e in L))
        # --- default list
        t1 = [e['id'] for e in L if e['tier'] == 1]; t2 = [e['id'] for e in L if e['tier'] == 2]
        ok(tag + " default shows tier-1 cards only", (count(pg), len(t1), len(t2)), count(pg) == len(t1) and len(t2) > 50)
        ok(tag + " count text mentions hidden minor strips", pg.locator("#apcount").inner_text(), str(len(t2)) in pg.locator("#apcount").inner_text())
        ok(tag + " every card has name, codes line, visitor note, coordinates, sources", "", pg.eval_on_selector_all(".apcard", "e=>e.every(c=>c.querySelector('h2').textContent.length>3&&c.querySelector('.apmeta')&&c.querySelector('.apnote').textContent.length>40&&/\\u00b0[NS], .*\\u00b0[EW]/.test(c.querySelector('.apll').textContent)&&c.querySelector('.apsrc'))"))
        links = pg.eval_on_selector_all(".apserves a", "e=>e.map(a=>a.getAttribute('href'))")
        ok(tag + " 'Serves' links point to destination pages", len(links), len(links) > 15 and all(re.match(r"#/d/[a-z]+$", h) for h in links))
        hre = pg.locator("#ap-hre")
        ok(tag + " Harare card text", hre.inner_text()[:160].replace("\n", " "), "FVRG" in hre.inner_text() and "HRE" in hre.inner_text() and "17.9318" in hre.inner_text() and "International airport" in hre.inner_text())
        ok(tag + " 'Where to land' lists all 15 destinations", pg.locator("#aplanding li").count(), pg.locator("#aplanding li").count() == 15)
        # --- map
        ok(tag + " map has a dot per card", (pg.locator("#apmap .apdot").count(), count(pg)), pg.locator("#apmap .apdot").count() == count(pg))
        ok(tag + " coordinates list rows match cards", pg.locator("#apcoords tbody tr").count(), pg.locator("#apcoords tbody tr").count() == count(pg))
        if SHOTS and W == 390:
            os.makedirs(SHOTS, exist_ok=True)
            pg.evaluate("window.scrollTo(0,0)"); pg.screenshot(path=SHOTS + "/airports-top-%s-390.png" % THEME)
            pg.locator("#apfind-h").scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-90)"); pg.screenshot(path=SHOTS + "/airports-where-to-land-%s-390.png" % THEME)
            pg.locator("#apmapwrap").scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-90)"); pg.screenshot(path=SHOTS + "/airports-map-%s-390.png" % THEME)
            pg.locator("#ap-hre").scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-90)"); pg.screenshot(path=SHOTS + "/airports-card-%s-390.png" % THEME)
        # --- filters: type
        pg.locator('[data-aptype="intl"]').scroll_into_view_if_needed(); pg.locator('[data-aptype="intl"]').click(); pg.wait_for_timeout(150)
        ok(tag + " type chip International -> 3 cards", ids(pg), sorted(ids(pg)) == ["buq", "hre", "vfa"] and pg.locator('[data-aptype="intl"]').get_attribute("aria-pressed") == "true")
        ok(tag + " map follows the filter", pg.locator("#apmap .apdot").count(), pg.locator("#apmap .apdot").count() == 3)
        pg.locator('[data-aptype="mil"]').click(); pg.wait_for_timeout(100)
        ok(tag + " type chip Military -> 3 cards, each labelled MILITARY", ids(pg), count(pg) == 3 and pg.locator(".apcard .mock", has_text="MILITARY").count() == 3)
        pg.locator('[data-aptype="dom"]').click(); pg.wait_for_timeout(100)
        ok(tag + " type chip Domestic & regional", ids(pg), sorted(ids(pg)) == sorted(["bfo", "grf", "hwn", "kab", "mvz"]))
        pg.locator('[data-aptype="private"]').click(); pg.wait_for_timeout(100)
        ok(tag + " type chip Private -> labelled PRIVATE, no business names", count(pg), count(pg) >= 5 and pg.locator(".apcard .mock", has_text="PRIVATE").count() == count(pg))
        pg.locator('[data-aptype="all"]').click(); pg.wait_for_timeout(100)
        ok(tag + " All types restores", count(pg), count(pg) == len(t1))
        # --- filters: region
        pg.select_option("#approv", "Matabeleland North"); pg.wait_for_timeout(100)
        mn = ids(pg)
        ok(tag + " region Matabeleland North", mn, {"vfa", "hwn", "wki", "fvbi", "fvmc"} <= set(mn) and all(by[i]['prov'] == "Matabeleland North" for i in mn))
        pg.select_option("#approv", "Bulawayo"); pg.wait_for_timeout(100)
        ok(tag + " region Bulawayo -> JMN only", ids(pg), ids(pg) == ["buq"])
        pg.select_option("#approv", "Harare"); pg.wait_for_timeout(100)
        ok(tag + " region Harare", ids(pg), {"hre", "fvcp", "manyame"} <= set(ids(pg)))
        pg.locator('[data-aptype="intl"]').click(); pg.wait_for_timeout(100)
        ok(tag + " type and region combine", ids(pg), ids(pg) == ["hre"])
        pg.locator('[data-aptype="all"]').click(); pg.select_option("#approv", "all"); pg.wait_for_timeout(100)
        # --- search
        s = pg.locator("#apsearch")
        s.fill("VFA"); pg.wait_for_timeout(100); ok(tag + " search by IATA", ids(pg), ids(pg) == ["vfa"])
        s.fill("fvkb"); pg.wait_for_timeout(100); ok(tag + " search by ICAO", ids(pg), ids(pg) == ["kab"])
        s.fill("mutare"); pg.wait_for_timeout(100); ok(tag + " search by town (Mutare)", ids(pg), {"uta", "grf"} <= set(ids(pg)))
        s.fill("gonarezhou"); pg.wait_for_timeout(100); ok(tag + " search by destination served", ids(pg), {"bfo", "mjw", "fvbl"} <= set(ids(pg)))
        s.fill("zzzzqq"); pg.wait_for_timeout(100)
        ok(tag + " search with no match shows a message", pg.locator("#apnone").count(), pg.locator("#apnone").count() == 1 and count(pg) == 0 and "0 airports" in pg.locator("#apcount").inner_text())
        s.fill(""); pg.wait_for_timeout(100)
        ok(tag + " clearing search restores the list", count(pg), count(pg) == len(t1))
        # --- minor strips
        pg.locator("#apminor").check(); pg.wait_for_timeout(150)
        ok(tag + " 'Include minor strips' shows all entries", (count(pg), len(L)), count(pg) == len(L))
        s.fill("gokwe"); pg.wait_for_timeout(100)
        ok(tag + " minor strip searchable once included", ids(pg), len(ids(pg)) >= 2)
        s.fill(""); pg.locator("#apminor").uncheck(); pg.wait_for_timeout(100)
        ok(tag + " unchecking hides minor strips again", count(pg), count(pg) == len(t1))
        # --- map dot -> card
        pg.locator("#apmap .apdot[data-ap=vfa] .hit").click(force=True); pg.wait_for_timeout(500)
        ok(tag + " map dot opens the airport card", pg.evaluate("location.hash"), pg.evaluate("location.hash") == "#/airports/vfa" and pg.locator("#ap-vfa.sel").count() == 1)
        vis = pg.evaluate("(()=>{const r=document.getElementById('ap-vfa').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})()")
        ok(tag + " selected card is scrolled into view", vis, vis)
        # deep link to a minor strip
        pg.goto(URL + "#/airports/zw0017"); pg.reload(); pg.wait_for_selector(".apcard", timeout=8000); pg.wait_for_timeout(300)
        ok(tag + " deep link to a minor strip turns minor strips on and selects it", pg.locator("#ap-zw0017.sel").count(), pg.locator("#ap-zw0017.sel").count() == 1)
        # --- serves link -> destination -> nearest airport -> back to airport
        pg.goto(URL + "#/airports"); pg.reload(); pg.wait_for_selector(".apcard", timeout=8000)
        pg.locator("#ap-bfo .apserves a").first.click(); pg.wait_for_timeout(600)
        ok(tag + " 'Serves' link opens the Gonarezhou page", pg.evaluate("location.hash"), pg.evaluate("location.hash") == "#/d/gonarezhou")
        # --- nearest airport lines on every destination page
        bad = []
        for dst, txt in EXPECT.items():
            pg.goto(URL + "#/d/" + dst); pg.wait_for_function("document.querySelector('#nearap a[href^=\"#/airports/\"]')", timeout=8000)
            t = pg.locator("#nearap").inner_text().replace("\xa0", " ")
            if not (t.startswith("Nearest airport:") and txt in t and "km" in t): bad.append((dst, t[:90]))
        ok(tag + " 'Nearest airport' line on all 15 destination pages", bad, not bad)
        pg.goto(URL + "#/d/manapools"); pg.wait_for_function("document.querySelector('#nearap a[href^=\"#/airports/\"]')")
        ok(tag + " Mana Pools lists the closer airstrip with an access caution", pg.locator("#nearap").inner_text()[:260], "Closer airstrips: Mana Pools Airstrip" in pg.locator("#nearap").inner_text() and "Check access" in pg.locator("#nearap").inner_text())
        pg.locator("#nearap a[href^='#/airports/']").first.click(); pg.wait_for_selector("#ap-kab.sel", timeout=8000)
        ok(tag + " nearest-airport link opens that airport's card", pg.evaluate("location.hash"), pg.evaluate("location.hash") == "#/airports/kab")
        if SHOTS and W == 390:
            pg.goto(URL + "#/d/manapools"); pg.wait_for_function("document.querySelector('#nearap a[href^=\"#/airports/\"]')")
            pg.locator("#how").scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-90)"); pg.screenshot(path=SHOTS + "/dest-nearest-airport-manapools-%s-390.png" % THEME)
            pg.goto(URL + "#/explore"); pg.wait_for_timeout(500)
            pg.locator("#airintro").scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-90)"); pg.screenshot(path=SHOTS + "/explore-airports-link-%s-390.png" % THEME)
        # --- layout
        for h in ("#/airports", "#/d/vicfalls", "#/explore"):
            pg.goto(URL + h); pg.wait_for_timeout(900)
        pg.goto(URL + "#/airports"); pg.wait_for_selector(".apcard"); pg.locator("#apminor").check(); pg.wait_for_timeout(300)
        sw = pg.evaluate("document.documentElement.scrollWidth")
        ok(tag + " no horizontal overflow (all strips shown)", (sw, W), sw <= W)
        chips = pg.eval_on_selector_all("#aptypes .chip", "e=>e.map(x=>Math.round(x.getBoundingClientRect().height))")
        ok(tag + " filter chips are tap-sized (>=40px)", chips, min(chips) >= 40)
        over = pg.eval_on_selector_all(".apcard", "(e,w)=>e.filter(c=>c.getBoundingClientRect().right>w+1).length", W)
        ok(tag + " no card wider than the screen", over, over == 0)
        # --- Lite mode
        pg.goto(URL + "#/airports"); pg.wait_for_selector(".apcard"); pg.locator("#lite").click(); pg.wait_for_timeout(200)
        ok(tag + " Lite mode: cards, map and filters still work", (count(pg), pg.locator("#apmap").count()), pg.evaluate("document.body.classList.contains('lite')") and count(pg) > 30 and pg.locator("#apmap").count() == 1)
        pg.locator('[data-aptype="intl"]').click(); pg.wait_for_timeout(100)
        ok(tag + " Lite mode: filter works", ids(pg), count(pg) == 3)
        sw = pg.evaluate("document.documentElement.scrollWidth"); ok(tag + " Lite mode: no overflow", sw, sw <= W)
        pg.locator("#lite").click()
        ok(tag + " no page errors or failed requests", errs, not errs)
        ok(tag + " nothing hotlinked (no external requests)", ext, not ext)
        ctx.close()
        # --- reduced motion
        rctx = b.new_context(viewport={"width": W, "height": 844}, reduced_motion="reduce")
        rctx.add_init_script("try{localStorage.setItem('dzoka-theme','%s')}catch(e){}" % THEME)
        rp = rctx.new_page(); rerr = []
        rp.on("pageerror", lambda e: rerr.append(str(e)))
        rp.goto(URL + "#/airports/hwn"); rp.wait_for_selector(".apcard", timeout=8000); rp.wait_for_timeout(300)
        anim = rp.evaluate("(()=>{const o=[];document.querySelectorAll('.apcard,.chip,#apmap,.aplanding li').forEach(e=>{const s=getComputedStyle(e);if(s.animationName!=='none'||parseFloat(s.transitionDuration)>0)o.push(e.className)});return o})()")
        ok(tag + " reduced motion: no animation or transition on airport UI", anim, not anim)
        ok(tag + " reduced motion: selected card scrolled into view and no errors", rerr, rp.locator("#ap-hwn.sel").count() == 1 and not rerr)
        rctx.close()
    b.close()
print("\n%d checks, %d passed, %d failed" % (len(res), sum(res), len(res) - sum(res)))
if not all(res): print("FAILS present"); sys.exit(1)
