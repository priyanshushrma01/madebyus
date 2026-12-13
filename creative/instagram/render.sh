#!/bin/bash
# Renders the Instagram kit from brand.html with headless Chrome.
#   ./render.sh            all logos and posts into ./out
#   HANDLE=@name ./render.sh   use a different handle on the posts
set -euo pipefail
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
HANDLE="${HANDLE:-@madebyus.balcony}"
mkdir -p out
shot() { # $1 query, $2 out, $3 height
  "$CHROME" --headless=new --hide-scrollbars --force-color-profile=srgb --allow-file-access-from-files \
    --virtual-time-budget=4000 --window-size=1080,"$3" --screenshot="$PWD/out/$2" \
    "file://$PWD/brand.html?$1&handle=${HANDLE/@/%40}" >/dev/null 2>&1
}
for v in a b c; do shot "logo=$v" "logo-$v.png" 1080; done
for n in 1 2 3 4 5 6 7 8 9; do shot "post=$n" "post-$n.png" 1440; done
ls -1 out
