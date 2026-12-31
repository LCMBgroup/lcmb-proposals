// "Ask a question" on quote pages (DRAFT – not loaded on live pages yet).
// The customer asks a question; Luke gets it straight away by email (and SMS/WhatsApp if set up), answers,
// and the conversation is saved against this quote so it shows here every time the customer opens the link.
// Later, answers Luke has already given to common questions are offered instantly ("Instant answer").
(function () {
  if (window.__lcmbAsk) return; window.__lcmbAsk = true;
  const NAVY = "#1B3664", BLUE = "#3BA0F2";
  const URL_ = window.LCMB_ASK_URL || "https://script.google.com/macros/s/AKfycby-7vkvcqHavz517qd8Jxo0TUrvDT0i_8TLykYyiyQuEjh1h6M8Q6eTDB0blO1o6gua_g/exec";
  const LIVE = !window.LCMB_ASK_DEMO_REPLY || /[?&]live=1/.test(location.search);
  const PAGE = location.origin + location.pathname;
  // Luke's own phone/computer (any quote opened once with ?me=1) sees the chat from his side:
  // the customer's messages are labelled with their name, and his replies show as his, not as the customer's.
  let OWNER = false;
  try { if (/[?&]me=1/.test(location.search)) localStorage.setItem("lcmb_owner", "1"); OWNER = localStorage.getItem("lcmb_owner") === "1"; } catch (e) {}
  const OWNER_KEY = (() => { try { const k = new URLSearchParams(location.search).get("ok"); if (k) localStorage.setItem("lcmb_owner_key", k); return localStorage.getItem("lcmb_owner_key") || ""; } catch (e) { return ""; } })();
  // Messages Luke typed on a quote page before owner mode existed, which were saved as the customer's.
  const HIDE = { "/alice-quek-2e55/": [/^Hey Alice, yes I.ll make it work/i, /^On the 5th and 6th$/i], "/alan-bulmer-6c1a/": [/^Hey mate I.ll call you in 45 minutes/i] };
  const custFirst = () => { const nm = document.getElementById("nm"); return (((nm && nm.value) || "").trim().split(" ")[0]) || "Customer"; };
  function when(v) {
    const d = new Date(v); if (isNaN(d)) return "";
    const b = new Date(d.getTime() + 10 * 3600 * 1000), days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], mon = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    let h = b.getUTCHours(), m = String(b.getUTCMinutes()).padStart(2, "0"), ap = h < 12 ? "am" : "pm"; h = (h + 11) % 12 + 1;
    return days[b.getUTCDay()] + " " + b.getUTCDate() + " " + mon[b.getUTCMonth()] + ", " + h + ":" + m + ap;
  }
  async function load() {
    try {
      const j = await fetch(URL_ + "?type=thread&page=" + encodeURIComponent(PAGE)).then(r => r.json());
      const out = [];
      const hide = [].concat(...Object.keys(HIDE).filter(k => location.pathname.indexOf(k) >= 0).map(k => HIDE[k]));
      (j.items || []).forEach(it => {
        if (hide.some(r => r.test(String(it.question || "").trim()))) { if (it.answer) out.push({ from: "luke", text: it.answer, when: when(it.answered) }); return; }
        if (it.from === "luke") { out.push({ from: "luke", text: it.question, when: when(it.asked) }); return; }
        out.push({ from: "me", text: it.question, when: when(it.asked) });
        if (it.answer) out.push({ from: "luke", text: it.answer, when: when(it.answered) });
      });
      return out;
    } catch (e) { return null; }
  }
  const css = `
  #askBtn{position:fixed;right:14px;bottom:14px;z-index:60;display:flex;align-items:center;gap:12px;width:min(320px,calc(100vw - 28px));background:#fff;color:#1f2937;border:0;border-radius:18px;padding:12px 14px;font-family:Inter,system-ui,sans-serif;text-align:left;box-shadow:0 12px 34px rgba(16,32,64,.28);cursor:pointer;border-top:4px solid ${BLUE}}
  #askBtn .av{position:relative;flex:none}
  #askBtn .av img{width:50px;height:50px;border-radius:50%;object-fit:cover;display:block;border:2px solid #E5EAF1}
  #askBtn .dot{position:absolute;right:1px;bottom:2px;width:12px;height:12px;border-radius:50%;background:#22C55E;border:2px solid #fff}
  #askBtn .tx{flex:1;min-width:0;line-height:1.25}
  #askBtn .tx b{display:block;font-size:15.5px;color:${NAVY}}
  #askBtn .tx span{display:block;font-size:12.5px;color:#5A6577;margin-top:3px}
  #askBtn .ic{flex:none;width:42px;height:42px;border-radius:50%;background:${NAVY};display:flex;align-items:center;justify-content:center}
  #askBtn .badge{position:absolute;top:-9px;right:12px;background:#EF4444;color:#fff;border-radius:999px;font-size:12px;font-weight:700;padding:3px 8px}
  #askPanel{text-align:left;position:fixed;right:16px;bottom:16px;z-index:61;width:min(380px,calc(100vw - 24px));max-height:min(640px,calc(100vh - 32px));display:none;flex-direction:column;background:#fff;border-radius:18px;box-shadow:0 18px 50px rgba(16,32,64,.28);overflow:hidden;font-family:Inter,system-ui,sans-serif}
  #askPanel.open{display:flex}
  #askPanel .hd{background:${NAVY};color:#fff;padding:14px 16px;display:flex;gap:11px;align-items:center}
  #askPanel .hd img{width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,.6)}
  #askPanel .hd b{font-size:15.5px;display:block}
  #askPanel .hd small{font-size:12px;opacity:.85;line-height:1.3;display:block}
  #askPanel .x{margin-left:auto;background:rgba(255,255,255,.15);border:0;color:#fff;width:30px;height:30px;border-radius:50%;font-size:18px;cursor:pointer}
  #askPanel .body{padding:14px;overflow:auto;flex:1;background:#F4F7FB}
  #askPanel .intro{font-size:13.5px;color:#4a5568;margin:0 0 10px;line-height:1.45}
  #askPanel .chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}
  #askPanel .chip{background:#fff;border:1px solid #D5DEEA;color:${NAVY};border-radius:999px;padding:7px 11px;font-size:13px;cursor:pointer}
  #askPanel .msg{text-align:left !important;max-width:86%;margin:8px 0;padding:10px 12px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap}
  #askPanel .me{margin-left:auto;background:${NAVY};color:#fff;border-bottom-right-radius:4px}
  #askPanel .luke{background:#fff;color:#1f2937;border:1px solid #E1E7F0;border-bottom-left-radius:4px}
  #askPanel .who{font-size:11.5px;color:#6b7280;margin:10px 2px -4px}
  #askPanel .who.r{text-align:right}
  #askPanel .inst{background:#EAF5FF;border:1px solid #BFDFFB}
  #askPanel .tag{display:inline-block;margin-bottom:6px;font-size:10.5px;font-weight:700;letter-spacing:.6px;color:#0B6BC2;background:#fff;border-radius:6px;padding:2px 6px;margin-bottom:5px}
  #askPanel .wait{font-size:12.5px;color:#6b7280;text-align:center;margin:10px 0 2px}
  #askPanel .acts{justify-content:flex-start;display:flex;gap:8px;margin-top:8px}
  #askPanel .acts button{flex:1;border:1px solid #BFDFFB;background:#fff;color:${NAVY};border-radius:10px;padding:7px;font-size:12.5px;cursor:pointer}
  #askPanel .ft{border-top:1px solid #E5EAF1;padding:10px;display:flex;gap:8px;background:#fff}
  #askPanel textarea{flex:1;resize:none;border:1px solid #D5DEEA;border-radius:12px;padding:10px;font:14px/1.4 Inter,system-ui,sans-serif;height:44px}
  #askPanel .send{background:${BLUE};color:#fff;border:0;border-radius:12px;padding:0 14px;font-weight:700;cursor:pointer}
  #askPanel .lbl{font-size:11.5px;font-weight:700;letter-spacing:.5px;color:#6b7280;text-transform:uppercase;margin:14px 2px 7px}
  #askPanel .chips{flex-direction:column;align-items:stretch}
  #askPanel .chip{text-align:left;border-radius:12px;padding:10px 12px;font-size:13.5px;font-weight:600;display:flex;justify-content:space-between;gap:8px;box-shadow:0 1px 2px rgba(16,32,64,.06);transition:background .15s,border-color .15s}
  #askPanel .chip:after{content:"›";color:${BLUE};font-size:18px;line-height:1}
  #askPanel .chip:hover{background:#EEF6FF;border-color:${BLUE}}
  #askPanel .typing{display:inline-flex;gap:4px;padding:12px 14px}
  #askPanel .typing i{width:7px;height:7px;border-radius:50%;background:#9AA6B8;animation:lcmbDot 1s infinite}
  #askPanel .typing i:nth-child(2){animation-delay:.15s}#askPanel .typing i:nth-child(3){animation-delay:.3s}
  @keyframes lcmbDot{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}
  #askPanel .send{display:flex;align-items:center;gap:6px}
  #askTease{position:fixed;right:18px;bottom:122px;z-index:60;max-width:min(290px,calc(100vw - 36px));background:#fff;color:#1f2937;border-radius:16px 16px 4px 16px;padding:12px 34px 12px 14px;font:14px/1.4 Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(16,32,64,.25);cursor:pointer;animation:lcmbPop .35s ease-out}
  #askTease b{color:${NAVY}}
  #askTease .tx2{position:absolute;top:6px;right:8px;border:0;background:none;color:#8a94a6;font-size:18px;cursor:pointer}
  @keyframes lcmbPop{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}
  #askPanel .msg.cust{background:#EEF1F5;color:#1f2937;border:1px solid #E1E6ED;margin-right:auto}
  #askPanel .ownbar{background:#FFF7D6;color:#5b4a00;border:1px solid #F0DC8A;border-radius:10px;padding:8px 10px;font-size:12.5px;margin:0 0 10px}
  #askPanel .note{font-size:11.5px;color:#8a94a6;text-align:center;padding:0 10px 10px;background:#fff}
  `;
  // Luke's own answers to the starter questions (22 Dec 2026). Shown instantly when a customer taps one.
  function brandsOnQuote() {
    const out = [];
    try {
      Object.keys(OPTS).forEach(k => {
        const o = OPTS[k], t = [o.inv, o.name, o.tag, (o.list || []).join(" ")].join(" ");
        [["Sigenergy", /sigen/i], ["GoodWe", /goodwe/i], ["FoxESS", /fox/i], ["Sungrow", /sungrow/i]].forEach(([b, r]) => { if (r.test(t) && out.indexOf(b) < 0) out.push(b); });
      });
    } catch (e) {}
    return out;
  }
  const BACKUP = {
    Sigenergy: "With Sigenergy, it switches over to the battery automatically in a blackout.",
    GoodWe: "With GoodWe, it switches over to the battery automatically, as long as your changeover switch is set to backup.",
    FoxESS: "With FoxESS, you need to hit the changeover manually to put it into backup mode.",
    Sungrow: "With Sungrow, you need to hit the changeover manually to put it into backup mode."
  };
  const FAQ = {
    "Will the battery fit where I want it?": () => "Where the battery goes is always confirmed at the free site inspection. We usually install them inside the garage or outside. In a garage they need bollards and a smoke alarm. Outside they need an awning, have to be at least 600mm away from any window or doorway, and can't go in an entry.",
    "How long does the install take?": () => "The crew arrives at 6:30am, and depending on the size of the job they're usually finished between 2:30 and 4:30pm.",
    "Can I add more panels later?": () => "Yes, usually you can. We install an inverter big enough to add more panels in the future, but check with me first and I'll give you the exact amount we can add.",
    "What happens in a blackout?": () => {
      const b = brandsOnQuote();
      const lines = b.map(x => BACKUP[x]).filter(Boolean);
      return (lines.length ? (lines.length > 1 ? "It depends on the system you go with. " : "") + lines.join(" ") : "It depends on the system you go with, and I'll go through exactly how the backup works with you at the site inspection.");
    }
  };
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function render(panel, thread) {
    const b = panel.querySelector(".body");
    if (OWNER) return renderOwner(panel, thread);
    let h = '<div class="who">Luke Muir · Owner</div><div class="msg luke">I\'m Luke, the owner of LCMB Group 👋 Got a question about the system, the install or the price? Tap one below for a quick answer, or type your own and it comes straight to me.</div>';
    const asked = thread.filter(m => m.from === "me").map(m => m.text);
    const left = ["Will the battery fit where I want it?", "How long does the install take?", "Can I add more panels later?", "What happens in a blackout?"].filter(q => asked.indexOf(q) < 0);
    thread.forEach(m => {
      if (m.from === "me") h += '<div class="who r">You · ' + esc(m.when) + '</div><div class="msg me">' + esc(m.text) + "</div>";
      else if (m.from === "instant") h += '<div class="who">Instant answer · from Luke\'s past answers</div><div class="msg luke inst"><span class="tag">INSTANT ANSWER</span>' + esc(m.text) + '<div class="acts"><button>That answers it 👍</button><button>Ask Luke anyway</button></div></div>';
      else h += '<div class="who">Luke Muir · ' + esc(m.when) + '</div><div class="msg luke">' + esc(m.text) + "</div>";
    });
    if (panel._typing) h += '<div class="who">Luke Muir</div><div class="msg luke typing"><i></i><i></i><i></i></div>';
    else if (left.length) h += '<div class="lbl">' + (asked.length ? "More common questions" : "Common questions") + '</div><div class="chips">' + left.map(q => '<button class="chip">' + q + "</button>").join("") + "</div>";
    if (!panel._typing && thread.length && thread[thread.length - 1].from === "me") h += '<div class="wait">✓ Sent to Luke. He usually replies within 30 minutes, and you\'ll get an email when he does.</div>';
    b.innerHTML = h;
    b.querySelectorAll(".chip").forEach(c => c.onclick = () => panel._chip ? panel._chip(c.textContent) : null);
    const last = b.querySelectorAll(".msg"); const lm = last[last.length - 1];
    b.scrollTop = (thread.length && lm && !panel._typing && thread[thread.length - 1].from !== "me") ? Math.max(0, lm.offsetTop - b.offsetTop - 70) : b.scrollHeight;
  }
  function renderOwner(panel, thread) {
    const b = panel.querySelector(".body"), who = custFirst();
    let h = '<div class="ownbar"><b>You\'re viewing as Luke.</b> ' + esc(who) + '\'s messages are on the left. What you type here goes to ' + esc(who) + ' as your answer.</div>';
    if (!thread.length) h += '<div class="wait">No questions from ' + esc(who) + ' yet.</div>';
    thread.forEach(m => {
      if (m.from === "me") h += '<div class="who">' + esc(who) + ' · ' + esc(m.when) + '</div><div class="msg cust">' + esc(m.text) + "</div>";
      else h += '<div class="who r">You (Luke) · ' + esc(m.when) + '</div><div class="msg me">' + esc(m.text) + "</div>";
    });
    b.innerHTML = h; b.scrollTop = b.scrollHeight;
  }
  function init() {
    document.head.appendChild(Object.assign(document.createElement("style"), { textContent: css }));
    const btn = Object.assign(document.createElement("button"), { id: "askBtn", type: "button" });
    btn.innerHTML = '<span class="av"><img src="../assets/luke.png" alt=""><span class="dot"></span></span>' +
      '<span class="tx"><b>Questions about your quote?</b><span>Ask Luke · usually replies within 30 minutes</span></span>' +
      '<span class="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg></span>';
    btn.setAttribute("aria-label", "Ask a question");
    const panel = Object.assign(document.createElement("div"), { id: "askPanel" });
    panel.innerHTML = '<div class="hd"><img src="../assets/luke.png" alt="Luke Muir"><div><b>Ask Luke</b><small>Owner - LCMB Group | Usually replies within 30 minutes</small></div><button class="x" aria-label="Close">×</button></div>' +
      '<div class="body"></div><div class="ft"><textarea placeholder="Type your question…"></textarea><button class="send" aria-label="Send">Send <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg></button></div>' +
      '<div class="note">Goes straight to Luke. Your questions and his answers are saved on this quote page.</div>';
    document.body.appendChild(btn); document.body.appendChild(panel);
    let thread = (window.LCMB_ASK_DEMO || []).slice(), poll = null;
    const refresh = async () => { const t = await load(); if (t && t.length >= thread.length) { const changed = JSON.stringify(t) !== JSON.stringify(thread); thread = t; if (changed && panel.classList.contains("open")) render(panel, thread); } return thread; };
    if (LIVE) refresh().then(t => {
      const answers = t.filter(m => m.from === "luke").length;
      let seen = 0; try { seen = +localStorage.getItem("lcmbAskSeen:" + PAGE) || 0; } catch (e) {}
      if (answers > seen) btn.innerHTML += '<span class="badge">' + (answers - seen) + ' new</span>';
    });
    else if (thread.some(m => m.from !== "me")) btn.innerHTML += '<span class="badge">1 new</span>';
    btn.onclick = () => {
      panel.classList.add("open"); btn.style.display = "none"; render(panel, thread);
      try { localStorage.setItem("lcmbAskSeen:" + PAGE, String(thread.filter(m => m.from === "luke").length)); } catch (e) {}
      const b = btn.querySelector(".badge"); if (b) b.remove();
      if (LIVE && !poll) poll = setInterval(() => { if (panel.classList.contains("open")) refresh(); }, 30000);
    };
    panel.querySelector(".x").onclick = () => { panel.classList.remove("open"); btn.style.display = ""; };
    panel._chip = (q) => {
      const make = FAQ[q]; if (!make) { panel.querySelector("textarea").value = q; return; }
      const nm = document.getElementById("nm"), em = document.getElementById("em");
      const first = ((nm && nm.value) || "").trim().split(" ")[0] || "there";
      const greeted = thread.some(m => m.from !== "me");
      const ans = (greeted ? "" : "Hey " + first + ", thanks for viewing the quote. ") + make() + "\n\nCheers, Luke";
      thread.push({ from: "me", text: q, when: "just now" });
      panel._typing = true; render(panel, thread);
      setTimeout(() => { panel._typing = false; thread.push({ from: "luke", text: ans, when: "just now" }); render(panel, thread); }, 1300);
      if (LIVE) fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ type: "faq", page: PAGE, name: nm ? nm.value : "", email: em ? em.value : "", question: q, answer: ans }) }).catch(() => {});
    };
    panel.querySelector(".send").onclick = () => {
      const ta = panel.querySelector("textarea"), q = ta.value.trim(); if (!q) return;
      if (OWNER) {
        thread.push({ from: "luke", text: q, when: "just now" }); ta.value = ""; render(panel, thread);
        fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ type: "owner", key: OWNER_KEY, page: PAGE, answer: q }) })
          .then(r => r.json()).then(r => { if (!r || !r.ok) throw 0; })
          .catch(() => { thread.pop(); ta.value = q; render(panel, thread);
            panel.querySelector(".body").insertAdjacentHTML("beforeend", '<div class="ownbar">That didn\'t go through, so nothing was sent to ' + esc(custFirst()) + '. For now, answer by replying to their QUESTION email.</div>'); });
        return;
      }
      thread.push({ from: "me", text: q, when: "just now" }); ta.value = ""; render(panel, thread);
      if (LIVE) {
        const nm = document.getElementById("nm"), em = document.getElementById("em");
        fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ type: "ask", page: PAGE, name: nm ? nm.value : "", email: em ? em.value : "", question: q }) })
          .then(r => r.json()).then(r => { if (!r || !r.ok) throw 0; })
          .catch(() => { thread.push({ from: "luke", text: "Sorry, that didn't send. Please try again, or call Luke on 0483 927 024.", when: "" }); render(panel, thread); });
        try { window.lcmbTrack && window.lcmbTrack("question asked"); } catch (e) {}
        return;
      }
      // LIVE VERSION: POST {page, name, email, question} to the Q&A service, which saves it and alerts Luke.
      if (window.LCMB_ASK_DEMO_REPLY) setTimeout(() => { thread.push({ from: "luke", text: "Thanks for the question. (Demo: this is where Luke's reply appears, and it stays saved on this page.)", when: "just now" }); render(panel, thread); }, 4000);
    };
    if (OWNER) { const ta = panel.querySelector("textarea"); ta.placeholder = "Reply to " + custFirst() + " as Luke…"; }
    panel.querySelector("textarea").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); panel.querySelector(".send").click(); } });
    // friendly nudge after a little while on the quote, once per visit, only if they haven't opened the chat
    let opened = false; const oc = btn.onclick; btn.onclick = () => { opened = true; const t = document.getElementById("askTease"); if (t) t.remove(); oc(); };
    let teased = false; try { teased = sessionStorage.getItem("lcmbTease:" + PAGE) === "1"; } catch (e) {}
    if (!teased && !OWNER && !window.LCMB_ASK_OPEN) setTimeout(() => {
      if (opened || panel.classList.contains("open") || thread.length) return;
      const nm = document.getElementById("nm"); const first = ((nm && nm.value) || "").trim().split(" ")[0];
      const t = Object.assign(document.createElement("div"), { id: "askTease" });
      t.innerHTML = '<button class="tx2" aria-label="Close">×</button><b>' + (first ? "Hi " + esc(first) + " 👋" : "Hi there 👋") + '</b><br>Any questions about your quote? I\'m happy to help. Tap here to ask.';
      t.onclick = e => { if (e.target.classList.contains("tx2")) { t.remove(); return; } btn.click(); };
      document.body.appendChild(t);
      try { sessionStorage.setItem("lcmbTease:" + PAGE, "1"); } catch (e) {}
    }, window.LCMB_TEASE_MS || 15000);
    if (window.LCMB_ASK_OPEN) btn.click();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
