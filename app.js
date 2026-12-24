(function () {
  var haberler = [];
  var aktifSlug = "hepsi";
  var heroIndex = 0;

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function modalOlustur() {
    if (document.getElementById("skorx-modal")) return;
    var wrap = document.createElement("div");
    wrap.id = "skorx-modal";
    wrap.style.cssText =
      "display:none;position:fixed;inset:0;z-index:2147483647;background:rgba(2,6,23,0.88);padding:20px;overflow:auto;";
    wrap.innerHTML =
      '<div style="max-width:760px;margin:32px auto;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:16px;overflow:hidden;font-family:system-ui,-apple-system,sans-serif;">' +
        '<div id="skorx-modal-img" style="height:260px;background-size:cover;background-position:center;position:relative;">' +
          '<button id="skorx-modal-kapat" type="button" style="position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:999px;border:1px solid #64748b;background:#020617;color:#fff;font-size:18px;cursor:pointer;">X</button>' +
        '</div>' +
        '<div style="padding:22px;">' +
          '<div id="skorx-modal-meta" style="font-size:13px;color:#94a3b8;margin-bottom:10px;"></div>' +
          '<h2 id="skorx-modal-baslik" style="margin:0 0 12px;font-size:23px;line-height:1.3;"></h2>' +
          '<p id="skorx-modal-spot" style="margin:0 0 14px;font-size:16px;line-height:1.65;color:#e2e8f0;"></p>' +
          '<div id="skorx-modal-yorum" style="padding:14px;border-radius:10px;background:#1e293b;border-left:4px solid #38bdf8;font-size:15px;line-height:1.6;"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);

    wrap.addEventListener("click", function (e) {
      if (e.target === wrap || e.target.id === "skorx-modal-kapat") {
        wrap.style.display = "none";
      }
    });
  }

  function haberAc(index) {
    var h = haberler[index];
    if (!h) return;
    modalOlustur();
    var wrap = document.getElementById("skorx-modal");
    var img = document.getElementById("skorx-modal-img");
    img.style.backgroundImage = h.gorsel
      ? "linear-gradient(to top, rgba(2,6,23,0.75), transparent), url('" + esc(h.gorsel) + "')"
      : "linear-gradient(135deg,#1e293b,#0f172a)";
    document.getElementById("skorx-modal-meta").textContent =
      (h.kategori || "") + "  |  " + (h.etiket || "") + "  |  " + (h.okuma_suresi || "2 dk") + "  |  " + (h.tarih || "");
    document.getElementById("skorx-modal-baslik").textContent = h.baslik || "";
    document.getElementById("skorx-modal-spot").textContent = h.spot || "";
    document.getElementById("skorx-modal-yorum").textContent =
      "Yorumcu Notu: " + (h.yorum || "Analiz hazirlaniyor.");
    wrap.style.display = "block";
  }

  function listeCiz() {
    var liste = aktifSlug === "hepsi"
      ? haberler.map(function (h, i) { return { h: h, i: i }; })
      : haberler
          .map(function (h, i) { return { h: h, i: i }; })
          .filter(function (x) { return String(x.h.slug || "").toLowerCase() === aktifSlug; });

    var hero = document.getElementById("hero-box") || document.querySelector(".hero-box");
    if (hero && liste.length) {
      var secili = liste[heroIndex % liste.length];
      hero.innerHTML =
        '<div class="hero-card" data-idx="' + secili.i + '" style="cursor:pointer;background-image:linear-gradient(to top,rgba(2,6,23,0.95) 15%,rgba(2,6,23,0.25) 75%),url(\'' + esc(secili.h.gorsel) + '\')">' +
          '<div class="hero-content">' +
            '<span class="pill" style="background:' + esc(secili.h.renk || "#f97316") + '">' + esc(secili.h.kategori) + '</span>' +
            '<h1>' + esc(secili.h.baslik) + '</h1>' +
            '<p>' + esc(secili.h.spot) + '</p>' +
            '<div class="hero-comment">Yorumcu Notu: ' + esc(secili.h.yorum) + '</div>' +
          '</div>' +
        '</div>';
    }

    var nbaSection = document.getElementById("nba-spotlight");
    var nbaCards = document.getElementById("nba-cards");
    if (nbaSection && nbaCards) {
      var nbaList = haberler
        .map(function (h, i) { return { h: h, i: i }; })
        .filter(function (x) { return String(x.h.slug || "").toLowerCase() === "nba"; });
      nbaSection.style.display = (aktifSlug === "hepsi" || aktifSlug === "nba") && nbaList.length ? "" : "none";
      nbaCards.innerHTML = nbaList.map(kartHtml).join("");
    }

    var grid = document.getElementById("news-grid") || document.querySelector(".news-grid");
    if (grid) {
      grid.innerHTML = liste.length
        ? liste.map(kartHtml).join("")
        : "<p>Bu kategoride haber bulunamadi.</p>";
    }
  }

  function kartHtml(item) {
    var h = item.h;
    return (
      '<article class="news-card" data-idx="' + item.i + '" style="cursor:pointer;">' +
        '<div class="card-img" style="background-image:url(\'' + esc(h.gorsel) + '\')">' +
          '<span class="pill" style="background:' + esc(h.renk || "#334155") + '">' + esc(h.kategori) + '</span>' +
          '<span class="badge-tag">' + esc(h.etiket || "") + '</span>' +
        '</div>' +
        '<div class="card-body">' +
          '<h3>' + esc(h.baslik) + '</h3>' +
          '<p class="spot">' + esc(h.spot) + '</p>' +
          '<div class="comment-box"><strong>Yorumcu:</strong> ' + esc(h.yorum) + '</div>' +
          '<div class="card-footer"><span>' + esc(h.okuma_suresi || "2 dk") + '</span><span>' + esc(h.tarih || "") + '</span></div>' +
        '</div>' +
      '</article>'
    );
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".filter-btn");
    if (btn) {
      aktifSlug = (btn.getAttribute("data-slug") || "hepsi").toLowerCase();
      heroIndex = 0;
      document.querySelectorAll(".filter-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      listeCiz();
      return;
    }

    var kart = e.target.closest("[data-idx]");
    if (kart) {
      var idx = Number(kart.getAttribute("data-idx"));
      if (!Number.isNaN(idx)) haberAc(idx);
    }
  });

  fetch("data/haberler.json?t=" + Date.now())
    .then(function (r) { return r.json(); })
    .then(function (d) {
      haberler = Array.isArray(d.haberler) ? d.haberler : [];
      listeCiz();
    })
    .catch(function (err) {
      console.error("JSON okunamadi:", err);
    });
})();
