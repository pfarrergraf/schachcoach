#!/bin/bash
# Nativen Stockfish für diese CPU bauen (WSL2) -> .cache/engines/stockfish (und im Haupt-Checkout, wenn dies ein Worktree ist).
#   tools/engine-bauen.sh [Tag-oder-Commit]    Standard: sf_19; Entwicklungsstand z. B. eddeb1efac08b29133ff001c2ac82cb4f9afa60f
# ARCH: x86-64-avx512icl (Zen 5 / Ice-Lake-Befehle); Profil-Build (PGO). Danach "stockfish bench" zum Vergleich.
set -e; REF=${1:-sf_19}; ARCH=${ARCH:-x86-64-avx512icl}; HERE="$(cd "$(dirname "$0")/.." && pwd)"
SRC=${SF_SRC:-$HOME/sfbuild/sf}; [ -d "$SRC" ] || git clone -q https://github.com/official-stockfish/Stockfish.git "$SRC"
cd "$SRC" && git fetch -q --tags && git checkout -q -f "$REF" && cd src && make clean >/dev/null 2>&1 || true
make -j"$(nproc)" profile-build ARCH=$ARCH COMP=gcc >/tmp/stockfish-build.log 2>&1 || { tail -20 /tmp/stockfish-build.log; exit 1; }
COMMON="$(cd "$HERE" && git rev-parse --git-common-dir)"; MAIN="$(cd "$HERE" && cd "$COMMON/.." && pwd)"
for D in "$HERE" "$MAIN"; do mkdir -p "$D/.cache/engines" && cp stockfish "$D/.cache/engines/stockfish" && echo "$REF $ARCH $(git rev-parse --short HEAD)" > "$D/.cache/engines/VERSION.txt"; done
./stockfish bench 128 1 18 2>&1 | grep -E "Nodes searched|Nodes/second"
