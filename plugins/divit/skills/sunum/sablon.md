# Sunum şablonunu kaydetmek

`sunum` skill'inden Read ile gelinir. Kabuk kuralı kurallardaki gibi.

**Neden bu adımlar:** pandoc şablondaki slayt düzenlerini yalnız İngilizce
adıyla arar (Title Slide, Title and Content, Section Header, Two Content,
Comparison, Content with Caption, Blank). Türkçe PowerPoint'te kaydedilmiş
şablonda adlar Türkçedir ('Başlık Slaytı', 'Başlık ve İçerik', 'Bölüm Üst
Bilgisi', 'İki İçerik', 'Karşılaştırma', 'Resim Yazılı İçerik', 'Boş');
pandoc bulamaz, kendi sade düzenine döner ve kopyada şablonun düzenlerini
siler. `sablon-hazirla.lua` önce eksik adları İngilizceye çevirir (Türkçe
addan, olmazsa düzenin türünden); başka hiçbir şeye dokunmaz.

## Yasaklar

- Kullanıcının şablon dosyasını değiştirme; betik her zaman yeni dosya yazar.
- Betiği atlayıp şablonu doğrudan `--reference-doc` ile kopyalama.
- `.divit/profil/sunum-sablonu.pptx` üzerinde betiği çalıştırıp "düzelttim"
  deme: eski yolla kaydedilmiş kopyada şablonun düzenleri gitmiştir; asıl
  dosya yeniden istenir.

## Adımlar

1. Dosya klasör dışındaysa kurallardaki "Klasör dışındaki dosya" adımı; yolunu al.
   Önceki şablon varsa Glob'la bak; "Eski şablonun yerine bu geçsin mi?" diye sor.
2. Write ile `.divit/gecici/bos-sunum-YYYY-AA-GG.md`, içi tek satır:
   `<!-- şablon kopyası -->` (klasörü de bu açar).
3. Adları düzelt:
   - Mac: `~/.divit/araclar/pandoc lua "${CLAUDE_PLUGIN_ROOT}/skills/sunum/sablon-hazirla.lua" "<şablon yolu>" ".divit/gecici/sablon-ham-YYYY-AA-GG.pptx"`
   - Windows: `& "<pandoc>" lua "${CLAUDE_PLUGIN_ROOT}/skills/sunum/sablon-hazirla.lua" "<şablon yolu>" ".divit/gecici/sablon-ham-YYYY-AA-GG.pptx"`
   Çıktıda üç satır olur: `DEGISEN:`, `EKSIK:`, `ARKA_PLAN:`.
4. Kopyala (slaytları atar, düzenleri taşır):
   - Mac: `~/.divit/araclar/pandoc ".divit/gecici/bos-sunum-YYYY-AA-GG.md" --reference-doc ".divit/gecici/sablon-ham-YYYY-AA-GG.pptx" -o ".divit/profil/sunum-sablonu.pptx"`
   - Windows: `& "<pandoc>" ".divit/gecici/bos-sunum-YYYY-AA-GG.md" --reference-doc ".divit/gecici/sablon-ham-YYYY-AA-GG.pptx" -o ".divit/profil/sunum-sablonu.pptx"`
   Bu komut `Couldn't find layout` uyarısı verirse 5'teki "eksik" cümlesini kullan.
5. Kullanıcıya söyle:
   - `EKSIK: yok` → "Şablonunuzu kaydettim; bundan sonraki sunumlar onunla çıkar."
   - `EKSIK:` dolu → eksikleri Türkçe adıyla say (yukarıdaki eşleşme):
     "Şablonunuzda şu slayt düzenleri yok: … Bu tür slaytlar sade çıkar; geri
     kalanı şablonunuzdan gelir." `.divit/sorunlar.md`'ye not düş.
   - `ARKA_PLAN: slaytlarda …` → aşağıdaki "Arka plan resmi" metni.
   Hazır sunum varsa yeniden üretmeyi öner (yeni adla, `-s2`).

## Arka plan resmi

Resim şablonun kendisinde değil, slaytlara tek tek konmuşsa Divit onu
taşıyamaz (pandoc şablondan yalnız düzeni, renkleri ve yazı tiplerini alır).
Dürüst ve kısa söyle:

"Şablonunuzdaki resim her slayta ayrı ayrı konmuş; ben şablondan yalnız
düzeni, renkleri ve yazı tiplerini alabiliyorum, o resmi alamıyorum.
İsterseniz PowerPoint'te şöyle düzeltebilirsiniz: Görünüm → Asıl Slayt'ı
açın, soldaki en üstteki büyük slayta sağ tıklayıp Arka Planı Biçimlendir'i
seçin; Resim veya doku dolgusu → Ekle ile resmi seçin, Tümüne Uygula deyip
Asıl Görünümü Kapat'a basın ve kaydedin. Dosyayı bana yeniden verirseniz
resim her slayta gelir."

Kullanıcı istemezse şablon yine kaydedilir; sunum resimsiz çıkar.

## Eski şablon

Sunum üretirken pandoc `Couldn't find layout` uyarısı verirse ya da şablon bu
düzeltmeden önce kaydedildiyse ve sunum sade çıkıyorsa: "Şablonunuzu bir kez
daha verir misiniz? Önceki kayıtta düzenleri tam alamamıştım." Gelince
yukarıdaki adımlar (eski şablonun yerine geçmesi için ayrıca sorma).
