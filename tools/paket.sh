#!/bin/bash
# Ein Lektionspaket prüfen: tools/paket.sh london   (liest lessons/london.js, Zwischenwerte in $TMPDIR; Engine wie tools/engine.mjs: nativ aus .cache/engines, sonst npm; STOCKFISH=Pfad überschreibt)
cd "$(dirname "$0")/.."; export LF=../lessons/$1.js BF=${SC_TMP:-/tmp}/book-$1.json W=2 D=10
node tools/precompute.mjs && node tools/check.mjs
