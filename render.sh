#!/bin/sh
# Puts together the small part of the game for https://snowsurfer.onrender.com in the folder "out".
# The mountain itself, about 75 MB, keeps coming from the copy on GitHub: Render's free plan has little traffic included.
set -e
far=https://playsnowsurfer.github.io/ home=https://snowsurfer.onrender.com/
rm -rf out && mkdir out
cp index.html game.js party.js load-worker.js breath-worker.js pose-worker.js jost.woff2 share.jpg first-wide.webp first-tall.webp credits.wasm out/
sed -i "s#${far}#${home}#g" out/index.html
sed -i "s#far=\"\"#far=\"${far}\"#; s#href=\"shaders-#href=\"${far}shaders-#g; s#data-best=\"shaders-#data-best=\"${far}shaders-#g" out/index.html out/pose-worker.js
grep -q "far=\"${far}\"" out/index.html && grep -q "far=\"${far}\"" out/pose-worker.js && grep -q "href=\"${far}shaders-" out/index.html
ls -la out
