/* WebSwan AI Visibility Test -- standalone block used by webswan-website-test-lab.html and webswan-website-appraisal.html.
   Dec 29 2026 (Tania): inspired by the way StopDoingNothing frames its "Website AI Visibility Test" (a quick self-assessment,
   five areas, score out of 100, biggest leak, top fixes). Every question, score band and fix below is WebSwan's own wording.
   Honest by design: the score comes from the ANSWERS; the page source is only used to pre-fill a few answers and to list
   what it shows. It never scans a site on its own, never promises rankings, and sends nothing anywhere (all in the browser).
   Mount point: <div id="aiVisMount"></div>.  Reads (never writes) the page's #src textarea and #url input when they exist. */
(function () {
  "use strict";

  var AREAS = [
    { key: "google", name: "Getting found on Google" },
    { key: "ai", name: "Getting found and quoted by AI tools" },
    { key: "speed", name: "Speed and mobile" },
    { key: "leads", name: "Turning visitors into leads" },
    { key: "own", name: "Changing and measuring your site" }
  ];

  var QS = [
    { id: "g1", area: "google", q: "Search Google for your main service plus your city, like \"dentist in Oakland\". Where does your website show up?",
      opts: ["On page 1 of the results", "On page 2 or 3", "Nowhere I can find, or I have never checked"],
      fix: { t: "Get onto page 1 for your service + city search", why: "If customers never see you in the first results, nothing else on the site matters yet.", how: "Give every service its own page with the city in the title and the first heading, claim and complete the Google Business Profile, and make sure the site is indexable (no stray noindex tag)." } },
    { id: "g2", area: "google", q: "Has your site been added to Google Search Console and Bing Webmaster Tools, with a sitemap submitted?",
      opts: ["Yes, both", "Only one of them", "No, or I am not sure"],
      fix: { t: "Add the site to Google Search Console and Bing Webmaster Tools", why: "These two complimentary tools show which pages are indexed and what is blocking them, and many AI answers lean on the same search indexes.", how: "Verify the domain in both, submit the sitemap, and check the Pages report for anything excluded." } },
    { id: "a3", area: "ai", q: "Ask ChatGPT, Gemini or Perplexity who the best provider of your service is in your city. Does your business get named?",
      opts: ["Yes, by name", "Sometimes, or only in some tools", "No, or I have never tried"],
      fix: { t: "Make the business easy for AI tools to name and quote", why: "Customers now ask AI tools who to hire. If the tool cannot tell who you are and what you do, it names a competitor.", how: "State plainly on the home page who you are, what you do, where, and for whom; keep the name, address and phone identical everywhere; and answer the questions customers ask in short, clear paragraphs." } },
    { id: "a4", area: "ai", q: "Does your site carry structured data (schema) that spells out who you are, what you offer and where, plus an FAQ that answers real customer questions?",
      opts: ["Yes, both", "One of the two", "Neither, or I am not sure"],
      fix: { t: "Add connected schema markup and a real FAQ", why: "Schema tells Google and AI tools exactly who the business is; a visible FAQ gives them answers to quote.", how: "One linked set: the business (with address, phone, area served, hours), the website, the owner or key person, and the services; plus a FAQ section whose questions match the page text. Validate it before it goes live." } },
    { id: "s5", area: "speed", q: "Open your site on your phone using mobile data, not Wi-Fi. Does it load in about 3 seconds and read well without pinching or zooming?",
      opts: ["Yes", "Mostly, with some slow or awkward pages", "No, or I have never checked"],
      fix: { t: "Make the site load fast and read well on a phone", why: "Most visitors arrive on a phone, and slow or cramped pages lose them before they read a word.", how: "Compress and size images, remove scripts the page does not need, use a responsive layout with tap-sized buttons, and test on a real phone on mobile data." } },
    { id: "s6", area: "speed", q: "What does Google PageSpeed Insights show for your mobile score?",
      opts: ["Green (90 to 100)", "Orange (50 to 89)", "Red (under 50), or I have never run it"],
      fix: { t: "Run PageSpeed Insights and fix the top red items", why: "It is Google's own yardstick for speed and stability, and it names the exact files that slow the page.", how: "Run the mobile test, fix the biggest items first (large images, render-blocking scripts, layout shift), then run it again and keep the result." } },
    { id: "l7", area: "leads", q: "Can a visitor call, book or ask for a quote with one tap from any page?",
      opts: ["Yes, from every page", "From some pages", "They have to hunt for it"],
      fix: { t: "Put one clear call, book or quote button on every page", why: "A visitor who has to hunt for the next step usually leaves.", how: "A tap-to-call number and one main button in the header and again near the end of every page, pointing to a short form or a booking page." } },
    { id: "l8", area: "leads", q: "When a visitor calls or sends a form and nobody answers right away, how fast do they get a reply?",
      opts: ["Within minutes (text back, AI receptionist, auto-reply)", "Within the same day", "Next day or later, or I do not track it"],
      fix: { t: "Answer every missed call and form within minutes", why: "The business that replies first usually wins the job, and a missed call is a lost lead.", how: "An instant text or email reply to every form, and a receptionist or AI receptionist that answers or calls back missed calls, with each lead logged." } },
    { id: "o9", area: "own", q: "Can you or your staff change text, photos and pages yourselves, without paying a developer each time?",
      opts: ["Yes, easily", "With some help", "No, I depend on someone else"],
      fix: { t: "Make the site something you can edit yourself", why: "A site that is hard to change goes stale, and stale sites slip in search and in AI answers.", how: "Use a simple editor for text, photos and new pages, with a short how-to for your staff, while the developer keeps ownership of the technical parts." } },
    { id: "o10", area: "own", q: "Do you know how many visitors turned into calls, bookings or leads last month?",
      opts: ["Yes, from analytics or call tracking", "Roughly, from memory", "No idea"],
      fix: { t: "Set up analytics and call tracking so every lead is counted", why: "You cannot improve what you do not count, and ads cannot be judged without it.", how: "Privacy-respecting analytics, tracked calls and forms, and one monthly number: visitors, leads and cost per lead. Medical and legal sites: set it up so nothing sensitive is sent before consent." } }
  ];

  var KINDS = ["Doctor, dentist, clinic or therapist", "Attorney or law firm", "Home or local service business", "Restaurant, retail or other local shop", "Something else"];
  var GOALS = ["More calls and bookings", "Show up in AI answers and Google", "A new or redesigned website", "Run ads that bring leads"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }

  /* ---- scoring (pure, tested) ---- */
  // answers: { qid: optionIndex } where option 0 = 10 points, 1 = 5, 2 = 0
  function pointsFor(idx) { return idx === 0 ? 10 : idx === 1 ? 5 : 0; }
  function score(answers) {
    var areas = {}, total = 0, i, q, a;
    for (i = 0; i < AREAS.length; i++) areas[AREAS[i].key] = { pts: 0, max: 0 };
    for (i = 0; i < QS.length; i++) {
      q = QS[i]; a = answers[q.id];
      areas[q.area].max += 10;
      if (a === 0 || a === 1 || a === 2) { areas[q.area].pts += pointsFor(a); total += pointsFor(a); }
    }
    var leak = AREAS[0].key, low = 1e9;
    for (i = 0; i < AREAS.length; i++) { if (areas[AREAS[i].key].pts < low) { low = areas[AREAS[i].key].pts; leak = AREAS[i].key; } }
    var fixes = QS.filter(function (x) { return answers[x.id] === 1 || answers[x.id] === 2; })
      .map(function (x, n) { return { q: x, pts: pointsFor(answers[x.id]), area: areas[x.area].pts, n: n }; })
      .sort(function (p, r) { return (p.pts - r.pts) || (p.area - r.area) || (p.n - r.n); })
      .slice(0, 3).map(function (x) { return x.q; });
    return { total: total, areas: areas, leak: leak, fixes: fixes };
  }
  function band(total) {
    if (total >= 80) return { label: "Strong", note: "The basics are in good shape. The work now is keeping them that way and closing the last small gaps." };
    if (total >= 60) return { label: "Good base, with leaks", note: "You are findable and usable, but visitors and AI tools are slipping past you in a few places." };
    if (total >= 40) return { label: "Leaking leads", note: "Customers are searching, but too many are not finding you or are leaving before they call." };
    return { label: "Mostly invisible", note: "Right now Google and AI tools have very little to go on, and visitors have little reason to stay. The good news: the first fixes are quick." };
  }
  function areaName(key) { for (var i = 0; i < AREAS.length; i++) if (AREAS[i].key === key) return AREAS[i].name; return key; }

  /* ---- reading the page source (pre-fills a few answers, lists what it shows) ---- */
  function jsonLdTypes(html) {
    var types = [], bad = 0, m, re = /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    function walk(n) {
      if (!n || typeof n !== "object") return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      var t = n["@type"];
      if (typeof t === "string") types.push(t); else if (Array.isArray(t)) t.forEach(function (x) { if (typeof x === "string") types.push(x); });
      Object.keys(n).forEach(function (k) { if (k !== "@context") walk(n[k]); });
    }
    while ((m = re.exec(html))) { try { walk(JSON.parse(m[1])); } catch (e) { bad++; } }
    return { types: types, bad: bad };
  }
  function readSource(html) {
    var out = { auto: {}, notes: [], ok: false };
    if (!html || html.length < 400) return out;
    out.ok = true;
    var lc = html.toLowerCase();
    var ld = jsonLdTypes(html);
    var hasFaq = ld.types.indexOf("FAQPage") >= 0 || /itemtype=["'][^"']*FAQPage/i.test(html);
    var hasEntity = ld.types.some(function (t) { return /Organization|LocalBusiness|ProfessionalService|Business|Store|Dentist|Physician|Attorney|LegalService|Restaurant|Person|MedicalBusiness|HomeAndConstructionBusiness/.test(t); });
    // schema + FAQ
    if (hasEntity && hasFaq) out.auto.a4 = { idx: 0, why: "business schema and FAQ schema found in the source" };
    else if (hasEntity || hasFaq) out.auto.a4 = { idx: 1, why: "found " + (hasEntity ? "business schema but no FAQ markup" : "FAQ markup but no business schema") + " in the source" };
    else out.auto.a4 = { idx: 2, why: ld.bad ? "the schema block in the source has a syntax error, so search engines skip it" : "no JSON-LD schema in the source (a script could still add it after the page loads)" };
    // webmaster tools
    var g = /name=["']google-site-verification["']/i.test(html), b = /name=["']msvalidate\.01["']/i.test(html);
    if (g && b) out.auto.g2 = { idx: 0, why: "Google and Bing verification tags found" };
    else if (g || b) out.auto.g2 = { idx: 1, why: (g ? "Google" : "Bing") + " verification tag found (the other may be verified another way)" };
    // one-tap call / booking
    var tel = /href=["']tel:/i.test(html);
    var book = /<form[\s>]|calendly|acuityscheduling|squareup\.com\/appointments|book(ing)?[-_ ]?(now|online|appointment)|schedule[-_ ](now|a )/i.test(html);
    if (tel && book) out.auto.l7 = { idx: 0, why: "a tap-to-call link and a form or booking link found (confirm it is on every page)" };
    else if (tel || book) out.auto.l7 = { idx: 1, why: "found " + (tel ? "a tap-to-call link but no form or booking link" : "a form or booking link but no tap-to-call link") };
    else out.auto.l7 = { idx: 2, why: "no tap-to-call link and no form or booking link in the source" };
    // notes
    function note(level, text) { out.notes.push({ level: level, text: text }); }
    if (/<meta[^>]+name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html) || /<meta[^>]+content=["'][^"']*noindex[^"']*["'][^>]*name=["']robots["']/i.test(html)) note("fail", "A noindex tag is on this page: Google is being told NOT to list it. Remove it unless that is on purpose.");
    note(/<meta[^>]+name=["']viewport["']/i.test(html) ? "pass" : "fail", /<meta[^>]+name=["']viewport["']/i.test(html) ? "Mobile viewport tag is present." : "No mobile viewport tag: phones will show a shrunken desktop page.");
    var title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
    note(title && title.trim().length >= 15 && title.trim().length <= 70 ? "pass" : "warn", title ? "Page title is " + title.trim().length + " characters (about 15 to 70 reads best)." : "No page title found.");
    var md = (html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) || [])[1];
    note(md && md.length >= 70 ? "pass" : "warn", md ? "Meta description is " + md.length + " characters (about 70 to 160 reads best)." : "No meta description.");
    note(/<link[^>]+rel=["']canonical["']/i.test(html) ? "pass" : "warn", /<link[^>]+rel=["']canonical["']/i.test(html) ? "Canonical link is set." : "No canonical link: duplicate versions of the page can compete with each other.");
    var h1 = (html.match(/<h1[\s>]/gi) || []).length;
    note(h1 === 1 ? "pass" : "warn", h1 === 1 ? "Exactly one main heading (h1)." : (h1 === 0 ? "No h1 heading found." : h1 + " h1 headings found; one is clearest."));
    note(/<html[^>]+lang=/i.test(html) ? "pass" : "warn", /<html[^>]+lang=/i.test(html) ? "Page language is declared." : "No lang attribute on the html tag.");
    note(/property=["']og:image["']/i.test(html) ? "pass" : "info", /property=["']og:image["']/i.test(html) ? "Share image (og:image) is set." : "No og:image share picture, so links shared on social show no preview picture.");
    var imgs = html.match(/<img\b[^>]*>/gi) || [], noAlt = imgs.filter(function (t) { return !/\balt\s*=/i.test(t); }).length;
    note(noAlt === 0 ? "pass" : "warn", imgs.length ? (noAlt === 0 ? "All " + imgs.length + " images have alt text." : noAlt + " of " + imgs.length + " images have no alt attribute.") : "No images found in the source.");
    note(ld.types.length ? "pass" : "warn", ld.types.length ? "Schema types found: " + ld.types.filter(function (t, i, a) { return a.indexOf(t) === i; }).slice(0, 12).join(", ") + "." : "No schema (JSON-LD) found in the source.");
    if (ld.bad) note("fail", ld.bad + " JSON-LD block(s) could not be read (syntax error), so search engines will skip them.");
    // Dec 29 2026 (Demostack page lessons): linked schema, AI-helper tools, and a specific share title
    var ldBlocks = (html.match(/<script[^>]*type\s*=\s*["']application\/ld\+json["']/gi) || []).length;
    if (ldBlocks >= 2) {
      var linked = /["']@graph["']/.test(html) || (html.match(/["']@id["']\s*:/g) || []).length >= 2;
      note(linked ? "pass" : "warn", linked ? "The " + ldBlocks + " schema blocks are linked to each other (@graph or @id tags), so search tools can tell they describe one business." : ldBlocks + " separate schema blocks with no links between them (no @graph, no @id tags). One connected graph tells search and AI tools they all describe the same business.");
    }
    if (/navigator\.modelContext|document\.modelContext|registerTool\s*\(/i.test(html)) note("info", "This page registers tools for AI browsers and assistants (modelContext). It is a new browser feature that not every browser supports, so treat it as an extra, never as a way to raise rankings.");
    var ogt = (html.match(/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']*)["']/i) || html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*property=["']og:title["']/i) || [])[1];
    if (ogt !== undefined) note(ogt.trim().length >= 15 ? "pass" : "warn", ogt.trim().length >= 15 ? "Share title (og:title) is set and specific." : "Share title (og:title) is only \"" + ogt.trim().slice(0, 30) + "\": a short, generic title makes shared links look anonymous.");
    note(/llms\.txt|\.well-known\/ard\.json/i.test(html) ? "pass" : "info", /llms\.txt|\.well-known\/ard\.json/i.test(html) ? "Links to llms.txt or ard.json found (a plain-text guide for AI tools)." : "No llms.txt link: optional, a plain-text guide that tells AI tools what the site is.");
    var tools = [];
    if (/googletagmanager\.com\/gtm\.js|gtag\/js|google-analytics\.com/i.test(html)) tools.push("Google Analytics / Tag Manager");
    if (/plausible\.io|fathom|matomo|clarity\.ms|hotjar/i.test(lc)) tools.push("another analytics tool");
    if (/callrail|calltrackingmetrics|calltrackinglabs/i.test(lc)) tools.push("call tracking");
    note(tools.length ? "pass" : "warn", tools.length ? "Measurement found: " + tools.join(", ") + "." : "No analytics or call tracking found in the source.");
    return out;
  }

  /* ---- report text ---- */
  function tailor(kind, goal) {
    var out = [];
    if (kind === 0 || kind === 1) out.push("Because this is a " + (kind === 0 ? "healthcare" : "legal") + " practice, fix privacy and consent first: no tracking or chat tool should send visitor details anywhere before consent, and nothing on the site should promise outcomes or give " + (kind === 0 ? "medical" : "legal") + " advice. WebSwan's compliance and ADA audit covers this.");
    if (goal === 0) out.push("Your goal is more calls and bookings, so start with the leads fixes: one-tap call or book on every page and a reply within minutes.");
    if (goal === 1) out.push("Your goal is showing up in AI answers and Google, so start with the schema, the FAQ and the Search Console steps.");
    if (goal === 2) out.push("Your goal is a new or redesigned site, so this score is your brief: build the fixes below in from day one instead of adding them later.");
    if (goal === 3) out.push("Your goal is running ads, so fix the landing page and lead response first: ads send visitors to a page, and the leads fixes decide how many of them call.");
    return out;
  }
  function summaryText(r, ctx) {
    var b = band(r.total), lines = [];
    lines.push("AI Visibility Test" + (ctx.biz ? " for " + ctx.biz : "") + (ctx.url ? " (" + ctx.url + ")" : ""));
    lines.push("Score: " + r.total + " out of 100 (" + b.label + "). Based on the answers given, not a scan of the site.");
    AREAS.forEach(function (a) { lines.push("- " + a.name + ": " + r.areas[a.key].pts + " of " + r.areas[a.key].max); });
    lines.push("Biggest leak: " + areaName(r.leak) + ".");
    r.fixes.forEach(function (f, i) { lines.push((i + 1) + ". " + f.fix.t + " - " + f.fix.how); });
    return lines.join("\n");
  }

  var CSS = ".aivis{font:inherit}.aivis .aq{border:1px solid var(--line,#dfe6ef);border-radius:12px;padding:12px 14px;margin:0 0 10px;background:#fbfdff}" +
    ".aivis .aq legend{font-weight:700;color:var(--navy,#0f2a4a);padding:0 4px;font-size:14px}.aivis .ao{display:flex;gap:8px;align-items:flex-start;padding:5px 2px;font-size:14px;cursor:pointer}" +
    ".aivis .ao input{width:auto;margin:3px 0 0}.aivis .anote{font-size:12px;color:var(--muted,#5d6b7e);margin:4px 0 0}.aivis .area{margin:16px 0 6px;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;color:var(--blue,#2586e6)}" +
    ".aivis .arow{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}.aivis .abar{height:10px;border-radius:99px;background:#e6edf5;overflow:hidden}.aivis .abar i{display:block;height:100%;background:var(--blue,#2586e6)}" +
    ".aivis .abig{font-size:44px;font-weight:800;color:var(--navy,#0f2a4a);line-height:1}.aivis .aleak{border-left:5px solid var(--high,#e8590c);background:#fff4ec;border-radius:10px;padding:10px 14px;margin:12px 0}" +
    ".aivis .afix{border:1px solid var(--line,#dfe6ef);border-radius:10px;padding:10px 14px;margin:8px 0}.aivis .afix b{color:var(--navy,#0f2a4a)}.aivis ul.asrc{list-style:none;padding:0;margin:6px 0}.aivis ul.asrc li{padding:3px 0;font-size:13px}" +
    ".aivis .t-pass{color:var(--pass,#2e8b57)}.aivis .t-warn{color:var(--med,#b7791f)}.aivis .t-fail{color:var(--crit,#c62828)}.aivis .t-info{color:var(--muted,#5d6b7e)}" +
    ".aivis .agrid{display:grid;gap:10px;grid-template-columns:repeat(2,1fr)}@media(max-width:620px){.aivis .agrid{grid-template-columns:1fr}}@media print{.aivis .arow,.aivis .aq{display:none}}";

  function build(mount) {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var h = ["<div class=\"aivis\">",
      "<p class=\"anote\" style=\"margin:0 0 10px\">Twelve quick questions in five areas. Ten are scored 0, 5 or 10, so the total runs from 0 to 100. <b>It is based on the answers, not a scan</b>; use \"Read the page source\" to pre-fill the few answers the source can show, then confirm them.</p>",
      "<div class=\"agrid\"><div><label for=\"aivBiz\">Business name (optional)</label><input id=\"aivBiz\" autocomplete=\"off\"></div><div><label for=\"aivUrl\">Website (optional)</label><input id=\"aivUrl\" placeholder=\"https://example.com\" autocomplete=\"off\"></div></div>"];
    var cur = "";
    QS.forEach(function (q, n) {
      if (q.area !== cur) { cur = q.area; h.push("<div class=\"area\">" + esc(areaName(q.area)) + "</div>"); }
      h.push("<fieldset class=\"aq\" id=\"aivF_" + q.id + "\" style=\"min-width:0\"><legend>" + (n + 1) + ". " + esc(q.q) + "</legend>");
      q.opts.forEach(function (o, i) { h.push("<label class=\"ao\"><input type=\"radio\" name=\"aivQ_" + q.id + "\" value=\"" + i + "\"><span>" + esc(o) + "</span></label>"); });
      h.push("<div class=\"anote\" id=\"aivN_" + q.id + "\" hidden></div></fieldset>");
    });
    h.push("<div class=\"area\">About the business (tailors the report, not scored)</div><div class=\"agrid\"><div><label for=\"aivKind\">11. What kind of business is it?</label><select id=\"aivKind\"><option value=\"\">Choose one</option>");
    KINDS.forEach(function (k, i) { h.push("<option value=\"" + i + "\">" + esc(k) + "</option>"); });
    h.push("</select></div><div><label for=\"aivGoal\">12. What matters most right now?</label><select id=\"aivGoal\"><option value=\"\">Choose one</option>");
    GOALS.forEach(function (k, i) { h.push("<option value=\"" + i + "\">" + esc(k) + "</option>"); });
    h.push("</select></div></div>",
      "<div class=\"arow\"><button type=\"button\" class=\"btn ghost\" id=\"aivRead\">Read the page source</button><button type=\"button\" class=\"btn\" id=\"aivGo\">Get the score</button><button type=\"button\" class=\"btn ghost\" id=\"aivReset\">Start over</button><span class=\"anote\" id=\"aivStatus\" role=\"status\"></span></div>",
      "<div id=\"aivOut\" aria-live=\"polite\"></div></div>");
    mount.innerHTML = h.join("");
  }

  function collect(root) {
    var ans = {}, miss = [];
    QS.forEach(function (q) {
      var el = root.querySelector("input[name=\"aivQ_" + q.id + "\"]:checked");
      if (el) ans[q.id] = parseInt(el.value, 10); else miss.push(q);
    });
    return { ans: ans, miss: miss };
  }

  function reportHtml(r, ctx, srcNotes, autoNotes) {
    var b = band(r.total), h = [];
    h.push("<div class=\"arow\" style=\"align-items:flex-end;gap:18px\"><div class=\"abig\">" + r.total + "<span style=\"font-size:20px;color:var(--muted,#5d6b7e)\"> / 100</span></div><div><b style=\"font-size:18px\">" + esc(b.label) + "</b><div class=\"anote\">" + esc(b.note) + "</div></div></div>");
    h.push("<div class=\"area\">Your five areas</div>");
    AREAS.forEach(function (a) {
      var v = r.areas[a.key];
      h.push("<div style=\"margin:7px 0\"><div style=\"display:flex;justify-content:space-between;font-size:13.5px\"><span>" + esc(a.name) + "</span><b>" + v.pts + " / " + v.max + "</b></div><div class=\"abar\"><i style=\"width:" + Math.round(v.pts / v.max * 100) + "%\"></i></div></div>");
    });
    h.push("<div class=\"aleak\"><b>Your biggest leak: " + esc(areaName(r.leak)) + "</b> (" + r.areas[r.leak].pts + " of " + r.areas[r.leak].max + ")</div>");
    if (r.fixes.length) {
      h.push("<div class=\"area\">Your " + r.fixes.length + " most important fixes</div>");
      r.fixes.forEach(function (f, i) { h.push("<div class=\"afix\"><b>" + (i + 1) + ". " + esc(f.fix.t) + "</b><div class=\"anote\">Why it matters: " + esc(f.fix.why) + "</div><div style=\"font-size:13.5px;margin-top:4px\">" + esc(f.fix.how) + "</div></div>"); });
    } else h.push("<p>Every scored answer was a 10. Keep checking the basics each quarter.</p>");
    var t = tailor(ctx.kind, ctx.goal);
    if (t.length) { h.push("<div class=\"area\">For this business</div>"); t.forEach(function (x) { h.push("<p style=\"margin:4px 0\">" + esc(x) + "</p>"); }); }
    if (autoNotes.length) { h.push("<div class=\"area\">Answers pre-filled from the page source</div><ul class=\"asrc\">"); autoNotes.forEach(function (x) { h.push("<li class=\"t-info\">" + esc(x) + "</li>"); }); h.push("</ul>"); }
    if (srcNotes.length) {
      h.push("<div class=\"area\">What the page source shows (not scored)</div><ul class=\"asrc\">");
      srcNotes.forEach(function (n) { h.push("<li class=\"t-" + esc(n.level) + "\">" + (n.level === "pass" ? "&#10003; " : n.level === "fail" ? "&#10007; " : n.level === "warn" ? "&#9888; " : "&#8505; ") + esc(n.text) + "</li>"); });
      h.push("</ul>");
    }
    h.push("<p class=\"anote\">A self-assessment, not a scan or a ranking guarantee. Confirm each answer with the complimentary tools named above before spending money. The score does not change on its own.</p>");
    h.push("<div class=\"arow\"><button type=\"button\" class=\"btn ghost\" id=\"aivCopy\">Copy summary</button><button type=\"button\" class=\"btn dark\" id=\"aivPrint\">Print / save as PDF</button><span class=\"anote\" id=\"aivCopyNote\" role=\"status\"></span></div>");
    return h.join("");
  }

  function printReport(r, ctx, srcNotes) {
    var w = window.open("", "_blank");
    if (!w) return false;
    var b = band(r.total), h = ["<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"robots\" content=\"noindex\"><title>AI Visibility Report" + (ctx.biz ? " - " + esc(ctx.biz) : "") + "</title>",
      "<style>body{font:14px/1.5 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1c2533;max-width:780px;margin:24px auto;padding:0 18px}h1{color:#0f2a4a;margin:0}h2{color:#0f2a4a;font-size:15px;margin:20px 0 6px;text-transform:uppercase;letter-spacing:.4px}.big{font-size:48px;font-weight:800;color:#0f2a4a}.bar{height:10px;border-radius:9px;background:#e6edf5;overflow:hidden}.bar i{display:block;height:100%;background:#2586e6}.fix{border:1px solid #dfe6ef;border-radius:10px;padding:10px 14px;margin:8px 0}.muted{color:#5d6b7e;font-size:12.5px}.foot{border-top:1px solid #dfe6ef;margin-top:24px;padding-top:8px;text-align:center}@media print{body{margin:0}}</style></head><body>"];
    h.push("<h1>AI Visibility Report</h1><div class=\"muted\">WebSwan Digital Solutions" + (ctx.biz ? " &middot; " + esc(ctx.biz) : "") + (ctx.url ? " &middot; " + esc(ctx.url) : "") + " &middot; " + esc(new Date().toLocaleDateString()) + "</div>");
    h.push("<div class=\"big\">" + r.total + " <span style=\"font-size:20px;color:#5d6b7e\">/ 100 &middot; " + esc(b.label) + "</span></div><p>" + esc(b.note) + "</p>");
    h.push("<h2>Five areas</h2>");
    AREAS.forEach(function (a) { var v = r.areas[a.key]; h.push("<div style=\"margin:7px 0\"><div style=\"display:flex;justify-content:space-between\"><span>" + esc(a.name) + "</span><b>" + v.pts + " / " + v.max + "</b></div><div class=\"bar\"><i style=\"width:" + Math.round(v.pts / v.max * 100) + "%\"></i></div></div>"); });
    h.push("<h2>Biggest leak</h2><p><b>" + esc(areaName(r.leak)) + "</b> (" + r.areas[r.leak].pts + " of " + r.areas[r.leak].max + ")</p>");
    if (r.fixes.length) { h.push("<h2>Your most important fixes</h2>"); r.fixes.forEach(function (f, i) { h.push("<div class=\"fix\"><b>" + (i + 1) + ". " + esc(f.fix.t) + "</b><div class=\"muted\">Why it matters: " + esc(f.fix.why) + "</div><div>" + esc(f.fix.how) + "</div></div>"); }); }
    var t = tailor(ctx.kind, ctx.goal); if (t.length) { h.push("<h2>For this business</h2>"); t.forEach(function (x) { h.push("<p>" + esc(x) + "</p>"); }); }
    if (srcNotes.length) { h.push("<h2>What the page source shows</h2><ul>"); srcNotes.forEach(function (n) { h.push("<li>" + esc(n.text) + "</li>"); }); h.push("</ul>"); }
    h.push("<p class=\"muted\">This report is a self-assessment based on the answers given, not a scan of the website or a guarantee of rankings.</p><div class=\"foot muted\">&copy; " + new Date().getFullYear() + " WebSwan Digital Solutions &middot; The WebSwan</div></body></html>");
    w.document.open(); w.document.write(h.join("")); w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) { } }, 400);
    return true;
  }

  function init() {
    var mount = document.getElementById("aiVisMount");
    if (!mount || mount.getAttribute("data-ready")) return;
    mount.setAttribute("data-ready", "1");
    build(mount);
    var $ = function (id) { return document.getElementById(id); };
    var srcRead = { auto: {}, notes: [], ok: false }, autoNotes = [];
    var u0 = document.getElementById("url"); if (u0 && u0.value) $("aivUrl").value = u0.value;

    $("aivRead").addEventListener("click", function () {
      var s = document.getElementById("src"), html = s ? s.value : "";
      if (!html || html.length < 400) { $("aivStatus").textContent = "Paste the page source (or press Fetch it live) in the source box first, then try again."; return; }
      srcRead = readSource(html); autoNotes = [];
      Object.keys(srcRead.auto).forEach(function (id) {
        var a = srcRead.auto[id];
        var el = mount.querySelector("input[name=\"aivQ_" + id + "\"][value=\"" + a.idx + "\"]");
        if (el) el.checked = true;
        var nn = $("aivN_" + id); nn.hidden = false; nn.textContent = "Pre-filled from the page source: " + a.why + ". Change it if you know better.";
        autoNotes.push(({ g2: "Search Console and Bing", a4: "Schema and FAQ", l7: "One-tap call or booking" })[id] + ": " + a.why);
      });
      $("aivStatus").textContent = "Read the source: pre-filled " + Object.keys(srcRead.auto).length + " answer(s). Answer the rest, then press Get the score.";
    });

    $("aivGo").addEventListener("click", function () {
      var c = collect(mount);
      if (c.miss.length) {
        $("aivStatus").textContent = c.miss.length + " scored question" + (c.miss.length === 1 ? "" : "s") + " still to answer.";
        var f = $("aivF_" + c.miss[0].id); if (f && f.scrollIntoView) f.scrollIntoView({ block: "center" });
        return;
      }
      var kind = $("aivKind").value, goal = $("aivGoal").value;
      var ctx = { biz: $("aivBiz").value.trim(), url: $("aivUrl").value.trim(), kind: kind === "" ? -1 : parseInt(kind, 10), goal: goal === "" ? -1 : parseInt(goal, 10) };
      var r = score(c.ans);
      $("aivOut").innerHTML = reportHtml(r, ctx, srcRead.notes, autoNotes);
      $("aivStatus").textContent = "";
      $("aivCopy").addEventListener("click", function () {
        var txt = summaryText(r, ctx), done = function (ok) { $("aivCopyNote").textContent = ok ? "Copied." : "Could not copy here; select the report and copy it."; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); else done(false);
      });
      $("aivPrint").addEventListener("click", function () { if (!printReport(r, ctx, srcRead.notes)) $("aivCopyNote").textContent = "Your browser blocked the pop-up; allow pop-ups and try again."; });
      var o = $("aivOut"); if (o.scrollIntoView) o.scrollIntoView({ block: "start" });
    });

    $("aivReset").addEventListener("click", function () {
      mount.querySelectorAll("input[type=radio]").forEach(function (e) { e.checked = false; });
      mount.querySelectorAll(".anote[id^=aivN_]").forEach(function (e) { e.hidden = true; e.textContent = ""; });
      ["aivBiz", "aivKind", "aivGoal"].forEach(function (id) { $(id).value = ""; });
      $("aivOut").innerHTML = ""; $("aivStatus").textContent = ""; srcRead = { auto: {}, notes: [], ok: false }; autoNotes = [];
    });
  }

  window.WSAIVis = { QS: QS, AREAS: AREAS, score: score, band: band, readSource: readSource, jsonLdTypes: jsonLdTypes, summaryText: summaryText, esc: esc };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
