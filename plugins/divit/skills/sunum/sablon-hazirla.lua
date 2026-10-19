-- Divit · sunum şablonu hazırlama
-- Kullanım: pandoc lua sablon-hazirla.lua "<şablon.pptx>" "<çıktı.pptx>"
-- pandoc, yerleşimleri yalnız İngilizce adıyla arar (Title Slide, Title and
-- Content, ...). Türkçe (ya da başka dilde) kaydedilmiş şablonda bulamayınca
-- kendi sade yerleşimine döner. Bu betik eksik İngilizce adları, Türkçe
-- adlardan ya da yerleşimin türünden bulup yeniden adlandırır. Başka hiçbir
-- şeye dokunmaz. Yalnız pandoc gerekir; Windows ve Mac'te aynı çalışır.

local girdi, cikti = arg[1], arg[2]
if not girdi or not cikti then
  io.stderr:write("kullanim: pandoc lua sablon-hazirla.lua <sablon.pptx> <cikti.pptx>\n")
  os.exit(2)
end

local GEREKLI = { "Title Slide", "Title and Content", "Section Header",
  "Two Content", "Comparison", "Content with Caption", "Blank" }

-- PowerPoint Türkçe adları (küçük harfe indirilmiş)
local TURKCE = {
  ["başlık slaytı"] = "Title Slide",
  ["başlık ve içerik"] = "Title and Content",
  ["bölüm üst bilgisi"] = "Section Header",
  ["bölüm başlığı"] = "Section Header",
  ["iki içerik"] = "Two Content",
  ["karşılaştırma"] = "Comparison",
  ["resim yazılı içerik"] = "Content with Caption",
  ["açıklamalı içerik"] = "Content with Caption",
  ["boş"] = "Blank",
}

-- Dilden bağımsız yedek: yerleşimin türü
local TUR = {
  title = "Title Slide", obj = "Title and Content", secHead = "Section Header",
  twoObj = "Two Content", twoTxTwoObj = "Comparison",
  objTx = "Content with Caption", blank = "Blank",
}

local function kucuk(s)
  s = s:gsub("İ", "i"):gsub("I", "ı")
  return (pandoc.text.lower(s):gsub("\u{307}", ""):gsub("^%s+", ""):gsub("%s+$", ""))
end

local function xml_kac(s) -- XML'deki &amp; vb. çöz
  return (s:gsub("&amp;", "&"):gsub("&lt;", "<"):gsub("&gt;", ">")
    :gsub("&quot;", '"'):gsub("&apos;", "'"))
end

local _, veri = pandoc.mediabag.fetch(girdi)
local arsiv = pandoc.zip.Archive(veri)

-- Yerleşimleri sırayla topla
local yerlesim = {}
for _, e in ipairs(arsiv.entries) do
  local n = e.path:match("^ppt/slideLayouts/slideLayout(%d+)%.xml$")
  if n then
    local x = e:contents()
    local ad = x:match('<p:cSld[^>]-name="([^"]*)"')
    local tur = x:match('<p:sldLayout[^>]-%stype="([^"]*)"')
    table.insert(yerlesim, { no = tonumber(n), entry = e, xml = x,
      ad = ad and xml_kac(ad) or "", tur = tur })
  end
end
table.sort(yerlesim, function(a, b) return a.no < b.no end)

local var = {}
for _, y in ipairs(yerlesim) do var[y.ad] = true end

local degisen = {}
for _, y in ipairs(yerlesim) do
  local hedef = TURKCE[kucuk(y.ad)] or (TUR[y.tur or ""])
  if hedef and not var[hedef] then
    -- yalnız name="..." değeri değişir
    local yeni = y.xml:gsub('(<p:cSld[^>]-name=")[^"]*(")',
      function(a, b) return a .. hedef .. b end, 1)
    y.entry = pandoc.zip.Entry(y.entry.path, yeni, y.entry.modtime)
    table.insert(degisen, y.ad .. " -> " .. hedef)
    var[hedef] = true
  end
end

-- Arşivi yeniden kur (sıra korunur)
local yeniler = {}
for _, y in ipairs(yerlesim) do yeniler[y.entry.path] = y.entry end
local liste = {}
for _, e in ipairs(arsiv.entries) do
  table.insert(liste, yeniler[e.path] or e)
end
arsiv.entries = liste

-- Arka plan resmi nerede? (ana slayt/yerleşim mi, tek tek slaytlar mı)
local resim_kalip, resim_slayt = false, 0
for _, e in ipairs(arsiv.entries) do
  local p = e.path
  if p:match("^ppt/slideMasters/.*%.xml$") or p:match("^ppt/slideLayouts/.*%.xml$") then
    local x = e:contents()
    if x:find("<a:blip ", 1, true) or x:find("<a:blip>", 1, true) then resim_kalip = true end
  elseif p:match("^ppt/slides/slide%d+%.xml$") then
    local x = e:contents()
    local bg = x:match("<p:bg>.-</p:bg>")
    if (bg and bg:find("<a:blip", 1, true)) or x:find("<p:pic>", 1, true) then
      resim_slayt = resim_slayt + 1
    end
  end
end

local f = assert(io.open(cikti, "wb"))
f:write(arsiv:bytestring())
f:close()

print("DEGISEN: " .. (#degisen > 0 and table.concat(degisen, "; ") or "yok"))
local eksik = {}
for _, g in ipairs(GEREKLI) do if not var[g] then table.insert(eksik, g) end end
print("EKSIK: " .. (#eksik > 0 and table.concat(eksik, "; ") or "yok"))
print("ARKA_PLAN: " .. (resim_kalip and "kalipta" or
  (resim_slayt > 0 and ("slaytlarda " .. resim_slayt) or "yok")))
