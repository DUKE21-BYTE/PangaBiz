/*!
 * pangaBIZ Reusable Fresha-Style Discovery Rail
 * Drop-in editorial horizontal card-rail backed by /api/storefront/directory.
 * Zero dependencies, strict URL sanitization & HTML escaping, real ratings only.
 */
(function () {
  var API_BASE = "https://app.pangabiz.co.ke/api/storefront/directory";
  var SAVED_KEY = "pangabiz_discovery_saved_shops";
  var STYLE_ID = "pbz-discovery-rail-style";

  var GRADIENTS = [
    "linear-gradient(135deg,#16523A 0%,#237A35 100%)",
    "linear-gradient(135deg,#1B2A4A 0%,#2F4B7C 100%)",
    "linear-gradient(135deg,#3B2820 0%,#6F4E37 100%)",
    "linear-gradient(135deg,#4A2545 0%,#7A3E65 100%)",
    "linear-gradient(135deg,#141414 0%,#3A3A3A 100%)",
    "linear-gradient(135deg,#7A5A2F 0%,#A67C52 100%)"
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function safeImgUrl(raw) {
    var u = String(raw || "").trim();
    if (!u) return "";
    if (u.indexOf("https://") === 0) return u;
    if (u.charAt(0) === "/" && u.charAt(1) !== "/") return u;
    return "";
  }

  function readSaved() {
    try {
      var raw = localStorage.getItem(SAVED_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeSaved(ids) {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(ids.slice(0, 60)));
    } catch (_) {}
  }

  function pickGradient(seed) {
    var str = String(seed || "");
    var h = 0;
    for (var i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    return GRADIENTS[Math.abs(h) % GRADIENTS.length];
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var css =
      ".pbz-rail-wrap{max-width:1080px;margin:34px auto;padding:0 16px;font-family:'Inter',system-ui,-apple-system,sans-serif;}" +
      ".pbz-rail-head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap;}" +
      ".pbz-rail-head h2{margin:0;font-family:'Plus Jakarta Sans','Inter',system-ui,sans-serif;font-size:clamp(1.25rem,3vw,1.6rem);font-weight:800;color:#1A1614;letter-spacing:-0.02em;}" +
      ".pbz-rail-head p{margin:4px 0 0;font-size:0.88rem;color:#6B625A;}" +
      ".pbz-rail-link{font-size:0.84rem;font-weight:700;color:#16523A;text-decoration:none;white-space:nowrap;}" +
      ".pbz-rail-link:hover{text-decoration:underline;}" +
      ".pbz-rail-scroller{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 10px;-webkit-overflow-scrolling:touch;scrollbar-width:none;}" +
      ".pbz-rail-scroller::-webkit-scrollbar{display:none;}" +
      ".pbz-fcard{flex:0 0 78vw;max-width:292px;scroll-snap-align:start;display:block;text-decoration:none;color:inherit;background:transparent;}" +
      "@media(min-width:640px){.pbz-fcard{flex:0 0 268px;}}" +
      ".pbz-fmedia{position:relative;aspect-ratio:16/10;border-radius:16px;overflow:hidden;background:#EFEAE2;}" +
      ".pbz-fmedia img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .28s ease;}" +
      ".pbz-fcard:hover .pbz-fmedia img{transform:scale(1.03);}" +
      ".pbz-ffallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:1.75rem;}" +
      ".pbz-fmedia .pbz-flogo{width:64px;height:64px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,.9);box-shadow:0 4px 12px rgba(0,0,0,.22);}" +
      ".pbz-fbadge{position:absolute;top:10px;left:10px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.92);color:#1A1614;font-size:11px;font-weight:800;display:inline-flex;align-items:center;gap:5px;backdrop-filter:blur(6px);}" +
      ".pbz-fdot{width:7px;height:7px;border-radius:50%;background:#16A34A;display:inline-block;}" +
      ".pbz-fheart{position:absolute;top:9px;right:9px;width:32px;height:32px;border-radius:999px;border:none;background:rgba(20,20,20,.46);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;}" +
      ".pbz-fheart[aria-pressed='true']{background:#fff;color:#DC2626;}" +
      ".pbz-fbody{padding:10px 2px 0;}" +
      ".pbz-frow1{display:flex;align-items:baseline;justify-content:space-between;gap:8px;}" +
      ".pbz-fname{margin:0;font-size:15px;font-weight:800;color:#1A1614;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}" +
      ".pbz-fstar{font-size:13px;font-weight:800;color:#1A1614;white-space:nowrap;flex-shrink:0;}" +
      ".pbz-fline{margin:3px 0 0;font-size:12.5px;color:#6B625A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}" +
      ".pbz-fempty{background:#fff;border:1.5px dashed #DFD6CA;border-radius:16px;padding:22px;text-align:center;color:#6B625A;font-size:13.5px;}" +
      ".pbz-fempty strong{display:block;color:#1A1614;font-size:15px;margin-bottom:5px;}" +
      ".pbz-fcta{display:inline-flex;align-items:center;gap:6px;margin-top:10px;padding:9px 16px;border-radius:999px;background:#16523A;color:#fff;font-size:12.5px;font-weight:800;text-decoration:none;}";
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = css;
    document.head.appendChild(style);
  }

  function buildCard(shop, savedSet) {
    var slug = shop.storeSlug || shop.id;
    var href = "https://pangabiz.co.ke/shop/" + encodeURIComponent(slug);
    var banner = safeImgUrl(shop.bannerUrl);
    var logo = safeImgUrl(shop.logoUrl);
    var initial = esc((shop.name || "S").charAt(0).toUpperCase());
    var grad = pickGradient(shop.id || shop.name);
    var fallbackInner = logo
      ? '<img class="pbz-flogo" src="' + esc(logo) + '" alt="' + esc(shop.name) + '" loading="lazy" onerror="this.style.display=\'none\'">'
      : initial;
    var mediaHtml = banner
      ? '<img src="' + esc(banner) + '" alt="' + esc(shop.name) + '" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\';">' +
        '<div class="pbz-ffallback" style="display:none;background:' + grad + ';">' + fallbackInner + "</div>"
      : '<div class="pbz-ffallback" style="background:' + grad + ';">' + fallbackInner + "</div>";

    var badgeText = shop.isVerified
      ? "Featured"
      : shop.isOpenNow
      ? '<span class="pbz-fdot"></span>Open now'
      : esc(shop.hoursLabel || "Live menu");
    var isSaved = savedSet.has(shop.id);
    var hasReviews = Number(shop.reviewCount || 0) > 0 && Number(shop.averageRating || 0) > 0;
    var starHtml = hasReviews
      ? '<span class="pbz-fstar">&#9733; ' + Number(shop.averageRating).toFixed(1) + "</span>"
      : "";
    var catLabel = String(shop.businessType || "Local Shop").replace(/_/g, " ");
    catLabel = catLabel.charAt(0).toUpperCase() + catLabel.slice(1);
    var line3 = hasReviews
      ? esc(catLabel) + " &middot; " + Number(shop.reviewCount) + " " + (Number(shop.reviewCount) === 1 ? "review" : "reviews")
      : esc(catLabel);
    var loc = shop.location || (Array.isArray(shop.deliveryAreas) && shop.deliveryAreas[0]) || "Kenya";

    return (
      '<a class="pbz-fcard" href="' + href + '" target="_blank" rel="noopener">' +
        '<div class="pbz-fmedia">' +
          mediaHtml +
          '<span class="pbz-fbadge">' + badgeText + "</span>" +
          '<button type="button" class="pbz-fheart" data-pbz-save="' + esc(shop.id) + '" aria-label="Save shop" aria-pressed="' + (isSaved ? "true" : "false") + '">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="' + (isSaved ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>' +
          "</button>" +
        "</div>" +
        '<div class="pbz-fbody">' +
          '<div class="pbz-frow1">' +
            '<h3 class="pbz-fname">' + esc(shop.name) + "</h3>" +
            starHtml +
          "</div>" +
          '<p class="pbz-fline">' + esc(loc) + "</p>" +
          '<p class="pbz-fline">' + line3 + "</p>" +
        "</div>" +
      "</a>"
    );
  }

  function mountRail(el, allShops) {
    var keysAttr = (el.getAttribute("data-categories") || "").trim().toLowerCase();
    var keys = keysAttr ? keysAttr.split(",").map(function (k) { return k.trim(); }).filter(Boolean) : [];
    var town = (el.getAttribute("data-town") || "").trim().toLowerCase();
    var title = el.getAttribute("data-title") || "Live Shops on pangaBIZ";
    var subtitle = el.getAttribute("data-subtitle") || "Browse real menus, star ratings, and instant online ordering across Kenya.";
    var ctaText = el.getAttribute("data-empty-cta") || "List Your Shop Free →";
    var moreHref = el.getAttribute("data-more-href") || "/kutus/";
    var moreLabel = el.getAttribute("data-more-label") || "Browse Marketplace →";

    var list = allShops.filter(function (s) {
      if (town) {
        var areaHay = [s.location || "", (s.deliveryAreas || []).join(" "), (s.storeTags || []).join(" "), s.name || ""].join(" ").toLowerCase();
        if (areaHay.indexOf(town) === -1) return false;
      }
      if (keys.length === 0) return true;
      var hay = [s.businessType || "", (s.storeTags || []).join(" "), s.tagline || "", s.name || ""].join(" ").toLowerCase();
      return keys.some(function (k) { return hay.indexOf(k) !== -1; });
    });

    var savedSet = new Set(readSaved());
    var header =
      '<div class="pbz-rail-head">' +
        '<div><h2>' + esc(title) + '</h2><p>' + esc(subtitle) + '</p></div>' +
        '<a class="pbz-rail-link" href="' + esc(moreHref) + '">' + esc(moreLabel) + '</a>' +
      '</div>';

    if (list.length === 0) {
      el.innerHTML =
        '<div class="pbz-rail-wrap">' +
          header +
          '<div class="pbz-fempty">' +
            '<strong>Be one of the first featured here</strong>' +
            '<span>Create your free shop, add at least 3 items, and appear on this discovery rail automatically.</span><br>' +
            '<a class="pbz-fcta" href="https://app.pangabiz.co.ke/signup">' + esc(ctaText) + '</a>' +
          '</div>' +
        '</div>';
      return;
    }

    el.innerHTML =
      '<div class="pbz-rail-wrap">' +
        header +
        '<div class="pbz-rail-scroller">' +
          list.map(function (s) { return buildCard(s, savedSet); }).join("") +
        '</div>' +
      '</div>';

    el.querySelectorAll("[data-pbz-save]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var id = btn.getAttribute("data-pbz-save") || "";
        if (!id) return;
        var saved = readSaved();
        var idx = saved.indexOf(id);
        var nextState = idx === -1;
        if (nextState) saved.unshift(id);
        else saved.splice(idx, 1);
        writeSaved(saved);
        btn.setAttribute("aria-pressed", nextState ? "true" : "false");
        var svg = btn.querySelector("svg");
        if (svg) svg.setAttribute("fill", nextState ? "currentColor" : "none");
      });
    });
  }

  function init() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-pbz-discovery-rail]"));
    if (nodes.length === 0) return;
    injectStyles();
    fetch(API_BASE)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var shops = Array.isArray(data && data.shops) ? data.shops : [];
        nodes.forEach(function (el) { mountRail(el, shops); });
      })
      .catch(function () {
        nodes.forEach(function (el) { mountRail(el, []); });
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
