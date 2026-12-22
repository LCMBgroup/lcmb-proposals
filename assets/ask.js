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
      (j.items || []).forEach(it => {
        out.push({ from: "me", text: it.question, when: when(it.asked) });
        if (it.answer) out.push({ from: "luke", text: it.answer, when: when(it.answered) });
      });
      return out;
    } catch (e) { return null; }
  }
  const css = `
  #askBtn{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:8px;background:${NAVY};color:#fff;border:0;border-radius:999px;padding:13px 18px 13px 14px;font:600 15px/1 Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(27,54,100,.35);cursor:pointer}
  #askBtn .dot{width:9px;height:9px;border-radius:50%;background:#4ADE80;box-shadow:0 0 0 3px rgba(74,222,128,.25)}
  #askBtn .badge{background:${BLUE};border-radius:999px;font-size:12px;padding:3px 7px;margin-left:2px}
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
  #askPanel .note{font-size:11.5px;color:#8a94a6;text-align:center;padding:0 10px 10px;background:#fff}
  `;
  const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  function render(panel, thread) {
    const b = panel.querySelector(".body");
    let h = '<p class="intro">Got a question about your quote? Ask it here. Luke reads every one and answers personally, and your questions and answers stay saved on this page.</p>';
    if (!thread.length) {
      h += '<div class="chips">' + ["Will the battery fit where I want it?", "How long does the install take?", "Can I add more panels later?", "What happens in a blackout?"].map(q => '<button class="chip">' + q + "</button>").join("") + "</div>";
    }
    thread.forEach(m => {
      if (m.from === "me") h += '<div class="who r">You · ' + esc(m.when) + '</div><div class="msg me">' + esc(m.text) + "</div>";
      else if (m.from === "instant") h += '<div class="who">Instant answer · from Luke\'s past answers</div><div class="msg luke inst"><span class="tag">INSTANT ANSWER</span>' + esc(m.text) + '<div class="acts"><button>That answers it 👍</button><button>Ask Luke anyway</button></div></div>';
      else h += '<div class="who">Luke Muir · ' + esc(m.when) + '</div><div class="msg luke">' + esc(m.text) + "</div>";
    });
    if (thread.length && thread[thread.length - 1].from === "me") h += '<div class="wait">✓ Sent to Luke. He usually replies within 30 minutes, and you\'ll get an email when he does.</div>';
    b.innerHTML = h;
    b.querySelectorAll(".chip").forEach(c => c.onclick = () => { panel.querySelector("textarea").value = c.textContent; panel.querySelector("textarea").focus(); });
    b.scrollTop = b.scrollHeight;
  }
  function init() {
    document.head.appendChild(Object.assign(document.createElement("style"), { textContent: css }));
    const btn = Object.assign(document.createElement("button"), { id: "askBtn", type: "button" });
    btn.innerHTML = '<span class="dot"></span>Ask a question';
    const panel = Object.assign(document.createElement("div"), { id: "askPanel" });
    panel.innerHTML = '<div class="hd"><img src="../assets/luke.png" alt="Luke Muir"><div><b>Ask Luke</b><small>Owner - LCMB Group | Usually replies within 30 minutes</small></div><button class="x" aria-label="Close">×</button></div>' +
      '<div class="body"></div><div class="ft"><textarea placeholder="Type your question…"></textarea><button class="send">Send</button></div>' +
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
    panel.querySelector(".send").onclick = () => {
      const ta = panel.querySelector("textarea"), q = ta.value.trim(); if (!q) return;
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
    if (window.LCMB_ASK_OPEN) btn.click();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
