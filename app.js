(function () {
  var haberler = [], aktifSlug = "hepsi";
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (m) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[m]; }); };

  function pencere() {
    var el = document.getElementById("skorx-detay-pencere");
    if (el) return el;
    el = document.createElement("div");
    el.id = "skorx-detay-pencere";
    el.style.cssText = "display:none;position:fixed;inset:0;z-index:2147483647;background:rgba(2,6,23,.92);padding:20px;overflow:auto;";
    el.innerHTML = '<div style="max-width:780px;margin:28px auto;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:16px;overflow:hidden;font-family:system-ui,sans-serif;"><div style="position:relative;background:#020617;"><img id="sdp-img" alt="" style="display:block;width:100%;max-height:320px;object-fit:cover;"><button id="sdp-kapat" type="button" style="position:absolute;top:12px;right:12px;width:40px;height:40px;border-radius:999px;border:1px solid #64748b;background:#020617;color:#fff;font-size:18px;cursor:pointer;">X</button></div><div style="padding:22px;"><div id="sdp-meta" style="font-size:13px;color:#94a3b8;margin-bottom:10px;"></div><h2 id="sdp-baslik" style="margin:0 0 12px;font-size:24px;"></h2><p id="sdp-spot" style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#e2e8f0;"></p><div id="sdp-yorum" style="padding:14px 16px;border-radius:10px;background:#1e293b;border-left:4px solid #38bdf8;font-size:15px;margin-bottom:16px;"></div><button id="sdp-geri" type="button" style="padding:10px 16px;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#f8fafc;cursor:pointer;">Listeye Don</button></div></div>';
    document.body.appendChild(el);
    var kapat = function () { el.style.display = "none"; };
    el.addEventListener("click", function (e) { if (e.target === el) kapat(); });
    el.querySelector("#sdp-kapat").addEventListener("click", kapat);
    el.querySelector("#sdp-geri").addEventListener("click", kapat);
    return el;
  }

  function detayAc(idx) {
    var h = haberler[idx];
    if (!h) return;
    var w = pencere(), img = w.querySelector("#sdp-img");
    if (h.gorsel) { img.src = h.gorsel; img.style.display = "block"; } else { img.removeAttribute("src"); img.style.display = "none"; }
    w.querySelector("#sdp-meta").textContent = [h.kategori, h.etiket, h.okuma_suresi || "2 dk", h.tarih].filter(Boolean).join(" • ");
    w.querySelector("#sdp-baslik").textContent = h.baslik || "Haber Detayi";
    w.querySelector("#sdp-spot").textContent = h.spot || h.ozet || "";
    w.querySelector("#sdp-yorum").textContent = "Yorumcu Notu: " + (h.yorum || "Analiz hazirlaniyor.");
    w.style.display = "block";
  }

  function kart(h, i) {
    return '<article class="news-card" data-haber-idx="' + i + '" style="cursor:pointer;"><div class="card-img" style="background-image:url(\'' + esc(h.gorsel) + '\')"><span class="pill" style="background:' + esc(h.renk || "#334155") + '">' + esc(h.kategori) + '</span><span class="badge-tag">' + esc(h.etiket || "") + '</span></div><div class="card-body"><h3>' + esc(h.baslik) + '</h3><p class="spot">' + esc(h.spot) + '</p><div class="comment-box"><strong>Yorumcu:</strong> ' + esc(h.yorum) + '</div><div class="card-footer"><span>' + esc(h.okuma_suresi || "2 dk") + '</span><span>' + esc(h.tarih || "") + '</span></div></div></article>';
  }

  function ciz() {
    var rows = haberler.map(function (h, i) { return { h: h, i: i }; });
    var list = aktifSlug === "hepsi" ? rows : rows.filter(function (x) { return String(x.h.slug || "").toLowerCase() === aktifSlug; });
    var hero = document.getElementById("hero-box") || document.querySelector(".hero-box");
    if (hero && list.length) {
      var x = list[0];
      hero.innerHTML = '<div class="hero-card" data-haber-idx="' + x.i + '" style="cursor:pointer;background-image:linear-gradient(to top,rgba(2,6,23,.95) 15%,rgba(2,6,23,.25) 75%),url(\'' + esc(x.h.gorsel) + '\')"><div class="hero-content"><span class="pill" style="background:' + esc(x.h.renk || "#f97316") + '">' + esc(x.h.kategori) + '</span><h1>' + esc(x.h.baslik) + '</h1><p>' + esc(x.h.spot) + '</p><div class="hero-comment">Yorumcu Notu: ' + esc(x.h.yorum) + '</div></div></div>';
    }
    var nb = document.getElementById("nba-spotlight"), nc = document.getElementById("nba-cards");
    if (nb && nc) {
      var nlist = rows.filter(function (r) { return String(r.h.slug || "").toLowerCase() === "nba"; });
      nb.style.display = (aktifSlug === "hepsi" || aktifSlug === "nba") && nlist.length ? "" : "none";
      nc.innerHTML = nlist.map(function (r) { return kart(r.h, r.i); }).join("");
    }
    var grid = document.getElementById("news-grid") || document.querySelector(".news-grid");
    if (grid) grid.innerHTML = list.length ? list.map(function (r) { return kart(r.h, r.i); }).join("") : "<p>Bu kategoride haber bulunamadi.</p>";
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("#skorx-detay-pencere")) return;
    var sekme = e.target.closest(".filter-btn");
    if (sekme) {
      aktifSlug = (sekme.getAttribute("data-slug") || "hepsi").toLowerCase();
      document.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.toggle("active", b === sekme); });
      ciz();
      return;
    }
    var k = e.target.closest("[data-haber-idx], .news-card, .hero-card");
    if (k) detayAc(Number(k.getAttribute("data-haber-idx") || 0));
  }, true);

  fetch("data/haberler.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
    haberler = Array.isArray(d.haberler) ? d.haberler : [];
    ciz();
  });
})();
