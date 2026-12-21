// When a quote compares different battery brands, the green bars show the brand's premium level
// (Luke's ranking: Sigenergy, then GoodWe, then Sungrow, then FoxESS), not the number of modules.
(function () {
  var TIERS = [[/sigen/i, 5, "Sigenergy"], [/goodwe/i, 4, "GoodWe"], [/sungrow/i, 3, "Sungrow"], [/fox/i, 2, "FoxESS"]];
  function brandOf(o) {
    var s = [o.inv, o.name, o.tag, (o.list || []).join(" ")].join(" ");
    for (var i = 0; i < TIERS.length; i++) if (TIERS[i][0].test(s)) return TIERS[i];
    return null;
  }
  function run() {
    var O, c;
    try { O = OPTS; c = cur; } catch (e) { return; }
    if (!O || typeof setOpt !== "function") return;
    var keys = Object.keys(O), seen = {}, all = true;
    keys.forEach(function (k) { var b = brandOf(O[k]); if (b) seen[b[2]] = b; else all = false; });
    if (!all || Object.keys(seen).length < 2) return; // only for quotes that compare brands
    keys.forEach(function (k) { O[k].cells = brandOf(O[k])[1]; });
    var bat = document.querySelector(".battery");
    if (bat) {
      var cells = bat.querySelectorAll(".cell"), last = cells[cells.length - 1];
      for (var n = cells.length; n < 5 && last; n++) {
        var d = document.createElement("div"); d.className = "cell"; last.parentNode.insertBefore(d, last.nextSibling); last = d;
      }
      bat.querySelectorAll(".cell").forEach(function (el, i) { if (i >= 5) el.style.display = "none"; });
      if (!document.getElementById("premiumNote")) {
        var p = document.createElement("div"); p.id = "premiumNote";
        p.textContent = "Green bars show the brand's premium level";
        p.style.cssText = "font-size:11.5px;opacity:.8;margin-top:6px;color:inherit;letter-spacing:.2px";
        bat.parentNode.insertBefore(p, bat.nextSibling);
      }
    }
    setOpt(c);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
