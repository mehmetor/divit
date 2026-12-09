---
name: sunum
description: Bir metinden, bölümden ya da notlardan PowerPoint sunumu (.pptx) hazırlar; kurumun ya da kendi sunum şablonunu bir kez verince hep onu kullanır; gelen bir sunumu okuyup özetler. Kullanıcı "sunum hazırla", "slayt yap", "PowerPoint'e çevir", "bu bölümden sunum", "konuşmam için slayt", "şablonum bu", "bu sunumu oku" dediğinde kullan.
---

# Sunum — PowerPoint dosyası

**Önce:** `divit:kurallar` bu oturumda yüklenmediyse şimdi Skill aracıyla yükle; her komut oradaki kabuk kuralına ve araç yollarına uyar (`cat`, zincir, `cd` yok).

Tür satırını `.divit/profil/kimlik.md`'den Read ile oku; hitap ve kelimeler rol
dosyasına göre (yazara akademik kelime yok). Sunum pandoc ile yapılır; ek
program kurulmaz. **Akademisyen** yeni bir sunum isterse önce
`divit-akademik:akademik-sunum`'u yükle. Oradan buraya gönderildiysen (şablon ya da
motor yok; plan onaylı) geri gönderme: planı 3. adımdaki metne çevir, 4. adımla üret.

## Yasaklar

1. **Yerleşik PowerPoint becerisini (pptx) ve elle Python/Node kodunu
   kullanma**, bir şey kurma. Bu skill ya da `akademik-sunum` yeter. Slaytın görüntüsüne bakmak için PowerPoint'i açıp PDF'e çeviren betik de yazma (kurallar: açık program; hocanın kaydedilmemiş sunumu kapanır). Taşmayı 2. adımdaki sınırla önle; sığmayacak slaytı ikiye böl.
2. **İçerik uydurma.** Slayttaki her madde, sayı ve alıntı kullanıcının metninden
   ya da söylediğinden gelir; kaynaktaki sayıyı aynen al. `[DOĞRULA]` yalnız kaynakta olmayan bilgi için; kaynaklar kurallardaki gibi.
   **`[DOĞRULA]` ve benzeri işaretler (`[KAYNAK?]`, `[?]`) slayta yazılmaz**:
   salonda görünür. İşaret o slaytın `::: notes` bloğuna gider (aşağıda).
3. **Tasarım vaadi verme.** "Sade bir sunum; renk ve yerleşimi kendi şablonunuz
   verir." Görsel, grafik, animasyon üretme. Hazır şekil varsa (ör. `sekil`
   skill'inin `.svg`'si) `![Başlık](yol)` ile konur; grafik isterse `sekil`.
4. Kullanıcının `.pptx` dosyasını yerinde değiştirme; her sonuç `cikti/` altında yeni dosya.
5. `gelen/`, `asil/`, `malzeme/` içine yazma. Başkasını değerlendirmek için gelen
   dosyayı (hakemlik, jüri) okuma.
6. Fotoğraf ya da görsel arayıp indirirken hocanın adını, e-postasını, kurumunu web isteğine (adres, başlık,
   User-Agent) koyma; kurallardaki kişisel bilgi kuralı.

## Adlar ve yer

- Sunum metni: `cikti/<ad>-sunum-YYYY-AA-GG.md`; PowerPoint: aynı adla `.pptx`.
  `<ad>` kısa, küçük harf, Türkçe karaktersiz, tireli. Önce Glob'la bak (boş sonuç "yok" demektir; başka komutla bakma, klasörü Write kendisi açar); aynı gün
  varsa `-s2`, `-s3`. Üstüne yazma.
- Şablon: `.divit/profil/sunum-sablonu.pptx` (tek dosya, tarihsiz).
- Ara dosya yalnız `.divit/gecici/`.

## Akış

1. **Kaynak.** Metin sohbette, bir dosyada ya da Word'de. Word/PDF'i kurallardaki
   çeviriyle oku. Konu belirsizse tek soru: "Hangi metinden, kaç dakikalık konuşma?"
2. **İskelet.** Önce ekranda liste olarak göster, dosya yazmadan:
   ```
   1. <Slayt başlığı> — <en çok 5 kısa madde>
   2. ...
   ```
   Kural: slayt başına en çok 5 madde, madde tek satır; 10 dakikaya ~6-8 slayt.
   "Böyle olsun mu, değiştirmek istediğiniz var mı?" Onay gelmeden yazma.
3. **Metin.** Onaydan sonra Write ile `cikti/<ad>-sunum-YYYY-AA-GG.md`:
   ```
   ---
   title: "<Sunum başlığı>"
   subtitle: "<alt başlık, varsa> · <gün ay yıl>"
   author: "<ad, profilden; yoksa boş bırak>"
   lang: tr
   ---

   # <Slayt başlığı>

   - Madde
   - Madde

   ::: notes
   [DOĞRULA] <neyin doğrulanacağı, hangi madde>
   Konuşmacı notu (yalnız kullanıcı "notları da yaz" derse).
   :::
   ```
   `date:` satırı yazma (bazı şablonlarda PowerPoint onarım ister); tarih
   alt başlığa gider. Her `#` başlığı bir slayttır; **her slaytın başlığı olur**, başlıksız slayt
   yazma. Tablo markdown tablosu olarak girer (gerçek PowerPoint tablosu olur).
   İki sütun gerekirse:
   `:::::: columns` / `::: column` … `:::` / `::: column` … `:::` / `::::::`.
   Başlıktaki çift tırnağı `\"` yaz. İşaretli bir bilgi varsa `::: notes`
   bloğu kullanıcı istemese de yazılır, içinde yalnız işaret satırı olur.
   **Görsel kuralları** (pandoc'ta denendi; uyulmazsa görsel kaybolur):
   - Görsel kendi paragrafındadır: `![Başlık](yol)` önünde ve arkasında boş
     satır. Madde içindeki görsel hiç çıkmaz; aynı satırdaki ikinci görsel
     başlıksız yeni bir slayta düşer.
   - Slayt başına en çok bir görsel. Aynı slayta ya da aynı sütuna konan
     ikinci görsel birincinin tam üstüne biner.
   - İki görsel gerekiyorsa iki sütun, her sütunda tek görsel (isterse önünde
     bir satır yazı). Daha çoksa her biri ya da her ikisi ayrı slayt.
   - Yazı ve görsel aynı slaytta: önce yazı (en çok 3 kısa madde), sonra
     görsel. Görsel önce gelirse yazı üstüne biner.
4. **PowerPoint.** Şablon var mı, Glob ile `.divit/profil/sunum-sablonu.pptx`'e bak.
   pandoc önce `.divit/gecici/`'ye ham dosya yazar:
   - Mac, şablonlu: `~/.divit/araclar/pandoc "cikti/<ad>-sunum-<tarih>.md" --reference-doc ".divit/profil/sunum-sablonu.pptx" -o ".divit/gecici/<ad>-sunum-<tarih>-ham.pptx"`
   - Windows, şablonlu: `& "<pandoc>" "cikti/<ad>-sunum-<tarih>.md" --reference-doc ".divit/profil/sunum-sablonu.pptx" -o ".divit/gecici/<ad>-sunum-<tarih>-ham.pptx"`
   - Şablon yoksa `--reference-doc …` kısmını çıkar.
   Şekil varsa görseli metinde yalnız dosya adıyla yaz (`![Başlık](grafik.svg)`),
   klasörünü komuta `--resource-path "<şeklin klasörü>"` ile ver.
   **Sonra her zaman düzelt** (pandoc'un şekil numaralarını ve görsel
   yollarını PowerPoint'in istediği hâle getirir; atlanırsa dosya düzenlerken
   kapanabilir). Çıktı `cikti/`'deki asıl dosyadır:
   - Mac: `~/.divit/araclar/pandoc lua "${CLAUDE_PLUGIN_ROOT}/skills/sunum/sunum-duzelt.lua" ".divit/gecici/<ad>-sunum-<tarih>-ham.pptx" "cikti/<ad>-sunum-<tarih>.pptx"`
   - Windows: `& "<pandoc>" lua "${CLAUDE_PLUGIN_ROOT}/skills/sunum/sunum-duzelt.lua" ".divit/gecici/<ad>-sunum-<tarih>-ham.pptx" "cikti/<ad>-sunum-<tarih>.pptx"`
   Çıktıda `SLAYT:` ve `ATLANAN:` satırı olur. `ATLANAN:` doluysa ya da komut
   hata verirse `.divit/sorunlar.md`'ye not düş; ham dosyayı `cikti/`'ye taşıma.
5. **Aç:** Mac `open "cikti/<ad>-sunum-<tarih>.pptx"`, Windows `Invoke-Item "cikti/<ad>-sunum-<tarih>.pptx"`.

## Şablon — bir kez verilir

Kullanıcı "şablonum bu", "kurumun şablonu" deyip bir `.pptx` verirse (`.potx` ise "PowerPoint'te açıp .pptx olarak kaydeder misiniz?"),
ya da ilk sunumdan sonra "kendi şablonum var" derse:

`${CLAUDE_PLUGIN_ROOT}/skills/sunum/sablon.md` dosyasını Read ile oku ve oradaki
adımlarla kaydet. Şablonu `--reference-doc` ile doğrudan kopyalama: Türkçe
PowerPoint'te kaydedilmiş şablonun düzenleri kaybolur.

Sunum üretirken pandoc `Couldn't find layout` uyarısı verirse ya da şablonla
sunum sade çıkarsa (başlıklar yerinde değil): `sablon.md`'deki "Eski şablon"
bölümü.

## Gelen sunumu okumak

Kullanıcı bir `.pptx` verip "oku", "özetle", "bundan metin çıkar" derse:
- Mac: `~/.divit/araclar/pandoc "<dosya>.pptx" -t gfm -o ".divit/gecici/<ad>-YYYY-AA-GG.md"`
- Windows: `& "<pandoc>" "<dosya>.pptx" -t gfm -o ".divit/gecici/<ad>-YYYY-AA-GG.md"`

Sonra Read ile oku. Resimlerdeki yazı gelmez; gerekirse söyle. Eski `.ppt`
önce `kurallar` → `eski-dosya.md` ile `.pptx` kopyasına çevrilir (onay orada).

## Değişiklik

"Şu slaytı çıkar", "maddeyi değiştir": sunum metnini kurallardaki önceki sürüm
kuralıyla Edit et, PowerPoint'i aynı gün için `-s2` adıyla 4. adımdaki iki komutla yeniden üret. Kullanıcı
PowerPoint'te kendisi düzeltme yaptıysa onun dosyasının üstüne yazma.

## Kapanış

Kullanıcıya iki dosyanın tam yolu, her biri kendi satırında, ters tırnakta: önce
`.pptx`, sonra sunum metni `.md` ("değişiklik isterseniz buradan yeniden üretirim").
Tek cümle: "Divit PowerPoint dosyası yapar ama süslemez; renk ve düzen şablonunuzdan gelir."
Bir kez: "Sunumu OneDrive dışındaki bir klasörde tutun ve çalışırken sık sık kaydedin."
Şablon yoksa bir kez: "Kurumunuzun ya da kendi şablonunuz varsa verin, sonrakiler onunla çıksın."
Notlarda işaret varsa liste: "Şu slaytlarda doğrulanması gereken bilgi var
(konuşmacı notunda yazıyor): <slayt başlığı> — <ne>". Sunumdan önce bakmasını iste.

Günlüğe: `YYYY-AA-GG SS:DD · sunum · <dosya> · <kaç slayt, şablonlu/şablonsuz>`.
