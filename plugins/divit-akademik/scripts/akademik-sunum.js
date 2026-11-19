// Divit · akademik sunum çizici
// Kullanım: node akademik-sunum.js <sunum.json> <cikti/ad.pptx>
//
// Claude slayt kodu yazmaz; içerik bir JSON dosyasıdır, yerleşim burada
// sabittir. Böylece yazı taşması, üst üste binme ve bozuk dosya en baştan
// önlenir. Tasarım ilkeleri: Gabberflast/academic-pptx-skill (MIT).
// Kütüphane: pptxgenjs + jszip + image-size, tek dosyada (sunum-kutuphane.js).
//
// Çıktı satırları:
//   SLAYT: <sayı>          her şey yolunda, dosya yazıldı
//   YAZILDI: <yol>
//   UYARI: <slayt> · <ne>  dosya yazıldı ama bakılmalı
//   TAŞAN: <slayt> · <ne>  dosya YAZILMADI; içerik kısaltılıp yeniden denenir
//   HATA: <ne>             dosya YAZILMADI
// Çıkış kodu: 0 yazıldı, 3 taşan var, 2 hata.
//
// Güvenlik: çıktı yalnız çalışma klasöründeki cikti/ altına, var olan dosyanın
// üstüne yazılmaz. Görseller çalışma klasörünün içinden okunur; hakemlik/ ve
// gizli/ okunmaz.

'use strict';
const fs = require('fs');
const path = require('path');
const { PptxGenJS, JSZip, imageSize } = require('./sunum-kutuphane.js');

const KOK = process.cwd();
const uyarilar = [];
const tasanlar = [];

function hata(ne) {
  console.log('HATA: ' + ne);
  process.exit(2);
}
function uyar(no, ne) { uyarilar.push(`${no} · ${ne}`); }
function tasti(no, ne) { tasanlar.push(`${no} · ${ne}`); }

// ---------------------------------------------------------------- yollar
function icerdeMi(yol, klasor) {
  const g = path.relative(klasor, yol);
  return g !== '' && !g.startsWith('..') && !path.isAbsolute(g);
}
function yasakMi(yol) {
  const parca = path.relative(KOK, yol).split(path.sep).map(p => p.toLowerCase());
  return parca.includes('hakemlik') || parca.includes('gizli');
}

const [girdiArg, ciktiArg] = process.argv.slice(2);
if (!girdiArg || !ciktiArg) hata('kullanım: node akademik-sunum.js <sunum.json> <cikti/ad.pptx>');

const girdi = path.resolve(KOK, girdiArg);
const cikti = path.resolve(KOK, ciktiArg);
if (!icerdeMi(girdi, KOK) || yasakMi(girdi)) hata('sunum dosyası bu klasörün içinde olmalı: ' + girdiArg);
if (!icerdeMi(cikti, path.join(KOK, 'cikti'))) hata('çıktı yalnız cikti/ klasörüne yazılır: ' + ciktiArg);
if (path.extname(cikti).toLowerCase() !== '.pptx') hata('çıktı .pptx olmalı: ' + ciktiArg);
if (fs.existsSync(cikti)) hata('bu adla dosya var, üstüne yazılmaz; yeni ad verin (-s2, -s3): ' + ciktiArg);

let S;
try {
  S = JSON.parse(fs.readFileSync(girdi, 'utf8').replace(/^﻿/, ''));
} catch (e) {
  hata('sunum dosyası okunamadı (JSON): ' + e.message);
}
if (!S || !Array.isArray(S.slaytlar) || S.slaytlar.length === 0) hata('"slaytlar" listesi yok ya da boş');

// ---------------------------------------------------------------- görünüm
const renk = Object.assign({ ana: '1F4E79', vurgu: '2E75B6' }, S.renkler || {});
for (const k of ['ana', 'vurgu']) renk[k] = String(renk[k]).replace(/^#/, '').toUpperCase();
const R = {
  zemin: 'FFFFFF', ana: renk.ana, vurgu: renk.vurgu, metin: '2D2D2D', soluk: '6B6B6B',
  cizgi: 'CCCCCC', kutu: 'EBF3FA', isaret: 'FFF2CC', acik: 'C9D8EA', gri: 'A6B4C2',
};
const YAZI = S.yazitipi || 'Calibri';
const INGILIZCE = /^en/i.test(String(S.dil || 'tr'));
const DIL = INGILIZCE ? 'en-US' : 'tr-TR';
const SOZ = INGILIZCE ? { kaynaklar: 'References', devam: '(cont.)' } : { kaynaklar: 'Kaynaklar', devam: '(devam)' };

// Yazı genişliği tahmini: ortalama harf genişliği / punto. Türkçe metinde
// ölçülen: Calibri 0,40 (kalın 0,41), Arial 0,44 (kalın 0,48). Tahmin yaklaşık
// %7-10 paylıdır (LibreOffice'te Carlito ile sınandı); bilinmeyen yazı tipi geniş sayılır.
const DAR = /calibri|carlito/i.test(YAZI);
const HARF = DAR ? 0.43 : 0.49;
const KALIN = DAR ? 1.03 : 1.09;

function satirSayisi(metin, punto, genislik, kalin) {
  const harfInc = HARF * (kalin ? KALIN : 1) * punto / 72;
  const sigan = Math.max(1, Math.floor(genislik / harfInc));
  let toplam = 0;
  for (const paragraf of String(metin).split('\n')) {
    let satir = 1, uz = 0;
    for (const kelime of paragraf.split(/\s+/).filter(Boolean)) {
      const l = [...kelime].length;
      if (uz === 0) uz = l;
      else if (uz + 1 + l <= sigan) uz += 1 + l;
      else { satir++; uz = l; }
      while (uz > sigan) { satir++; uz -= sigan; }
    }
    toplam += satir;
  }
  return toplam;
}
const satirYuk = punto => punto * 1.2 / 72;

// Bir kutuya sığan en büyük punto; sığmazsa null.
function sigdir(metinler, genislik, yukseklik, enBuyuk, enKucuk, kalin, araPt) {
  for (let p = enBuyuk; p >= enKucuk; p--) {
    let h = -(araPt || 0) / 72; // son paragrafın ardındaki boşluk sayılmaz
    for (const m of metinler) h += satirSayisi(yalin(m), p, genislik, kalin) * satirYuk(p) + (araPt || 0) / 72;
    if (h <= yukseklik) return p;
  }
  return null;
}
// *eğik* yazım: bilimsel adlar için. Yalnız boşluk (ya da satır başı) ile
// açılan ve metne yapışık iki yıldız eğiktir; "+0,7*", "p < 0,01**" gibi
// anlamlılık yıldızları olduğu gibi kalır. Ölçüde eğik işaretleri sayılmaz.
const EGIK = /(^|[\s(\[«"'“‘])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?=$|[\s.,;:!?)\]»"'”’])/g;
const yalin = m => String(m).replace(EGIK, '$1$2');
function parcala(m, ek) {
  const metin = String(m), sonuc = [];
  let son = 0, e;
  EGIK.lastIndex = 0;
  while ((e = EGIK.exec(metin)) !== null) {
    const bas = e.index + e[1].length;
    if (bas > son) sonuc.push({ text: metin.slice(son, bas), options: { ...(ek || {}) } });
    sonuc.push({ text: e[2], options: { ...(ek || {}), italic: true } });
    son = e.index + e[0].length;
  }
  if (son < metin.length || !sonuc.length) sonuc.push({ text: metin.slice(son), options: { ...(ek || {}) } });
  return sonuc;
}
// Madde imi yalnız ilk parçaya yazılır (pptxgenjs imli her parçayı yeni
// paragraf sayar). Sonraki parçalara yazdığı geçersiz pPr'yi paketDuzelt siler.
function paragraf(m, ilk, son) {
  const p = parcala(m);
  if (ilk) Object.assign(p[0].options, ilk);
  if (son) Object.assign(p[p.length - 1].options, son);
  return p;
}
function kelimeSayisi(liste) {
  return liste.join(' ').split(/\s+/).filter(Boolean).length;
}

// ---------------------------------------------------------------- ölçüler (16:9, inç)
const G = 10, Y = 5.625, K = 0.5;
const BASLIK = { x: K, y: 0.28, w: G - 2 * K, h: 0.95 };
const CIZGI_Y = 1.3;
const GOVDE = { x: K, y: 1.45, w: G - 2 * K, h: 3.5 };
const KAYNAK = { x: K, y: 5.02, w: 8.3, h: 0.42 };
const MADDE_GIRINTI = 0.32;

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9';
pptx.title = S.baslik || '';
pptx.author = S.yazarlar || '';
pptx.company = S.kurum || '';
pptx.theme = { headFontFace: YAZI, bodyFontFace: YAZI, lang: DIL };

let sayfaNo = 0;

function gorselYolu(no, yol) {
  if (!yol) return null;
  const tam = path.resolve(path.dirname(girdi), yol);
  const tam2 = fs.existsSync(tam) ? tam : path.resolve(KOK, yol);
  if (!fs.existsSync(tam2)) { hataSlayt(no, 'görsel bulunamadı: ' + yol); return null; }
  if (!icerdeMi(tam2, KOK) || yasakMi(tam2)) { hataSlayt(no, 'görsel bu klasörün dışında ya da gizli bir klasörde: ' + yol); return null; }
  return tam2;
}
const slaytHatalari = [];
function hataSlayt(no, ne) { slaytHatalari.push(`${no} · ${ne}`); }

// Görseli kutuya oranını bozmadan sığdır, kutunun ortasına koy.
function gorselKoy(sl, no, yol, kutu) {
  const tam = gorselYolu(no, yol);
  if (!tam) return;
  let w = 4, h = 3;
  try {
    const o = imageSize(fs.readFileSync(tam));
    if (o && o.width && o.height) { w = o.width; h = o.height; }
  } catch (e) {
    uyar(no, 'görselin boyutu okunamadı, kutuya gerilerek kondu: ' + yol);
  }
  const olcek = Math.min(kutu.w / w, kutu.h / h);
  const gw = w * olcek, gh = h * olcek;
  sl.addImage({
    path: tam, x: kutu.x + (kutu.w - gw) / 2, y: kutu.y + (kutu.h - gh) / 2, w: gw, h: gh,
    altText: path.basename(yol),
  });
}

function notEkle(sl, s) {
  const notlar = [];
  if (s.notlar) notlar.push(String(s.notlar));
  if (notlar.length) sl.addNotes(notlar.join('\n\n'));
}

function sayfaNumarasi(sl) {
  sl.addText(String(sayfaNo), {
    x: G - K - 0.6, y: 5.12, w: 0.6, h: 0.3, fontFace: YAZI, fontSize: 11, color: R.soluk, align: 'right', lang: DIL,
  });
}

function baslikYaz(sl, no, metin) {
  if (!metin || !String(metin).trim()) { tasti(no, 'slaytın başlığı yok'); return; }
  const p = sigdir([metin], BASLIK.w, BASLIK.h, 28, 22, true);
  if (p === null) { tasti(no, 'başlık çok uzun (en çok iki satır): "' + metin + '"'); return; }
  sl.addText(parcala(metin), {
    ...BASLIK, fontFace: YAZI, fontSize: p, bold: true, color: R.ana, valign: 'bottom', margin: 0, lang: DIL,
  });
  sl.addShape(pptx.shapes.LINE, { x: K, y: CIZGI_Y, w: G - 2 * K, h: 0, line: { color: R.cizgi, width: 0.75 } });
}

function kaynakYaz(sl, no, metin) {
  if (!metin) return;
  const p = sigdir([metin], KAYNAK.w, KAYNAK.h, 12, 10, false);
  if (p === null) { tasti(no, 'kaynak satırı çok uzun; tam künye Kaynaklar slaytına gider'); return; }
  sl.addText(metin, { ...KAYNAK, fontFace: YAZI, fontSize: p, color: R.soluk, valign: 'bottom', margin: 0, lang: DIL });
}

// Madde listesi: kutuya sığan en büyük punto (enKucuk altına inmez).
function maddeYaz(sl, no, maddeler, kutu, enBuyuk, enKucuk, ad) {
  if (!maddeler || !maddeler.length) return;
  const temiz = maddeler.map(m => String(m).trim()).filter(Boolean);
  const p = sigdir(temiz, kutu.w - MADDE_GIRINTI, kutu.h, enBuyuk, enKucuk, false, 10);
  if (p === null) {
    tasti(no, `${ad || 'maddeler'} sığmıyor (${kelimeSayisi(temiz)} kelime); kısaltın ya da iki slayta bölün`);
    return;
  }
  sl.addText(temiz.flatMap(m => paragraf(m, { bullet: { indent: 18 } }, { breakLine: true })), {
    ...kutu, fontFace: YAZI, fontSize: p, color: R.metin, valign: 'top', paraSpaceAfter: 10, margin: 0, lang: DIL,
  });
}

function maddeDenetle(no, s, enCok) {
  const m = s.maddeler || [];
  if (m.length > enCok) tasti(no, `${m.length} madde var, en çok ${enCok}`);
  const ks = kelimeSayisi(m);
  if (ks > 40) uyar(no, `${ks} kelime; dinleyici okurken sizi dinlemez, 40'ın altı önerilir`);
}

// ---------------------------------------------------------------- slayt türleri
function baslikSlayti() {
  const sl = pptx.addSlide();
  sl.background = { color: R.ana };
  const no = 'Başlık slaytı';
  const baslik = S.baslik || '';
  if (!baslik) tasti(no, 'sunumun başlığı ("baslik") yok');
  const p = sigdir([baslik], 8.6, 1.75, 34, 24, true);
  if (p === null) tasti(no, 'sunum başlığı çok uzun (en çok üç satır)');
  else sl.addText(baslik, { x: 0.7, y: 0.9, w: 8.6, h: 1.75, fontFace: YAZI, fontSize: p, bold: true, color: 'FFFFFF', valign: 'bottom', margin: 0, lang: DIL });
  if (S.altbaslik) {
    const pa = sigdir([S.altbaslik], 8.6, 0.6, 20, 14, false);
    if (pa === null) tasti(no, 'alt başlık çok uzun');
    else sl.addText(S.altbaslik, { x: 0.7, y: 2.75, w: 8.6, h: 0.6, fontFace: YAZI, fontSize: pa, color: R.acik, valign: 'top', margin: 0, lang: DIL });
  }
  sl.addShape(pptx.shapes.RECTANGLE, { x: 0.7, y: 3.5, w: 2.0, h: 0.04, fill: { color: R.vurgu }, line: { color: R.vurgu } });
  const kisi = [S.yazarlar, S.kurum].filter(Boolean).join('\n');
  if (kisi) {
    const pk = sigdir(kisi.split('\n'), 6.8, 0.85, 16, 12, false);
    if (pk === null) tasti(no, 'yazar ve kurum satırı çok uzun');
    else sl.addText(kisi, { x: 0.7, y: 3.65, w: 6.8, h: 0.85, fontFace: YAZI, fontSize: pk, color: 'FFFFFF', valign: 'top', margin: 0, lang: DIL });
  }
  const yer = [S.etkinlik, S.tarih].filter(Boolean).join('  ·  ');
  if (yer) {
    const py = sigdir([yer], 6.8, 0.4, 14, 11, false);
    if (py === null) tasti(no, 'etkinlik ve tarih satırı çok uzun');
    else sl.addText(yer, { x: 0.7, y: 4.6, w: 6.8, h: 0.4, fontFace: YAZI, fontSize: py, color: R.acik, valign: 'top', margin: 0, lang: DIL });
  }
  if (S.logo) gorselKoy(sl, no, S.logo, { x: 7.9, y: 4.25, w: 1.6, h: 0.95 });
}

function bolum(sl, no, s) {
  sl.background = { color: R.ana };
  const p = sigdir([s.baslik || ''], 8.6, 1.6, 34, 24, true);
  if (!s.baslik) tasti(no, 'bölüm başlığı yok');
  else if (p === null) tasti(no, 'bölüm başlığı çok uzun');
  else sl.addText(s.baslik, { x: 0.7, y: 1.6, w: 8.6, h: 1.6, fontFace: YAZI, fontSize: p, bold: true, color: 'FFFFFF', valign: 'bottom', margin: 0, lang: DIL });
  sl.addShape(pptx.shapes.RECTANGLE, { x: 0.7, y: 3.35, w: 2.0, h: 0.04, fill: { color: R.vurgu }, line: { color: R.vurgu } });
}

function madde(sl, no, s) {
  baslikYaz(sl, no, s.baslik);
  maddeDenetle(no, s, 5);
  maddeYaz(sl, no, s.maddeler, GOVDE, 22, 20);
  kaynakYaz(sl, no, s.kaynak);
}

function soru(sl, no, s) {
  baslikYaz(sl, no, s.baslik);
  const metin = String(s.soru || '').trim();
  if (!metin) { tasti(no, 'araştırma sorusu ("soru") yok'); return; }
  const altMadde = (s.maddeler || []).length > 0;
  const kutu = { x: 1.2, y: 1.7, w: 7.6, h: altMadde ? 1.5 : 2.4 };
  const p = sigdir([metin], kutu.w - 0.6, kutu.h - 0.3, 26, 18, false);
  if (p === null) { tasti(no, 'soru kutuya sığmıyor; kısaltın'); return; }
  sl.addText(parcala(metin), {
    ...kutu, fontFace: YAZI, fontSize: p, color: R.ana, align: 'center', valign: 'middle',
    shape: pptx.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: R.kutu }, line: { color: R.vurgu, width: 1.5 },
    margin: 12, lang: DIL,
  });
  if (altMadde) {
    maddeDenetle(no, s, 3);
    maddeYaz(sl, no, s.maddeler, { x: 1.2, y: 3.4, w: 7.6, h: 1.5 }, 20, 16);
  }
  kaynakYaz(sl, no, s.kaynak);
}

function yanMetin(sl, no, s, kutu) {
  if ((s.maddeler || []).length > 3) tasti(no, `görselin yanında ${s.maddeler.length} madde var, en çok 3`);
  const ks = kelimeSayisi(s.maddeler || []);
  if (ks > 30) uyar(no, `görselin yanında ${ks} kelime; 30'un altı önerilir`);
  maddeYaz(sl, no, s.maddeler, kutu, 20, 16, 'yandaki maddeler');
}

function gorsel(sl, no, s) {
  baslikYaz(sl, no, s.baslik);
  if (!s.gorsel) { tasti(no, '"gorsel" yok'); return; }
  const yan = (s.maddeler || []).length > 0;
  gorselKoy(sl, no, s.gorsel, yan ? { x: K, y: GOVDE.y, w: 5.6, h: GOVDE.h } : GOVDE);
  if (yan) yanMetin(sl, no, s, { x: 6.4, y: GOVDE.y + 0.1, w: G - K - 6.4, h: GOVDE.h - 0.1 });
  kaynakYaz(sl, no, s.kaynak);
}

const GRAFIK_TUR = { sutun: 'bar', yatay: 'bar', cizgi: 'line', pasta: 'pie' };

function grafik(sl, no, s) {
  baslikYaz(sl, no, s.baslik);
  const g = s.grafik || {};
  const tur = GRAFIK_TUR[g.tip];
  if (!tur) { tasti(no, 'grafik tipi sutun, yatay, cizgi ya da pasta olmalı'); return; }
  const kat = (g.kategoriler || []).map(String);
  const seriler = g.seriler || [];
  if (!kat.length || !seriler.length) { tasti(no, 'grafikte kategori ya da seri yok'); return; }
  for (const sr of seriler) {
    if (!Array.isArray(sr.degerler) || sr.degerler.length !== kat.length) {
      tasti(no, `"${sr.ad || 'seri'}" serisinde ${kat.length} değer olmalı`); return;
    }
    if (sr.degerler.some(d => typeof d !== 'number' || !isFinite(d))) {
      tasti(no, `"${sr.ad || 'seri'}" serisinde sayı olmayan değer var`); return;
    }
  }
  const yan = (s.maddeler || []).length > 0;
  const kutu = yan ? { x: K, y: GOVDE.y, w: 5.8, h: GOVDE.h } : { ...GOVDE };
  const notKutu = g.not_kutusu ? { x: kutu.x + kutu.w - 3.2, y: kutu.y, w: 3.2, h: 0.5 } : null;
  if (notKutu) { kutu.y += 0.6; kutu.h -= 0.6; }
  const veri = seriler.map(sr => ({ name: String(sr.ad || ''), labels: kat, values: sr.degerler }));
  const tekSeri = seriler.length === 1;
  // vurgu ve vurgu_satir 1'den sayılır (3 = üçüncü kategori).
  const vurgu = Number.isInteger(g.vurgu) && g.vurgu >= 1 && g.vurgu <= kat.length ? g.vurgu - 1 : null;
  if (g.vurgu !== undefined && vurgu === null) uyar(no, `vurgu ${g.vurgu} geçersiz; 1 ile ${kat.length} arasında olmalı`);
  const paleti = [R.vurgu, R.ana, '8FAADC', 'BF9000', '7F7F7F', 'A9D18E'];
  let renkler = paleti.slice(0, Math.max(seriler.length, 1));
  if (tur === 'pie') renkler = kat.map((_, i) => vurgu === null ? paleti[i % paleti.length] : (i === vurgu ? R.vurgu : ['B4C7E7', '8FAADC', 'D6DCE4', 'ADB9CA'][i % 4]));
  else if (tekSeri && vurgu !== null) renkler = kat.map((_, i) => (i === vurgu ? R.vurgu : R.gri));
  const sec = {
    ...kutu, fontFace: YAZI, chartColors: renkler,
    catAxisLabelFontFace: YAZI, valAxisLabelFontFace: YAZI, catAxisLabelFontSize: 14, valAxisLabelFontSize: 12,
    catAxisLabelColor: R.metin, valAxisLabelColor: R.soluk,
    valGridLine: { color: 'E5E5E5', size: 0.5 }, catGridLine: { style: 'none' },
    showLegend: !tekSeri || tur === 'pie', legendPos: 'b', legendFontFace: YAZI, legendFontSize: 12,
    showValue: tekSeri && tur !== 'line', dataLabelFontFace: YAZI, dataLabelFontSize: 12, dataLabelColor: R.metin,
  };
  if (tur === 'bar') {
    sec.barDir = g.tip === 'yatay' ? 'bar' : 'col';
    sec.barGapWidthPct = 60;
    if (tekSeri && vurgu !== null) sec.varyColors = true;
  }
  if (tur === 'line') { sec.lineSize = 2.5; sec.lineDataSymbolSize = 7; }
  if (tur === 'pie') { sec.showPercent = true; sec.showValue = false; sec.dataLabelColor = 'FFFFFF'; sec.dataLabelFontSize = 13; }
  if (g.birim && tur !== 'pie') { sec.showValAxisTitle = true; sec.valAxisTitle = String(g.birim); sec.valAxisTitleFontFace = YAZI; sec.valAxisTitleFontSize = 12; sec.valAxisTitleColor = R.soluk; }
  if (g.ondalik !== undefined && tur !== 'pie') { const f = Number(g.ondalik) > 0 ? '#,##0.' + '0'.repeat(Number(g.ondalik)) : '#,##0'; sec.dataLabelFormatCode = f; sec.valAxisLabelFormatCode = f; }
  if (kat.length > 12) uyar(no, `${kat.length} kategori; salonda okunmaz, azaltmayı düşünün`);
  sl.addChart(tur, veri, sec);
  if (notKutu) {
    const p = sigdir([g.not_kutusu], notKutu.w - 0.15, notKutu.h - 0.05, 16, 12, true);
    if (p === null) tasti(no, 'grafikteki not kutusu çok uzun (tek satır)');
    else sl.addText(String(g.not_kutusu), {
      ...notKutu, fontFace: YAZI, fontSize: p, bold: true, color: R.metin,
      fill: { color: R.isaret }, line: { color: 'E0C060', width: 0.75 }, align: 'center', valign: 'middle', margin: 4, lang: DIL,
    });
  }
  if (yan) yanMetin(sl, no, s, { x: 6.6, y: GOVDE.y + 0.1, w: G - K - 6.6, h: GOVDE.h - 0.1 });
  kaynakYaz(sl, no, s.kaynak);
}

function tablo(sl, no, s) {
  baslikYaz(sl, no, s.baslik);
  const t = s.tablo || {};
  const bas = (t.basliklar || []).map(String);
  const satirlar = (t.satirlar || []).map(r => r.map(h => (h === null || h === undefined ? '' : String(h))));
  if (!bas.length || !satirlar.length) { tasti(no, 'tabloda başlık ya da satır yok'); return; }
  if (satirlar.some(r => r.length !== bas.length)) { tasti(no, `her satırda ${bas.length} hücre olmalı`); return; }
  if (satirlar.length > 8) uyar(no, `${satirlar.length} satır; salonda okunmaz, en önemlilerini bırakın`);
  const yan = (s.maddeler || []).length > 0;
  const kutu = yan ? { x: K, y: GOVDE.y, w: 6.0, h: GOVDE.h } : { ...GOVDE };
  // Sütun genişliği: en uzun hücreye göre, en az %10.
  const uz = bas.map((b, i) => Math.max([...b].length, ...satirlar.map(r => [...r[i]].length), 3));
  const top = uz.reduce((a, b) => a + b, 0);
  let gen = uz.map(u => Math.max(u / top, 0.1));
  const gt = gen.reduce((a, b) => a + b, 0);
  gen = gen.map(x => (x / gt) * kutu.w);
  // Sığan en büyük punto.
  let punto = null;
  for (let p = 18; p >= 11; p--) {
    let h = 0;
    for (const r of [bas, ...satirlar]) {
      const satir = Math.max(...r.map((h2, i) => satirSayisi(h2, p, gen[i] - 0.15, r === bas)));
      h += satir * satirYuk(p) + 0.12;
    }
    if (h <= kutu.h) { punto = p; break; }
  }
  if (punto === null) { tasti(no, 'tablo sığmıyor; satır azaltın ya da iki slayta bölün'); return; }
  const vs = Number.isInteger(t.vurgu_satir) && t.vurgu_satir >= 1 && t.vurgu_satir <= satirlar.length ? t.vurgu_satir - 1 : null;
  if (t.vurgu_satir !== undefined && vs === null) uyar(no, `vurgu_satir ${t.vurgu_satir} geçersiz; 1 ile ${satirlar.length} arasında olmalı`);
  const sayiMi = h => /^[-−+]?[\d.,]+\s*[%a-zA-ZçğıöşüÇĞİÖŞÜ*]*$/.test(h.trim());
  const rows = [
    bas.map(b => ({ text: b, options: { bold: true, color: 'FFFFFF', fill: { color: R.ana }, align: 'center' } })),
    ...satirlar.map((r, i) => r.map((h, j) => ({
      text: h,
      options: {
        fill: { color: i === vs ? R.isaret : (i % 2 ? 'F5F7FA' : 'FFFFFF') },
        bold: i === vs, align: j > 0 && sayiMi(h) ? 'center' : 'left',
      },
    }))),
  ];
  sl.addTable(rows, {
    x: kutu.x, y: kutu.y, w: kutu.w, colW: gen, fontFace: YAZI, fontSize: punto, color: R.metin,
    border: { type: 'solid', pt: 0.5, color: 'D0D7E1' }, valign: 'middle', margin: [3, 5, 3, 5], autoPage: false,
  });
  if (yan) yanMetin(sl, no, s, { x: 6.8, y: GOVDE.y + 0.1, w: G - K - 6.8, h: GOVDE.h - 0.1 });
  kaynakYaz(sl, no, s.kaynak);
}

function ikiSutun(sl, no, s) {
  baslikYaz(sl, no, s.baslik);
  const gw = (GOVDE.w - 0.4) / 2;
  [[s.sol, K], [s.sag, K + gw + 0.4]].forEach(([sut, x], i) => {
    const ad = i === 0 ? 'sol sütun' : 'sağ sütun';
    if (!sut || !(sut.maddeler || []).length) { tasti(no, ad + ' boş'); return; }
    if (sut.maddeler.length > 4) tasti(no, `${ad}nda ${sut.maddeler.length} madde var, en çok 4`);
    let y = GOVDE.y;
    if (sut.baslik) {
      const p = sigdir([sut.baslik], gw, 0.45, 20, 16, true);
      if (p === null) tasti(no, ad + ' başlığı çok uzun');
      else sl.addText(String(sut.baslik), { x, y, w: gw, h: 0.45, fontFace: YAZI, fontSize: p, bold: true, color: R.vurgu, valign: 'top', margin: 0, lang: DIL });
      y += 0.55;
    }
    maddeYaz(sl, no, sut.maddeler, { x, y, w: gw, h: GOVDE.y + GOVDE.h - y }, 20, 16, ad + 'daki maddeler');
  });
  const ks = kelimeSayisi([...((s.sol || {}).maddeler || []), ...((s.sag || {}).maddeler || [])]);
  if (ks > 45) uyar(no, `${ks} kelime; 45'in altı önerilir`);
  kaynakYaz(sl, no, s.kaynak);
}

function sonuc(sl, no, s) {
  baslikYaz(sl, no, s.baslik);
  const m = s.maddeler || [];
  if (m.length < 2 || m.length > 4) uyar(no, `sonuç slaytında ${m.length} madde; 2-4 önerilir`);
  if (m.length > 5) tasti(no, `${m.length} madde var, en çok 5`);
  const iletisim = s.iletisim ? String(s.iletisim) : '';
  const sk = { x: K + 0.3, y: GOVDE.y, w: GOVDE.w - 0.3, h: iletisim ? 2.85 : 3.45 };
  const sp = sigdir(m.map(String), sk.w - MADDE_GIRINTI, sk.h, 22, 20, false, 10);
  if (sp !== null && m.length) {
    const yuk = m.reduce((a, x) => a + satirSayisi(yalin(x), sp, sk.w - MADDE_GIRINTI, false) * satirYuk(sp) + 10 / 72, 0);
    sl.addShape(pptx.shapes.RECTANGLE, { x: K, y: GOVDE.y + 0.05, w: 0.07, h: Math.min(yuk, sk.h), fill: { color: R.vurgu }, line: { color: R.vurgu } });
  }
  maddeYaz(sl, no, m, sk, 22, 20);
  if (iletisim) {
    const p = sigdir([iletisim], GOVDE.w, 0.5, 16, 12, false);
    if (p === null) tasti(no, 'iletişim satırı çok uzun');
    else sl.addText(iletisim, { x: K, y: 4.45, w: GOVDE.w, h: 0.5, fontFace: YAZI, fontSize: p, color: R.ana, valign: 'bottom', margin: 0, lang: DIL });
  }
  kaynakYaz(sl, no, s.kaynak);
}

// Kaynakça uzunsa kendiliğinden "(devam)" slaytlarına bölünür.
function kaynakca(s, ilkNo) {
  const liste = (s.kaynaklar || []).map(k => String(k).trim()).filter(Boolean);
  if (!liste.length) { tasti(ilkNo, 'kaynak listesi boş'); return; }
  const P = 13, kutu = { x: K, y: GOVDE.y, w: GOVDE.w, h: GOVDE.h + 0.35 };
  const gruplar = [[]];
  let h = 0;
  for (const k of liste) {
    const kh = satirSayisi(yalin(k), P, kutu.w - 0.3, false) * satirYuk(P) + 6 / 72;
    if (h + kh > kutu.h && gruplar[gruplar.length - 1].length) { gruplar.push([]); h = 0; }
    gruplar[gruplar.length - 1].push(k);
    h += kh;
  }
  const ad = s.baslik || SOZ.kaynaklar;
  gruplar.forEach((grup, i) => {
    const sl = pptx.addSlide();
    sayfaNo++;
    baslikYaz(sl, ilkNo, i === 0 ? ad : ad + ' ' + SOZ.devam);
    sl.addText(grup.flatMap(k => paragraf(k, null, { breakLine: true })), {
      ...kutu, fontFace: YAZI, fontSize: P, color: R.metin, valign: 'top', paraSpaceAfter: 6, margin: 0, lang: DIL,
    });
    sayfaNumarasi(sl);
    if (i === 0) notEkle(sl, s);
  });
}

const TURLER = { bolum, madde, soru, gorsel, grafik, tablo, 'iki-sutun': ikiSutun, sonuc };

// ---------------------------------------------------------------- çiz
baslikSlayti();
S.slaytlar.forEach((s, i) => {
  const no = `Slayt ${i + 2}`;
  const tur = s && s.tur;
  if (tur === 'kaynakca') { kaynakca(s, no); return; }
  const f = TURLER[tur];
  if (!f) { tasti(no, `bilinmeyen tür "${tur}"; olanlar: ${Object.keys(TURLER).join(', ')}, kaynakca`); return; }
  const sl = pptx.addSlide();
  sayfaNo++;
  f(sl, no, s);
  if (tur !== 'bolum') sayfaNumarasi(sl);
  notEkle(sl, s);
});

// Akademik yapı denetimi: uyarıdır, dosyayı durdurmaz.
const turler = S.slaytlar.map(s => s && s.tur);
const sonSonuc = turler.lastIndexOf('sonuc');
if (sonSonuc < 0) uyar('Sunum', 'Sonuç slaytı yok; soru-cevapta ekranda kalacak slayt odur');
else if (!S.slaytlar.slice(sonSonuc + 1).every(s => s && (s.ek || s.tur === 'kaynakca'))) {
  uyar('Sunum', 'Sonuç slaytından sonra ek olmayan slayt var; Sonuç son ana slayt olmalı (ek slayta "ek": true)');
}
if (!turler.includes('kaynakca') && S.slaytlar.some(s => s && s.kaynak)) uyar('Sunum', 'slaytlarda kaynak var ama Kaynaklar slaytı yok');

for (const u of slaytHatalari) console.log('TAŞAN: ' + u);
for (const t of tasanlar) console.log('TAŞAN: ' + t);
for (const u of uyarilar) console.log('UYARI: ' + u);
if (tasanlar.length || slaytHatalari.length) {
  console.log('DOSYA YAZILMADI: önce TAŞAN satırlarını düzeltin.');
  process.exit(3);
}

// pptxgenjs, birden çok parçalı (ör. eğik sözcüklü) paragrafta her parçanın
// önüne paragraf özelliği (<a:pPr>) yazar. Bu geçersizdir; PowerPoint
// "onarılsın mı" diye sorar. Paragrafın ilk parçasından sonraki pPr silinir.
function paragrafDuzelt(xml) {
  let duzeltilen = 0;
  const yeni = xml.replace(/<a:p>([\s\S]*?)<\/a:p>/g, (tam, ic) => {
    const ilkParca = ic.search(/<a:(r|br|fld)[ >\/]/);
    if (ilkParca < 0) return tam;
    const bas = ic.slice(0, ilkParca);
    const kalan = ic.slice(ilkParca).replace(/<a:pPr\b[^>]*\/>|<a:pPr\b[^>]*>[\s\S]*?<\/a:pPr>/g, () => { duzeltilen++; return ''; });
    return '<a:p>' + bas + kalan + '</a:p>';
  });
  return { yeni, duzeltilen };
}
// SVG görselde pptxgenjs yedek PNG yerine SVG'nin kendisini .png adıyla
// koyar; bu geçersiz bir resimdir. Yerine 1x1 saydam gerçek PNG konur.
// PowerPoint 2019 ve 365 SVG'yi gösterir; daha eskisi boş kutu gösterir.
const BOS_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
async function paketDuzelt(buf) {
  const zip = await JSZip.loadAsync(buf);
  for (const ad of Object.keys(zip.files)) {
    if (/^ppt\/media\/[^/]+\.png$/.test(ad)) {
      const bas = (await zip.file(ad).async('nodebuffer')).subarray(0, 64).toString('utf8').trimStart();
      if (bas.startsWith('<svg') || bas.startsWith('<?xml')) zip.file(ad, BOS_PNG);
      continue;
    }
    if (!/^ppt\/(slides|notesSlides)\/[^/]+\.xml$/.test(ad)) continue;
    const { yeni, duzeltilen } = paragrafDuzelt(await zip.file(ad).async('string'));
    if (duzeltilen) zip.file(ad, yeni);
    // Son denetim: bir paragrafta pPr ilk parçadan sonra kalmamalı.
    if (/<a:p>(?:(?!<\/a:p>)[\s\S])*?<a:r>(?:(?!<\/a:p>)[\s\S])*?<a:pPr/.test(yeni)) hata('dosya yapısı düzeltilemedi: ' + ad);
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
}

pptx.write({ outputType: 'nodebuffer', compression: true }).then(paketDuzelt).then(buf => {
  fs.mkdirSync(path.dirname(cikti), { recursive: true });
  try {
    fs.writeFileSync(cikti, buf, { flag: 'wx' });
  } catch (e) {
    hata('dosya yazılamadı: ' + e.message);
  }
  console.log('SLAYT: ' + (sayfaNo + 1));
  console.log('YAZILDI: ' + path.relative(KOK, cikti));
}).catch(e => hata('PowerPoint dosyası üretilemedi: ' + e.message));
