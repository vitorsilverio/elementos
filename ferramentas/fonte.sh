#!/bin/sh
# Corta a Comic Neue Bold aos caracteres do latim ocidental e imprime o base64 que vai no @font-face da página.
# Precisa de: pip install fonttools brotli
set -e
t=$(mktemp -d)
curl -fsSL -o "$t/f.ttf" https://raw.githubusercontent.com/google/fonts/main/ofl/comicneue/ComicNeue-Bold.ttf
python3 -m fontTools.subset "$t/f.ttf" --unicodes="U+20-7E,U+A0-FF,U+144,U+2026,U+2019,U+201C,U+201D" \
  --layout-features="kern,liga" --flavor=woff2 --no-hinting --desubroutinize --output-file="$t/f.woff2"
base64 < "$t/f.woff2" | tr -d '\n'
