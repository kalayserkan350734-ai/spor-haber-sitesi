import json, os
from datetime import datetime
import feedparser
from google import genai

DATA_FILE = "data/haberler.json"
RSS_KAYNAKLARI = [
    "https://www.ntvspor.net/rss/kategori/futbol",
    "https://www.fotomac.com.tr/rss/anasayfa.xml"
]

def mevcut_haberleri_yukle():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return []

def haber_ozgunlestir(client, baslik, ozet):
    prompt = (
        "Spor haberini ozgun Turkce ile yeniden yaz. "
        "Sadece JSON don: {\"baslik\":\"...\",\"ozet\":\"...\",\"kategori\":\"Super Lig|Avrupa Ligleri|Alt Ligler|Transfer|Spor Magazin\"}. "
        f"Baslik: {baslik} Ozet: {ozet}"
    )
    yanit = client.models.generate_content(model="gemini-2.5-flash", contents=prompt)
    temiz = yanit.text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    return json.loads(temiz)

def main():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        print("HATA: GEMINI_API_KEY bulunamadi.")
        return
    client = genai.Client(api_key=api_key)
    haberler = mevcut_haberleri_yukle()
    mevcut_idler = {h.get("id") for h in haberler}
    yeni_eklenen = 0
    for url in RSS_KAYNAKLARI:
        akis = feedparser.parse(url)
        for giris in akis.entries[:3]:
            haber_id = giris.get("id") or giris.get("link")
            if not haber_id or haber_id in mevcut_idler:
                continue
            try:
                yeni = haber_ozgunlestir(client, giris.title, giris.get("summary", ""))
                haberler.insert(0, {
                    "id": haber_id,
                    "baslik": yeni["baslik"],
                    "ozet": yeni["ozet"],
                    "kategori": yeni["kategori"],
                    "tarih": datetime.now().strftime("%Y-%m-%d %H:%M"),
                    "kaynak": "SporNabiz AI"
                })
                mevcut_idler.add(haber_id)
                yeni_eklenen += 1
            except Exception as e:
                print(f"Hata: {e}")
    haberler = haberler[:60]
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(haberler, f, ensure_ascii=False, indent=2)
    print(f"Tamamlandi. Yeni haber: {yeni_eklenen}")

if __name__ == "__main__":
    main()
