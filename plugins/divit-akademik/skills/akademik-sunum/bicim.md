# Akademik sunum — sunum dosyasının biçimi

Sunum dosyası UTF-8 bir JSON'dur. Başlık slaytı üstteki alanlardan kendiliğinden
yapılır; `slaytlar` ondan sonraki slaytlardır. Çizicinin slayt numaraları
başlık slaytı 1 sayılarak verilir (`Slayt 2` = listedeki ilk slayt).

```json
{
  "baslik": "Sunum başlığı (en çok üç satır)",
  "altbaslik": "İsteğe bağlı",
  "yazarlar": "Prof. Dr. Ad Soyad · Arş. Gör. Ad Soyad",
  "kurum": "Üniversite, Fakülte, Bölüm",
  "etkinlik": "Kongre ya da seminer adı",
  "tarih": "12 Eylül 2026",
  "dil": "tr",
  "logo": "sekiller/logo.png",
  "renkler": { "ana": "1F4E79", "vurgu": "2E75B6" },
  "yazitipi": "Calibri",
  "slaytlar": [ ... ]
}
```

`dil`: `tr` (varsayılan) ya da `en`; İngilizce sunumda "References" başlığı ve İngilizce
yazım denetimi gelir. `logo`, `renkler`, `yazitipi` isteğe bağlı; yalnız hoca kurum rengini ya da
logosunu verirse yaz. Renk altı haneli onaltılık kod. Yazı tipi varsayılanı
Calibri; başkası seçilirse çizici yazıyı daha geniş sayar.

## Her slaytta ortak alanlar

- `tur` — aşağıdaki türlerden biri (zorunlu).
- `baslik` — başlık cümlesi, en çok iki satır (zorunlu; `kaynakca`'da
  verilmezse "Kaynaklar").
- `kaynak` — slaytın altındaki kısa kaynak satırı (isteğe bağlı).
- `notlar` — konuşmacı notu; `[DOĞRULA] …` işaretleri buraya (isteğe bağlı).
- `ek` — `true` ise ek slayttır (Sonuç'tan sonra gelebilir).

Metinde `*eğik*` yazım eğik çıkar (bilimsel adlar): yıldız önünde boşluk, arkasında
harf olmalı. `+0,7*`, `p < 0,01**` gibi anlamlılık yıldızları olduğu gibi kalır.
Başka biçim işareti yok.

## Türler

| `tur` | Ne zaman | Alanlar |
|---|---|---|
| `madde` | Arka plan, yöntem, tartışma | `maddeler` (en çok 5) |
| `soru` | Araştırma sorusu / hipotez | `soru` (kutuda), `maddeler` (ek hipotez, en çok 3) |
| `bolum` | 15+ slaytta bölüm ayracı | yalnız `baslik` (kısa ad olabilir) |
| `grafik` | Sayısal bulgu | `grafik`, `maddeler` (yanda, en çok 3) |
| `tablo` | Az satırlı sonuç tablosu | `tablo`, `maddeler` (yanda, en çok 3) |
| `gorsel` | Şekil, fotoğraf, şema | `gorsel`, `maddeler` (yanda, en çok 3) |
| `iki-sutun` | Karşılaştırma | `sol`, `sag`: `{ "baslik": "…", "maddeler": [en çok 4] }` |
| `sonuc` | Son ana slayt | `maddeler` (2-4), `iletisim` (e-posta · adres) |
| `kaynakca` | Kaynaklar | `kaynaklar`: tam künyeler; uzunsa kendiliğinden bölünür |

Yanında madde olmayan `grafik`, `tablo`, `gorsel` slaytın tam genişliğini kullanır.

### grafik

```json
"grafik": {
  "tip": "sutun",
  "kategoriler": ["İğdır", "Şanlıurfa", "Çorum"],
  "seriler": [ { "ad": "Verim artışı", "degerler": [4.2, 6.1, 23.4] } ],
  "vurgu": 3,
  "birim": "Verim artışı (%)",
  "ondalik": 1,
  "not_kutusu": "Çorum: +%23,4"
}
```

- `tip`: `sutun`, `yatay` (yatay çubuk), `cizgi`, `pasta`.
- `degerler` sayıdır, ondalık **noktayla** yazılır (PowerPoint hocanın
  bilgisayarında virgülle gösterir). Her seride kategori kadar değer.
- `vurgu`: tek seride öne çıkan kategorinin sırası, **1'den** sayılır;
  diğerleri gri olur. `pasta`'da da geçer.
- `birim`: değer ekseninin adı. `ondalik`: gösterilecek ondalık hane.
- `not_kutusu`: grafiğin üstünde tek satırlık sarı not; anahtar bulgu.
- Grafik PowerPoint'te düzenlenebilir gerçek grafiktir.

### tablo

```json
"tablo": {
  "basliklar": ["Lokasyon", "Organik (%)", "Kimyasal (%)"],
  "satirlar": [ ["İğdır", "5,8", "5,1"], ["Çorum", "5,4", "4,7"] ],
  "vurgu_satir": 2
}
```

Hücreler metindir; sayıyı hocanın yazdığı gibi virgülle yaz, anlamlılık
yıldızı (`*`) olduğu gibi kalır. `vurgu_satir` 1'den sayılır. 8 satırı aşma.

### gorsel

`"gorsel": "sekiller/sekil-1.png"` — çalışma klasörüne göre yol (ya da sunum
dosyasına göre). PNG, JPG ya da `divit:sekil`'in SVG'si. Görsel oranı
bozulmadan kutuya sığdırılır.

## Çizicinin söyledikleri

- `TAŞAN: Slayt 5 · başlık çok uzun …` — dosya yazılmadı; o slaytı kısalt ya da böl.
- `TAŞAN: … 6 madde var, en çok 5` — maddeleri birleştir ya da böl.
- `TAŞAN: … görsel bulunamadı` — yolu Glob ile bul, düzelt.
- `UYARI: … kelime` — kalabalık; sadeleştirmeyi dene.
- `UYARI: Sunum · Sonuç slaytı yok` — yapıyı düzelt.
- `HATA: bu adla dosya var` — çıktıya `-s2` ver.
- `SLAYT: 11` ve `YAZILDI: …` — dosya hazır.
