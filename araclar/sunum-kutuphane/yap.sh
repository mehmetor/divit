#!/usr/bin/env bash
# Divit · akademik sunumun kütüphanesini tek dosyaya paketler (geliştirici için).
# Çıktı: plugins/divit-akademik/scripts/sunum-kutuphane.js
# Hocanın makinesinde npm yok; yalnız node var. Bu yüzden pptxgenjs ve
# bağımlılıkları burada esbuild ile tek dosyaya gömülür ve repoya girer.
# Sürüm değiştirmek için aşağıdaki iki satırı düzenleyip yeniden çalıştırın;
# lisans dosyası (UCUNCU-TARAF.md) da yeniden yazılır.
set -euo pipefail
PPTXGENJS="4.0.1"
IMAGESIZE="1.2.1"
KOK="$(cd "$(dirname "$0")/../.." && pwd)"
HEDEF="$KOK/plugins/divit-akademik/scripts"
G="$(mktemp -d)"; trap 'rm -rf "$G"' EXIT
cd "$G"
npm init -y >/dev/null
npm install --silent --no-audit --no-fund "pptxgenjs@$PPTXGENJS" "image-size@$IMAGESIZE" esbuild@0.25
cat > giris.js <<'JS'
const PptxGenJS = require('pptxgenjs');
const JSZip = require('jszip');
const is = require('image-size');
module.exports = { PptxGenJS, JSZip, imageSize: is.imageSize || is.default || is };
JS
{
  echo "// Divit · akademik sunum kütüphanesi: pptxgenjs $PPTXGENJS + image-size $IMAGESIZE ve bağımlılıkları."
  echo "// araclar/sunum-kutuphane/yap.sh üretir; elle düzenlemeyin. Lisanslar: UCUNCU-TARAF.md"
  npx esbuild giris.js --bundle --platform=node --format=cjs --minify --legal-comments=none --log-level=error
} > "$HEDEF/sunum-kutuphane.js"
npx esbuild giris.js --bundle --platform=node --metafile=meta.json --outfile=/dev/null --log-level=error
PAKETLER="$(node -e "const m=require('./meta.json');const s=new Set();for(const k of Object.keys(m.inputs)){const p=k.split('node_modules/');if(p.length>1){const a=p.pop().split('/');s.add(a[0].startsWith('@')?a[0]+'/'+a[1]:a[0])}}console.log([...s].sort().join(' '))")"
{
  echo "# Üçüncü taraf lisansları"
  echo
  echo "Bu klasördeki \`sunum-kutuphane.js\` aşağıdaki açık kaynak paketleri tek dosyada taşır."
  echo "\`akademik-sunum.js\` ve \`skills/akademik-sunum\` içindeki tasarım ilkeleri"
  echo "Gabberflast/academic-pptx-skill'den (MIT, Copyright (c) 2026 Gabberflast) uyarlanmıştır."
  echo "jszip iki lisanslıdır (MIT ya da GPL-3.0); Divit MIT'i seçer."
  echo; echo "## academic-pptx-skill (Gabberflast) — \"MIT\""; echo
  echo '```'
  cat <<'LIC'
MIT License

Copyright (c) 2026 Gabberflast

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
LIC
  echo '```'
  for p in $PAKETLER; do
    j="node_modules/$p/package.json"
    echo; echo "## $p $(node -p "require('./$j').version") — $(node -p "JSON.stringify(require('./$j').license)")"; echo
    L="$(ls node_modules/$p | grep -i -E '^(licen[cs]e|copying)' | head -1 || true)"
    if [ -n "$L" ]; then echo '```'; cat "node_modules/$p/$L"; echo '```'; else echo "(Paket lisans metni taşımıyor; package.json lisansı geçerlidir.)"; fi
  done
} > "$HEDEF/UCUNCU-TARAF.md"
echo "Yazıldı: $HEDEF/sunum-kutuphane.js ($(wc -c < "$HEDEF/sunum-kutuphane.js") bayt)"
echo "Paketler: $PAKETLER"
