/* Sillora — vanilla JS interactions. No framework, no build step. */
(function () {
  "use strict";
  var D = window.SILLORA || { properties: [], agents: [], gallery: [] };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var money = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  var icon = function (name, cls) {
    return '<svg class="' + (cls || "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  };
  var byId = function (id) { return D.properties.filter(function (p) { return p.id === id; })[0]; };
  var agentById = function (id) { return D.agents.filter(function (a) { return a.id === id; })[0]; };

  /* ---------- storage (wishlist + compare) ---------- */
  var store = {
    get: function (k) {
      try {
        var v = JSON.parse(localStorage.getItem(k));
        if (!Array.isArray(v)) return [];
        var seen = {};
        return v.filter(function (id) {
          return typeof id === "string" && byId(id) && !seen[id] && (seen[id] = true);
        });
      } catch (e) { return []; }
    },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var saved = store.get("sillora-saved");
  var compare = store.get("sillora-compare");

  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  function syncSavedCount() {
    $$(".saved-count").forEach(function (el) { el.textContent = saved.length; });
  }
  function syncCompareTray() {
    var tray = $(".compare-tray");
    if (!tray) return;
    tray.classList.toggle("show", compare.length > 0);
    var label = $(".compare-tray .tray-label");
    if (label) label.textContent = compare.length + " home" + (compare.length === 1 ? "" : "s") + " to compare";
  }

  /* ---------- property card ---------- */
  function cardHTML(p) {
    var isSaved = saved.indexOf(p.id) > -1;
    var inCompare = compare.indexOf(p.id) > -1;
    return '<article class="card" data-id="' + p.id + '">' +
      '<div class="card-photo"><a href="property.html?id=' + p.id + '" aria-label="View '  + esc(p.title) + '">' +
      '<img src="' + p.img + '" alt="'  + esc(p.title) + ' — sample photo" loading="lazy"></a>' +
      '<div class="card-badges"><span class="chip sapphire">'  + esc(p.status) + '</span>' +
      (p.openHouse ? '<span class="chip solid">Open '  + esc(p.openHouse) + '</span>' : '') + '</div>' +
      '<button class="heart-btn" data-save="' + p.id + '" aria-pressed="' + isSaved + '" aria-label="' +
      (isSaved ? "Remove " : "Save ")  + esc(p.title) + '">' + icon("heart") + '</button>' +
      '<label class="compare-check"><input type="checkbox" data-compare="' + p.id + '"' +
      (inCompare ? " checked" : "") + '> Compare</label></div>' +
      '<div class="card-body"><div class="price">' + money(p.price) + '</div>' +
      '<div class="addr"><a href="property.html?id=' + p.id + '">'  + esc(p.address) + '</a></div>' +
      '<div class="muted small">'  + esc(p.area) + ' · '  + esc(p.city) + ' · sample listing</div>' +
      '<div class="meta"><span>' + icon("bed") + p.beds + ' bd</span><span>' + icon("bath") + p.baths +
      ' ba</span><span>' + icon("area") + p.sqft.toLocaleString() + ' sqft</span><span>' + icon("tag-price") +
      money(p.price / p.sqft) + '/sqft</span></div>' +
      '<div class="card-foot"><div class="parcel-rule"></div>' +
      '<span class="parcel-label">Parcel ' + p.parcel + ' · Listed ' + p.listedDays + ' days</span></div>' +
      '</div></article>';
  }
  function renderCards(el, list) {
    if (!el) return;
    el.innerHTML = list.length ? list.map(cardHTML).join("")
      : '<div class="empty-state" style="grid-column:1/-1"><h3>No homes match that ledger</h3>' +
        '<p>Loosen a filter or two — the right parcel is probably one checkbox away.</p></div>';
  }

  /* save / compare delegation */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-save]");
    if (!btn) return;
    var id = btn.getAttribute("data-save");
    var i = saved.indexOf(id);
    if (i > -1) { saved.splice(i, 1); toast("Removed from saved homes"); }
    else { saved.push(id); toast("Saved — find it under Saved homes"); }
    store.set("sillora-saved", saved);
    btn.setAttribute("aria-pressed", i === -1 ? "true" : "false");
    syncSavedCount();
    if (document.body.dataset.page === "saved") renderSaved();
  });
  document.addEventListener("change", function (e) {
    var box = e.target.closest("[data-compare]");
    if (!box) return;
    var id = box.getAttribute("data-compare");
    var i = compare.indexOf(id);
    if (box.checked && i === -1) {
      if (compare.length >= 3) { box.checked = false; toast("Compare holds up to 3 homes"); return; }
      compare.push(id); toast("Added to compare");
    } else if (!box.checked && i > -1) { compare.splice(i, 1); }
    store.set("sillora-compare", compare);
    syncCompareTray();
    if (document.body.dataset.page === "compare") renderCompare();
  });

  /* ---------- header ---------- */
  var menuBtn = $(".menu-btn"), nav = $(".main-nav");
  if (menuBtn && nav) menuBtn.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  syncSavedCount(); syncCompareTray();

  /* ---------- homepage ---------- */
  renderCards($("#featured-grid"), D.properties.slice(0, 3));
  renderCards($("#new-grid"), D.properties.filter(function (p) { return p.listedDays <= 6; }).slice(0, 3));

  /* ---------- listing filters ---------- */
  var listingGrid = $("#listing-grid");
  function applyFilters() {
    var q = ($("#f-q") || {}).value || "";
    var type = ($("#f-type") || {}).value || "all";
    var maxPrice = parseInt(($("#f-price") || {}).value || "0", 10);
    var minBeds = parseInt(($("#f-beds") || {}).value || "0", 10);
    var sort = ($("#f-sort") || {}).value || "new";
    var feats = $$(".f-feat:checked").map(function (c) { return c.value; });
    var list = D.properties.filter(function (p) {
      if (q && (p.address + " "  + esc(p.area) + " " + p.title).toLowerCase().indexOf(q.toLowerCase()) === -1) return false;
      if (type !== "all" && p.type !== type) return false;
      if (maxPrice && p.price > maxPrice) return false;
      if (p.beds < minBeds) return false;
      return feats.every(function (f) { return p.features.indexOf(f) > -1; });
    });
    if (sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    else if (sort === "sqft") list.sort(function (a, b) { return b.sqft - a.sqft; });
    else list.sort(function (a, b) { return a.listedDays - b.listedDays; });
    renderCards(listingGrid, list);
    var count = $("#results-count");
    if (count) count.textContent = list.length + " sample home" + (list.length === 1 ? "" : "s");
  }
  if (listingGrid) {
    var params = new URLSearchParams(location.search);
    if (params.get("q") && $("#f-q")) $("#f-q").value = params.get("q");
    if (params.get("type") && $("#f-type") &&
        ["house","townhouse","condo"].indexOf(params.get("type")) > -1)
      $("#f-type").value = params.get("type");
    if (params.get("price") && $("#f-price")) $("#f-price").value = params.get("price");
    $$(".filter-rail input, .filter-rail select, #f-sort").forEach(function (el) {
      el.addEventListener("input", applyFilters);
      el.addEventListener("change", applyFilters);
    });
    var reset = $("#f-reset");
    if (reset) reset.addEventListener("click", function () {
      $$(".filter-rail input, .filter-rail select").forEach(function (el) {
        if (el.type === "checkbox") el.checked = false; else el.value = el.dataset.default || "";
      });
      applyFilters();
    });
    applyFilters();
  }

  /* ---------- map ---------- */
  var mapCanvas = $("#map-canvas");
  if (mapCanvas) {
    var pins = D.properties.map(function (p) {
      return '<button class="map-pin" data-pin="' + p.id + '" style="left:' + p.x + '%;top:' + p.y +
        '%" aria-label="'  + esc(p.title) + ', ' + money(p.price) + '">' + money(p.price / 1000) + 'k</button>';
    }).join("");
    mapCanvas.insertAdjacentHTML("beforeend", pins);
    renderCards($("#map-list"), D.properties);
    $$("[data-pin]").forEach(function (pin) {
      pin.addEventListener("click", function () {
        $$("[data-pin]").forEach(function (x) { x.classList.remove("active"); });
        pin.classList.add("active");
        var card = $('#map-list [data-id="' + pin.dataset.pin + '"]');
        if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });
  }

  /* ---------- property detail ---------- */
  var detailRoot = $("#detail-root");
  if (detailRoot) {
    var id = new URLSearchParams(location.search).get("id") || "alder-court";
    var p = byId(id) || D.properties[0];
    var ag = agentById(p.agent) || D.agents[0];
    document.title = p.title + " — Sillora (sample listing)";
    var gallery = [{ src: p.img, alt: p.title + " — sample photo" }].concat(
      D.gallery.filter(function (g) { return g.src !== p.img; })).slice(0, 5);
    var featNames = { pool: "Pool", garage: "Garage", garden: "Garden", fireplace: "Fireplace", ac: "Central A/C",
      solar: "Solar panels", fence: "Fenced yard", laundry: "Laundry", "smart-lock": "Smart lock",
      "ev-charger": "EV charger", tree: "Mature trees", elevator: "Elevator building", wifi: "Fibre internet",
      "shield-check": "Secure entry", dumbbell: "Building gym" };
    detailRoot.innerHTML =
      '<div><div class="gallery-main" id="gallery-main" role="button" tabindex="0" aria-label="Open photo gallery">' +
      '<img id="gallery-img" src="' + gallery[0].src + '" alt="' + gallery[0].alt + '"></div>' +
      '<div class="gallery-thumbs">' + gallery.map(function (g, i) {
        return '<button data-thumb="' + i + '" aria-current="' + (i === 0) + '" aria-label="Photo ' + (i + 1) +
          '"><img src="' + g.src + '" alt=""></button>';
      }).join("") + '</div>' +
      '<div class="panel" style="margin-top:22px"><span class="eyebrow">About this home · sample copy</span>' +
      '<h2 style="margin-top:8px">'  + esc(p.title) + '</h2><p class="muted">' + p.desc + '</p>' +
      '<div class="spec-grid">' +
      [["Beds", p.beds], ["Baths", p.baths], ["Living area", p.sqft.toLocaleString() + " sqft"], ["Lot", p.lot],
       ["Built", p.year], ["Garage", p.garage + " cars"], ["HOA / mo", p.hoa ? money(p.hoa) : "None"],
       ["Price / sqft", money(p.price / p.sqft)]].map(function (s) {
        return '<div><div class="v">' + s[1] + '</div><div class="k">' + s[0] + '</div></div>';
      }).join("") + '</div>' +
      '<h3 style="margin:24px 0 12px">Features</h3><ul class="amenities">' +
      p.features.map(function (f) { return '<li>' + icon(f) + (featNames[f] || f) + '</li>'; }).join("") +
      '</ul></div></div>' +
      '<aside><div class="panel"><span class="chip sapphire">'  + esc(p.status) + '</span>' +
      (p.openHouse ? ' <span class="chip solid">Open house '  + esc(p.openHouse) + '</span>' : '') +
      '<div class="price" style="font-size:40px;margin-top:12px">' + money(p.price) + '</div>' +
      '<div style="font-weight:600">'  + esc(p.address) + '</div><div class="muted small">'  + esc(p.area) + ' · '  + esc(p.city) +
      ' · sample listing, fictional</div><div class="parcel-rule"></div>' +
      '<span class="parcel-label">Parcel ' + p.parcel + ' · Listed ' + p.listedDays + ' days</span>' +
      '<div style="margin-top:16px"><div class="ledger-row"><span class="k">Est. monthly</span><span class="v">' +
      money(estMonthly(p.price)) + '/mo</span></div>' +
      '<div class="ledger-row"><span class="k">Down payment 20%</span><span class="v">' + money(p.price * 0.2) + '</span></div>' +
      '<div class="ledger-row"><span class="k">HOA</span><span class="v">' + (p.hoa ? money(p.hoa) + '/mo' : 'None') + '</span></div></div>' +
      '<p class="small muted" style="margin-top:12px">Estimate only (excludes HOA) — front-end demo, not a lending offer. ' +
      '<a href="mortgage.html?price=' + p.price + '">Open the calculator</a></p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">' +
      '<button class="btn" data-save="' + p.id + '" aria-pressed="' + (saved.indexOf(p.id) > -1) + '">' + icon("heart") + ' Save home</button>' +
      '<label class="compare-check" style="position:static"><input type="checkbox" data-compare="' + p.id + '"' +
      (compare.indexOf(p.id) > -1 ? " checked" : "") + '> Compare</label></div></div>' +
      '<div class="panel" style="margin-top:18px"><span class="eyebrow">Listing agent · sample profile</span>' +
      '<div class="agent-mini" style="margin-top:14px">' +
      (ag.photo ? '<img src="' + esc(ag.photo) + '" alt="Sample agent portrait (stock model)">'
                : '<div class="agent-initials" style="width:58px;height:58px;border-radius:50%;font-size:22px">' +
                  ag.name.split(" ").map(function (w) { return w[0]; }).join("") + '</div>') +
      '<div><div style="font-weight:700">'  + esc(ag.name) + '</div><div class="muted small">' + ag.role + ' · ' + ag.area +
      '</div></div></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px">' +
      '<a class="btn ghost sm" href="agent.html?id=' + ag.id + '">View agent</a>' +
      '<a class="btn sm" href="contact.html">Schedule a viewing</a></div>' +
      '<p class="tiny muted" style="margin-top:12px">Demo form only — nothing is sent or booked.</p></div></aside>';

    var current = 0;
    function showPhoto(i) {
      current = (i + gallery.length) % gallery.length;
      $("#gallery-img").src = gallery[current].src;
      $("#gallery-img").alt = gallery[current].alt;
      $$("[data-thumb]").forEach(function (t, j) { t.setAttribute("aria-current", j === current ? "true" : "false"); });
      var lb = $("#lightbox-img");
      if (lb) { lb.src = gallery[current].src; lb.alt = gallery[current].alt; }
    }
    $$("[data-thumb]").forEach(function (t) {
      t.addEventListener("click", function () { showPhoto(parseInt(t.dataset.thumb, 10)); });
    });
    var lb = $("#lightbox");
    function openLb() { if (lb) { lb.classList.add("open"); showPhoto(current); $(".lb-close", lb).focus(); } }
    function closeLb() { if (lb) { lb.classList.remove("open"); $("#gallery-main").focus(); } }
    $("#gallery-main").addEventListener("click", openLb);
    $("#gallery-main").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(); } });
    if (lb) {
      $(".lb-close", lb).addEventListener("click", closeLb);
      $(".lb-prev", lb).addEventListener("click", function () { showPhoto(current - 1); });
      $(".lb-next", lb).addEventListener("click", function () { showPhoto(current + 1); });
      lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
      document.addEventListener("keydown", function (e) {
        if (!lb.classList.contains("open")) return;
        if (e.key === "Escape") closeLb();
        if (e.key === "ArrowLeft") showPhoto(current - 1);
        if (e.key === "ArrowRight") showPhoto(current + 1);
      });
    }
    var head = $("#detail-title");
    if (head) head.innerHTML = '<span class="eyebrow">'  + esc(p.area) + ' · '  + esc(p.city) + ' · sample listing</span><h1>' +
      p.address + '</h1><p class="muted">' + p.beds + ' bd · ' + p.baths + ' ba · ' + p.sqft.toLocaleString() +
      ' sqft · ' + p.type + '</p>';
    renderCards($("#similar-grid"), D.properties.filter(function (x) { return x.id !== p.id; }).slice(0, 3));
  }

  function estMonthly(price) {
    var loan = price * 0.8, r = 0.065 / 12, n = 360;
    return loan * r / (1 - Math.pow(1 + r, -n)) + price * 0.011 / 12 + 180;
  }

  /* ---------- agents ---------- */
  function agentCard(a) {
    var initials = a.name.split(" ").map(function (w) { return w[0]; }).join("");
    return '<article class="card agent-card"><div class="card-photo">' +
      (a.photo ? '<img src="' + a.photo + '" alt="'  + esc(a.name) + ' — sample portrait (stock model)" loading="lazy">'
               : '<div class="agent-initials" aria-hidden="true">' + initials + '</div>') +
      '</div><div class="card-body"><div class="addr"><a href="agent.html?id=' + a.id + '">'  + esc(a.name) + '</a></div>' +
      '<div class="muted small">' + a.role + ' · ' + a.area + ' · sample profile</div>' +
      '<div class="meta"><span>' + icon("star") + a.rating + '</span><span>' + icon("home-check") + a.sales +
      ' sample sales</span><span>' + icon("clock") + a.years + ' yrs</span></div>' +
      '<div class="card-foot"><div class="parcel-rule"></div><span class="parcel-label">' + a.listings +
      ' active sample listings</span></div></div></article>';
  }
  var agentsGrid = $("#agents-grid");
  if (agentsGrid) agentsGrid.innerHTML = D.agents.map(agentCard).join("");

  var agentRoot = $("#agent-root");
  if (agentRoot) {
    var aid = new URLSearchParams(location.search).get("id") || "june-marlowe";
    var a = agentById(aid) || D.agents[0];
    document.title = a.name + " — Sillora (sample profile)";
    var initials2 = a.name.split(" ").map(function (w) { return w[0]; }).join("");
    agentRoot.innerHTML =
      '<div><div class="profile-photo">' +
      (a.photo ? '<img src="' + a.photo + '" alt="'  + esc(a.name) + ' — sample portrait (stock model)">'
               : '<div class="agent-initials" style="height:420px">' + initials2 + '</div>') + '</div>' +
      '<p class="tiny muted" style="margin-top:10px">Sample profile — fictional agent' +
      (a.photo ? '; portrait is a stock model' : '') + '.</p></div>' +
      '<div><span class="eyebrow">' + a.role + ' · ' + a.area + '</span><h1>'  + esc(a.name) + '</h1>' +
      '<p class="muted" style="max-width:56ch">' + a.bio + '</p><div class="parcel-rule"></div>' +
      '<span class="parcel-label">The ledger · sample figures</span>' +
      '<div style="margin-top:14px;max-width:520px">' +
      [["Sample sales (career)", a.sales], ["Years licensed", a.years], ["Client rating (sample)", a.rating + " / 5"],
       ["Active sample listings", a.listings], ["Areas covered", a.area]].map(function (r) {
        return '<div class="ledger-row"><span class="k">' + r[0] + '</span><span class="v">' + r[1] + '</span></div>';
      }).join("") + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px">' +
      '<a class="btn" href="contact.html">Contact ' + a.name.split(" ")[0] + '</a>' +
      '<a class="btn ghost" href="agents.html">All agents</a></div></div>';
    renderCards($("#agent-listings"), D.properties.filter(function (x) { return x.agent === a.id; }));
  }

  /* ---------- saved ---------- */
  function renderSaved() {
    var el = $("#saved-grid");
    if (!el) return;
    var list = saved.map(byId).filter(Boolean);
    if (!list.length) {
      el.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>Nothing saved yet</h3>' +
        '<p>Tap the heart on any home and it will wait for you here — stored only in this browser.</p>' +
        '<a class="btn" href="listings.html">Browse homes</a></div>';
    } else renderCards(el, list);
    var c = $("#saved-count-label");
    if (c) c.textContent = list.length + " saved sample home" + (list.length === 1 ? "" : "s");
  }
  renderSaved();
  var clearSaved = $("#clear-saved");
  if (clearSaved) clearSaved.addEventListener("click", function () {
    saved = []; store.set("sillora-saved", saved); syncSavedCount(); renderSaved(); toast("Saved homes cleared");
  });

  /* ---------- compare ---------- */
  function renderCompare() {
    var el = $("#compare-root");
    if (!el) return;
    var list = compare.map(byId).filter(Boolean);
    if (list.length < 2) {
      el.innerHTML = '<div class="empty-state"><h3>Pick at least two homes</h3>' +
        '<p>Tick “Compare” on any listing card — up to three homes, side by side.</p>' +
        '<a class="btn" href="listings.html">Browse homes</a></div>';
      return;
    }
    var rows = [
      ["Price", function (p) { return '<span class="price">' + money(p.price) + '</span>'; }],
      ["Price / sqft", function (p) { return money(p.price / p.sqft); }],
      ["Beds / baths", function (p) { return p.beds + " bd · " + p.baths + " ba"; }],
      ["Living area", function (p) { return p.sqft.toLocaleString() + " sqft"; }],
      ["Lot", function (p) { return p.lot; }],
      ["Type", function (p) { return p.type; }],
      ["Built", function (p) { return p.year; }],
      ["Garage", function (p) { return p.garage + " cars"; }],
      ["HOA / month", function (p) { return p.hoa ? money(p.hoa) : "None"; }],
      ["Est. monthly", function (p) { return money(estMonthly(p.price)) + "/mo"; }],
      ["Days listed", function (p) { return p.listedDays; }],
      ["Features", function (p) { return p.features.length + " listed"; }]
    ];
    el.innerHTML = '<div class="table-scroll"><table class="compare-table"><thead><tr><th scope="col">Sample homes</th>' +
      list.map(function (p) {
        return '<th scope="col"><img src="' + p.img + '" alt=""><div style="margin-top:10px;text-transform:none;letter-spacing:0;font-size:15px;color:var(--ink)">' +
          '<a href="property.html?id=' + p.id + '">'  + esc(p.address) + '</a></div>' +
          '<div class="muted small" style="text-transform:none;letter-spacing:0">'  + esc(p.area) + '</div>' +
          '<label class="compare-check" style="position:static;margin-top:8px"><input type="checkbox" data-compare="' +
          p.id + '" checked> In compare</label></th>';
      }).join("") + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th scope="row">' + r[0] + '</th>' + list.map(function (p) { return '<td>' + r[1](p) + '</td>'; }).join("") + '</tr>';
      }).join("") + '</tbody></table></div>' +
      '<p class="small muted" style="margin-top:14px">Sample figures. Monthly estimate: 20% down, 6.5% / 30 yrs, tax + insurance placeholders, HOA excluded.</p>';
  }
  renderCompare();

  /* ---------- mortgage calculator ---------- */
  var mForm = $("#mortgage-form");
  if (mForm) {
    var priceParam = parseInt(new URLSearchParams(location.search).get("price") || "0", 10);
    if (priceParam) { $("#m-price").value = priceParam; $("#m-price-range").value = Math.min(priceParam, 1500000); }
    function calc() {
      var price = Math.min(1e9, Math.max(0, parseFloat($("#m-price").value) || 0));
      var downPct = Math.min(90, Math.max(0, parseFloat($("#m-down").value) || 0));
      var rate = Math.max(0, parseFloat($("#m-rate").value) || 0) / 100;
      var years = parseInt($("#m-term").value, 10) || 30;
      var taxRate = Math.max(0, parseFloat($("#m-tax").value) || 0) / 100;
      var ins = Math.min(1e6, Math.max(0, parseFloat($("#m-ins").value) || 0));
      var loan = price * (1 - downPct / 100);
      var r = rate / 12, n = years * 12;
      var pi = r > 0 ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
      var tax = price * taxRate / 12;
      var total = pi + tax + ins;
      $("#m-monthly").textContent = money(total);
      $("#m-loan").textContent = money(loan);
      $("#m-down-amt").textContent = money(price * downPct / 100);
      var parts = [["Principal & interest", pi, "var(--sapphire)"], ["Property tax", tax, "var(--steel)"],
                   ["Insurance", ins, "var(--mist)"]];
      $("#m-bar").innerHTML = parts.map(function (x) {
        return '<span style="width:' + (total ? x[1] / total * 100 : 0) + '%;background:' + x[2] + '"></span>';
      }).join("");
      $("#m-legend").innerHTML = parts.map(function (x) {
        return '<li><span class="dot" style="background:' + x[2] + '"></span>' + x[0] +
          '<span class="amt">' + money(x[1]) + '/mo</span></li>';
      }).join("");
    }
    [["#m-price", "#m-price-range"], ["#m-down", "#m-down-range"], ["#m-rate", "#m-rate-range"]].forEach(function (pair) {
      var num = $(pair[0]), rng = $(pair[1]);
      if (!num || !rng) return;
      num.addEventListener("input", function () { rng.value = num.value; calc(); });
      rng.addEventListener("input", function () { num.value = rng.value; calc(); });
    });
    $$("#mortgage-form input, #mortgage-form select").forEach(function (el) {
      el.addEventListener("input", calc); el.addEventListener("change", calc);
    });
    calc();
  }

  /* ---------- forms (demo validation, nothing sent) ---------- */
  $$("form[data-demo]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      $$("[required]", form).forEach(function (field) {
        var wrap = field.closest(".field");
        var valid = field.value.trim() !== "" &&
          (field.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value));
        if (wrap) wrap.classList.toggle("invalid", !valid);
        field.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid && ok) { field.focus(); ok = false; }
      });
      var note = $(".form-note", form);
      if (!ok && note) note.hidden = true;
      if (ok && note) {
        note.hidden = false;
        note.textContent = "Demo only — this front-end template sends nothing. Wire this form to your own backend or form service before launch.";
        toast("Form validated (demo — nothing sent)");
        form.reset();
      }
    });
  });

  /* ---------- components: icon gallery ---------- */
  var iconGrid = $("#icon-grid");
  if (iconGrid && window.SILLORA_ICONS) {
    iconGrid.innerHTML = window.SILLORA_ICONS.map(function (n) {
      return '<div class="icon-cell">' + icon(n) + '<div class="nm">' + n + '</div></div>';
    }).join("");
    var ic = $("#icon-count");
    if (ic) ic.textContent = window.SILLORA_ICONS.length;
  }
})();
