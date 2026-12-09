// "How much could you save?" estimator for LCMB Group solar & battery quote pages.
// The customer enters their rough power bill (per month or per quarter) and sees an
// estimated yearly saving and payback for the option they are viewing.
// Rates: AER Default Market Offer 2026-27, Energex (SE Qld) residential flat rate.
// Update the numbers below when the DMO changes each 1 July.
(function () {
  if (/(^|\/)ac-[^\/]+\/(index\.html)?$/.test(location.pathname)) return;           // air con pages: not used
  if (document.getElementById('savings')) return;
  var RATE = 0.2797;       // $/kWh, Energex DMO 2026-27 flat rate, inc GST
  var SUPPLY = 1.92;       // $/day daily supply charge, inc GST (stays on the bill)
  var YIELD = 4.0;         // kWh per kW of solar per day, SE Queensland yearly average
  var DAY_USE = 0.35;      // share of household use that happens while the sun is up
  var BAT_EFF = 0.9;       // round-trip efficiency
  var BAT_DAYS = 0.85;     // share of days the battery fills and is used

  function opt() {
    try { return (typeof OPTS !== 'undefined' && typeof cur !== 'undefined') ? OPTS[cur] : null; } catch (e) { return null; }
  }
  function solarKw(o) {
    var txt = [o.name, o.cap, o.sum].concat(o.list || []).filter(function (s) { return !/existing|retain|kept/i.test(s || ''); }).join(' | ');
    var m = txt.match(/(\d+(?:\.\d+)?)\s*kW\s*(?:of\s+)?(?:new\s+)?solar/i);
    return m ? parseFloat(m[1]) : 0;
  }
  function price() {
    var o0 = opt(); if (o0 && o0.solarPrice > 0) return o0.solarPrice; // solar & battery part only, when the option also has other work
    var el = document.getElementById('sTot');
    var v = el ? parseFloat(el.textContent.replace(/[^0-9.]/g, '')) : 0;
    if (!(v > 0)) { var o = opt(); v = o ? o.price : 0; }
    return v;
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-AU'); }

  function estimate(bill, perQuarter, kw, kwh) {
    var annual = bill * (perQuarter ? 4 : 12);
    var supplyYr = SUPPLY * 365;
    var usageCost = annual - supplyYr;
    if (usageCost <= 0) return null;
    var use = usageCost / RATE;                       // kWh a year
    var gen = kw * YIELD * 365;
    var direct = Math.min(gen, use * DAY_USE);
    var spare = kw > 0 ? (gen - direct) * BAT_EFF : Infinity; // battery-only: charged by existing solar
    var shifted = kwh > 0 ? Math.min(kwh * BAT_EFF * 365 * BAT_DAYS, use * (1 - DAY_USE), spare) : 0;
    var saving = Math.min((direct + shifted) * RATE, usageCost);
    return { annual: annual, saving: saving, after: annual - saving };
  }

  var css = document.createElement('style');
  css.textContent =
    '#savings{padding:22px}' +
    '#savings h3{margin:0 0 4px;font:800 20px Montserrat,Inter,sans-serif;color:var(--brand)}' +
    '#savings .sv-sub{color:var(--muted);margin:0 0 16px;font-size:14.5px}' +
    '#savings .sv-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}' +
    '#savings .sv-per{display:inline-flex;background:var(--brand-soft);border-radius:999px;padding:4px}' +
    '#savings .sv-per button{border:0;background:none;font:600 14px Inter;color:var(--brand);padding:9px 16px;border-radius:999px;cursor:pointer}' +
    '#savings .sv-per button.on{background:var(--brand);color:#fff}' +
    '#savings .sv-in{display:flex;align-items:center;border:1.5px solid var(--line);border-radius:12px;padding:0 12px;background:#fff;flex:1;min-width:150px;max-width:220px}' +
    '#savings .sv-in span{font:700 18px Inter;color:var(--muted)}' +
    '#savings .sv-in input{border:0;outline:0;font:700 18px Inter;color:var(--ink);padding:11px 6px;width:100%;background:none}' +
    '#savings .sv-in input::-webkit-outer-spin-button,#savings .sv-in input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}#savings .sv-in input{-moz-appearance:textfield}' +
    '#savings .sv-in:focus-within{border-color:var(--brand)}' +
    '#savings .sv-out{margin-top:18px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}' +
    '#savings .sv-box{background:var(--brand-soft);border-radius:14px;padding:14px}' +
    '#savings .sv-box b{display:block;font:800 24px Montserrat,Inter,sans-serif;color:var(--brand);line-height:1.15}' +
    '#savings .sv-box small{color:var(--muted);font-size:13px}' +
    '#savings .sv-box.big{background:var(--brand);}' +
    '#savings .sv-box.big b,#savings .sv-box.big small{color:#fff}' +
    '#savings .sv-hero{margin-top:18px;border-radius:18px;padding:22px;color:#fff;background:radial-gradient(500px 200px at 100% 0%,#3B6FC4 0%,transparent 70%),linear-gradient(135deg,#1B3664,#26477F)}' +
    '#savings .sv-hero small{display:block;font-size:12px;letter-spacing:.18em;text-transform:uppercase;opacity:.8;font-weight:700}' +
    '#savings .sv-hero .n{font:800 46px Montserrat,Inter,sans-serif;line-height:1.05;margin:6px 0 2px}' +
    '#savings .sv-hero .n span{font-size:18px;font-weight:700;opacity:.85}' +
    '#savings .sv-hero p{margin:4px 0 0;font-size:15px;opacity:.95}' +
    '#savings .sv-bill{margin-top:12px;border:1px solid var(--line);border-radius:16px;padding:16px}' +
    '#savings .sv-bill .r{display:flex;justify-content:space-between;align-items:center;font-size:14px;color:var(--muted);margin:2px 0}' +
    '#savings .sv-bill .r b{font:800 20px Montserrat,Inter,sans-serif;color:var(--ink)}' +
    '#savings .sv-bill .r.now b{color:var(--muted);text-decoration:line-through;text-decoration-thickness:2px}' +
    '#savings .sv-bill .r.after b{color:var(--ok)}' +
    '#savings .sv-track{height:10px;border-radius:99px;background:#E9EEF6;margin:10px 0 8px;overflow:hidden}' +
    '#savings .sv-track i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#0F8A5F,#36C28C);width:0;transition:width .9s cubic-bezier(.2,.8,.2,1)}' +
    '#savings .sv-pill{display:inline-block;background:#E3F6EE;color:var(--ok);font-weight:800;font-size:13px;border-radius:99px;padding:4px 10px}' +
    '#savings .sv-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}' +
    '#savings .sv-two div{background:var(--brand-soft);border-radius:16px;padding:14px}' +
    '#savings .sv-two b{display:block;font:800 22px Montserrat,Inter,sans-serif;color:var(--brand);line-height:1.15}' +
    '#savings .sv-two small{color:var(--muted);font-size:13px}' +
    '#savings .sv-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}' +
    '#savings .sv-chips button{border:1.5px solid var(--line);background:#fff;border-radius:99px;padding:7px 12px;font:600 13px Inter;color:var(--brand);cursor:pointer}' +
    '#savings .sv-chips button:hover{border-color:var(--brand)}' +
    '#savings .sv-wait{margin:14px 0 0;padding:12px 14px;border-radius:12px;background:#FFF6E8;color:#7A4A06;font-size:14px}' +
    '#savings .sv-cta{margin-top:14px;width:100%;justify-content:center;padding:16px;font-size:16px;box-shadow:0 8px 24px rgba(27,54,100,.25)}' +
    '#savings .sv-ctasub{text-align:center;color:var(--muted);font-size:13px;margin:8px 0 0}' +
    '@keyframes svpulse{0%{box-shadow:0 0 0 0 rgba(27,54,100,.55)}100%{box-shadow:0 0 0 18px rgba(27,54,100,0)}}' +
    '.sv-pulse{animation:svpulse 1s ease-out 3}' +
    '#savings .sv-hint{margin-top:14px;color:var(--muted);font-size:14px}' +
    '#savings .sv-fine{margin-top:14px;font-size:12px;color:var(--muted);line-height:1.5}' +
    '@media(max-width:760px){#savings .sv-out{grid-template-columns:1fr}}';
  document.head.appendChild(css);

  var fin = document.getElementById('finance');
  var anchor = fin ? (fin.closest('section') || fin) : document.querySelector('footer');
  if (!anchor) return;
  var sec = document.createElement('section');
  sec.style.paddingTop = '0'; sec.style.paddingBottom = '16px';
  sec.innerHTML =
    '<div class="wrap"><div class="card" id="savings">' +
    '<p class="kicker">Your savings</p><h3>How much could you save?</h3>' +
    '<p class="sv-sub">Tap your rough power bill, or type it in, and see what this system could do for you.</p>' +
    '<div class="sv-row"><div class="sv-per"><button type="button" data-q="0">Per month</button><button type="button" data-q="1" class="on">Per quarter</button></div>' +
    '<label class="sv-in"><span>$</span><input id="svBill" type="number" inputmode="decimal" min="0" placeholder="e.g. 600" aria-label="Your power bill"></label></div>' +
    '<div class="sv-chips"></div><div id="svRes"></div>' +
    '<p class="sv-fine">Estimate only. It uses the Energex 2026–27 reference rates (27.97c per kWh plus $1.92 a day supply), about 4kWh a day from each kW of solar in South East Queensland, and typical day and evening use. The daily supply charge stays on your bill. It doesn\'t include feed-in credits or future price rises. Your actual savings depend on your usage, your energy plan and the weather.</p>' +
    '</div></div>';
  anchor.parentNode.insertBefore(sec, anchor);

  var perQ = true, key = 'lcmb_bill_' + location.pathname;
  var inp = sec.querySelector('#svBill'), res = sec.querySelector('#svRes');
  try { var s = JSON.parse(localStorage.getItem(key) || 'null'); if (s) { inp.value = s.b; perQ = !!s.q; } } catch (e) {}

  function render() {
    var o = opt();
    var kw = o ? solarKw(o) : 0, kwh = o ? (+o.kwh || 0) : 0;
    sec.style.display = ((kw > 0 || kwh > 0) && !(o && o.nosavings)) ? '' : 'none';
    sec.querySelectorAll('.sv-per button').forEach(function (b) { b.classList.toggle('on', (b.dataset.q === '1') === perQ); });
    var bill = parseFloat(inp.value);
    try { localStorage.setItem(key, JSON.stringify({ b: inp.value, q: perQ })); } catch (e) {}
    if (!(bill > 0)) { res.innerHTML = ''; return; }
    var e = estimate(bill, perQ, kw, kwh);
    if (!e || e.saving < 50) {
      res.innerHTML = '<p class="sv-hint">That bill is mostly the daily supply charge, so there isn\'t much usage left to save on. Give us a call and we\'ll look at it with you.</p>';
      return;
    }
    var per = perQ ? 'quarter' : 'month', div = perQ ? 4 : 12;
    var goEl = document.getElementById('go'), insp = goEl && /inspection/i.test(goEl.textContent);
    var p = price(), after = e.after / div, cut = Math.round(e.saving / e.annual * 100);
    var roi = e.saving / p * 100, ten = e.saving * 10;
    res.innerHTML =
      '<div class="sv-hero"><small>Your estimated saving</small>' +
      '<div class="n" data-to="' + Math.round(e.saving) + '">' + money(e.saving) + '<span> a year</span></div>' +
      '<p>That\'s about <b>' + money(e.saving / 52) + ' a week</b> back in your pocket.</p></div>' +
      '<div class="sv-bill">' +
        '<div class="r now"><span>Your bill now</span><b>' + money(bill) + '</b></div>' +
        '<div class="sv-track"><i style="width:0"></i></div>' +
        '<div class="r after"><span>With this system <span class="sv-pill">' + cut + '% lower</span></span><b>' + money(after) + '</b></div>' +
        '<div class="r" style="font-size:12.5px;margin-top:6px"><span>per ' + per + ', estimated</span></div>' +
      '</div>' +
      '<div class="sv-two">' +
        '<div><b>' + money(ten) + '</b><small>saved over 10 years</small></div>' +
        '<div><b>' + (Math.round(roi * 10) / 10).toLocaleString('en-AU') + '%</b><small>back on your investment, every year' + (o && o.solarPrice > 0 ? ' (on the solar and battery part)' : '') + '</small></div>' +
      '</div>' +
      '<p class="sv-wait">Every month you wait costs you about <b>' + money(e.saving / 12) + '</b> in power you could be saving.</p>' +
      '<button type="button" class="btn sv-cta">Lock in these savings &rarr;</button>' +
      '<p class="sv-ctasub">' + (insp ? 'Free site inspection. Nothing to pay today.' : 'Takes seconds. We\'ll be in touch to lock in your install.') + '</p>';
    res.querySelector('.sv-cta').onclick = function () {
      var go = document.getElementById('go');
      if (!go) { location.hash = '#accept'; return; }
      go.scrollIntoView({ behavior: 'smooth', block: 'center' });
      go.classList.remove('sv-pulse'); void go.offsetWidth; go.classList.add('sv-pulse');
    };
    var bar = res.querySelector('.sv-track i');
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.width = Math.max(4, 100 - cut) + '%'; }); });
    var n = res.querySelector('.sv-hero .n'), to = +n.dataset.to, t0 = null;
    if (!render.done) {
      render.done = true;
      (function step(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 700); n.firstChild.nodeValue = money(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(performance.now());
    }
  }
  function chips() {
    var v = perQ ? [400, 600, 900, 1200] : [150, 250, 350, 500];
    sec.querySelector('.sv-chips').innerHTML = v.map(function (x) { return '<button type="button" data-v="' + x + '">$' + x.toLocaleString('en-AU') + '</button>'; }).join('');
    sec.querySelectorAll('.sv-chips button').forEach(function (b) { b.onclick = function () { inp.value = b.dataset.v; render(); }; });
  }
  sec.querySelectorAll('.sv-per button').forEach(function (b) { b.addEventListener('click', chips); });
  sec.querySelectorAll('.sv-per button').forEach(function (b) { b.onclick = function () { perQ = b.dataset.q === '1'; render(); }; });
  inp.addEventListener('input', render);
  ['sTot', 'oName'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el && 'MutationObserver' in window) new MutationObserver(render).observe(el, { childList: true, characterData: true, subtree: true });
  });
  chips();
  render();
})();
