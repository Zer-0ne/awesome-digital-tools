/* Embeddable catalogue search. ~3 KB, no dependencies, no tracking.
   Usage:
     <div id="adt-widget"></div>
     <script src="https://…/assets/widget.js" defer data-src="https://…/catalog.json" data-target="#adt-widget"></script>
*/
(function () {
  "use strict";
  var script = document.currentScript || (function () {
    var all = document.getElementsByTagName("script");
    return all[all.length - 1];
  })();
  var target = document.querySelector(script.getAttribute("data-target") || "#adt-widget");
  if (!target) return;
  var src = script.getAttribute("data-src") || "/catalog.json";
  var limit = parseInt(script.getAttribute("data-limit") || "8", 10);
  var placeholder = script.getAttribute("data-placeholder") || "Search the tool catalogue";

  var style = document.createElement("style");
  style.textContent = [
    ".adtw{font:inherit;max-width:44rem;color:var(--color-ink,#171715)}",
    ".adtw input{font:inherit;width:100%;min-height:3rem;padding:.55rem .9rem;border:1px solid var(--color-border-strong,#c6bfb1);border-radius:8px;background:var(--color-surface,#fffefa);color:var(--color-ink,#171715)}",
    ".adtw input::placeholder{color:var(--color-muted,#6b6358);opacity:.78}",
    ".adtw input:focus-visible{outline:none;box-shadow:0 0 0 2px var(--color-bg,#f8f6f0),0 0 0 4px var(--color-gold,#80663e)}",
    ".adtw-status{font-size:.8125rem;color:var(--color-muted,#6b6358);margin:.45rem 0}",
    ".adtw ul{list-style:none;margin:.5rem 0 0;padding:0;border-top:1px solid var(--color-border,#ded9cf)}",
    ".adtw li{padding:.5rem .1rem;border-bottom:1px solid var(--color-border,#ded9cf);margin:0}",
    ".adtw a{font-weight:600;text-decoration:none;color:var(--color-ink,#171715)}",
    ".adtw a:hover{color:var(--color-gold,#80663e);text-decoration:underline}",
    ".adtw small{display:block;color:var(--color-muted,#6b6358);font-size:.875rem;font-weight:400;margin-top:.15rem}",
    ".adtw mark{background:var(--color-accent-soft,#f0e8d8);color:inherit}"
  ].join("");
  document.head.appendChild(style);

  target.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.className = "adtw";
  var input = document.createElement("input");
  input.type = "search";
  input.placeholder = placeholder;
  input.setAttribute("aria-label", placeholder);
  var status = document.createElement("p");
  status.className = "adtw-status";
  status.setAttribute("aria-live", "polite");
  status.textContent = "Loading catalogue…";
  var ul = document.createElement("ul");
  wrap.appendChild(input); wrap.appendChild(status); wrap.appendChild(ul);
  target.appendChild(wrap);

  var tools = null;
  var base = src.replace(/catalog\.json.*$/, "");

  function search(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return tools.filter(function (t) {
      var hay = [t.name, t.description, (t.tags || []).join(" "), (t.categories || []).join(" "),
                 (t.alt || []).join(" ")].join(" ").toLowerCase();
      return terms.every(function (w) { return hay.indexOf(w) !== -1; });
    }).slice(0, limit);
  }

  function render(q) {
    ul.innerHTML = "";
    if (!q) { status.textContent = tools.length + " tools indexed."; return; }
    var hits = search(q);
    status.textContent = hits.length ? hits.length + " match" + (hits.length === 1 ? "" : "es") : "No match. Try a broader word.";
    hits.forEach(function (t) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = base + "tools/" + encodeURIComponent(t.id) + ".html";
      a.textContent = t.name;
      var small = document.createElement("small");
      small.textContent = t.description;
      a.appendChild(small);
      li.appendChild(a);
      ul.appendChild(li);
    });
  }

  fetch(src)
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (data) {
      tools = (data.tools || []).map(function (t) {
        return { id: t.id, name: t.name, description: t.description, tags: t.tags || [], categories: t.categories || [], alt: t.alternatives_to || [] };
      });
      status.textContent = tools.length + " tools indexed.";
      input.addEventListener("input", function () { render(input.value.trim()); });
    })
    .catch(function (err) {
      status.textContent = "Catalogue unavailable (" + err.message + ").";
    });
})();
