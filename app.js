(function () {
  var haberler = [], aktifSlug = "hepsi";
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (m) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[m]; }); };

  function kart(h, i) {
    return '<a class="news-card" href="haber.html?i=' + i + '" style="display:block;text-decoration:none;color:inherit;cursor:pointer;"><div class="card-img" style="background-image:url(\'' + esc(h.gorsel) + '\')"><span class="pill" style="background:' + esc(h.renk || "#334155") + '">' + esc(h.kategori) + '</span><span class="badge-tag">' + esc(h.etiket || "") + '</span></div><div class="card-body"><h3>' + esc(h.baslik) + '</h3><p class="spot">' + esc(h.spot) + '</p><div class="comment-box"><strong>Yorumcu:</strong> ' + esc(h.yorum) + '</div><div class="card-footer"><span>' + esc(h.okuma_suresi || "2 dk") + '</span><span>' + esc(h.tarih || "") + '</span></div></div></a>';
  }

  function ciz() {
    var rows = haberler.map(function (h, i) { return { h: h, i: i }; });
    var list = aktifSlug === "hepsi" ? rows : rows.filter(function (x) { return String(x.h.slug || "").toLowerCase() === aktifSlug; });
    var hero = document.getElementById("hero-box") || document.querySelector(".hero-box");
    if (hero && list.length) {
      var x = list[0];
      hero.innerHTML = '<a class="hero-card" href="haber.html?i=' + x.i + '" style="display:block;text-decoration:none;color:inherit;cursor:pointer;background-image:linear-gradient(to top,rgba(2,6,23,.95) 15%,rgba(2,6,23,.25) 75%),url(\'' + esc(x.h.gorsel) + '\')"><div class="hero-content"><span class="pill" style="background:' + esc(x.h.renk || "#f97316") + '">' + esc(x.h.kategori) + '</span><h1>' + esc(x.h.baslik) + '</h1><p>' + esc(x.h.spot) + '</p><div class="hero-comment">Yorumcu Notu: ' + esc(x.h.yorum) + '</div></div></a>';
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
    var sekme = e.target.closest(".filter-btn");
    if (!sekme) return;
    aktifSlug = (sekme.getAttribute("data-slug") || "hepsi").toLowerCase();
    document.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.toggle("active", b === sekme); });
    ciz();
  });

  fetch("data/haberler.json?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
    haberler = Array.isArray(d.haberler) ? d.haberler : [];
    ciz();
  });
})();
