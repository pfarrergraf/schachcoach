# Vorrat: Abweichungen vom Repertoire (für die Spur bt)

Eigene Stellungen im Paket, an denen der Repertoirezug aus `repertoire.json` (Tiefe 16) nach dem Vorrat (Tiefe 20 bis 30)
nicht der beste ist und auch nicht „gleich gut“ (Abstand ab 15 Hundertstel). Erzeugt mit `node tools/vorrat.mjs pruefen <system>` (Zeilen aus `abweichungen(P)`) am gepackten Paket. Sortiert nach Abstand,
`p` = Partien an der Stellung (`human.json`, 0 = ohne Statistik). Art: `s` spielbar (15 bis 49), `u` ungenau (50 bis 149),
`f` Fehler (ab 150).

## Londoner System (Stufe 2, gepackt am 29.12.2026)

95 Abweichungen, alle `s` (spielbar, Abstand 15 bis 45); keine ungenau, kein Fehler. Tiefe: 82 × 24, 13 × 30. Gegenüber
Stufe 1 (99, Tiefe meist 20): 82 Stellungen in beiden Listen (Abstände verschoben), 17 entfallen, 13 neu; kein
Handlungsdruck, nur Kandidaten.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `rn1qkb1r/pp3ppp/4pn2/2pp1b2/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 139 | Nbd2 | Bxb8 | 45 | 24 | s |
| `r2qkbnr/pp2pppp/2n5/2pp1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | Bb5 | 43 | 24 | s |
| `rn1qkb1r/ppp1ppp1/5n1p/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 123 | Nbd2 | c4 | 40 | 24 | s |
| `rnbqkbnr/ppp2ppp/8/3pP3/8/8/PPP1PPPP/RNBQKBNR w KQkq d6` | 481 | Nf3 | e4 | 39 | 24 | s |
| `rnbq1rk1/ppp2ppp/4pn2/3p4/3P4/4PNP1/PPP2PP1/RN1QKB1R w KQ -` | 0 | c3 | Nc3 | 39 | 24 | s |
| `rnbqkbnr/pp1ppppp/8/3P4/2p5/8/PPP1PPPP/RNBQKBNR w KQkq -` | 0 | Nc3 | e4 | 38 | 24 | s |
| `r1b1kb1r/pp2pppp/1qn2n2/2pp4/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Qb3 | Qc2 | 35 | 24 | s |
| `r2qkb1r/pp1npppp/2p2n2/3p4/3P1Bb1/4PN2/PPPN1PPP/R2QKB1R w KQkq -` | 0 | Bd3 | h3 | 35 | 24 | s |
| `r1bqk1nr/ppp2pbp/2np2p1/4p3/3PP3/2PB1N2/PP3PPP/RNBQK2R w KQkq -` | 0 | Nbd2 | h3 | 35 | 24 | s |
| `rn1qkb1r/pp3ppp/4pn2/2pp1b2/2PP1B2/4PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Qb3 | cxd5 | 34 | 24 | s |
| `r1bq1rk1/pppnppbp/3p1np1/8/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQ -` | 0 | Bd3 | h3 | 34 | 24 | s |
| `rnbqk1nr/pppp1ppp/8/2b1P3/8/8/PPP1PPPP/RNBQKBNR w KQkq -` | 3325 | Nf3 | Nc3 | 33 | 30 | s |
| `rnbqkbnr/pp3ppp/4p3/3p4/2pP1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 158 | c3 | b3 | 33 | 24 | s |
| `rnbqkb1r/pp2pppp/2pp1n2/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 111 | e3 | Nc3 | 33 | 24 | s |
| `rnbqkb1r/pp2pppp/3p1n2/2pP4/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 0 | e3 | c4 | 33 | 24 | s |
| `r2qkbnr/ppp1ppp1/2n4p/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 107 | Bd3 | c4 | 32 | 24 | s |
| `rnbqk1nr/p1ppppbp/1p4p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq -` | 806 | Bf4 | Nc3 | 31 | 24 | s |
| `rnbqk1nr/ppp1bppp/3pp3/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | c4 | 31 | 24 | s |
| `r1bqkbnr/1pp1pppp/p1n5/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 842 | Nf3 | c4 | 30 | 30 | s |
| `r1bqkb1r/1pp1pppp/p1n2n2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 574 | c3 | c4 | 30 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/2PP1B2/4PN2/PP3PPP/RN1QKB1R w KQkq -` | 227 | Nbd2 | Qb3 | 30 | 24 | s |
| `r1bqkb1r/ppppnppp/2n5/4P3/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 178 | Bf4 | Nc3 | 30 | 24 | s |
| `r1bqkbnr/ppp3pp/2n1pp2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 133 | Bg3 | c4 | 30 | 24 | s |
| `rnb1kbnr/ppq1pppp/2pp4/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | e4 | 29 | 24 | s |
| `r2qkbnr/pp1npppp/2p5/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | c4 | 29 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/2pP1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 174 | Ne5 | b3 | 28 | 24 | s |
| `rnbqk2r/pppp1ppp/3bpn2/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Bg3 | Bxd6 | 28 | 24 | s |
| `r2qkbnr/ppp1pppp/2n5/3p1b2/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 3870 | Nf3 | c4 | 27 | 30 | s |
| `r1bqk1nr/pppnppbp/3p2p1/8/3PP3/2P2N2/PP3PPP/RNBQKB1R w KQkq -` | 0 | Nbd2 | Bc4 | 27 | 24 | s |
| `r2qkb1r/ppp1pppp/2n2n2/8/2pP1Bb1/4PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | h3 | Nc3 | 27 | 24 | s |
| `rnbqk2r/ppp1bppp/3ppn2/8/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 128 | c3 | h3 | 26 | 24 | s |
| `r1bqkbnr/pppn1ppp/3pp3/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | e4 | 26 | 24 | s |
| `rnbqkbnr/pp2pp1p/2pp2p1/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | e4 | 26 | 24 | s |
| `r2qkb1r/1pp1pppp/p1n2n2/3p4/3P1Bb1/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | Qb3 | 26 | 24 | s |
| `r1bqk1nr/ppp2ppp/2nbp3/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 629 | c3 | Bg3 | 25 | 24 | s |
| `rnbqkbnr/pp1p1ppp/2p1p3/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 423 | Nf3 | e4 | 25 | 24 | s |
| `rnbqkbnr/ppp1pp1p/3p2p1/8/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 283 | Bf4 | c4 | 25 | 24 | s |
| `rn1qkb1r/1pp1pppp/p4n2/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 142 | c3 | c4 | 25 | 24 | s |
| `rnbqkbnr/pp2ppp1/2pp3p/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | e4 | 25 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 463 | c3 | c4 | 24 | 24 | s |
| `rnb1kbnr/pp3ppp/1q2p3/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 119 | Nbd2 | c4 | 24 | 24 | s |
| `rn1qkbnr/pp2pppp/2p5/3p1b2/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 1228 | Nf3 | c4 | 23 | 30 | s |
| `r1bqk1nr/pppp1ppp/2n5/2b1P3/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 708 | Bf4 | Nc3 | 23 | 24 | s |
| `rnbqkb1r/pp1ppppp/5n2/2p5/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 603 | e3 | d5 | 23 | 24 | s |
| `rnbqk2r/ppp2ppp/3bp3/3p4/3Pn3/4PNB1/PPP2PPP/RN1QKB1R w KQkq -` | 136 | c3 | Nbd2 | 23 | 24 | s |
| `rnbqkbnr/pp3ppp/3pp3/2pP4/8/2N5/PPP1PPPP/R1BQKBNR w KQkq -` | 0 | Nf3 | e4 | 23 | 24 | s |
| `rnbqkb1r/p2ppppp/5n2/1ppP4/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 0 | c4 | e4 | 23 | 24 | s |
| `rn1qkbnr/pp2ppp1/2p4p/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | c4 | 23 | 24 | s |
| `r1bqk1nr/pp1pppbp/2n3p1/8/3PP3/5N2/PP3PPP/RNBQKB1R w KQkq -` | 423 | h3 | Nc3 | 22 | 24 | s |
| `rnbqk1nr/pp1pppbp/6p1/2p5/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq -` | 375 | c3 | dxc5 | 22 | 24 | s |
| `rn1qkb1r/ppp2ppp/4pn2/3p1b2/2PP1B2/2N5/PP2PPPP/R2QKBNR w KQkq -` | 139 | e3 | Qb3 | 22 | 24 | s |
| `rn1qkbnr/pp2pppp/2pp4/8/3P1Bb1/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | Nbd2 | 22 | 24 | s |
| `r1bqkb1r/ppp2ppp/2n1p3/3p4/3PnB2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | h3 | h4 | 22 | 24 | s |
| `rn1qkb1r/ppp2pp1/4pn1p/3p1b2/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | Qb3 | 22 | 24 | s |
| `r1bqkb1r/pp3ppp/2n1p3/2pp3n/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq -` | 0 | Bg3 | Bg5 | 22 | 24 | s |
| `rnbqkbnr/pppp1ppp/4p3/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 37532 | Bf4 | e4 | 21 | 30 | s |
| `rnbqkbnr/pppppp1p/6p1/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 15902 | Nf3 | e4 | 21 | 30 | s |
| `rnbqkb1r/pp1ppppp/5n2/2pP4/8/8/PPP1PPPP/RNBQKBNR w KQkq -` | 500 | Nf3 | Nc3 | 21 | 30 | s |
| `r1bqk2r/ppp2ppp/2nbpn2/3p4/3P4/4PNB1/PPP2PPP/RN1QKB1R w KQkq -` | 271 | c3 | Nbd2 | 21 | 24 | s |
| `r1bqkb1r/ppp1pppp/2n5/3p4/3PnB2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 167 | c3 | Bb5 | 21 | 24 | s |
| `r2qkbnr/pppb1ppp/2n1p3/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 115 | c3 | c4 | 21 | 24 | s |
| `rnbqkb1r/pp1p1ppp/4pn2/2pP4/8/2N5/PPP1PPPP/R1BQKBNR w KQkq -` | 100 | Nf3 | e4 | 21 | 24 | s |
| `rnbqk1nr/ppp2pbp/3pp1p1/8/3PP3/2P2N2/PP3PPP/RNBQKB1R w KQkq -` | 0 | Bf4 | a4 | 21 | 24 | s |
| `rnbqr1k1/ppp1ppbp/3p1np1/8/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQ -` | 0 | Bd3 | h3 | 21 | 24 | s |
| `rnbqkbnr/pppp2pp/5p2/4P3/8/8/PPP1PPPP/RNBQKBNR w KQkq -` | 1883 | Nf3 | e4 | 20 | 30 | s |
| `r2qkb1r/ppp1pppp/2np1n2/8/3P1Bb1/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 101 | h3 | Be2 | 20 | 24 | s |
| `rnbqk2r/pp3ppp/3bpn2/3p4/3P1B2/2P2N2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Bg3 | Bxd6 | 20 | 24 | s |
| `rnbqkb1r/ppp1pppp/3p1n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 2854 | e3 | Nc3 | 19 | 30 | s |
| `r2qkbnr/ppp1pppp/2np4/5b2/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | c3 | Nbd2 | 19 | 24 | s |
| `rn1qkb1r/1pp1pppp/p4n2/3p4/3P1Bb1/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | c4 | 19 | 24 | s |
| `rn1qk1nr/pp3ppp/2pbp3/3p1b2/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | Bxd6 | 19 | 24 | s |
| `rnbqkbnr/ppp1pppp/3p4/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 12948 | Bf4 | e4 | 18 | 30 | s |
| `rnbqkbnr/ppp2ppp/3pp3/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 1028 | Nf3 | e4 | 18 | 30 | s |
| `r1bqkbnr/1pp2ppp/p1n1p3/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 191 | c3 | c4 | 18 | 24 | s |
| `r2qkb1r/pppbpppp/2n2n2/1B1p4/3P1B2/4PN2/PPP2PPP/RN1QK2R w KQkq -` | 0 | c3 | c4 | 18 | 24 | s |
| `r2qkb1r/pp3ppp/2n1pn2/2pp1b2/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq -` | 0 | Ne5 | Bb5 | 18 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 200264 | Bf4 | c4 | 17 | 30 | s |
| `r2qkbnr/1pp1pppp/p1n5/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 366 | c3 | c4 | 17 | 24 | s |
| `r2qkbnr/1pp1pppp/p1n5/3p4/3P1Bb1/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 133 | Nbd2 | c4 | 17 | 24 | s |
| `rnbqk1nr/pppp2pp/5p2/2b1P3/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 127 | Bf4 | Nc3 | 17 | 24 | s |
| `rn1qk1nr/ppp2ppp/3bp3/3p1b2/2PP1B2/2N5/PP2PPPP/R2QKBNR w KQkq -` | 0 | Bg3 | Bxd6 | 17 | 24 | s |
| `r1bqk2r/ppp1ppbp/2np1np1/8/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | h3 | 17 | 24 | s |
| `rnbqkb1r/ppp2ppp/3ppn2/8/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 182 | Nf3 | c4 | 16 | 24 | s |
| `rnbqkb1r/pp2pppp/2pp1n2/8/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 178 | Nf3 | Nd2 | 16 | 24 | s |
| `rnbqkbnr/p1p2ppp/1p1pp3/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | e4 | 16 | 24 | s |
| `r2qkbnr/ppp1pppp/2np4/8/3P1Bb1/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | c3 | d5 | 16 | 24 | s |
| `rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq -` | 4503 | c3 | Nc3 | 15 | 30 | s |
| `rnbqk1nr/pppp1pbp/4p1p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq -` | 2388 | Bf4 | Nc3 | 15 | 24 | s |
| `rnbqkbnr/p1pp1ppp/1p2p3/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 419 | Nc3 | e4 | 15 | 24 | s |
| `r1bqkb1r/pppn1ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 151 | c3 | Nbd2 | 15 | 24 | s |
| `r1bqkbnr/ppp2ppp/2npp3/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | c4 | 15 | 24 | s |
| `rnbqk1nr/ppp2pp1/4p2p/3p4/3P1P2/5N2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | h4 | 15 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P1B2/5N2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | Bd3 | 15 | 24 | s |
| `rn1qk2r/pp3ppp/2pbpn2/3p1b2/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq -` | 0 | Bg3 | Bxd6 | 15 | 24 | s |
| `rn1q1rk1/ppp1ppbp/3p1np1/8/3P1Bb1/2P1PN2/PP1N1PPP/R2QKB1R w KQ -` | 0 | Bg3 | h3 | 15 | 24 | s |

## Caro-Kann (Stufe 2, gepackt am 29.12.2026)

48 Abweichungen: 47 `s` (spielbar, Abstand 15 bis 38), eine `u` (ungenau: wie in Stufe 1 die Stellung mit weißem Springer
auf g5, Repertoire c5, Vorrat Le7, jetzt 53 Hundertstel Abstand, ohne Partien in `human.json`); kein Fehler. Tiefe: 45 × 24,
3 × 30. Gegenüber Stufe 1 (51, Tiefe meist 20, Repertoire vor dem Umbau durch bt): 34 Stellungen in beiden Listen
(Abstände verschoben), 17 entfallen, 14 neu; kein Handlungsdruck außer der einen ungenauen Stellung.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `rn1qkbnr/pp3ppp/2p1p3/5bN1/3P4/2P5/PP3PPP/R1BQKBNR b KQkq -` | 0 | c5 | Be7 | 53 | 24 | u |
| `r2qkbnr/pp3ppp/2n1p3/2ppP3/3P2b1/2P1BN2/PP2BPPP/RN1QK2R b KQkq -` | 0 | Qb6 | Nh6 | 38 | 24 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppPb2/3P4/2NB1N2/PPP2PPP/R1BQK2R b KQkq -` | 0 | Bg6 | Bg4 | 36 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p1b1/8/3P4/3B1NN1/PPP2PPP/R1BQK2R b KQkq -` | 0 | c5 | Nf6 | 35 | 24 | s |
| `r2qkbnr/pp2pppp/2n5/1B1p1b2/3P4/2N2N2/PPP2PPP/R1BQK2R b KQkq -` | 271 | e6 | a6 | 34 | 30 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppP3/3P2b1/5N2/PPP1BPPP/RNBQ1RK1 b kq -` | 0 | Nc6 | Bxf3 | 33 | 24 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/2N2N2/PPPP1PPP/R1BQKB1R b KQkq -` | 2148 | Bf5 | Nc6 | 30 | 30 | s |
| `r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - -` | 0 | Nf6 | Bf6 | 30 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3pP3/8/2N5/PPPP1PPP/R1BQKBNR b KQkq -` | 374 | Bf5 | d4 | 28 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/4PP2/3P4/PPP3PP/RNBQKBNR b KQkq -` | 115 | e6 | dxe4 | 28 | 24 | s |
| `rn1qkbnr/pp2pppp/8/3p1b2/3P4/2N2N2/PPP2PPP/R1BQKB1R b KQkq -` | 1131 | Nf6 | Nc6 | 26 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/4P3/3P4/PPPN1PPP/R1BQKBNR b KQkq -` | 0 | e6 | e5 | 26 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pP3/2PP4/3Q4/PP3PPP/RNB1K1NR b KQkq -` | 0 | c5 | dxc4 | 26 | 24 | s |
| `r2qkbnr/pp3ppp/2n1p3/2ppP1B1/3P2b1/2P2N2/PP2BPPP/RN1QK2R b KQkq -` | 0 | Qb6 | Be7 | 26 | 24 | s |
| `rnbqkb1r/pp2pppp/5n2/3p4/3P4/2N2N2/PPP2PPP/R1BQKB1R b KQkq -` | 2354 | Bf5 | Nc6 | 25 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p3/5b2/3PN3/4BP2/PPP3PP/R2QKBNR b KQkq -` | 0 | Nf6 | Bxe4 | 25 | 24 | s |
| `rn1qkbnr/pp3pp1/2p1p1bp/4N3/3P3P/6N1/PPP2PP1/R1BQKB1R b KQkq -` | 0 | Ne7 | Bh7 | 24 | 24 | s |
| `r2qkbnr/p3pppp/2p5/3p4/3P2b1/5N1P/PPP2PP1/RNBQK2R b KQkq -` | 0 | Bf5 | Bxf3 | 23 | 24 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppP1B1/3P2b1/5N2/PPP1BPPP/RN1QK2R b KQkq -` | 0 | Ne7 | Be7 | 22 | 24 | s |
| `r2qkbnr/pp3ppp/2n1p3/1B1p4/3P1Bb1/5N2/PPP2PPP/RN1Q1RK1 b kq -` | 0 | Ne7 | Qf6 | 22 | 24 | s |
| `r1bqkbnr/pp2pppp/2n5/1B1p4/8/2N2N2/PPPP1PPP/R1BQK2R b KQkq -` | 321 | Bf5 | e6 | 21 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P1P2/3B4/PPP3PP/RNBQK1NR b KQkq -` | 182 | Ne7 | Nh6 | 21 | 24 | s |
| `r1bqkb1r/pp2pppp/2n2n2/3p4/2PP4/2N2N2/PP3PPP/R1BQKB1R b KQkq -` | 111 | Bf5 | Bg4 | 20 | 24 | s |
| `rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -` | 1059011 | c6 | e5 | 19 | 30 | s |
| `r1bqkb1r/pp2pppp/2n2n2/1B1p4/3P4/2N2N2/PPP2PPP/R1BQK2R b KQkq -` | 813 | e6 | Bg4 | 19 | 24 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/3PB3/PPP2PPP/RN1QKBNR b KQkq -` | 0 | Bf5 | d4 | 19 | 24 | s |
| `rn1qkbnr/pp3ppp/4p3/3p1b2/5B2/1B1P4/PPP2PPP/RN1QK1NR b KQkq -` | 0 | Nf6 | Nc6 | 19 | 24 | s |
| `rnbqkb1r/pp2pppp/5n2/3p2B1/3P4/2N5/PPP2PPP/R2QKBNR b KQkq -` | 322 | Bf5 | Nc6 | 18 | 24 | s |
| `r1bqkb1r/pp2pppp/2n2n2/3p4/3P4/2PB3P/PP3PP1/RNBQK1NR b KQkq -` | 143 | e6 | e5 | 18 | 24 | s |
| `rnbqkbnr/pp3ppp/2p1p3/3p4/3PP3/2N2P2/PPP3PP/R1BQKBNR b KQkq -` | 105 | Nf6 | Bb4 | 18 | 24 | s |
| `r2qkbnr/pp3ppp/2n1p3/3pPb2/3N4/2P5/PP2BPPP/RNBQ1RK1 b kq -` | 0 | Bg6 | Nge7 | 18 | 24 | s |
| `r1bqkbnr/pp2pppp/2n5/3p4/3P4/3B1N2/PPP2PPP/RNBQK2R b KQkq -` | 336 | Nf6 | Bg4 | 17 | 24 | s |
| `r2qkbnr/pp3ppp/2n1p3/1BppP3/3P4/2P2Q1P/PP3PP1/RNB1K2R b KQkq -` | 113 | Ne7 | cxd4 | 17 | 24 | s |
| `r2qkbnr/pp3ppp/2n1p3/1B1p1b2/3P4/2N2N2/PPP2PPP/R1BQ1RK1 b kq -` | 102 | Ne7 | Bd6 | 17 | 24 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppPb2/3P4/2PB1N2/PP3PPP/RNBQK2R b KQkq -` | 0 | Ne7 | Bxd3 | 17 | 24 | s |
| `r2qkbnr/pp2pppp/2n5/1B1p4/3P2b1/3Q1N2/PPP2PPP/RNB1K2R b KQkq -` | 0 | Nf6 | Bxf3 | 17 | 24 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/2N2Q2/PPPP1PPP/R1B1KBNR b KQkq -` | 292 | e6 | Nf6 | 16 | 24 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppPb2/3P4/2N1BN2/PPP2PPP/R2QKB1R b KQkq -` | 179 | Nd7 | c4 | 16 | 24 | s |
| `r1bqkbnr/p3pppp/2p5/3p4/8/5N2/PPPP1PPP/RNBQK2R b KQkq -` | 175 | Bf5 | e6 | 16 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pP3/8/3B1Q1P/PPPP1PP1/RNB1K2R b KQkq -` | 0 | Qg5 | Nd7 | 16 | 24 | s |
| `rn1qkbnr/pp3ppp/4p3/3p1b2/3P4/1BP5/PP3PPP/RNBQK1NR b KQkq -` | 0 | Nc6 | Bd6 | 16 | 24 | s |
| `r2qkbnr/pp3ppp/2n1p3/1B1p4/3P4/5Q1P/PPP2PP1/RNB2RK1 b kq -` | 0 | Nf6 | a6 | 16 | 24 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/3P1N2/PPP2PPP/RNBQKB1R b KQkq -` | 523 | Bf5 | Nc6 | 15 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pPb2/2PP4/5N2/PP3PPP/RNBQKB1R b KQkq -` | 302 | Ne7 | Bb4+ | 15 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pP3/3P2b1/2P2N2/PP3PPP/RNBQKB1R b KQkq -` | 136 | Bh5 | c5 | 15 | 24 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/3P4/PPP1BPPP/RNBQK1NR b KQkq -` | 0 | Bf5 | Nc6 | 15 | 24 | s |
| `rn1qkbnr/pp2pppp/2p5/2N2b2/3P4/8/PPP2PPP/R1BQKBNR b KQkq -` | 0 | e6 | e5 | 15 | 24 | s |
| `rn1qkbnr/pp3ppp/4p3/3p1b2/8/1BN2Q2/PPPP1PPP/R1B1K1NR b KQkq -` | 0 | Nf6 | Nc6 | 15 | 24 | s |

## Slawisch (Stufe 2, gepackt am 29.12.2026)

20 Abweichungen, alle `s` (spielbar, 15 bis 32 Hundertstel Abstand); keine ungenau, kein Fehler. Tiefe: 16 × 24, 4 × 30.
Gegenüber Stufe 1 (20, Tiefe meist 20): 14 Stellungen in beiden Listen (Abstände verschoben), 6 entfallen, 6 neu; kein
Handlungsdruck.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `rnbqkb1r/pp2pppp/5n2/3pN3/3P4/8/PP2PPPP/RNBQKB1R b KQkq -` | 0 | Bf5 | Nbd7 | 32 | 24 | s |
| `rn1qkb1r/pp3ppp/4pn2/3p1b2/3P4/2N1PN2/PP2BPPP/R1BQK2R b KQkq -` | 0 | Nbd7 | Nc6 | 31 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/2Pp4/3P4/4P3/PP3PPP/RNBQKBNR b KQkq -` | 127 | e6 | e5 | 29 | 30 | s |
| `rnbqkb1r/pp2pppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR b KQkq -` | 214 | Bf5 | Ne4 | 22 | 30 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/2Pp4/3P4/4PP2/PP4PP/RNBQKBNR b KQkq -` | 0 | Nbd7 | b6 | 22 | 24 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/4N3/2pP4/6P1/PP2PPBP/RNBQK2R b KQkq -` | 0 | Be7 | Bb4+ | 22 | 30 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5NP1/PP2PP1P/RNBQKB1R b KQkq -` | 160 | dxc4 | g6 | 21 | 30 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/2PP4/2NBPN2/PP3PPP/R1BQK2R b KQkq -` | 130 | dxc4 | Bg6 | 21 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p2B1/3P4/2N2N2/PP2PPPP/R2QKB1R b KQkq -` | 114 | Nbd7 | Qb6 | 21 | 24 | s |
| `rnbqkb1r/pp2pppp/5n2/3p2B1/3P4/5N2/PP2PPPP/RN1QKB1R b KQkq -` | 0 | Bf5 | Nc6 | 21 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/2Pp1b2/3P4/2N1P3/PP3PPP/R1BQKBNR b KQkq -` | 0 | e6 | Nbd7 | 20 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/3p1b2/2PP4/4PN2/PP2BPPP/RNBQK2R b KQkq -` | 0 | dxc4 | e6 | 20 | 24 | s |
| `rnbqkb1r/pp2pppp/5n2/3p4/3P1B2/5N2/PP2PPPP/RN1QKB1R b KQkq -` | 0 | Bf5 | Qb6 | 20 | 24 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/2Pp4/3P4/4PN2/PP3PPP/RNBQKB1R b KQkq -` | 0 | Nbd7 | b6 | 19 | 24 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/2Pp4/3P4/2N1P3/PP3PPP/R1BQKBNR b KQkq -` | 0 | Be7 | b6 | 18 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P4/2N2NP1/PP2PP1P/R1BQKB1R b KQkq -` | 0 | Nbd7 | Be7 | 17 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P4/2N1PN2/PP3PPP/R1BQKB1R b KQkq -` | 0 | Nbd7 | Nc6 | 16 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P1B2/2N2N2/PP2PPPP/R2QKB1R b KQkq -` | 0 | Be7 | Bd6 | 16 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/2PP4/2N1PN2/PP2BPPP/R1BQK2R b KQkq -` | 112 | dxc4 | h6 | 15 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/2Pp1b2/3P4/4PN2/PP3PPP/RNBQKB1R b KQkq -` | 0 | e6 | g6 | 15 | 24 | s |

## Italienisch (Stufe 2, gepackt am 29.12.2026)

19 Abweichungen: 16 `s` (spielbar, 16 bis 37 Hundertstel Abstand), drei `u` (ungenau, 57 bis 71). Weiter mit
Handlungsbedarf: nach 1.e4 e5 2.Sf3 Sc6 3.Lc4 d6 4.c3 spielt das Repertoire gegen 4…Lg4 d3, der Vorrat Db3 (71 bei
Tiefe 30, Stufe 1: 76; 432 Partien), gegen 4…Sf6 d3, der Vorrat Sg5 (57 bei Tiefe 30, Stufe 1: 65; 330 Partien). Neu
ungenau, ohne Partien in `human.json`: nach 3…f5 4.d4 f4 spielt das Repertoire dxe5, der Vorrat Sxe5 (57). Die beiden
Stellungen mit weißer Dame auf d4 aus Stufe 1 (Dd5, g4) entfallen. Kein Fehler. Tiefe: 11 × 24, 8 × 30.
Gegenüber Stufe 1: 13 Stellungen in beiden Listen (Abstände verschoben), 6 entfallen, 6 neu.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 432 | d3 | Qb3 | 71 | 30 | u |
| `r1bqkb1r/ppp2ppp/2np1n2/4p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 330 | d3 | Ng5 | 57 | 30 | u |
| `r1bqkbnr/pppp2pp/2n5/4p3/2BPPp2/5N2/PPP2PPP/RNBQK2R w KQkq -` | 0 | dxe5 | Nxe5 | 57 | 24 | u |
| `r1bqk2r/1pp2pp1/p1np1n1p/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1 w kq -` | 0 | h3 | a4 | 37 | 30 | s |
| `r1bqk1nr/ppp2pp1/1bnp3p/8/2BPP3/5N2/PP3PPP/RNBQ1RK1 w kq -` | 212 | h3 | Nc3 | 29 | 24 | s |
| `r1bqk2r/ppp2ppp/2np4/2b1p3/2B1P1n1/2PP1N2/PP3PPP/RNBQ1RK1 w kq -` | 0 | h3 | b4 | 29 | 24 | s |
| `r1bqkbnr/pp1p1ppp/2p5/8/2BpP3/8/PPPP1PPP/RNBQ1RK1 w kq -` | 0 | c3 | Re1 | 28 | 24 | s |
| `r1bqk1nr/ppp1bppp/2np4/4p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 192 | a4 | Qb3 | 27 | 24 | s |
| `r1bqkb1r/ppp2pp1/2np1n1p/4p3/2B1P3/2P2N2/PP1P1PPP/RNBQ1RK1 w kq -` | 108 | d3 | d4 | 26 | 24 | s |
| `r1bqkbnr/pppp1pp1/7p/4n3/2BNP3/8/PPP2PPP/RNBQK2R w KQkq -` | 270 | Bb3 | Be2 | 25 | 30 | s |
| `r1bqk1nr/ppppbppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -` | 2207 | c3 | O-O | 24 | 30 | s |
| `r1bqk1nr/1ppp1ppp/p1n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 289 | O-O | d4 | 23 | 24 | s |
| `r2qk1nr/ppp2ppp/2np4/2b1p3/2B1P1b1/2P2N2/PP1P1PPP/RNBQ1RK1 w kq -` | 283 | d3 | h3 | 21 | 30 | s |
| `r2qk2r/ppp2ppp/2npbn2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w kq -` | 0 | Nbd2 | Bxe6 | 21 | 24 | s |
| `r1bqkb1r/pppp1ppp/5n2/8/2BpP3/8/PPPP1PPP/RNBQ1RK1 w kq -` | 0 | d3 | Re1 | 20 | 24 | s |
| `r1bq1rk1/ppp1bppp/2np1n2/4p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - -` | 108 | Re1 | a4 | 19 | 30 | s |
| `r1bqk2r/ppppbppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq -` | 1164 | c3 | Nc3 | 17 | 30 | s |
| `r1bqkb1r/ppp2ppp/2n5/3np1N1/2B5/3P4/PPP2PPP/RNBQK2R w KQkq -` | 104 | O-O | Nc3 | 16 | 24 | s |
| `r2qk1nr/ppp2pp1/2np3p/2b1p3/2B1P1b1/2PP1N2/PP3PPP/RNBQ1RK1 w kq -` | 0 | Re1 | h3 | 16 | 24 | s |

## Gegen Nebenzüge (`ander`, Stufe 2, gepackt am 29.12.2026)

91 Abweichungen: 89 `s` (spielbar, 15 bis 43 Hundertstel Abstand), zwei `u` (ungenau), beide in Stellungen ohne Partien in
`human.json`: nach 1.Sf3 d5 2.e4 dxe4 3.Se5 Sf6 4.Sc3 spielt das Repertoire Lf5, der Vorrat Dd4 (76); dazu dieselbe
Stellung wie in Caro-Kann (c5 statt Le7, 53), hier über Zugumstellung erreicht. Kein Fehler, kein Handlungsdruck. 32
Stellungen mit Partien, die häufigste nach 1.e3 d5 2.c3 (583 Partien: Repertoire c6, Vorrat e5, 38). Tiefe: 77 × 24, 14 × 30.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `rnbqkb1r/ppp1pppp/5n2/4N3/4p3/2N5/PPPP1PPP/R1BQKB1R b KQkq -` | 0 | Bf5 | Qd4 | 76 | 24 | u |
| `rn1qkbnr/pp3ppp/2p1p3/5bN1/3P4/2P5/PP3PPP/R1BQKBNR b KQkq -` | 0 | c5 | Be7 | 53 | 24 | u |
| `rn1qkbnr/pp2pppp/2p5/3p4/2P3b1/2N5/PP1PPPBP/R1BQK1NR b KQkq -` | 0 | dxc4 | d4 | 43 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/2P5/1P4P1/P2PPP1P/RNBQKBNR b KQkq -` | 0 | Nf6 | e5 | 39 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/8/2P1P3/PP1P1PPP/RNBQKBNR b KQkq -` | 583 | c6 | e5 | 38 | 30 | s |
| `rnbqkb1r/ppp1pppp/5n2/3p4/8/2PPP3/PP3PPP/RNBQKBNR b KQkq -` | 0 | c6 | e5 | 35 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p1b1/8/3P4/3B1NN1/PPP2PPP/R1BQK2R b KQkq -` | 0 | c5 | Nf6 | 35 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/8/2NP4/PPP1PPPP/R1BQKBNR b KQkq -` | 137 | c6 | e5 | 32 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/2Pp4/3P4/4P3/PP3PPP/RNBQKBNR b KQkq -` | 127 | e6 | e5 | 32 | 24 | s |
| `rnbqkb1r/pp2pppp/5n2/3pN3/3P4/8/PP2PPPP/RNBQKB1R b KQkq -` | 0 | Bf5 | e6 | 32 | 24 | s |
| `rn1qkb1r/pp3ppp/4pn2/3p1b2/3P4/2N1PN2/PP2BPPP/R1BQK2R b KQkq -` | 0 | Nbd7 | Nc6 | 31 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/8/1P4P1/P1PPPP1P/RNBQKBNR b KQkq -` | 212 | Nf6 | e5 | 30 | 24 | s |
| `rnbqkbnr/pp3ppp/2p5/3pp3/8/4P1PP/PPPP1PB1/RNBQK1NR b KQkq -` | 0 | Nf6 | Bd6 | 30 | 24 | s |
| `r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - -` | 0 | Nf6 | Bf6 | 30 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/3P1B2/2N2P2/PPP1P1PP/R2QKBNR b KQkq -` | 0 | e6 | Qb6 | 29 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/4PP2/3P4/PPP3PP/RNBQKBNR b KQkq -` | 115 | e6 | dxe4 | 28 | 24 | s |
| `rnbqkb1r/ppp1pppp/5n2/3p4/8/3P1N2/PPPNPPPP/R1BQKB1R b KQkq -` | 0 | e6 | c5 | 28 | 24 | s |
| `rnbqk1nr/ppp2ppp/3b4/3pp3/8/1P2P1P1/PBPP1P1P/RN1QKBNR b KQkq -` | 0 | c6 | Nf6 | 28 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/4N3/4p3/8/PPPP1PPP/RNBQKB1R b KQkq -` | 2149 | Nf6 | Nd7 | 27 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/8/3P2P1/PPP1PP1P/RNBQKBNR b KQkq -` | 246 | c6 | Nc6 | 27 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/5P2/3P4/PPP1P1PP/RNBQKBNR b KQkq -` | 186 | c6 | Nf6 | 27 | 24 | s |
| `rnbqkb1r/ppp1pppp/5n2/3p4/3P1P2/5N2/PPP1P1PP/RNBQKB1R b KQkq -` | 171 | c6 | Bf5 | 27 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/8/3P1NP1/PPP1PPBP/RNBQK2R b KQkq -` | 0 | Bf5 | Nbd7 | 27 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/3P4/2N5/PPP1PPPP/R1BQKBNR b KQkq -` | 20306 | c6 | Nf6 | 26 | 30 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/5P2/4P3/PPPP2PP/RNBQKBNR b KQkq -` | 422 | c6 | g6 | 26 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R b KQkq -` | 130 | Nbd7 | Bd6 | 26 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p2B1/3P4/2N2N2/PPP1PPPP/R2QKB1R b KQkq -` | 128 | Bf5 | Ne4 | 26 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/4P3/3P4/PPPN1PPP/R1BQKBNR b KQkq -` | 0 | e6 | e5 | 26 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/4P3/3P4/PPP2PPP/RNBQKBNR b KQkq -` | 2531 | c6 | dxe4 | 25 | 30 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/2P5/4P3/PPQP1PPP/RNB1KBNR b KQkq -` | 0 | Nf6 | e5 | 25 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p3/5b2/3PN3/4BP2/PPP3PP/R2QKBNR b KQkq -` | 0 | Nf6 | Bxe4 | 25 | 24 | s |
| `rn1qkbnr/pp3pp1/2p1p1bp/4N3/3P3P/6N1/PPP2PP1/R1BQKB1R b KQkq -` | 0 | Ne7 | Bh7 | 24 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/5P2/5N2/PPPPP1PP/RNBQKB1R b KQkq -` | 3789 | c6 | g6 | 23 | 30 | s |
| `rnbqkb1r/ppp1pppp/5n2/3p2B1/8/3P1N2/PPP1PPPP/RN1QKB1R b KQkq -` | 0 | c6 | c5 | 23 | 24 | s |
| `rnbqkbnr/ppp2ppp/8/3pp3/8/3PBP2/PPP1P1PP/RN1QKBNR b KQkq -` | 0 | Nf6 | Qh4+ | 23 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3pN3/8/4P3/PPPP1PPP/RNBQKB1R b KQkq -` | 0 | Nf6 | Nd7 | 22 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/2P5/6P1/PP1PPPBP/RNBQK1NR b KQkq -` | 0 | Nf6 | e5 | 22 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/2P5/4P3/PP1P1PPP/RNBQKBNR b KQkq -` | 0 | Nf6 | e5 | 22 | 24 | s |
| `rnbqkbnr/ppp2ppp/8/3pp3/6P1/3P1P2/PPP1P2P/RNBQKBNR b KQkq -` | 0 | Be7 | Qh4+ | 22 | 24 | s |
| `rnbqkb1r/ppp2ppp/5n2/3pp3/8/2NP2P1/PPP1PPBP/R1BQK1NR b KQkq -` | 0 | Be7 | d4 | 22 | 24 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/2Pp4/3P4/4PP2/PP4PP/RNBQKBNR b KQkq -` | 0 | Nbd7 | b6 | 22 | 24 | s |
| `rn1qkb1r/ppp2ppp/4pn2/3p1b2/3P1P2/3BPN2/PPP3PP/RNBQK2R b KQkq -` | 0 | c6 | Be7 | 22 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/2PP1B2/4PN2/PP1N1PPP/R2QKB1R b KQkq -` | 0 | dxc4 | a5 | 22 | 24 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/4N3/2pP4/6P1/PP2PPBP/RNBQK2R b KQkq -` | 0 | Be7 | Bb4+ | 22 | 30 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/2P5/5N2/PP1PPPPP/RNBQKB1R b KQkq -` | 1618 | c6 | d4 | 21 | 30 | s |
| `rnbqkb1r/pp2pppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR b KQkq -` | 214 | Bf5 | Ne4 | 21 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5NP1/PP2PP1P/RNBQKB1R b KQkq -` | 160 | dxc4 | g6 | 21 | 30 | s |
| `rnbqkbnr/pp2pppp/8/3pP3/8/8/PP1P1PPP/RNBQKBNR b KQkq -` | 150 | Bf5 | Qa5 | 21 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/2PP4/2NBPN2/PP3PPP/R1BQK2R b KQkq -` | 130 | dxc4 | Bg6 | 21 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p2B1/3P4/2N2N2/PP2PPPP/R2QKB1R b KQkq -` | 114 | Nbd7 | Qb6 | 21 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/3p1b2/2PP4/4PN2/PP2BPPP/RNBQK2R b KQkq -` | 0 | dxc4 | e6 | 21 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR b KQkq -` | 124 | c6 | Nf6 | 20 | 24 | s |
| `rnbqkb1r/ppp1pppp/5n2/3p4/8/2PP1N2/PP2PPPP/RNBQKB1R b KQkq -` | 0 | c6 | c5 | 20 | 24 | s |
| `rnbqkbnr/ppp2ppp/8/3pp3/8/3P1P2/PPPNP1PP/R1BQKBNR b KQkq -` | 0 | Nf6 | Nc6 | 20 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/3P4/3BP3/PPPN1PPP/R1BQK1NR b KQkq -` | 0 | e6 | Bg4 | 20 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/2Pp1b2/3P4/2N1P3/PP3PPP/R1BQKBNR b KQkq -` | 0 | e6 | Nbd7 | 20 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/2P5/4P3/PP1P1PPP/RNBQKBNR b KQkq -` | 931 | c6 | e6 | 19 | 30 | s |
| `rnbqkb1r/ppp1pppp/5n2/3p4/8/3PPN2/PPP2PPP/RNBQKB1R b KQkq -` | 0 | c6 | c5 | 19 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/2P5/P3P3/1P1P1PPP/RNBQKBNR b KQkq -` | 0 | Nf6 | e5 | 19 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/3P4/2P1P3/PP2NPPP/RNBQKB1R b KQkq -` | 0 | e6 | Nbd7 | 19 | 24 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/3PB3/PPP2PPP/RN1QKBNR b KQkq -` | 0 | Bf5 | d4 | 19 | 24 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/2Pp4/3P4/4PN2/PP3PPP/RNBQKB1R b KQkq -` | 0 | Nbd7 | b6 | 19 | 24 | s |
| `rnbqkb1r/pp2pppp/5n2/3p4/3P4/2N2N2/PP2PPPP/R1BQKB1R b KQkq -` | 354 | e6 | Nc6 | 18 | 30 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/8/2N1P3/PPPP1PPP/R1BQKBNR b KQkq -` | 334 | c6 | Nf6 | 18 | 24 | s |
| `rnbqkb1r/ppp1pppp/5n2/3p4/3P4/4P3/PPP2PPP/RNBQKBNR b KQkq -` | 0 | c6 | c5 | 18 | 24 | s |
| `rn1qkbnr/ppp1pppp/8/3p4/6b1/7P/PPPPPPB1/RNBQK1NR b KQkq -` | 0 | Bf5 | Bh5 | 18 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/3P4/2N2NP1/PPP1PP1P/R1BQKB1R b KQkq -` | 0 | Bf5 | h6 | 18 | 24 | s |
| `rnbqkbnr/pp3ppp/2p5/3pp3/8/4P1P1/PPPPNPBP/RNBQK2R b KQkq -` | 0 | Nf6 | h5 | 18 | 30 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/2Pp4/3P4/2N1P3/PP3PPP/R1BQKBNR b KQkq -` | 0 | Be7 | b6 | 18 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/2P1P3/3P4/PP3PPP/RNBQKBNR b KQkq -` | 0 | dxc4 | dxe4 | 17 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P4/2N2NP1/PP2PP1P/R1BQKB1R b KQkq -` | 0 | Nbd7 | Be7 | 17 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/8/4P1P1/PPPP1P1P/RNBQKBNR b KQkq -` | 352 | Nf6 | e5 | 16 | 24 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/8/P1P1P3/1P1P1PPP/RNBQKBNR b KQkq -` | 0 | Nf6 | e5 | 16 | 24 | s |
| `rnbqkb1r/ppp1pppp/5n2/3p4/2P5/4PQ2/PP1P1PPP/RNB1KBNR b KQkq -` | 0 | c6 | d4 | 16 | 24 | s |
| `rnbqkbnr/ppp2ppp/8/3pp3/8/3P1PP1/PPP1P2P/RNBQKBNR b KQkq -` | 0 | Nf6 | h5 | 16 | 24 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/4P1P1/PP1P1P1P/RNBQKBNR b KQkq -` | 0 | Nf6 | e5 | 16 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P4/2N1PN2/PP3PPP/R1BQKB1R b KQkq -` | 0 | Nbd7 | Nc6 | 16 | 24 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P1B2/2N2N2/PP2PPPP/R2QKB1R b KQkq -` | 0 | Be7 | Bd6 | 16 | 24 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/8/4PN2/PPPP1PPP/RNBQKB1R b KQkq -` | 1248 | c6 | c5 | 15 | 30 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/8/3PP3/PPP2PPP/RNBQKBNR b KQkq -` | 1186 | Nf6 | e5 | 15 | 30 | s |
| `rnbqkbnr/ppp2ppp/8/3pp3/8/3P2P1/PPP1PPBP/RNBQK1NR b KQkq -` | 1066 | c6 | Nf6 | 15 | 30 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/3P1N2/PPP2PPP/RNBQKB1R b KQkq -` | 523 | Bf5 | Nc6 | 15 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/8/5NP1/PPPPPPBP/RNBQ1RK1 b kq -` | 155 | Bf5 | Bg4 | 15 | 30 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/2PP4/2N1PN2/PP2BPPP/R1BQK2R b KQkq -` | 112 | dxc4 | h6 | 15 | 24 | s |
| `rnbqkbnr/ppp2ppp/8/3pp3/8/2PP1P2/PP2P1PP/RNBQKBNR b KQkq -` | 0 | Nf6 | Nc6 | 15 | 24 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/3P4/2NBP3/PPP2PPP/R1BQK1NR b KQkq -` | 0 | e6 | c5 | 15 | 24 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/3P4/PPP1BPPP/RNBQK1NR b KQkq -` | 0 | Bf5 | Nc6 | 15 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/2Pp1b2/3P4/4PN2/PP3PPP/RNBQKB1R b KQkq -` | 0 | e6 | g6 | 15 | 24 | s |
| `rn1qkbnr/pp2pppp/2p5/2N2b2/3P4/8/PPP2PPP/R1BQKBNR b KQkq -` | 0 | e6 | e5 | 15 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/3P1B2/2PBPN2/PP3PPP/RN1QK2R b KQkq -` | 0 | Nbd7 | Bd6 | 15 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/3P1B1N/2N1P3/PPP2PPP/R2QKB1R b KQkq -` | 0 | Nbd7 | Bg6 | 15 | 24 | s |
