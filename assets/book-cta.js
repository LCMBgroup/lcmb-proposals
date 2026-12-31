// "Book my free site inspection" button under the price card, taking the customer to the booking step.
(function () {
  // Positive, no "accepted" wording, and a clear hint that the inspection is the first step to going ahead.
  var ASKLINE = '<div style="margin-top:9px;font-size:13px;color:#5a5a5c;line-height:1.45">The site inspection is the first step to getting your system installed, so book it once you\'re happy with the quote. ' +
    'Not quite there yet? <a href="#" class="askFirst" style="color:#1B3664;font-weight:700;text-decoration:underline">Ask Luke a question first</a>.</div>';
  function awayNote() { var t = typeof lcmbAwayNote === "function" ? lcmbAwayNote() : ""; return t ? '<div class="awayNote" style="margin:10px auto 0;max-width:460px;background:#FFF7E0;border:1px solid #F2D27A;color:#5A4500;border-radius:10px;padding:9px 12px;font-size:13px;line-height:1.45;text-align:left">' + t + '</div>' : ""; }
  function openChat(e) { if (e) e.preventDefault(); var b = document.getElementById("askBtn"); if (b) b.click(); else location.href = "tel:0483927024"; }
  function polish() {
    var acc = document.getElementById("accept"); if (!acc || acc.dataset.polished) return; acc.dataset.polished = "1";
    var lead = acc.querySelector(".lead");
    if (lead && /accept your quote/i.test(lead.textContent)) lead.textContent = "Happy with your quote and ready to go ahead? Book your free site inspection and Luke will come out to check everything and confirm your final price before any work starts.";
    var go = document.getElementById("go");
    if (go && /site inspection$/i.test(go.textContent.trim()) && !acc.querySelector(".askFirst")) {
      go.textContent = "Ready to go ahead? Book my site inspection";
      var d = document.createElement("div"); d.innerHTML = ASKLINE.replace("margin-top:9px", "margin-top:12px;text-align:center") + awayNote();
      while (d.lastChild) go.parentNode.insertBefore(d.lastChild, go.nextSibling);
    }
    var dl = document.getElementById("doneLead");
    if (dl && /acceptance/i.test(dl.textContent)) dl.textContent = "Luke has your request and will be in touch shortly to lock in your site inspection.";
    document.querySelectorAll(".askFirst").forEach(function (a) { a.onclick = openChat; });
  }
  function add() {
    polish();
    if (document.getElementById("bookCta")) return;
    var price = document.getElementById("oPrice");
    var left = price && price.closest(".left");
    var card = left && left.parentElement;
    if (!card || !document.getElementById("accept")) return;
    var w = document.createElement("div");
    w.id = "bookCta";
    w.style.cssText = "margin:16px 0 0;text-align:center";
    w.innerHTML = '<a class="btn" href="#accept" style="display:inline-flex;justify-content:center;width:100%;max-width:420px;padding:15px">Ready to go ahead? Book my site inspection</a>' +
      ASKLINE + awayNote();
    w.querySelector("a").onclick = function (e) {
      e.preventDefault();
      var go = document.getElementById("go");
      (go || document.getElementById("accept")).scrollIntoView({ behavior: "smooth", block: "center" });
    };
    card.parentNode.insertBefore(w, card.nextSibling);
    w.querySelectorAll(".askFirst").forEach(function (a) { a.onclick = openChat; });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
})();
