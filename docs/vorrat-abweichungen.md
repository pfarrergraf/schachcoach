# Vorrat: Abweichungen vom Repertoire (für die Spur bt)

Eigene Stellungen im Paket, an denen der Repertoirezug aus `repertoire.json` (Tiefe 16) nach dem Vorrat (Tiefe 20 bis 30)
nicht der beste ist und auch nicht „gleich gut“ (Abstand ab 15 Hundertstel). Erzeugt mit `node tools/vorrat.mjs pruefen <system>` (Zeilen aus `abweichungen(P)`) am gepackten Paket. Sortiert nach Abstand,
`p` = Partien an der Stellung (`human.json`, 0 = ohne Statistik). Art: `s` spielbar (15 bis 49), `u` ungenau (50 bis 149),
`f` Fehler (ab 150).

## Londoner System (Stufe 1, gepackt am 29.12.2026)

99 Abweichungen, alle `s` (spielbar); keine ungenau, kein Fehler. Tiefe: 78 × 20, 17 × 24, 4 × 30. Stufe 2 (Tiefe 24
und 30) kann die Liste noch verschieben.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `r1bqkb1r/1pp1pppp/p1n2n2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 574 | c3 | c4 | 41 | 20 | s |
| `rnbqkb1r/p2ppppp/5n2/1ppP4/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 0 | c4 | e4 | 41 | 20 | s |
| `r2qkbnr/pp2pppp/2n5/2pp1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | Bb5 | 40 | 20 | s |
| `rnbqkbnr/ppp2ppp/8/3pP3/8/8/PPP1PPPP/RNBQKBNR w KQkq d6` | 481 | Nf3 | e4 | 39 | 24 | s |
| `rn1qkb1r/ppp1ppp1/5n1p/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 123 | Nbd2 | c4 | 39 | 20 | s |
| `rnbqkbnr/pp1ppppp/8/3P4/2p5/8/PPP1PPPP/RNBQKBNR w KQkq -` | 0 | Nc3 | e4 | 38 | 24 | s |
| `rn1qkbnr/pp2ppp1/2p4p/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | c4 | 38 | 20 | s |
| `rnbqk1nr/ppp1bppp/3pp3/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | c4 | 37 | 20 | s |
| `rn1qkb1r/pp2pppp/2p2n2/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 463 | c3 | c4 | 35 | 20 | s |
| `r1bqkbnr/pp1npppp/2pp4/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | e4 | 35 | 20 | s |
| `rnbqkbnr/pp2ppp1/2pp3p/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | e4 | 34 | 20 | s |
| `rnbqk1nr/pppp1ppp/8/2b1P3/8/8/PPP1PPPP/RNBQKBNR w KQkq -` | 3325 | Nf3 | Nc3 | 33 | 30 | s |
| `r2qkbnr/ppp1pppp/2n5/3p1b2/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 3870 | Nf3 | c4 | 32 | 24 | s |
| `r2qkbnr/ppp1ppp1/2n4p/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 107 | Bd3 | c4 | 32 | 20 | s |
| `r1bqk1nr/pppnppbp/3p2p1/8/3PP3/2P2N2/PP3PPP/RNBQKB1R w KQkq -` | 0 | Nbd2 | Bc4 | 32 | 20 | s |
| `rnbqkbnr/pppppp1p/6p1/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 15902 | Nf3 | e4 | 30 | 24 | s |
| `r2qkb1r/pp1npppp/2p2n2/3p4/3P1Bb1/4PN2/PPPN1PPP/R2QKB1R w KQkq -` | 0 | Bd3 | h3 | 30 | 20 | s |
| `rnbqkb1r/pp2pppp/3p1n2/2pP4/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 0 | e3 | c4 | 29 | 20 | s |
| `r2qkbnr/pp1npppp/2p5/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | c4 | 29 | 20 | s |
| `rnbqkbnr/ppp1pppp/3p4/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 12948 | Bf4 | e4 | 28 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/2PP1B2/4PN2/PP3PPP/RN1QKB1R w KQkq -` | 227 | Nbd2 | Qb3 | 28 | 20 | s |
| `r1bqkb1r/ppppnppp/2n5/4P3/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 178 | Bf4 | Nc3 | 28 | 20 | s |
| `r2qkbnr/pppb1ppp/2n1p3/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 115 | c3 | c4 | 28 | 20 | s |
| `r1bqkbnr/pppn1ppp/3pp3/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | e4 | 28 | 20 | s |
| `r2qkb1r/pp3ppp/2n1pn2/2pp4/3P1Bb1/2P1PN2/PP1N1PPP/R2QKB1R w KQkq -` | 0 | Bd3 | Qb3 | 28 | 20 | s |
| `rnbqk1nr/pp1pppbp/2p3p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq -` | 391 | c3 | Be2 | 27 | 20 | s |
| `rnbqk1nr/p1ppppbp/1p4p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq -` | 806 | Bf4 | Nc3 | 26 | 20 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/2pP1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 174 | Ne5 | b3 | 26 | 20 | s |
| `r2qkbnr/1pp1pppp/p1n5/3p4/3P1Bb1/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 133 | Nbd2 | c4 | 26 | 20 | s |
| `rnbqkbnr/pp2pp1p/2pp2p1/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | Nc3 | 26 | 20 | s |
| `rnbqkbnr/pp1ppppp/2p5/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 15145 | Bf4 | Nd2 | 25 | 24 | s |
| `r1bqkbnr/1pp1pppp/p1n5/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 842 | Nf3 | c4 | 25 | 24 | s |
| `r1bqk1nr/ppp2ppp/2nbp3/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 629 | c3 | Bg3 | 25 | 24 | s |
| `rnbqkbnr/pp1p1ppp/2p1p3/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 423 | Nf3 | e4 | 25 | 24 | s |
| `r2qkbnr/1pp1pppp/p1n5/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 366 | c3 | c4 | 25 | 20 | s |
| `rnbqkbnr/ppp1pp1p/3p2p1/8/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 283 | Bf4 | c4 | 25 | 24 | s |
| `rnbqkbnr/pp3ppp/4p3/3p4/2pP1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 158 | c3 | b3 | 25 | 20 | s |
| `rnbqk2r/pppp1ppp/3bpn2/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Bg3 | Bxd6 | 25 | 20 | s |
| `r1bqkbnr/ppp2ppp/2npp3/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | c4 | 25 | 20 | s |
| `rn1qkb1r/pp3ppp/4pn2/2pp1b2/2PP1B2/4PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Qb3 | cxd5 | 25 | 20 | s |
| `rnbqk1nr/pp1p1pbp/4p1p1/8/3PP3/5N2/PP3PPP/RNBQKB1R w KQkq -` | 0 | Nc3 | h4 | 25 | 20 | s |
| `rn1qkb1r/1pp1pppp/p4n2/3p1b2/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 142 | c3 | c4 | 24 | 20 | s |
| `r1bqkbnr/ppp3pp/2n1pp2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 133 | Bg3 | c4 | 24 | 20 | s |
| `rnbqkb1r/pp2pppp/2pp1n2/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 111 | e3 | Nc3 | 24 | 20 | s |
| `rn1qkbnr/pp2pppp/2pp4/8/3P1Bb1/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | e4 | 24 | 20 | s |
| `rnbqkbnr/pp3ppp/3pp3/2pP4/8/2N5/PPP1PPPP/R1BQKBNR w KQkq -` | 0 | Nf3 | e4 | 24 | 20 | s |
| `r2qkb1r/1pp1pppp/p1n2n2/3p4/3P1Bb1/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | Qb3 | 24 | 20 | s |
| `rnbqkb1r/pp1ppppp/5n2/2p5/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 603 | e3 | d5 | 23 | 24 | s |
| `rnbqk2r/ppp1bppp/3ppn2/8/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 128 | c3 | h3 | 23 | 20 | s |
| `rnb1kbnr/ppq1pppp/2pp4/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | e3 | h3 | 23 | 20 | s |
| `r1b1kb1r/pp2pppp/1qn2n2/2pp4/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Qb3 | Qc2 | 23 | 20 | s |
| `rnbqk2r/pp3ppp/3bpn2/3p4/3P1B2/2P2N2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Bg3 | Bxd6 | 23 | 20 | s |
| `rnbqr1k1/ppp1ppbp/3p1np1/8/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQ -` | 0 | Bd3 | Bc4 | 23 | 20 | s |
| `r1bqk1nr/pppp1ppp/2n5/2b1P3/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 708 | Bf4 | Nc3 | 22 | 20 | s |
| `rnbqkbnr/pp1p1p1p/2p1p1p1/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | e4 | 22 | 20 | s |
| `r1bq1rk1/pppnppbp/3p1np1/8/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQ -` | 0 | Bd3 | Bg3 | 22 | 20 | s |
| `rnbqkbnr/pppp1ppp/4p3/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 37532 | Bf4 | e4 | 21 | 24 | s |
| `rnbqk1nr/ppp1ppbp/3p2p1/8/3PP3/5N2/PPP2PPP/RNBQKB1R w KQkq -` | 4503 | c3 | Be3 | 21 | 24 | s |
| `rnbqkb1r/ppp1pppp/3p1n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 2854 | e3 | Nc3 | 21 | 24 | s |
| `rnbqkb1r/pp1ppppp/5n2/2pP4/8/8/PPP1PPPP/RNBQKBNR w KQkq -` | 500 | Nf3 | Nc3 | 21 | 30 | s |
| `r1bqkb1r/pppnpppp/3p1n2/8/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 164 | Nf3 | h3 | 21 | 20 | s |
| `r1bqkb1r/ppp1pppp/2n5/3p3n/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 122 | c3 | Bg3 | 21 | 20 | s |
| `r1bqkb1r/pppnpppp/3p1n2/8/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 119 | c3 | Nc3 | 21 | 20 | s |
| `rnb1kbnr/pp3ppp/1q2p3/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 119 | Nbd2 | c4 | 21 | 20 | s |
| `rnbqkb1r/pp1p1ppp/4pn2/2pP4/8/2N5/PPP1PPPP/R1BQKBNR w KQkq -` | 100 | Nf3 | e4 | 21 | 20 | s |
| `r1bqkb1r/ppp2ppp/2n1p3/3p4/3PnB2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | h3 | h4 | 21 | 20 | s |
| `r1bqk1nr/ppp2pbp/2np2p1/4p3/3PP3/2PB1N2/PP3PPP/RNBQK2R w KQkq -` | 0 | Nbd2 | h3 | 21 | 20 | s |
| `rnbq1rk1/p1p2ppp/1p1bpn2/3p4/3P4/4PNB1/PPPN1PPP/R2QKB1R w KQ -` | 0 | Bf4 | c3 | 21 | 20 | s |
| `rnbqkbnr/pppp2pp/5p2/4P3/8/8/PPP1PPPP/RNBQKBNR w KQkq -` | 1883 | Nf3 | e4 | 20 | 30 | s |
| `rnbqkbnr/ppp2ppp/3pp3/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 1028 | Nf3 | e4 | 19 | 24 | s |
| `rnbqk2r/ppp2ppp/3bp3/3p4/3Pn3/4PNB1/PPP2PPP/RN1QKB1R w KQkq -` | 136 | c3 | a3 | 19 | 20 | s |
| `rnbqk1nr/ppp2pbp/3pp1p1/8/3PP3/2P2N2/PP3PPP/RNBQKB1R w KQkq -` | 0 | Bf4 | a4 | 19 | 20 | s |
| `r2qkb1r/ppp1pppp/2n2n2/8/2pP1Bb1/4PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | h3 | Nc3 | 19 | 20 | s |
| `rnbqk2r/ppp1ppbp/3p1np1/8/3PP3/2P2N2/PP3PPP/RNBQKB1R w KQkq -` | 323 | Nbd2 | Bd3 | 18 | 20 | s |
| `rn1qkb1r/ppp2pp1/4pn1p/3p1b2/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | Qb3 | 18 | 20 | s |
| `rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq -` | 200264 | Bf4 | c4 | 17 | 30 | s |
| `r1bqk1nr/pp1pppbp/2n3p1/8/3PP3/5N2/PP3PPP/RNBQKB1R w KQkq -` | 423 | h3 | Nc3 | 17 | 20 | s |
| `r1bqkb1r/ppp1ppp1/2n2n1p/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 282 | c3 | c4 | 17 | 20 | s |
| `r1bqkb1r/pppn1ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 151 | c3 | Nbd2 | 17 | 20 | s |
| `rn1qk1nr/ppp2ppp/3bp3/3p1b2/2PP1B2/2N5/PP2PPPP/R2QKBNR w KQkq -` | 0 | Bg3 | Bxd6 | 17 | 20 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P1B2/5N2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | Bd3 | 17 | 20 | s |
| `rn1qkb1r/ppp2ppp/4pn2/3p4/2PP1B2/4PN2/PP3PPP/Rb1QKB1R w KQkq -` | 0 | Qxb1 | Rxb1 | 17 | 20 | s |
| `r1bqk2r/ppp1ppbp/2np1np1/8/3P1B2/2P1PN2/PP3PPP/RN1QKB1R w KQkq -` | 0 | Nbd2 | h3 | 17 | 20 | s |
| `rnbq1rk1/ppp2ppp/4pn2/3p4/3P4/4PNP1/PPP2PP1/RN1QKB1R w KQ -` | 0 | c3 | Nc3 | 17 | 20 | s |
| `rn1qk2r/pp2bppp/2p1pn2/3p1b2/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq -` | 0 | h3 | Qb3 | 17 | 20 | s |
| `r1bqk2r/pp2bppp/2n1p3/2pp3n/3P1B2/2PBPN2/PP1N1PPP/R2QK2R w KQkq -` | 0 | Bg3 | dxc5 | 17 | 20 | s |
| `r1bqk2r/ppp2ppp/2nbpn2/3p4/3P4/4PNB1/PPP2PPP/RN1QKB1R w KQkq -` | 271 | c3 | Nbd2 | 16 | 20 | s |
| `r1bqkbnr/1pp2ppp/p1n1p3/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 191 | c3 | Nbd2 | 16 | 20 | s |
| `rnbqk1nr/pppp2pp/5p2/2b1P3/8/5N2/PPP1PPPP/RNBQKB1R w KQkq -` | 127 | Bf4 | Nc3 | 16 | 20 | s |
| `r1bqk1nr/ppp2ppp/2n1p3/3p4/1b1P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 104 | c3 | Nbd2 | 16 | 20 | s |
| `r2qkb1r/pp3ppp/2n1pn2/2pp1b2/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq -` | 0 | Ne5 | Bb5 | 16 | 20 | s |
| `rn1qk2r/pp3ppp/2pbpn2/3p1b2/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq -` | 0 | Bg3 | Ne5 | 16 | 20 | s |
| `rn1q1rk1/ppp1ppbp/3p1np1/8/3P1Bb1/2P1PN2/PP1N1PPP/R2QKB1R w KQ -` | 0 | Bg3 | Bc4 | 16 | 20 | s |
| `rn1qkbnr/pp2pppp/2p5/3p1b2/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 1228 | Nf3 | c4 | 15 | 24 | s |
| `rnbqkbnr/p1pp1ppp/1p2p3/8/3P1B2/8/PPP1PPPP/RN1QKBNR w KQkq -` | 419 | Nc3 | e4 | 15 | 24 | s |
| `r1bqkb1r/ppp1pppp/2n5/3p4/3PnB2/4PN2/PPP2PPP/RN1QKB1R w KQkq -` | 167 | c3 | Bb5 | 15 | 20 | s |
| `rnb1kbnr/pp1p1ppp/1q2p3/2p5/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq -` | 0 | Nf3 | Nc3 | 15 | 20 | s |
| `r2qkbnr/ppp1pppp/2np4/5b2/3P1B2/5N2/PPP1PPPP/RN1QKB1R w KQkq -` | 0 | c3 | Nbd2 | 15 | 20 | s |
| `rnbqk1nr/ppp2pp1/4p2p/3p4/3P1P2/5N2/PPP2PPP/RN1QKB1R w KQkq -` | 0 | c3 | h4 | 15 | 20 | s |

## Caro-Kann (Stufe 1, gepackt am 29.12.2026)

51 Abweichungen: 50 `s` (spielbar), eine `u` (ungenau: in der Stellung mit weißem Springer auf g5 spielt das Repertoire
c5, der Vorrat Le7, 58 Hundertstel Abstand, ohne Partien in `human.json`); kein Fehler. Tiefe: 45 × 20, 6 × 24. Stufe 2 kann die Liste noch verschieben.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `rn1qkbnr/pp3ppp/2p1p3/5bN1/3P4/2P5/PP3PPP/R1BQKBNR b KQkq -` | 0 | c5 | Be7 | 58 | 20 | u |
| `rn1qkbnr/pp3ppp/2p1p3/5b2/3PN3/4BP2/PPP3PP/R2QKBNR b KQkq -` | 0 | Nf6 | Bxe4 | 44 | 20 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppPb2/3P4/2NB1N2/PPP2PPP/R1BQK2R b KQkq -` | 0 | Bg6 | Bxd3 | 43 | 20 | s |
| `r2qkbnr/pp3ppp/2n1p3/2ppP1B1/3P2b1/2P2N2/PP2BPPP/RN1QK2R b KQkq -` | 0 | Qb6 | Be7 | 42 | 20 | s |
| `rnbqkbnr/pp2pppp/2p5/3pP3/8/2N5/PPPP1PPP/R1BQKBNR b KQkq -` | 374 | Bf5 | d4 | 34 | 20 | s |
| `r2qkbnr/pp2pppp/2n5/1B1p1b2/3P4/2N2N2/PPP2PPP/R1BQK2R b KQkq -` | 271 | e6 | a6 | 33 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pP3/2PP4/3Q4/PP3PPP/RNB1K1NR b KQkq -` | 0 | c5 | dxc4 | 32 | 20 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/4P3/3P4/PPPN1PPP/R1BQKBNR b KQkq -` | 0 | e6 | e5 | 30 | 20 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/3PB3/PPP2PPP/RN1QKBNR b KQkq -` | 0 | Bf5 | d4 | 30 | 20 | s |
| `rn1qkbnr/pp3ppp/2p1p1b1/8/3P4/4BNN1/PPP2PPP/R2QKB1R b KQkq -` | 0 | Nf6 | Bd6 | 30 | 20 | s |
| `r1bq1rk1/pp2bppp/2n1p3/3n4/3P4/2NB1N2/PP3PPP/R1BQR1K1 b - -` | 0 | Nf6 | Bf6 | 30 | 20 | s |
| `rnbqkb1r/pp2pppp/5n2/3p4/3P4/2N2N2/PPP2PPP/R1BQKB1R b KQkq -` | 2354 | Bf5 | Nc6 | 28 | 24 | s |
| `rn1qkbnr/pp3ppp/2p1p1b1/8/3P4/3B1NN1/PPP2PPP/R1BQK2R b KQkq -` | 0 | c5 | Nf6 | 27 | 20 | s |
| `rn1qkbnr/pp2pppp/8/3p1b2/3P4/2N2N2/PPP2PPP/R1BQKB1R b KQkq -` | 1131 | Nf6 | Nc6 | 26 | 24 | s |
| `r1bqkb1r/pp2pppp/2n2n2/3p4/3P4/2PB1N2/PP3PPP/RNBQK2R b KQkq -` | 122 | e6 | Bg4 | 26 | 20 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/4P3/3P4/PPP1BPPP/RNBQK1NR b KQkq -` | 0 | e6 | e5 | 25 | 20 | s |
| `rn1qkbnr/pp3ppp/4p3/3p1b2/5B2/1B1P4/PPP2PPP/RN1QK1NR b KQkq -` | 0 | Nf6 | Nc6 | 25 | 20 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/3P1N2/PPP2PPP/RNBQKB1R b KQkq -` | 523 | Bf5 | Nc6 | 24 | 20 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppPb2/3P4/2P1BN2/PP3PPP/RN1QKB1R b KQkq -` | 0 | Nd7 | Qb6 | 24 | 20 | s |
| `r2qkbnr/pp3ppp/2n1p3/2ppP3/3P2b1/2P1BN2/PP2BPPP/RN1QK2R b KQkq -` | 0 | Qb6 | Nh6 | 24 | 20 | s |
| `r1bqkbnr/pp2pppp/2n5/1B1p4/8/2N2N2/PPPP1PPP/R1BQK2R b KQkq -` | 321 | Bf5 | e6 | 23 | 20 | s |
| `r1bqkb1r/pp2pppp/2n2n2/3p4/2PP4/2N2N2/PP3PPP/R1BQKB1R b KQkq -` | 111 | Bf5 | Bg4 | 23 | 20 | s |
| `r2qkbnr/pp3ppp/2n1p3/1B1p4/3P2b1/5N1P/PPP2PP1/RNBQ1RK1 b kq -` | 0 | Bf5 | Bh5 | 23 | 20 | s |
| `rn1qkbnr/pp3pp1/2p1p1bp/4N3/3P3P/6N1/PPP2PP1/R1BQKB1R b KQkq -` | 0 | Ne7 | Bh7 | 23 | 20 | s |
| `r2qkbnr/pp3ppp/2n1p3/3pPb2/3N4/2P5/PP2BPPP/RNBQ1RK1 b kq -` | 0 | Bg6 | Nge7 | 23 | 20 | s |
| `r1bqkb1r/pp2pppp/2n2n2/1B1p4/3P4/2N2N2/PPP2PPP/R1BQK2R b KQkq -` | 813 | e6 | Bg4 | 22 | 20 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/2N2Q2/PPPP1PPP/R1B1KBNR b KQkq -` | 292 | e6 | Nf6 | 22 | 20 | s |
| `rnbqkbnr/pp2pppp/2p5/3p4/4PP2/3P4/PPP3PP/RNBQKBNR b KQkq -` | 115 | e6 | dxe4 | 20 | 20 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p4/4P3/2N2QPP/PPPP1PB1/R1B1K2R b KQkq -` | 0 | Qb6 | Bc5 | 20 | 20 | s |
| `rnbqkbnr/pp2pppp/8/3p4/8/2N2N2/PPPP1PPP/R1BQKB1R b KQkq -` | 2148 | Bf5 | Nc6 | 19 | 24 | s |
| `r1bqkbnr/pp2pppp/2n5/3p4/3P4/3B1N2/PPP2PPP/RNBQK2R b KQkq -` | 336 | Nf6 | Bg4 | 19 | 20 | s |
| `rn1qkbnr/pp2pppp/8/3p1b2/8/2NP1N2/PPP2PPP/R1BQKB1R b KQkq -` | 0 | e6 | Nc6 | 19 | 20 | s |
| `rn1qkbnr/pp3ppp/4p3/3p1b2/3P4/1BP5/PP3PPP/RNBQK1NR b KQkq -` | 0 | Nc6 | Bd6 | 19 | 20 | s |
| `r2qkbnr/pp3ppp/2n1p3/1B1p4/3P4/5Q1P/PPP2PP1/RNB2RK1 b kq -` | 0 | Nf6 | a6 | 19 | 20 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pPb2/2PP4/5N2/PP3PPP/RNBQKB1R b KQkq -` | 302 | Ne7 | Bb4+ | 18 | 20 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P1P2/3B4/PPP3PP/RNBQK1NR b KQkq -` | 182 | Ne7 | Nh6 | 18 | 20 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppPbB1/3P4/2N2N2/PPP2PPP/R2QKB1R b KQkq -` | 0 | Qb6 | Be7 | 18 | 20 | s |
| `r2qkbnr/pp3ppp/2n1p3/1B1p4/3P1Bb1/5N2/PPP2PPP/RN1Q1RK1 b kq -` | 0 | Ne7 | Qf6 | 18 | 20 | s |
| `r1bqkbnr/pp2pppp/2n5/1B1p4/8/5N2/PPPP1PPP/RNBQ1RK1 b kq -` | 274 | Bf5 | a6 | 17 | 20 | s |
| `r2qkbnr/pp3ppp/2n1p3/1BppP3/3P4/2P2Q1P/PP3PP1/RNB1K2R b KQkq -` | 113 | Ne7 | cxd4 | 17 | 20 | s |
| `r1bqkbnr/pp2pppp/2n5/1B1p4/8/5Q2/PPPP1PPP/RNB1K1NR b KQkq -` | 0 | Nf6 | e5 | 17 | 20 | s |
| `rn1qkbnr/pp3pp1/2p1p3/3pP2p/3P3P/3Q1N2/PPP2PP1/RNB1K2R b KQkq -` | 0 | c5 | Qa5+ | 17 | 20 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pP3/3P4/3Q1N2/PPP2PPP/RNB1K2R b KQkq -` | 1781 | Qa5+ | c5 | 16 | 24 | s |
| `rn1qkbnr/pp2pppp/2p3b1/8/3P4/2P3N1/PP3PPP/R1BQKBNR b KQkq -` | 0 | e6 | Nf6 | 16 | 20 | s |
| `rn1qkbnr/pp3ppp/4p3/3p1b2/3P1B2/1B6/PPP2PPP/RN1QK1NR b KQkq -` | 0 | Nf6 | Nc6 | 16 | 20 | s |
| `r2qkbnr/pp3ppp/2n1p3/1B1p4/3P2b1/2P2N2/PP3PPP/RNBQ1RK1 b kq -` | 0 | Qb6 | Bd6 | 16 | 20 | s |
| `rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/2N2N2/PPP2PPP/R1BQKB1R b KQkq -` | 1488 | c5 | a6 | 15 | 24 | s |
| `rnbqkb1r/pp2pppp/5n2/3p2B1/3P4/2N5/PPP2PPP/R2QKBNR b KQkq -` | 322 | Bf5 | Nc6 | 15 | 20 | s |
| `r1bqkb1r/pp2pppp/2n2n2/1B1p2B1/3P4/2N5/PPP2PPP/R2QK1NR b KQkq -` | 0 | Bf5 | h6 | 15 | 20 | s |
| `r2qkbnr/pp2pppp/2n5/1B1p4/3P2b1/3Q1N2/PPP2PPP/RNB1K2R b KQkq -` | 0 | Nf6 | Bxf3 | 15 | 20 | s |
| `rn1qkbnr/pp3ppp/4p3/2ppP1B1/3P2b1/5N2/PPP1BPPP/RN1QK2R b KQkq -` | 0 | Ne7 | Be7 | 15 | 20 | s |

## Slawisch (Stufe 1, gepackt am 29.12.2026)

20 Abweichungen, alle `s` (spielbar, 16 bis 37 Hundertstel Abstand); keine ungenau, kein Fehler. Tiefe: 16 × 20, 4 × 24.
Stufe 2 kann die Liste noch verschieben.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `rnbqkb1r/pp2pppp/5n2/3pN3/3P4/8/PP2PPPP/RNBQKB1R b KQkq -` | 0 | Bf5 | Nc6 | 37 | 20 | s |
| `rn1qkb1r/pp3ppp/4pn2/3p1b2/3P4/2N1PN2/PP2BPPP/R1BQK2R b KQkq -` | 0 | Nbd7 | Nc6 | 35 | 20 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p2B1/3P4/2N2N2/PP2PPPP/R2QKB1R b KQkq -` | 114 | Nbd7 | Qb6 | 34 | 20 | s |
| `rnbqkb1r/pp2pppp/2p2n2/2Pp4/3P4/4P3/PP3PPP/RNBQKBNR b KQkq -` | 127 | e6 | e5 | 32 | 24 | s |
| `rnbqkb1r/pp2pppp/5n2/3p4/3P1B2/4P3/PP3PPP/RN1QKBNR b KQkq -` | 0 | Bf5 | Nc6 | 25 | 20 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P4/2N2NP1/PP2PP1P/R1BQKB1R b KQkq -` | 0 | Nbd7 | Bd7 | 25 | 20 | s |
| `rnbqkb1r/pp2pppp/5n2/3p2B1/3P4/2N5/PP2PPPP/R2QKBNR b KQkq -` | 214 | Bf5 | Ne4 | 23 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/3p1b2/2PP4/4PN2/PP2BPPP/RNBQK2R b KQkq -` | 0 | dxc4 | e6 | 23 | 20 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/4N3/2pP4/6P1/PP2PPBP/RNBQK2R b KQkq -` | 0 | Be7 | Bb4+ | 22 | 24 | s |
| `rn1qkb1r/pp3ppp/2p1pn2/3p1b2/2PP4/2N1PN2/PP2BPPP/R1BQK2R b KQkq -` | 112 | dxc4 | h6 | 21 | 20 | s |
| `rnbqkb1r/pp2pppp/5n2/3p4/3P1B2/5N2/PP2PPPP/RN1QKB1R b KQkq -` | 0 | Bf5 | Nc6 | 21 | 20 | s |
| `rn1qkb1r/pp3ppp/4pn2/3p1b2/3P4/2NBPN2/PP3PPP/R1BQK2R b KQkq -` | 0 | Nc6 | Bxd3 | 20 | 20 | s |
| `r2qkb1r/pp1b1ppp/4pn2/n2p4/3P1B2/2N1PN2/PPQ2PPP/R3KB1R b KQkq -` | 0 | Be7 | Nh5 | 20 | 20 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/2Pp4/3P4/4PN2/PP3PPP/RNBQKB1R b KQkq -` | 0 | Nbd7 | b6 | 19 | 20 | s |
| `rnbqkb1r/pp2pppp/5n2/3p4/3P4/2N1P3/PP3PPP/R1BQKBNR b KQkq -` | 126 | Bf5 | Nc6 | 18 | 20 | s |
| `rnbqkb1r/pp3ppp/2p1pn2/2Pp4/3P4/4PP2/PP4PP/RNBQKBNR b KQkq -` | 0 | Nbd7 | b6 | 18 | 20 | s |
| `rn1qkb1r/pp2pppp/2p2n2/2Pp1b2/3P4/4PN2/PP3PPP/RNBQKB1R b KQkq -` | 0 | e6 | g6 | 17 | 20 | s |
| `rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N1P3/PP3PPP/R1BQKBNR b KQkq -` | 727 | Bf5 | Nbd7 | 16 | 24 | s |
| `rn1qkb1r/pp2pppp/2p2n2/2Pp1b2/3P4/2N1P3/PP3PPP/R1BQKBNR b KQkq -` | 0 | e6 | e5 | 16 | 20 | s |
| `rnbqkb1r/pp3ppp/4pn2/3p4/3P4/P1N2N2/1P2PPPP/R1BQKB1R b KQkq -` | 0 | Nbd7 | Ne4 | 16 | 20 | s |

## Italienisch (Stufe 1, gepackt am 29.12.2026)

19 Abweichungen: 15 `s` (spielbar, 16 bis 31 Hundertstel Abstand), vier `u` (ungenau, 57 bis 76): nach 1.e4 e5 2.Sf3 Sc6
3.Lc4 d6 4.c3 spielt das Repertoire gegen 4…Lg4 d3, der Vorrat Db3 (76, 432 Partien), gegen 4…Sf6 d3, der Vorrat Sg5
(65, 330 Partien); dazu zwei Stellungen mit weißer Dame auf d4 ohne Partien in `human.json` (Dd5 statt Dd3, g4 statt
Sc3). Kein Fehler. Tiefe: 10 × 20, 9 × 24. Stufe 2 kann die Liste noch verschieben.

| Stellung (EPD) | p | Repertoire | Vorrat bester | Abstand | Tiefe | Art |
|---|---|---|---|---|---|---|
| `r2qkbnr/ppp2ppp/2np4/4p3/2B1P1b1/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 432 | d3 | Qb3 | 76 | 24 | u |
| `r1bqkb1r/ppp2ppp/2np1n2/4p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 330 | d3 | Ng5 | 65 | 24 | u |
| `r1bqkbnr/pp3pp1/3p3p/2p5/2BQP3/2N5/PPP2PPP/R1B1K2R w KQkq -` | 0 | Qd5 | Qd3 | 59 | 20 | u |
| `r1bqkb1r/pppp1pp1/7p/4P2n/2BQ4/8/PPP2PPP/RNB1K2R w KQkq -` | 0 | g4 | Nc3 | 57 | 20 | u |
| `r1bqkbnr/pppp1pp1/7p/4n3/2BNP3/8/PPP2PPP/RNBQK2R w KQkq -` | 270 | Bb3 | Be2 | 31 | 24 | s |
| `r1bqkbnr/pp1p1ppp/2p5/8/2BpP3/8/PPPP1PPP/RNBQ1RK1 w kq -` | 0 | c3 | Re1 | 29 | 20 | s |
| `r1bqkb1r/ppp2pp1/2np1n1p/4p3/2B1P3/2P2N2/PP1P1PPP/RNBQ1RK1 w kq -` | 108 | d3 | d4 | 28 | 20 | s |
| `r1bqk2r/1pp2pp1/p1np1n1p/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1 w kq -` | 0 | h3 | b4 | 28 | 24 | s |
| `r1bqk1nr/ppp1bppp/2np4/4p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 192 | a4 | Qb3 | 27 | 24 | s |
| `r1bqk1nr/ppppbppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq -` | 2207 | c3 | d4 | 25 | 24 | s |
| `r1bqk1nr/ppp2ppp/2np4/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 2181 | O-O | d4 | 23 | 24 | s |
| `r1bqk1nr/1ppp1ppp/p1n5/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq -` | 289 | O-O | d4 | 19 | 20 | s |
| `r1bq1rk1/1ppp1ppp/p1n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - -` | 0 | Re1 | d4 | 19 | 20 | s |
| `r2qk1nr/ppp2pp1/2np3p/2b1p3/2B1P1b1/2PP1N2/PP3PPP/RNBQ1RK1 w kq -` | 0 | Re1 | h3 | 19 | 20 | s |
| `r2qk2r/ppp2ppp/2npbn2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w kq -` | 0 | Nbd2 | Bxe6 | 17 | 20 | s |
| `r1bq1rk1/ppp1bppp/3p1n2/n3p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1 w - -` | 0 | Bb3 | Bb5 | 17 | 20 | s |
| `r2qk1nr/ppp2ppp/2np4/2b1p3/2B1P1b1/2P2N2/PP1P1PPP/RNBQ1RK1 w kq -` | 283 | d3 | h3 | 16 | 24 | s |
| `r1bqkb1r/pppp1ppp/5n2/8/2BpP3/8/PPPP1PPP/RNBQ1RK1 w kq -` | 0 | d3 | Re1 | 16 | 20 | s |
| `r1bq1rk1/ppp2pp1/2np1n1p/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1 w - -` | 0 | h3 | b4 | 16 | 24 | s |
