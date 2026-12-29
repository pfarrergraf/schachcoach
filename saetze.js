// Fester Satzvorrat des Coachs. Aus diesen Sätzen entstehen die Sprachclips (tools/stimme.mjs).
import {ENDSPIELE} from './endspiele.js';import {MATTS} from './matt.js';import {KOMPETENZEN} from './kompetenz.js';import {FORMEN,REGELN} from './transfer.js';import {URSACHEN,SELBST} from './diagnose.js';import {BAUSTEINE} from './blickschule.js';
export const SATZ={
 "partie_start": [
  "Los geht es. Ich melde mich nur, wenn es wichtig wird.",
  "Viel Erfolg. Ich schaue mit und sage Bescheid, wenn es heikel wird.",
  "Die Partie läuft. Frag dich vor jedem Zug, was dein Gegner will."
 ],
 "partie_start_stumm": [
  "Diese Partie spielst du allein. Ich schweige, und wir reden danach.",
  "Prüfungspartie. Ich merke mir alles und melde mich am Ende.",
  "Jetzt ohne Hilfe. Zeig, was du dir angewöhnt hast."
 ],
 "gefahr_drohung": [
  "Achtung, jetzt musst du genau schauen.",
  "Vorsicht. Dein Gegner droht etwas.",
  "Halt kurz an. Was will der letzte Zug?",
  "Hier steckt eine Drohung in der Stellung. Finde sie, bevor du ziehst.",
  "Nicht sofort ziehen. Prüf erst, was gleich passieren kann."
 ],
 "gefahr_figur_haengt": [
  "Eine deiner Figuren steht ungedeckt.",
  "Prüf deine Figuren. Eine davon ist in Gefahr.",
  "Da kann gleich etwas geschlagen werden."
 ],
 "gefahr_koenig": [
  "Dein König steht unsicher. Schau auf jedes Schach.",
  "Achtung, es geht um deinen König. Welche Schachs gibt es gegen dich?",
  "Hier droht etwas gegen deinen König."
 ],
 "einziger_zug": [
  "Hier gibt es nur einen guten Zug. Nimm dir Zeit.",
  "Das ist ein kritischer Moment. Rechne genau.",
  "Jetzt entscheidet sich viel. Lass dir Zeit.",
  "Die meisten Züge sind hier schlecht. Such sorgfältig.",
  "Hier kommt es auf Genauigkeit an."
 ],
 "chance_stufe1": [
  "Dein Gegner hat gerade etwas zugelassen. Siehst du es?",
  "Hier ist eine Chance. Such erst allein.",
  "Der letzte Zug war ein Fehler. Wie bestrafst du ihn?",
  "Da ist etwas drin. Schau auf Schachs und Schlagzüge.",
  "Jetzt kannst du etwas gewinnen."
 ],
 "chance_matt": [
  "Hier gibt es ein Matt. Finde es.",
  "Du kannst matt setzen. Prüf jedes Schach.",
  "Hier ist ein erzwungenes Matt drin."
 ],
 "tipp_motiv_schlagen": [
  "Du kannst etwas schlagen, das nicht genug gedeckt ist.",
  "Bei deinem Gegner hängt eine Figur.",
  "Zähl die Angreifer und die Verteidiger."
 ],
 "tipp_motiv_gabel": [
  "Such einen Zug, der zwei Dinge gleichzeitig angreift.",
  "Es ist eine Gabel.",
  "Ein Doppelangriff löst das."
 ],
 "tipp_motiv_schach": [
  "Fang mit einem Schach an.",
  "Ein Schach bringt die Sache ins Rollen.",
  "Prüf zuerst die Schachgebote."
 ],
 "tipp_loesung_dann_zug": [
  "Der stärkste Zug ist",
  "Am besten ist jetzt",
  "Die Lösung ist"
 ],
 "fehler_stopp_stufe1": [
  "Halt. Schau noch einmal, was darauf folgt.",
  "Stopp. Dieser Zug hat ein Problem. Findest du es?",
  "Moment. Was antwortet dein Gegner darauf?",
  "Nicht so schnell. Der Zug lässt etwas zu.",
  "Warte. Prüf den Zug noch einmal."
 ],
 "fehler_stopp_stufe2_dann_zug": [
  "Die Antwort darauf wäre",
  "Darauf kommt",
  "Das Problem ist die Antwort"
 ],
 "fehler_nur_notiert": [
  "Das war ungenau. Wir sehen es uns nachher an.",
  "Ich merke mir die Stelle für später.",
  "Da gab es Besseres. Dazu später mehr."
 ],
 "chance_verpasst": [
  "Da war mehr drin. Ich merke mir die Stelle für später.",
  "Schade, das war die Gelegenheit. Weiter geht es.",
  "Die Chance ist vorbei. Wir schauen sie uns später an."
 ],
 "zu_schnell": [
  "Das ging sehr schnell für so eine Stellung.",
  "Nimm dir bei solchen Stellungen ein paar Sekunden mehr.",
  "Du ziehst gerade wie im Blitz. Hier hast du Zeit.",
  "Erst schauen, dann ziehen."
 ],
 "eroeffnung_stufe1": [
  "Die Stellung kennst du aus deiner Lektion.",
  "Das hatten wir schon. Erinnerst du dich an den Zug?",
  "Hier gibt es einen festen Zug in deinem Repertoire.",
  "Wie ging noch mal die Eröffnung? Überleg kurz."
 ],
 "eroeffnung_stufe3_dann_zug": [
  "Der Zug aus deiner Lektion ist",
  "In deinem Repertoire spielst du hier",
  "Gelernt hast du"
 ],
 "eroeffnung_richtig": [
  "Genau, wie in der Lektion.",
  "Das sitzt.",
  "Richtig erinnert."
 ],
 "eroeffnung_abweichung_gut": [
  "Das ist nicht dein Lektionszug, aber auch gut spielbar.",
  "Anders als in der Lektion, aber in Ordnung.",
  "Ein anderer Weg als gelernt. Der geht auch."
 ],
 "eroeffnung_abweichung_schwach_dann_zug": [
  "Das ist schwächer als dein Lektionszug. Gelernt hast du",
  "Hier bist du von deinem Repertoire abgewichen. Dort steht",
  "Merk dir für das nächste Mal"
 ],
 "buch_ende": [
  "Ab hier ist es neu für dich. Jetzt zählen die Grundsätze.",
  "Dein Gegner verlässt deine Vorbereitung. Entwickle ruhig weiter.",
  "Jetzt bist du aus dem Buch. Figuren raus, König sicher, Zentrum halten.",
  "Diesen Zug kennst du nicht aus der Lektion. Frag dich, was er will."
 ],
 "falle_warnung": [
  "Vorsicht, hier tappen viele in eine Falle.",
  "In dieser Stellung machen viele einen groben Fehler.",
  "Der natürlichste Zug ist hier oft der falsche."
 ],
 "plan_einstieg": [
  "Die Eröffnung ist vorbei. Mach dir jetzt einen Plan.",
  "Mittelspiel. Wo hat dein Gegner Schwächen?",
  "Jetzt beginnt das Mittelspiel. Welche deiner Figuren steht am schlechtesten?"
 ],
 "plan_aus_lektion": [
  "Denk an den Plan aus deiner Lektion.",
  "Für diese Stellung kennst du den Plan aus der Lektion."
 ],
 "plan_offene_linie": [
  "Es gibt eine offene Linie. Dort gehört ein Turm hin.",
  "Stell einen Turm auf die offene Linie.",
  "Die offene Linie ist noch frei. Besetz sie zuerst."
 ],
 "plan_figur_zuhause": [
  "Eine deiner Figuren steht noch auf dem Ausgangsfeld.",
  "Bring erst alle Figuren ins Spiel.",
  "Solange eine Figur schläft, spielst du mit einer weniger."
 ],
 "plan_schlechteste_figur": [
  "Welche deiner Figuren tut am wenigsten? Gib ihr ein besseres Feld.",
  "Verbessere deine schlechteste Figur.",
  "Eine deiner Figuren hat kaum Felder. Such ihr eine neue Aufgabe."
 ],
 "plan_ungleiche_rochaden": [
  "Die Könige stehen auf verschiedenen Seiten. Jetzt zählt Tempo.",
  "Ungleiche Rochaden. Schick deine Bauern gegen den anderen König.",
  "Wer hier zuerst angreift, gewinnt meistens."
 ],
 "plan_vorteil_material": [
  "Du hast Material mehr. Tausch Figuren, aber behalte die Bauern.",
  "Mit Mehrmaterial vereinfachen. Jeder Figurentausch hilft dir.",
  "Du stehst auf Gewinn. Lass kein Gegenspiel mehr zu."
 ],
 "plan_nachteil": [
  "Du stehst schlechter. Halt die Figuren auf dem Brett und such Gegenspiel.",
  "Mach es deinem Gegner so schwer wie möglich.",
  "Nicht aufgeben. Stell Aufgaben, bei denen man sich irren kann."
 ],
 "plan_ruhig": [
  "Ruhige Stellung. Verbessere eine Figur nach der anderen.",
  "Hier drängt nichts. Was plant dein Gegner?",
  "Kein Grund zur Eile. Such das beste Feld für jede Figur."
 ],
 "endspiel_einstieg": [
  "Das Endspiel beginnt. Dein König darf jetzt mitspielen.",
  "Jetzt wird es ein Endspiel. Bring deinen König Richtung Mitte.",
  "Endspiel. Ab jetzt zählen Freibauern und ein aktiver König."
 ],
 "endspiel_turm": [
  "Turmendspiel. Ein aktiver Turm ist oft mehr wert als ein Bauer.",
  "Türme gehören hinter die Freibauern.",
  "Halt deinen Turm aktiv."
 ],
 "endspiel_bauern": [
  "Bauernendspiel. Jetzt wird gezählt, nicht geschätzt.",
  "Denk an die Opposition.",
  "Hier entscheidet jedes Tempo. Rechne bis zum Ende."
 ],
 "endspiel_abtausch_warnung": [
  "Vorsicht beim Abtausch. Ein Bauernendspiel lässt sich nicht mehr ändern.",
  "Bevor du tauschst, rechne das Bauernendspiel durch.",
  "Tausch nur, wenn du weißt, wer danach gewinnt."
 ],
 "endspiel_freibauer_eigen": [
  "Du hast einen Freibauern. Hilf ihm nach vorn.",
  "Freibauern müssen laufen.",
  "Dein Freibauer bindet Figuren. Nutz das."
 ],
 "patt_gefahr": [
  "Achte auf Patt. Der andere König braucht noch ein Feld.",
  "Vorsicht, Pattgefahr.",
  "Nicht zu gierig. Prüf, ob dein Gegner noch ziehen kann."
 ],
 "lob_einziger_zug": [
  "Genau, das war der einzige Zug.",
  "Stark. Den musste man finden.",
  "Richtig gerechnet."
 ],
 "lob_chance_genutzt": [
  "Sauber bestraft.",
  "Genau so. Den Fehler hast du ausgenutzt.",
  "Gesehen und gespielt. Sehr gut."
 ],
 "lob_drohung_pariert": [
  "Gut verteidigt.",
  "Drohung erkannt und abgewehrt.",
  "Das hält alles zusammen."
 ],
 "lob_serie": [
  "Zehn saubere Züge in Folge.",
  "Du spielst gerade sehr genau.",
  "Lange kein Fehler mehr. Bleib dabei."
 ],
 "rueckblick_sauber": [
  "Kein grober Fehler in dieser Partie. So gewinnt man auf Dauer Punkte.",
  "Du hast nichts eingestellt. Genau das ist das Ziel.",
  "Eine saubere Partie. Daran messen wir die nächsten."
 ],
 "rueckblick_phase_eroeffnung": [
  "Am meisten hast du in der Eröffnung liegen lassen.",
  "Der Schaden entstand früh. Die Eröffnung üben wir noch einmal.",
  "Die ersten Züge haben dich heute am meisten gekostet."
 ],
 "rueckblick_phase_mittelspiel": [
  "Am meisten hast du im Mittelspiel liegen lassen.",
  "Im Mittelspiel hast du heute am meisten verloren."
 ],
 "rueckblick_phase_endspiel": [
  "Am meisten hast du im Endspiel liegen lassen. Das üben wir gezielt.",
  "Das Endspiel hat heute am meisten gekostet."
 ],
 "rueckblick_muster_drohung": [
  "Dein Thema heute: Drohungen deines Gegners. Frag vor jedem Zug, was er will.",
  "Die Fehler hatten einen gemeinsamen Grund. Du hast die Antwort nicht geprüft.",
  "Merk dir für die nächste Partie: erst die Drohung suchen, dann den eigenen Zug."
 ],
 "rueckblick_muster_chancen": [
  "Dein Thema heute: Chancen nutzen. Nach jedem Zug deines Gegners kurz auf Schachs und Schlagzüge schauen.",
  "Dein Gegner hat Fehler gemacht, die du nicht bestraft hast."
 ],
 "rueckblick_muster_tempo": [
  "Dein Thema heute: Tempo. Die Fehler kamen bei den schnellen Zügen.",
  "Du hast an den wichtigen Stellen zu schnell gezogen.",
  "Mehr Zeit an den kritischen Stellen hätte heute gereicht."
 ],
 "rueckblick_uebergang": [
  "Eine Stelle nehmen wir mit ins Fehlertraining.",
  "Die wichtigste Stelle üben wir am besten gleich."
 ],
 "hilfe_weniger": [
  "Die meisten kritischen Stellen hast du allein gelöst. Nächstes Mal halte ich mich mehr zurück.",
  "Du brauchst mich immer seltener. Ich sage ab jetzt weniger.",
  "Das ging fast ohne mich. Die nächste Partie spielst du mit weniger Hilfe."
 ],
 "hilfe_mehr": [
  "Diesmal war es schwerer. Nächstes Mal bleibe ich wieder näher dran.",
  "Ich melde mich in der nächsten Partie wieder etwas öfter.",
  "Wir gehen einen Schritt zurück. Das ist kein Problem."
 ],
 "tipp_motiv_allgemein": [
  "Schau zuerst nach Schachs, dann nach Schlagzügen, dann nach Drohungen.",
  "Welche deiner Figuren kann gerade am meisten bewirken?"
 ],
 "uebung_antwort": [
  "Diesen Zug hast du gespielt. Jetzt bist du dein Gegner. Wie bestrafst du ihn?",
  "Wechsel die Seite. Wie nutzt dein Gegner diesen Zug aus?"
 ],
 "uebung_antwort_richtig": [
  "Genau das hättest du sehen müssen. Jetzt weißt du, wonach du suchst.",
  "Gefunden. Diese Antwort prüfst du beim nächsten Mal, bevor du ziehst."
 ],
 "uebung_urteil": [
  "Ist er sicher, oder verliert er etwas? Überlege, was dein Gegner darauf antworten kann."
 ],
 "urteil_richtig": [
  "Richtig beurteilt.",
  "Stimmt.",
  "Genau."
 ],
 "urteil_falsch_sicher": [
  "Der Zug ist in Ordnung. Nicht jede Drohung ist echt.",
  "Doch, der Zug ist spielbar."
 ],
 "paar_strafe": [
  "Dann zieh den Zug, der ihn bestraft."
 ],
 "paar_strafe_falsch": [
  "Fehler erkannt, aber die Widerlegung ist eine andere. Schau."
 ],
 "paare_netz": [
  "Diese Stellungen lade ich einmal aus dem Netz. Versuch es mit Verbindung noch einmal."
 ],
 "pruef_start": [
  "Prüfung: vierundzwanzig neue Stellungen. Ich sage erst am Ende, wie es lief."
 ],
 "pruef_weiter": [
  "Die Prüfung geht weiter, wo du aufgehört hast. Ich sage erst am Ende, wie es lief."
 ],
 "pruef_bestanden": [
  "Prüfung bestanden."
 ],
 "pruef_nicht": [
  "Diesmal nicht bestanden. In sieben Tagen gibt es neue Stellungen."
 ],
 "pruef_zu_frueh": [
  "Diese Prüfung gibt es höchstens einmal in sieben Tagen."
 ],
 "pruef_vorrat": [
  "Für eine neue Prüfung sind nicht mehr genug unbekannte Stellungen da."
 ],
 "urteil_falsch_fehler": [
  "Leider ein Fehler. Schau, was folgt.",
  "Nein, der Zug verliert etwas. Schau, was folgt."
 ],
 "endspiel_ziel_gewinn": [
  "Diese Stellung ist gewonnen. Bring sie nach Hause."
 ],
 "endspiel_ziel_remis": [
  "Diese Stellung ist remis, wenn du genau spielst. Halte sie."
 ],
 "endspiel_daneben_gewinn": [
  "Damit ist der Gewinn weg. Versuch es noch einmal.",
  "Jetzt wäre es nur noch remis. Noch einmal."
 ],
 "endspiel_daneben_remis": [
  "Damit verlierst du. Versuch es noch einmal.",
  "Dieser Zug kostet das Remis. Noch einmal."
 ],
 "endspiel_geschafft": [
  "Geschafft. Das sitzt.",
  "Genau so gewinnt man solche Endspiele."
 ],
 "endspiel_gehalten": [
  "Gehalten. Das ist ein halber Punkt mehr.",
  "Remis gesichert. Sehr gut."
 ],
 "tipp_figur_n": [
  "Schau auf deinen Springer."
 ],
 "tipp_figur_b": [
  "Schau auf deinen Läufer."
 ],
 "tipp_figur_r": [
  "Schau auf deinen Turm."
 ],
 "tipp_figur_q": [
  "Schau auf deine Dame."
 ],
 "tipp_figur_k": [
  "Schau auf deinen König."
 ],
 "tipp_figur_p": [
  "Schau auf einen deiner Bauern."
 ]
};
// BE.18: feste Sätze der Zug-, Fehler- und Taktikkarte (app.js). {zug} steht für den Zug; vertont wird der Rest ohne ihn.
export const KARTE={
 anders:'Gesucht ist hier aber ein anderer Zug.',
 dein:'Dein Weg:',
 best:'Der beste Weg:',
 chance:'{zug} lässt die Chance aus.',
 chanceGrund:'Der Zug verliert nichts sofort, aber die Stellung bot mehr.',
 lektionPlan:'Stockfish sieht hier einen anderen Zug vorn; die Lektion folgt ihrem Plan.',
 ideeZug:'Zieh deine Idee aufs Brett.',
 // BE.32: wer zieht (vor jedem Satz mit Zug, wo die Erklärung zwischen den Seiten wechselt), warum ein Zug sicher ist
 deinZug:'Dein Zug:',
 gegner:'Dein Gegner:',
 naechster:'Dein nächster Zug:',
 zurueck:'{zug} holt das Material nur zurück.',
 nichtsGewinn:'{zug} gewinnt nichts.',
 waereGegner:'{zug} wäre für deinen Gegner ein Fehler.',
 keinSchlag:'Dein Gegner hat keinen Schlag und kein Schach, mit dem er etwas gewinnt.',
 'danach gewonnen':'Danach ist die Partie für dich gewonnen.',
 'danach deutlich besser':'Danach stehst du deutlich besser.',
 'danach leicht besser':'Danach stehst du leicht besser.',
 'danach ausgeglichen':'Danach ist die Stellung ausgeglichen.',
 'danach leicht schlechter':'Danach stehst du leicht schlechter.',
 'danach deutlich schlechter':'Danach stehst du deutlich schlechter.',
 'danach verloren':'Danach ist die Partie für dich verloren.'
};
export const FEST=[
 ...Object.values(KARTE).map(s=>s.replace('{zug} ','')),
 "Partie beendet.",
 "Matt. Diesmal hat es dich erwischt.",
 "Matt! Gewonnen.",
 "Remis.",
 "Hier sehe ich keine direkte Drohung.",
 "Dein Gegner droht gerade nichts Akutes. Du kannst deinen eigenen Plan verfolgen.",
 "Du stehst im Schach. Darum musst du dich zuerst kümmern.",
 "Wenn du nichts tust:",
 "Stärkste Antwort deines Gegners:",
 "Dein Zug?",
 "Dein Zug.",
 "Was spielst du?",
 "Und jetzt du.",
 "Richtig.",
 "Das ist spielbar, aber hier üben wir einen anderen Zug.","Welche Farbe hattest du?",
 "Weiter geht es mit:",
 "Das ist ein Fehler.",
 "Das ist ungenau.",
 "Das ist es nicht.",
 "Das ist nicht schlecht, aber es gibt etwas deutlich Stärkeres.",
 "Richtig!",
 "Sauber gelöst!",
 "Genau so!",
 "Gelöst, aber mit Hilfe.",
 "Weiß am Zug.",
 "Schwarz am Zug.",
 "Schau zuerst nach Schachs, dann Schlagzügen, dann Drohungen.",
 "Welche gegnerische Figur ist ungedeckt?",
 "Was hat der letzte Zug deines Gegners aufgegeben?",
 "Wer steht schlechter geschützt: sein König oder deiner?",
 "Aus deiner Partie. Finde etwas Besseres als diesen Zug:",
 "Genau.",
 "Wiederholung.",
 "Fehlerfrei. Stark!",
 "Geschafft, mit ein paar Stolperern.",
 "Liegt dir diese Eröffnung? Dann hole ich neue Lektionen zuerst von dort.",
 "Einheit geschafft. Bis morgen!",
 "Du spielst Weiß.",
 "Du spielst Schwarz.",
 "Ich lese dir jetzt vor.",
 "So schnell spreche ich jetzt.",
 "Sieh dir an, wie die Stellung entsteht.",
 "Hier wartet die Falle.",
 "Dein Zug ist auch objektiv gut.",
 "Dein Zug ist objektiv nicht der beste, aber die Falle ist gefährlich.",
 "Der häufigste Fehler ist:",
 "Wie bestrafst du ihn?",
 "Stark!",
 "Das lässt ihn entkommen. Es gibt etwas Stärkeres.",
 "Diese Figur ist gefragt:",
 "Motiv:",
 "Beste Antwort wäre:",
 "Ich gehe deine Partien durch und suche deine Wendepunkte.",
 "Die Wendepunkte liegen jetzt in deinem Fehlertraining.",
 "Keine groben Fehler gefunden.",
 "Die Dame so früh herauszubringen kostet oft Tempo, weil sie angegriffen wird.",
 "Du hast dieselbe Figur zweimal nacheinander gezogen. In der Eröffnung lieber eine neue entwickeln.",
 "Zug 10 und dein König steht noch in der Mitte. Denk an die Rochade.",
 "Rochade erledigt. Jetzt verbinde deine Türme.",
 "Auch gut.",
 "Aus deiner Partie.",
 "Bestanden.",
 "Bestanden. Das beherrschst du.",
 "Matt, aber mit Tipp. Das zählt noch nicht.",
 "Matt, aber noch nicht schnell genug.",
 "Abgebrochen.",
 "Patt. Vor jedem Zug kurz prüfen, ob der König noch ein Feld hat.",
 "Deine Figur ist weg. So geht kein Matt mehr.",
 "Das waren zu viele Züge.",
 "Das Ziel hier:",
 "Das ist in einer anderen Lektion richtig.",
 "Gesucht war:",
 "Damit gibst du den Vorteil her.",
 "Das wäre remis. Such einen anderen Zug.",
 "Sauber nach Hause gebracht.",
 "Geschafft. Beim nächsten Mal ohne Hilfe.",
 "Gewonnene Stellung. Bring sie sicher nach Hause.",
 "Diese Stelle stelle ich dir gleich noch einmal.",
 "Diese Stellen stelle ich dir gleich noch einmal.",
 "Zeit abgelaufen.",
 "Der Gegner hat keine Zeit mehr.",
 "Aufgegeben.",
 "Matt, gewonnen.",
 "Matt, verloren.",
 "Richtig erkannt. Hier verliert der Zug etwas.",
 "Das war eine Falle. Der Zug verliert etwas.",
 "Richtig, der Zug ist sicher.",
 "Der Zug ist sicher. Kein Grund zur Sorge.",
 "Das nutzt den Fehler aus.",
 "Das geht, aber es gibt etwas Stärkeres.",
 "Hier kannst du einen Vorteil verwerten.",
 "Wie verwertest du den Vorteil?",
 "Einheit geschafft.",
 "Alle Partien sind ausgewertet.",
 "Angehalten.",
 "Dafür gibt es noch keine Linien.",
 "Der Repertoire-Baum ist nicht geladen.",
 "Die Taktikaufgaben sind noch nicht geladen. Öffne die App einmal mit Internet.",
 "Dafür fehlen die Aufgaben. Öffne die App einmal mit Internet.",
 "Dafür sind noch nicht genug deiner Partien ausgewertet. Lass die App ein paar Minuten offen.",
 "Lass das Handy am Ladekabel und diese Seite offen.",
 "Der Bildschirm bleibt an.",
 "Stell den Bildschirm so ein, dass er nicht ausgeht.",
 "Du kannst jederzeit aufhören, es geht nichts verloren.",
 "Das ist meine Stimme. Sie liest dir Fragen und Erklärungen vor.",
 "Der Gegner weicht ab.",
 "Nicht ganz.",
 "Schau zu und merk dir die Züge.",
 "Schau noch einmal genau hin.",
 "Danach schlägt die Engine den Zug vor: Hier lernst du Stellungen, keine feste Theorie.",
 "Wie viele Züge weiter?",
 "Prüfung.",
 "Spiel die Linie von vorn, so weit du kommst.",
 "Neuer Rekord.",
 "Alle Züge richtig. Stark!",
 "Geschafft. Diese Züge sitzen jetzt besser.",
 "Andere Linie:",
 "Wir spielen aber:",
 "Achtung, Falle für dich:",
 "Achtung, das wäre ein Fehler:",
 "In eine Falle gerät er mit:",
 "Häufig ist hier auch:",
 "Spielst du:",
 "Spielt er:",
 "Dann folgt:",
 "Dann geht es weiter mit:",
 "Das ist ungefähr so stark wie:",
 "Das ist für dich etwas besser als:",
 "Das ist für ihn etwas besser als:",
 "Danach stehst du klar besser.",
 "Danach stehst du besser.",
 "Danach stehst du klar schlechter.",
 "Danach stehst du schlechter.",
 "Dein Vorteil ist damit weg.",
 "Das ist schwächer als der beste Zug.",
 "Die Widerlegung ist:",
 "Die Bestrafung ist:",
 "Das führt zum Matt.",
 "Am Ende bist du matt.",
 "Am Ende ist er matt.",
 "Großmeister spielen das oft.",
 "Das ist ein guter Zug.",
 "Beste Antwort:"
];
// Blickschule, Begleiter und Nachbesprechung (BE.5): feste Sätze ohne Zug und Zahl. Sätze mit Zug oder Zahl bleiben stumm.
export const BE=[
 "Dafür fehlen die Daten. Öffne die App einmal mit Internet.",
 "Tippe deine Figuren an, die er jetzt angreift, und seine, die ungedeckt sind.",
 "Zieh seinen Zug oder tippe auf „Nichts droht“.",
 "Zieh deinen stärksten Schach- oder Schlagzug oder deine Drohung. Sonst tippe auf „Nichts davon“.",
 "Zieh deinen Zug.",
 "Jetzt seine stärkste Antwort. Schadet dir keine, tippe auf „Keine“.",
 "Diesen Zug kann ich nicht prüfen.",
 "Nimm einen anderen.",
 "Teilweise richtig.",
 "Ich rechne die Stellung durch …",
 "Gerade passt keiner deiner Fehler „Drohung übersehen“ zu den vier Fragen.",
 "Ich finde keine eigene Londoner Partie mit Weiß, zu der es etwas zu besprechen gibt.",
 "Was ist dein Zug?",
 "Damit verließ die Partie dein Repertoire.",
 "Diese Linie kennst du noch nicht."
];
// Frage nach einer Fehlerkarte aus eigener Partie (TE.4); die Antworten stehen in SELBST (diagnose.js).
export const URSACHE_FRAGE='Was war los?';
export const REGEL_TITEL='Regel für die nächsten Partien';
export const zuegeRichtig=n=>n==0?'Noch kein Zug richtig.':n==1?'Ein Zug richtig.':`${n} Züge richtig.`;
const letzte={};
// Zufällige Variante, aber nie zweimal dieselbe hintereinander
export function satz(k){const l=SATZ[k];let i=Math.random()*l.length|0;if(l.length>1&&i==letzte[k])i=(i+1)%l.length;letzte[k]=i;return l[i]}
const NOM={p:'der Bauer',n:'der Springer',b:'der Läufer',r:'der Turm',q:'die Dame',k:'der König'};
const ART={p:'den Bauern',n:'den Springer',b:'den Läufer',r:'den Turm',q:'die Dame',k:'den König'};
// Alle Bausteine, die in gerechneten Erklärungen vorkommen können
export function alle(){const o=[...Object.values(SATZ).flat(),...FEST],W='kqrbn';
 for(const a of Object.values(ART))o.push(`gewinnt ${a}.`,`greift ${a} an.`,`schlägt ${a} und steht danach besser.`);
 for(const a of W)for(const b of W)if(W.indexOf(a)<=W.indexOf(b)){const g=l=>`ist eine Gabel: ${l.map(x=>NOM[x]).join(' und ')} sind gleichzeitig angegriffen.`;o.push(g([a,b]));for(const c of W)if(W.indexOf(b)<=W.indexOf(c))o.push(g([a,b,c]))}
 for(let i=2;i<=25;i++)o.push(`gewinnt Material im Wert von etwa ${i} Bauern.`);for(let i=2;i<=20;i++)o.push(`führt zum Matt in ${i} Zügen.`);
 for(let i=12;i<=99;i++)o.push(`${i} Prozent der Spieler deiner Stärke machen hier einen groben Fehler.`);
 o.push('gewinnt einen Bauern.','gibt Schach und übernimmt die Initiative.','bringt klaren Vorteil.','ist hier der stärkste Zug.','ist matt.');
 for(const n of ['Bauer','Springer','Läufer','Turm','Dame','König'])o.push(n+'.');
 for(const e of ENDSPIELE)o.push(e.titel+'.',e.text,...e.tipps);
 for(const M of MATTS)o.push(M.titel+'.',`Setz in höchstens ${M.zuege} Zügen matt, mit höchstens ${M.sek} Sekunden eigener Bedenkzeit.`,'Die Uhr läuft nur, wenn du dran bist.',M.tipp);
 // Kofferpacken (kette.js): Linien haben höchstens 20 Züge
 for(let n=0;n<=20;n++){o.push(zuegeRichtig(n));if(n)o.push(`Noch einmal ab Zug ${n}.`,`Spiele alles von vorn bis Zug ${n}.`,`Bis Zug ${n} ist das Theorie.`);if(n&&n%5==0)o.push(`Zug ${n}:`)}
 // Kreislauf (TE.4): Regeln, Übungsformen, Schritttitel aus empfehlung, Ursachen. Persönliche Gründe aus diagnose() gehören nie hierher.
 o.push(URSACHE_FRAGE,REGEL_TITEL,...Object.values(REGELN).map(r=>r.text),...URSACHEN.map(u=>u.text),...SELBST.map(s=>s.text));
 for(const f of FORMEN)o.push(f.name+'.',f.inhalt+'.');for(const k of KOMPETENZEN)for(const f of FORMEN)o.push(`${k.kurz}: ${f.name}`);
 o.push(...BE,...Object.values(BAUSTEINE).filter(t=>!t.includes('{')));
 return o}
