-- Divit · pandoc'un yazdığı sunumu PowerPoint için düzeltme
-- Kullanım: pandoc lua sunum-duzelt.lua "<ham.pptx>" "<çıktı.pptx>"
-- 1. Şekil kimlikleri: pandoc görselli her slayta sabit kimlik yazar (resim
--    id="0", resim yazısı id="1"; 1, slaytın kendi çerçevesiyle çakışır).
--    PowerPoint düzenlerken kararsızlaşabilir. Kimlikler her slaytta 1'den
--    sırayla yeniden verilir.
-- 2. Görsel açıklaması (descr): pandoc görselin tam yolunu yazar
--    (C:\Users\<ad>\...). Yalnız dosya adı bırakılır.
-- Başka hiçbir şeye dokunmaz. Yalnız pandoc gerekir; Windows ve Mac'te aynı
-- çalışır. Çıktı yolu göreli ve Türkçe karaktersiz verilmeli (io.open).

local girdi, cikti = arg[1], arg[2]
if not girdi or not cikti then
  io.stderr:write("kullanim: pandoc lua sunum-duzelt.lua <ham.pptx> <cikti.pptx>\n")
  os.exit(2)
end

local _, veri = pandoc.mediabag.fetch(girdi)
local arsiv = pandoc.zip.Archive(veri)

local function dosya_adi(yol)
  return (yol:match("([^/\\]+)$") or yol)
end

local slayt, kimlik, aciklama, atlanan = 0, 0, 0, {}
local liste = {}
for _, e in ipairs(arsiv.entries) do
  local yeni = e
  if e.path:match("^ppt/slides/slide%d+%.xml$") then
    slayt = slayt + 1
    local x = e:contents()
    -- Kimliğe başka yerden bağ varsa (animasyon, bağlayıcı) dokunma
    if x:find('spid="', 1, true) or x:find("Cxn ", 1, true) then
      table.insert(atlanan, e.path)
    else
      local n = 0
      x = x:gsub("(<p:cNvPr%s[^>]*)>", function(etiket)
        n = n + 1
        etiket = etiket:gsub('(%sid=")[^"]*(")',
          function(a, b) return a .. n .. b end, 1)
        etiket = etiket:gsub('(%sdescr=")([^"]*)(")', function(a, d, b)
          local ad = dosya_adi(d)
          if ad ~= d then aciklama = aciklama + 1 end
          return a .. ad .. b
        end, 1)
        return etiket .. ">"
      end)
      kimlik = kimlik + n
      yeni = pandoc.zip.Entry(e.path, x, e.modtime)
    end
  end
  table.insert(liste, yeni)
end
arsiv.entries = liste

local f = assert(io.open(cikti, "wb"))
f:write(arsiv:bytestring())
f:close()

print("SLAYT: " .. slayt .. " · KIMLIK: " .. kimlik .. " · ACIKLAMA: " .. aciklama)
print("ATLANAN: " .. (#atlanan > 0 and table.concat(atlanan, "; ") or "yok"))
