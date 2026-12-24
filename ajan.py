import os
import json
import re
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

RSS_SOURCES = [
    {"kategori": "NBA & Basketbol", "slug": "nba", "renk": "#f97316", "url": "https://www.espn.com/espn/rss/nba/news", "fallback_img": "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=80"},
    {"kategori": "NFL", "slug": "nfl", "renk": "#3b82f6", "url": "https://www.espn.com/espn/rss/nfl/news", "fallback_img": "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=1000&q=80"},
    {"kategori": "MLB", "slug": "mlb", "renk": "#0ea5e9", "url": "https://www.espn.com/espn/rss/mlb/news", "fallback_img": "https://images.unsplash.com/photo-1508344928928-7165b67de128?auto=format&fit=crop&w=1000&q=80"},
    {"kategori": "NHL", "slug": "nhl", "renk": "#06b6d4", "url": "https://www.espn.com/espn/rss/nhl/news", "fallback_img": "https://images.unsplash.com/photo-1580748141549-71748dbe0bdc?auto=format&fit=crop&w=1000&q=80"},
    {"kategori": "Futbol", "slug": "futbol", "renk": "#22c55e", "url": "https://www.espn.com/espn/rss/soccer/news", "fallback_img": "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1000&q=80"},
    {"kategori": "F1 & Motor", "slug": "f1", "renk": "#ef4444", "url": "https://www.espn.com/espn/rss/f1/news", "fallback_img": "https://images.unsplash.com/photo-1541447271487-09612b3f49f7?auto=format&fit=crop&w=1000&q=80"},
    {"kategori": "Tenis", "slug": "tenis", "renk": "#eab308", "url": "https://www.espn.com/espn/rss/tennis/news", "fallback_img": "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1000&q=80"},
    {"kategori": "UFC & MMA", "slug": "ufc", "renk": "#a855f7", "url": "https://www.espn.com/espn/rss/mma/news", "fallback_img": "https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&w=1000&q=80"},
]

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
OUTPUT_PATH = "data/haberler.json"

def temizle(text):
    if not text:
        return ""
    return re.sub(r"<[^>]+>", "", text).strip()

def mevcut_haberleri_yukle():
    if not os.path.exists(OUTPUT_PATH):
        return []
    try:
        with open(OUTPUT_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data.get("haberler", [])
    except Exception:
        return []

def rss_cek(source, limit=3):
    haberler = []
    try:
        req = urllib.request.Request(source["url"], headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            xml_data = resp.read()
        root = ET.fromstring(xml_data)
        items = root.findall(".//item")[:limit]
        for item in items:
            baslik = temizle(item.findtext("title", ""))
            ozet = temizle(item.findtext("description", ""))
            link = temizle(item.findtext("link", ""))
            gorsel = source["fallback_img"]
            enclosure = item.find("enclosure")
            if enclosure is not None and enclosure.attrib.get("url"):
                gorsel = enclosure.attrib["url"]
            if baslik:
                haberler.append({
                    "ham_baslik": baslik,
                    "ham_ozet": ozet,
                    "kaynak_link": link,
                    "kategori": source["kategori"],
                    "slug": source["slug"],
                    "renk": source["renk"],
                    "gorsel": gorsel,
                })
    except Exception as e:
        print(f"[UYARI] {source['kategori']} RSS hatasi: {e}")
    return haberler

def gemini_yorumcu_yaz(ham_haber):
    if not GEMINI_API_KEY:
        return {
            "baslik": ham_haber["ham_baslik"],
            "spot": ham_haber["ham_ozet"][:180],
            "yorum": f"{ham_haber['kategori']} cephesinde kritik viraj. Yıldız oyuncuların performansı belirleyici olacak.",
            "etiket": "GÜNÜN ÖZET",
            "okuma_suresi": "2 dk"
        }

    prompt = f"""
Sen deneyimli, enerjik ve tarafsız bir Türk spor yorumcusu ve köşe yazarısın.
Aşağıdaki yabancı spor haberi bilgisini SADECE gerçek olguları referans alarak tamamen ÖZGÜN, telif haklarına %100 uygun, kopya olmayan bir Türkçe spor haberine ve kısa köşe yorumuna dönüştür.

Kategori: {ham_haber['kategori']}
Kaynak Başlık: {ham_haber['ham_baslik']}
Kaynak Özet: {ham_haber['ham_ozet']}

Sadece şu JSON formatında yanıt ver:
{{
  "baslik": "Dikkat çekici, özgün Türkçe başlık",
  "spot": "1-2 cümlelik akıcı ve özgün haber özeti",
  "yorum": "Spor yorumcusu ağzıyla 2-3 cümlelik özgün analiz veya sezon etkisi yorumu",
  "etiket": "SON DAKKA veya ANALZ veya TREND veya ABD ÖZEL",
  "okuma_suresi": "2 dk"
}}
"""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={GEMINI_API_KEY}"
    body = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7, "responseMimeType": "application/json"}
    }).encode("utf-8")

    for deneme in range(2):
        try:
            req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"}, method="POST")
            with urllib.request.urlopen(req, timeout=25) as resp:
                result = json.loads(resp.read().decode("utf-8"))
            text = result["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(text)
        except Exception as e:
            print(f"[UYARI] Gemini deneme {deneme+1} ({ham_haber['kategori']}): {e}")
            time.sleep(2)

    return {
        "baslik": ham_haber["ham_baslik"],
        "spot": ham_haber["ham_ozet"][:180],
        "yorum": f"{ham_haber['kategori']} gündeminde tempo yükseliyor.",
        "etiket": "DÜNYA SPOR",
        "okuma_suresi": "2 dk"
    }

def main():
    onceki_haberler = mevcut_haberleri_yukle()
    onceki_map = {}
    for h in onceki_haberler:
        key = h.get("kaynak_link") or h.get("ham_baslik") or h.get("baslik")
        if key:
            onceki_map[key] = h

    yeni_liste = []
    yeni_uretildi = 0

    for src in RSS_SOURCES:
        limit = 5 if src["slug"] == "nba" else 2
        ham_liste = rss_cek(src, limit=limit)
        for ham in ham_liste:
            key = ham.get("kaynak_link") or ham.get("ham_baslik")
            if key in onceki_map:
                eski = dict(onceki_map[key])
                eski["gorsel"] = ham["gorsel"]
                yeni_liste.append(eski)
                continue

            yazilan = gemini_yorumcu_yaz(ham)
            yeni_uretildi += 1
            yeni_liste.append({
                "id": len(yeni_liste) + 1,
                "kategori": ham["kategori"],
                "slug": ham["slug"],
                "renk": ham["renk"],
                "ham_baslik": ham["ham_baslik"],
                "baslik": yazilan.get("baslik", ham["ham_baslik"]),
                "spot": yazilan.get("spot", ham["ham_ozet"]),
                "yorum": yazilan.get("yorum", ""),
                "etiket": yazilan.get("etiket", "HABER"),
                "okuma_suresi": yazilan.get("okuma_suresi", "2 dk"),
                "gorsel": ham["gorsel"],
                "kaynak_link": ham["kaynak_link"],
                "tarih": datetime.now(timezone.utc).strftime("%d.%m.%Y %H:%M UTC")
            })
            time.sleep(1.2)

    for idx, item in enumerate(yeni_liste, start=1):
        item["id"] = idx

    cikti = {
        "guncelleme": datetime.now(timezone.utc).strftime("%d.%m.%Y %H:%M UTC"),
        "yeni_haber_sayisi": yeni_uretildi,
        "haberler": yeni_liste
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(cikti, f, ensure_ascii=False, indent=2)
    print(f"[TAMAM] Toplam {len(yeni_liste)} haber hazır ({yeni_uretildi} yeni özgün yorum).")

if __name__ == "__main__":
    main()
