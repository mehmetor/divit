---
name: akademik-sunum
description: Akademik sunum hazırlar — kongre bildirisi, seminer, tez savunması, proje sunumu, davetli konuşma, ders sunumu. Her slayt başlığı bulguyu söyleyen bir cümledir; grafik, tablo, araştırma sorusu kutusu ve kaynakça hazır düzenle gelir, yazı taşmaz. Hoca "sunum hazırla", "slayt yap", "kongre sunumu", "seminer sunumu", "savunma sunumu", "makalemden sunum", "bildiriden slayt", "sunumu değiştir" dediğinde kullan.
---

# Akademik sunum

**Önce:** `divit:kurallar` bu oturumda yüklenmediyse şimdi Skill aracıyla yükle;
her komut oradaki kabuk kuralına uyar (`cat`, zincir, `cd` yok).

Tasarım ilkeleri Gabberflast/academic-pptx-skill'den (MIT) uyarlandı.
Slaytı Divit'in **çizicisi** yapar: sen yalnız içerik dosyası (JSON) yazarsın,
yerleşim ve renk çizicide sabittir. Bu yüzden yazı taşmaz, dosya bozulmaz.

## Yasaklar

1. **Slayt kodu yazma.** Yerleşik PowerPoint becerisi (pptx), Python, elle
   Node kodu yok. Sunum motoruna yalnız aşağıdaki çizici komutu verilir.
2. **İçerik uydurma.** Her başlık, madde, sayı ve kaynak hocanın metninden ya
   da söylediğinden gelir; sayıyı aynen al. Kaynakta olmayan bilgi slayta
   yazılmaz; `[DOĞRULA] <ne>` o slaytın `notlar` alanına gider.
   Künye yalnız hocanın kaynakçasından (`kaynaklar.bib`, metnin kaynakçası).
3. Hocanın `.pptx` dosyasının üstüne yazma, açık dosyayı değiştirme: her
   sonuç `cikti/` altında **yeni adla** yazılır.
4. `gelen/`, `hakemlik/`, `gizli/` içindeki dosyadan sunum yapma; başkasının
   değerlendirilecek işidir.
5. Hocaya teknik kelime yok: "JSON", "çizici", "node", "kod" deme.
   "Sunum dosyası", "slayt planı" yeter.

## Yol seçimi

- Klasördeki `CLAUDE.md`'nin "Araçlar" bölümünde **Sunum motoru** satırı
  yoksa ya da `yok` diyorsa: aşağıdaki 1-3. adımları yap, sonra `divit:sunum`
  skill'ini yükle ve sunumu onunla üret (planı onun metin biçimine çevir).
  Bir kez söyle: "Daha düzenli akademik sunum için kurulumun bir kez daha
  çalışması gerekiyor; isterseniz `güncelle` deyin."
- Hoca kendi ya da kurumun **PowerPoint şablonunu** isterse (ya da
  `.divit/profil/sunum-sablonu.pptx` varsa ve tek soruya "şablonumla" derse)
  aynı yol: 1-3. adımlar burada, üretim `divit:sunum` ile. Şablon dosyası
  burada kullanılamaz; kurum renkleri ve logosu kullanılabilir (`bicim.md`).
- Aksi hâlde aşağıdaki akış.

## Akış

1. **Bilgiler.** Eksik olanları **tek mesajda** sor, bileni sorma:
   içerik (metin, makale, bildiri, tez bölümü; Word/PDF kurallardaki gibi
   okunur), nerede ve kime (kongre, seminer, savunma, ders; uzman mı öğrenci
   mi), kaç dakika, dil (Türkçe/İngilizce), kurum renkleri ya da logo var mı.
   Görsel ya da şekil varsa klasördeki yerini öğren.
2. **Kurallar.** `${CLAUDE_PLUGIN_ROOT}/skills/akademik-sunum/icerik.md`
   dosyasını Read ile oku ve uygula (başlık cümlesi, sıra, süre, kaynak).
3. **Plan.** Dosya yazmadan ekranda göster:
   ```
   1. [başlık slaytı] <sunum başlığı>
   2. [madde] <başlık cümlesi> — <içinde ne var, kısa>
   3. [grafik] <başlık cümlesi> — <hangi rakamlar, hangisi vurgulu>
   ...
   Yalnız başlıklar okununca:
   <başlık cümleleri alt alta>
   ```
   Doğrulanacak bilgi varsa altında say. "Böyle olsun mu, değiştirmek
   istediğiniz var mı?" **Onay gelmeden yazma.**
4. **Sunum dosyası.** `${CLAUDE_PLUGIN_ROOT}/skills/akademik-sunum/bicim.md`
   dosyasını Read ile oku. Planı Write ile
   `.divit/sunum/<ad>-sunum-YYYY-AA-GG.json` olarak yaz. `<ad>` kısa, küçük
   harf, Türkçe karaktersiz, tireli. Önce Glob ile bak; aynı gün varsa `-s2`.
5. **Çiz.** Çıktı adını Glob ile denetle (`cikti/<ad>-sunum-YYYY-AA-GG.pptx`,
   varsa `-s2`, `-s3`):
   - Mac: `~/.divit/araclar/node "${CLAUDE_PLUGIN_ROOT}/scripts/akademik-sunum.js" ".divit/sunum/<ad>-sunum-<tarih>.json" "cikti/<ad>-sunum-<tarih>.pptx"`
   - Windows: `& "<node>" "${CLAUDE_PLUGIN_ROOT}/scripts/akademik-sunum.js" ".divit/sunum/<ad>-sunum-<tarih>.json" "cikti/<ad>-sunum-<tarih>.pptx"`
     (`<node>`: `CLAUDE.md` "Araçlar"daki Sunum motoru yolu.)

   Çıktıyı oku:
   - `TAŞAN:` varsa dosya **yazılmamıştır**. Sunum dosyasını Edit ile düzelt
     (başlığı kısalt, maddeyi sadeleştir ya da slaytı ikiye böl; anlamı
     değiştirme) ve yeniden çalıştır. Hocaya sorma; yalnız anlam değişecekse sor.
   - `UYARI:` satırlarını değerlendir; düzeltebileceğini düzelt, kalanı
     kapanışta sade dille söyle.
   - `HATA: bu adla dosya var` → `-s2` ile yeniden.
   - Üç denemede olmazsa `.divit/sorunlar.md`'ye not düş, hocaya tek cümle:
     "Sunumu bu kez çıkaramadım; planı metin olarak verebilirim."
6. **Aç:** Mac `open "cikti/<ad>-sunum-<tarih>.pptx"`, Windows `Invoke-Item "cikti/<ad>-sunum-<tarih>.pptx"`.

## Değişiklik

"Şu slaytı çıkar", "başlığı değiştir": sunum dosyasının (`.divit/sunum/…json`)
önceki sürümünü kurallardaki gibi al, Edit et, 5. adımla **yeni adla** (`-s2`)
yeniden çiz. Hoca PowerPoint'te elle düzeltme yaptıysa önce söyle:
"PowerPoint'te yaptığınız düzeltmeler yeni dosyaya geçmez. Küçük bir şeyse
PowerPoint'te değiştirmeniz daha kolay; yine de yeniden hazırlayayım mı?"
Onay gelirse elle yaptığı düzeltmeyi sor ve sunum dosyasına da işle.

Hoca kendi `.pptx`'ini verip "bunu düzelt" derse: dosyayı değiştirme;
`divit:sunum`'daki "Gelen sunumu okumak" adımıyla metnini oku, bu akışla
yeni sunum olarak hazırla.

## Kapanış

- `.pptx`'in tam yolu, ters tırnakta, kendi satırında.
- Bir kez: "Dosyayı açıkken değiştirmem; her değişiklik yeni adla gelir.
  Sunumu OneDrive dışındaki bir klasörde tutun."
- Notlarda `[DOĞRULA]` varsa liste: "<slayt no> · <başlık> — <ne>"; sunumdan
  önce bakmasını iste.
- Kalan uyarıları sade dille (ör. "6. slaytta yazı biraz kalabalık").
- Eski PowerPoint'te (2016 ve öncesi) şekil görünmezse: "Şeklin PNG hâlini
  verirseniz onunla yeniden hazırlarım."

Günlüğe: `YYYY-AA-GG SS:DD · akademik-sunum · <dosya> · <kaç slayt>`.
