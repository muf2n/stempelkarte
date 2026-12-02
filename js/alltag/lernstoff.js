// 📖 Lesen & Verstehen – Grundlagen-Texte für Elektro-Lehrlinge (Berufsschule Österreich).
// Jedes Kapitel: Blöcke zum Lesen + Fragen zum Textverständnis + passende Formeln für den Formel-Trainer.
// Block-Typen: p = Absatz, h = Zwischenüberschrift, f = Formel-Kasten, ex = Beispiel (Schritte), tip = Merke, warn = Achtung, list = Aufzählung
// Inhalt bewusst ohne jährlich wechselnde Zahlen (Beitragssätze usw.) – die stehen im Kollektivvertrag bzw. kommen von der Lehrkraft.

export const CHAPTERS = [
  /* ================= AET ================= */
  { id: "grundgroessen", sec: "aet", t: "Spannung, Strom, Widerstand", min: 4, ft: ["ohm"],
    b: [
      ["p", "Damit eine Lampe leuchtet, braucht es einen geschlossenen Stromkreis: eine Spannungsquelle, Leitungen und einen Verbraucher. Drei Größen beschreiben, was dabei passiert."],
      ["h", "Spannung U – der „Druck“"],
      ["p", "Die Spannung ist der Antrieb für die Elektronen, vergleichbar mit dem Wasserdruck in einer Leitung. Einheit: Volt (V). In Österreich hat die Steckdose 230 V, der Drehstrom-Anschluss 400 V. Eine Spannung liegt immer ZWISCHEN zwei Punkten an – deshalb misst man sie parallel zum Bauteil."],
      ["h", "Strom I – die „Menge, die fließt“"],
      ["p", "Der Strom gibt an, wie viele Ladungen pro Sekunde durch den Leiter fließen. Einheit: Ampere (A). Den Strom misst man in Reihe – das Messgerät wird in den Stromkreis „eingebaut“."],
      ["h", "Widerstand R – die „Bremse“"],
      ["p", "Jeder Leiter bremst den Strom ein bisschen. Diese Bremse heißt Widerstand, Einheit Ohm (Ω). Je größer der Widerstand, desto weniger Strom fließt bei gleicher Spannung."],
      ["list", ["U Spannung – Volt (V) – parallel messen", "I Strom – Ampere (A) – in Reihe messen", "R Widerstand – Ohm (Ω) – nur im spannungsfreien Zustand messen"]],
      ["tip", "Widerstand misst man nie an einer Schaltung, die unter Spannung steht – das Messgerät kann kaputtgehen und das Ergebnis stimmt nicht."],
    ],
    q: [
      ["Wie wird die Spannung gemessen?", ["Parallel zum Bauteil", "In Reihe mit dem Bauteil", "Nur im ausgeschalteten Zustand"], 0, "Spannung liegt zwischen zwei Punkten an – das Messgerät wird parallel angeschlossen."],
      ["Womit vergleicht der Text den Widerstand?", ["Mit einer Bremse", "Mit dem Wasserdruck", "Mit einer Pumpe"], 0, "Der Widerstand „bremst“ den Strom."],
      ["Welche Spannung hat eine normale Steckdose in Österreich?", ["230 V", "400 V", "110 V"], 0, "230 V an der Steckdose, 400 V zwischen zwei Außenleitern beim Drehstrom."],
    ] },
  { id: "ohm", sec: "aet", t: "Das Ohmsche Gesetz", min: 4, ft: ["ohm"],
    b: [
      ["p", "Georg Simon Ohm hat herausgefunden: Bei einem gleichbleibenden Widerstand steigt der Strom genau im selben Verhältnis wie die Spannung. Doppelte Spannung – doppelter Strom."],
      ["f", "U = R · I", "R = U / I", "I = U / R"],
      ["tip", "Merkhilfe „URI“: U steht oben, R und I nebeneinander unten. Deckst du die gesuchte Größe ab, siehst du die Rechnung."],
      ["ex", "Eine Glühlampe hat 529 Ω und hängt an 230 V. Wie groß ist der Strom?", ["I = U / R", "I = 230 V / 529 Ω", "I ≈ 0,435 A = 435 mA"]],
      ["warn", "Achte auf die Vorsätze: 4,7 kΩ = 4700 Ω, 20 mA = 0,02 A. Erst umrechnen, dann rechnen!"],
    ],
    q: [
      ["Was passiert mit dem Strom, wenn die Spannung verdoppelt wird (R bleibt gleich)?", ["Er verdoppelt sich", "Er halbiert sich", "Er bleibt gleich"], 0, "Strom und Spannung sind proportional: doppelte Spannung → doppelter Strom."],
      ["Wie lautet die Formel für den Widerstand?", ["R = U / I", "R = U · I", "R = I / U"], 0, "Aus U = R · I folgt R = U / I."],
      ["Wie viel sind 4,7 kΩ in Ohm?", ["4700 Ω", "470 Ω", "0,0047 Ω"], 0, "k = Kilo = 1000 → 4,7 · 1000 = 4700 Ω."],
    ] },
  { id: "leistung", sec: "aet", t: "Leistung, Arbeit und Stromkosten", min: 5, ft: ["pui", "pi2r", "pu2r", "arbeit", "kosten"],
    b: [
      ["p", "Die Leistung sagt, wie viel Energie ein Gerät pro Sekunde umsetzt – zum Beispiel ein Wasserkocher mit 2000 W. Einheit: Watt (W)."],
      ["f", "P = U · I", "P = I² · R", "P = U² / R"],
      ["p", "Die beiden unteren Formeln bekommt man, wenn man das Ohmsche Gesetz in P = U · I einsetzt. Sie sind praktisch, wenn man nur den Widerstand und eine zweite Größe kennt."],
      ["h", "Arbeit = Leistung mal Zeit"],
      ["p", "Die elektrische Arbeit (Energie) ist das, was der Zähler misst und was man bezahlt. Einheit für die Rechnung: Kilowattstunde (kWh)."],
      ["f", "W = P · t", "Kosten = W · Preis pro kWh"],
      ["ex", "Ein Heizlüfter mit 2 kW läuft 3 Stunden, 1 kWh kostet 0,25 €.", ["W = P · t = 2 kW · 3 h = 6 kWh", "Kosten = 6 kWh · 0,25 €/kWh = 1,50 €"]],
      ["tip", "Für die Stromkosten immer kW und Stunden verwenden – dann kommt direkt kWh heraus."],
    ],
    q: [
      ["Was misst der Stromzähler?", ["Die elektrische Arbeit in kWh", "Die Leistung in W", "Die Spannung in V"], 0, "Bezahlt wird die Energie (Arbeit) – in Kilowattstunden."],
      ["Ein Gerät mit 500 W läuft 4 Stunden. Wie viel Energie braucht es?", ["2 kWh", "20 kWh", "0,125 kWh"], 0, "0,5 kW · 4 h = 2 kWh."],
      ["Woher kommen P = I² · R und P = U² / R?", ["Ohmsches Gesetz in P = U · I eingesetzt", "Aus der Drehstromformel", "Sie sind Näherungen"], 0, "U = R · I einsetzen → P = I² · R; I = U / R einsetzen → P = U² / R."],
    ] },
  { id: "schaltungen", sec: "aet", t: "Reihen- und Parallelschaltung", min: 5, ft: ["reihe", "parallel", "teiler"],
    b: [
      ["h", "Reihenschaltung"],
      ["p", "Die Bauteile hängen hintereinander wie Perlen an einer Kette. Durch alle fließt DERSELBE Strom. Die Spannung teilt sich auf – am größeren Widerstand liegt die größere Spannung."],
      ["f", "R = R1 + R2 + …", "U = U1 + U2 + …", "I überall gleich"],
      ["h", "Parallelschaltung"],
      ["p", "Die Bauteile hängen nebeneinander zwischen denselben zwei Punkten – so wie alle Steckdosen im Haus. An allen liegt DIESELBE Spannung, die Ströme addieren sich."],
      ["f", "1/R = 1/R1 + 1/R2 + …", "Für zwei: R = (R1 · R2) / (R1 + R2)", "I = I1 + I2 + …"],
      ["tip", "Bei der Parallelschaltung ist der Gesamtwiderstand immer KLEINER als der kleinste Einzelwiderstand. Zwei gleiche Widerstände parallel = halber Wert."],
      ["ex", "100 Ω und 100 Ω parallel:", ["R = (100 · 100) / (100 + 100)", "R = 10 000 / 200 = 50 Ω"]],
    ],
    q: [
      ["Was ist in einer Reihenschaltung überall gleich?", ["Der Strom", "Die Spannung", "Die Leistung"], 0, "Es gibt nur einen Weg – also fließt durch alle derselbe Strom."],
      ["Warum sind die Steckdosen im Haus parallel geschaltet?", ["Damit an jeder dieselbe Spannung (230 V) anliegt", "Damit der Strom überall gleich ist", "Damit man Kabel spart"], 0, "Parallel → gleiche Spannung an jedem Verbraucher."],
      ["Zwei 200-Ω-Widerstände parallel ergeben …", ["100 Ω", "400 Ω", "200 Ω"], 0, "Zwei gleiche parallel = halber Wert."],
    ] },
  { id: "leitung", sec: "aet", t: "Leitungswiderstand und Spannungsfall", min: 5, ft: ["ltgr", "dU"],
    b: [
      ["p", "Auch ein Kabel ist ein Widerstand. Je länger es ist und je dünner der Querschnitt, desto größer der Widerstand. Außerdem hängt er vom Material ab: Kupfer leitet besser als Aluminium."],
      ["f", "R = ρ · l / A", "ρ Kupfer ≈ 0,0178 Ω·mm²/m", "ρ Aluminium ≈ 0,0286 Ω·mm²/m"],
      ["p", "Statt mit ρ (spezifischer Widerstand) rechnet man oft mit der Leitfähigkeit γ = 1/ρ: Kupfer γ = 56 m/(Ω·mm²), Aluminium γ = 35."],
      ["h", "Spannungsfall"],
      ["p", "Fließt Strom durch die Leitung, „verliert“ man an ihr Spannung – beim Verbraucher kommt weniger an. Bei Wechselstrom fließt der Strom hin UND zurück, deshalb steht in der Formel 2 · l."],
      ["f", "ΔU = 2 · l · I / (γ · A)"],
      ["ex", "20 m Kupferleitung, 1,5 mm², 10 A:", ["ΔU = 2 · 20 m · 10 A / (56 · 1,5 mm²)", "ΔU = 400 / 84 ≈ 4,76 V", "Das sind 4,76 / 230 ≈ 2,1 %"]],
      ["warn", "Wie viel Spannungsfall erlaubt ist, steht in der Norm (OVE E 8101). Die Werte, mit denen ihr rechnet, bekommst du von deiner Lehrkraft."],
    ],
    q: [
      ["Wie ändert sich der Leitungswiderstand, wenn das Kabel doppelt so lang ist?", ["Er verdoppelt sich", "Er halbiert sich", "Er bleibt gleich"], 0, "l steht im Zähler: doppelte Länge → doppelter Widerstand."],
      ["Warum steht beim Spannungsfall 2 · l?", ["Der Strom fließt hin und zurück", "Wegen der zwei Isolierungen", "Das ist ein Sicherheitszuschlag"], 0, "Hin- und Rückleiter haben jeweils die Länge l."],
      ["Welches Material leitet laut Text besser?", ["Kupfer", "Aluminium", "Beide gleich"], 0, "Kupfer hat den kleineren spezifischen Widerstand (0,0178 statt 0,0286)."],
    ] },
  { id: "wechselstrom", sec: "aet", t: "Wechselstrom-Grundlagen", min: 4, ft: ["freq", "xl", "xc"],
    b: [
      ["p", "Im Stromnetz ändert die Spannung ständig ihre Richtung – sie schwingt in einer Sinuskurve. In Europa 50-mal pro Sekunde: Frequenz f = 50 Hz."],
      ["f", "f = 1 / T", "T = 1 / f", "bei 50 Hz: T = 20 ms"],
      ["h", "Effektivwert und Scheitelwert"],
      ["p", "Die „230 V“ sind der Effektivwert – er heizt einen Widerstand genauso wie 230 V Gleichspannung. Die Spitze der Sinuskurve (Scheitelwert) ist höher:"],
      ["f", "Û = U · √2", "230 V · 1,414 ≈ 325 V"],
      ["h", "Spule und Kondensator im Wechselstrom"],
      ["p", "Eine Spule bremst Wechselstrom umso mehr, je höher die Frequenz ist (X_L wächst mit f). Ein Kondensator lässt hohe Frequenzen besser durch (X_C wird kleiner)."],
      ["f", "X_L = 2π · f · L", "X_C = 1 / (2π · f · C)"],
    ],
    q: [
      ["Wie lange dauert eine Periode bei 50 Hz?", ["20 ms", "50 ms", "2 ms"], 0, "T = 1 / 50 Hz = 0,02 s = 20 ms."],
      ["Was bedeuten die 230 V an der Steckdose?", ["Den Effektivwert", "Den Scheitelwert", "Den Mittelwert über eine Stunde"], 0, "Der Scheitelwert ist ca. 325 V."],
      ["Was passiert mit X_L, wenn die Frequenz steigt?", ["X_L wird größer", "X_L wird kleiner", "Nichts"], 0, "X_L = 2π · f · L – f steht im Zähler."],
    ] },
  { id: "drehstrom", sec: "aet", t: "Drehstrom: Stern und Dreieck", min: 5, ft: ["dreh", "stern"],
    b: [
      ["p", "Drehstrom besteht aus drei Wechselspannungen (L1, L2, L3), die jeweils um 120° gegeneinander verschoben sind. Dazu kommen Neutralleiter N und Schutzleiter PE."],
      ["list", ["Zwischen zwei Außenleitern (z. B. L1–L2): Leiterspannung 400 V", "Zwischen Außenleiter und N: Strangspannung 230 V", "400 V / 230 V ≈ 1,73 = √3"]],
      ["h", "Sternschaltung (Y)"],
      ["p", "Die drei Wicklungen sind an einem Ende zusammengeschlossen (Sternpunkt). Jede Wicklung bekommt 230 V. Der Leiterstrom ist gleich dem Strangstrom."],
      ["h", "Dreieckschaltung (Δ)"],
      ["p", "Die Wicklungen bilden ein Dreieck. Jede Wicklung liegt an 400 V. Der Leiterstrom ist √3-mal so groß wie der Strangstrom."],
      ["tip", "Gleiche Wicklungen im Dreieck nehmen 3-mal so viel Leistung auf wie im Stern. Deshalb starten große Motoren oft im Stern und schalten dann auf Dreieck (Stern-Dreieck-Anlauf)."],
      ["f", "P = √3 · U · I · cos φ"],
      ["ex", "Motor: 400 V, 10 A, cos φ = 0,85:", ["P = 1,732 · 400 V · 10 A · 0,85", "P ≈ 5890 W ≈ 5,9 kW"]],
    ],
    q: [
      ["Wie groß ist die Spannung zwischen L1 und L2?", ["400 V", "230 V", "690 V"], 0, "Zwischen zwei Außenleitern liegt die Leiterspannung 400 V."],
      ["Welche Spannung liegt im Stern an einer Wicklung?", ["230 V", "400 V", "325 V"], 0, "Im Stern: Strangspannung = 400 V / √3 = 230 V."],
      ["Warum gibt es den Stern-Dreieck-Anlauf?", ["Im Stern ist der Anlaufstrom kleiner", "Im Dreieck dreht der Motor falsch", "Um Kabel zu sparen"], 0, "Im Stern nimmt der Motor nur ein Drittel der Leistung auf – der Einschaltstrom ist kleiner."],
    ] },
  /* ================= Elektronik ================= */
  { id: "led", sec: "elektronik", t: "LED und Vorwiderstand", min: 4, ft: ["led"],
    b: [
      ["p", "Eine LED (Leuchtdiode) darf man nie direkt an eine Spannungsquelle hängen: Sie hat fast keinen eigenen Widerstand, der Strom würde zu groß und die LED stirbt. Deshalb kommt ein Vorwiderstand in Reihe."],
      ["list", ["Durchlassspannung U_F: rot/gelb ca. 2 V, blau/weiß ca. 3 V", "Typischer Strom einer Standard-LED: 20 mA", "Den genauen Wert gibt das Datenblatt an"]],
      ["f", "R_V = (U − U_F) / I", "Leistung am Vorwiderstand: P = (U − U_F) · I"],
      ["ex", "Rote LED (2 V, 20 mA) an 12 V:", ["R_V = (12 V − 2 V) / 0,02 A", "R_V = 10 V / 0,02 A = 500 Ω", "Nächster Normwert darüber: 560 Ω (E12)"]],
      ["tip", "Beim Normwert immer den nächstGRÖSSEREN nehmen – dann fließt etwas weniger Strom, das schont die LED."],
    ],
    q: [
      ["Warum braucht eine LED einen Vorwiderstand?", ["Sonst wird der Strom zu groß", "Damit sie heller leuchtet", "Damit sie bei Wechselstrom funktioniert"], 0, "Ohne Begrenzung steigt der Strom stark – die LED geht kaputt."],
      ["Welche Spannung fällt am Vorwiderstand ab?", ["U − U_F", "U + U_F", "Nur U_F"], 0, "Die Betriebsspannung minus die Durchlassspannung der LED."],
      ["Ausgerechnet sind 500 Ω. Welchen Normwert nimmst du?", ["560 Ω", "470 Ω", "330 Ω"], 0, "Den nächstgrößeren – dann bleibt der Strom unter 20 mA."],
    ] },
  { id: "kondensator", sec: "elektronik", t: "Kondensator und RC-Glied", min: 4, ft: ["ladung", "tau"],
    b: [
      ["p", "Ein Kondensator speichert elektrische Ladung – wie ein kleiner, sehr schneller Akku. Seine Kapazität C wird in Farad (F) angegeben; in der Praxis meist µF, nF oder pF."],
      ["f", "Q = C · U"],
      ["h", "Laden über einen Widerstand"],
      ["p", "Lädt man einen Kondensator über einen Widerstand, steigt die Spannung nicht sofort, sondern nach einer Kurve. Wie schnell, sagt die Zeitkonstante τ (Tau)."],
      ["f", "τ = R · C"],
      ["list", ["Nach 1 τ: ca. 63 % geladen", "Nach 5 τ: praktisch voll (über 99 %)"]],
      ["ex", "R = 10 kΩ, C = 100 µF:", ["τ = 10 000 Ω · 0,0001 F = 1 s", "Nach ca. 5 s ist der Kondensator voll"]],
      ["warn", "Große Kondensatoren (z. B. in Netzteilen) können auch nach dem Ausschalten noch gefährliche Spannung haben. Vor dem Arbeiten entladen bzw. Spannungsfreiheit feststellen."],
    ],
    q: [
      ["Wie viel Prozent ist ein Kondensator nach 1 τ geladen?", ["ca. 63 %", "ca. 50 %", "100 %"], 0, "Nach einer Zeitkonstante ca. 63 %, nach 5 τ praktisch voll."],
      ["Wie berechnet man die Zeitkonstante?", ["τ = R · C", "τ = R / C", "τ = C / R"], 0, "Widerstand mal Kapazität."],
      ["Warum ist bei großen Kondensatoren Vorsicht geboten?", ["Sie können nach dem Ausschalten noch geladen sein", "Sie werden sehr heiß", "Sie ziehen ständig Strom"], 0, "Die gespeicherte Ladung bleibt – Gefahr eines Stromschlags."],
    ] },
  { id: "zahlensysteme", sec: "elektronik", t: "Zahlensysteme: binär und hexadezimal", min: 4, ft: [],
    b: [
      ["p", "Computer und Steuerungen kennen nur zwei Zustände: 0 und 1 (aus/ein). Deshalb rechnen sie im Binärsystem (Basis 2). Jede Stelle ist doppelt so viel wert wie die rechts daneben."],
      ["list", ["Stellenwerte von rechts: 1, 2, 4, 8, 16, 32, 64, 128", "1101₂ = 8 + 4 + 0 + 1 = 13", "8 Bit = 1 Byte → Werte von 0 bis 255"]],
      ["h", "Hexadezimal (Basis 16)"],
      ["p", "Lange Binärzahlen sind unübersichtlich. Deshalb fasst man je 4 Bit zu einer Hex-Ziffer zusammen: 0–9 und A–F (A = 10 … F = 15)."],
      ["ex", "1111 0101₂ in hexadezimal:", ["1111 = 15 = F", "0101 = 5", "Ergebnis: F5₁₆ (= 245)"]],
      ["tip", "Dezimal → binär: immer durch 2 teilen und die Reste von unten nach oben lesen. 13 : 2 = 6 R1, 6 : 2 = 3 R0, 3 : 2 = 1 R1, 1 : 2 = 0 R1 → 1101."],
    ],
    q: [
      ["Was ist 1101₂ im Dezimalsystem?", ["13", "11", "1101"], 0, "8 + 4 + 0 + 1 = 13."],
      ["Wie viele Bit fasst eine Hex-Ziffer zusammen?", ["4", "8", "2"], 0, "4 Bit = 16 Möglichkeiten = eine Hex-Ziffer (0–F)."],
      ["Welchen Wert hat die Hex-Ziffer B?", ["11", "12", "10"], 0, "A = 10, B = 11, C = 12 …"],
    ] },
  /* ================= Installation ================= */
  { id: "sicherheitsregeln", sec: "install", t: "Die 5 Sicherheitsregeln", min: 3, ft: [],
    b: [
      ["p", "Bevor an einer elektrischen Anlage gearbeitet wird, muss sie in einen sicheren Zustand gebracht werden. Dafür gibt es fünf Regeln – in genau dieser Reihenfolge:"],
      ["list", ["1. Freischalten (allpolig abschalten)", "2. Gegen Wiedereinschalten sichern (Schloss, Schild)", "3. Spannungsfreiheit feststellen (allpolig, mit geeignetem Prüfgerät)", "4. Erden und kurzschließen", "5. Benachbarte, unter Spannung stehende Teile abdecken oder abschranken"]],
      ["p", "Nach der Arbeit geht man in umgekehrter Reihenfolge vor: Abdeckungen weg, Erdung entfernen, Sicherung freigeben, einschalten – aber erst, wenn alle Personen informiert und aus dem Gefahrenbereich sind."],
      ["warn", "„Ich hab eh die Sicherung rausgedreht“ reicht nicht. Spannungsfreiheit wird IMMER gemessen – Stromkreise können falsch beschriftet oder doppelt eingespeist sein."],
      ["tip", "Spannungsprüfer vor und nach dem Messen an einer bekannten Spannungsquelle testen – nur so weißt du, dass er funktioniert."],
    ],
    q: [
      ["Was ist die 3. Sicherheitsregel?", ["Spannungsfreiheit feststellen", "Erden und kurzschließen", "Freischalten"], 0, "1 Freischalten, 2 Sichern, 3 Spannungsfreiheit feststellen, 4 Erden/Kurzschließen, 5 Abdecken."],
      ["Reicht es, die Sicherung auszuschalten?", ["Nein, Spannungsfreiheit muss gemessen werden", "Ja, wenn der Stromkreis beschriftet ist", "Ja, bei Steckdosen"], 0, "Beschriftungen können falsch sein – immer messen."],
      ["Wie geht man nach der Arbeit vor?", ["In umgekehrter Reihenfolge", "In derselben Reihenfolge", "Einfach wieder einschalten"], 0, "Rückwärts – und erst einschalten, wenn alle Bescheid wissen."],
    ] },
  { id: "fehlerschutz", sec: "install", t: "Fehlerschutz und FI-Schutzschalter", min: 5, ft: [],
    b: [
      ["p", "Wenn in einem Gerät eine Isolation kaputtgeht, kann das Metallgehäuse plötzlich unter Spannung stehen. Fasst man es an, fließt Strom durch den Körper zur Erde. Schon ab ca. 50 mA durch den Körper kann es lebensgefährlich werden."],
      ["h", "Schutzleiter (PE, grün-gelb)"],
      ["p", "Metallgehäuse werden mit dem Schutzleiter verbunden. Bei einem Fehler fließt dann ein großer Fehlerstrom über den PE ab, und die Sicherung (Leitungsschutzschalter) schaltet schnell ab."],
      ["h", "FI-Schutzschalter (RCD)"],
      ["p", "Der FI vergleicht den Strom, der hineinfließt, mit dem, der zurückkommt. Fehlt etwas – weil es über einen Menschen oder den PE zur Erde fließt – schaltet er in Millisekunden ab. Für den Zusatzschutz (z. B. Steckdosen) verwendet man FI mit 30 mA Bemessungsfehlerstrom."],
      ["list", ["Leitungsschutzschalter: schützt die LEITUNG vor Überlast und Kurzschluss", "FI-Schutzschalter: schützt den MENSCHEN vor gefährlichen Fehlerströmen", "Prüftaste am FI regelmäßig drücken – er muss auslösen"]],
      ["warn", "Ein FI schützt nicht, wenn man zwischen L und N greift – dann fließt kein Strom zur Erde ab. Die Sicherheitsregeln gelten immer!"],
    ],
    q: [
      ["Was vergleicht der FI-Schutzschalter?", ["Hin- und zurückfließenden Strom", "Spannung und Strom", "Leistung und Zeit"], 0, "Fehlt Strom auf dem Rückweg, ist ein Fehlerstrom zur Erde da → Abschaltung."],
      ["Wovor schützt der Leitungsschutzschalter vor allem?", ["Die Leitung vor Überlast und Kurzschluss", "Den Menschen vor Fehlerströmen", "Vor Blitzschlag"], 0, "Der LS schützt die Leitung; der FI schützt Menschen."],
      ["Welche Farbe hat der Schutzleiter?", ["Grün-gelb", "Blau", "Braun"], 0, "PE ist grün-gelb, N ist blau."],
    ] },
  /* ================= Mathe ================= */
  { id: "umstellen", sec: "mathe", t: "Formeln umstellen", min: 4, ft: ["ohm", "pi2r", "ltgr"],
    b: [
      ["p", "Eine Formel ist wie eine Waage: Was du auf einer Seite machst, musst du auch auf der anderen machen. Ziel: Die gesuchte Größe steht allein."],
      ["list", ["„· a“ auf der einen Seite → „/ a“ auf der anderen", "„/ a“ auf der einen Seite → „· a“ auf der anderen", "„+ a“ → „− a“ und umgekehrt", "Steht x im Quadrat (x²) → am Ende die Wurzel ziehen"]],
      ["ex", "U = R · I nach I umstellen:", ["Bei I steht „· R“", "→ auf die andere Seite als „/ R“: U / R = I", "Seiten tauschen: I = U / R"]],
      ["ex", "P = I² · R nach I umstellen:", ["„· R“ wandert als „/ R“: P / R = I²", "Wurzel ziehen: I = √(P / R)"]],
      ["tip", "Probe machen: Setz dein Ergebnis wieder in die Ausgangsformel ein. Kommt dasselbe heraus, stimmt die Umstellung."],
    ],
    q: [
      ["Was passiert mit „· R“, wenn es auf die andere Seite wandert?", ["Es wird zu „/ R“", "Es bleibt „· R“", "Es wird zu „− R“"], 0, "Mal wird zu geteilt (und umgekehrt)."],
      ["P = I² · R nach I umgestellt ergibt …", ["I = √(P / R)", "I = P / R", "I = √(P · R)"], 0, "Erst durch R teilen, dann Wurzel ziehen."],
      ["Womit vergleicht der Text eine Formel?", ["Mit einer Waage", "Mit einer Leiter", "Mit einem Stromkreis"], 0, "Beide Seiten müssen im Gleichgewicht bleiben."],
    ] },
  { id: "vorsaetze", sec: "mathe", t: "Vorsätze und Zehnerpotenzen", min: 3, ft: ["ohm", "tau"],
    b: [
      ["p", "In der Elektrotechnik kommen sehr große und sehr kleine Zahlen vor. Damit man nicht so viele Nullen schreiben muss, gibt es Vorsätze."],
      ["list", ["G Giga = 10⁹ = 1 000 000 000", "M Mega = 10⁶ = 1 000 000", "k Kilo = 10³ = 1000", "m Milli = 10⁻³ = 0,001", "µ Mikro = 10⁻⁶ = 0,000 001", "n Nano = 10⁻⁹", "p Piko = 10⁻¹²"]],
      ["ex", "Umrechnen:", ["4,7 kΩ = 4,7 · 1000 Ω = 4700 Ω", "25 mA = 25 · 0,001 A = 0,025 A", "100 µF = 100 · 0,000 001 F = 0,0001 F"]],
      ["tip", "Faustregel: Vor dem Einsetzen alles in Grundeinheiten (V, A, Ω, F, s) umrechnen – dann kommt das Ergebnis auch in der Grundeinheit heraus."],
      ["warn", "Klein-m (Milli) und Groß-M (Mega) unterscheiden sich um den Faktor eine Milliarde!"],
    ],
    q: [
      ["Wie viel sind 25 mA in Ampere?", ["0,025 A", "2,5 A", "25 000 A"], 0, "Milli = 0,001 → 25 · 0,001 = 0,025 A."],
      ["Welcher Vorsatz steht für 10⁶?", ["Mega (M)", "Milli (m)", "Mikro (µ)"], 0, "Mega = eine Million."],
      ["Was empfiehlt der Text vor dem Einsetzen?", ["Alles in Grundeinheiten umrechnen", "Alles in Milli umrechnen", "Die Vorsätze weglassen"], 0, "Dann passt auch die Einheit des Ergebnisses."],
    ] },
  /* ================= AWL ================= */
  { id: "prozent", sec: "awl", t: "Prozentrechnen im Alltag", min: 4, ft: ["prozent", "rabatt", "aufschlag", "mwst", "aend"],
    b: [
      ["p", "Prozent heißt „von Hundert“. 15 % von 200 € sind 15 Hundertstel von 200 € = 30 €."],
      ["f", "Prozentwert W = G · p / 100", "Grundwert G = W · 100 / p", "Prozentsatz p = W · 100 / G"],
      ["h", "Rabatt und Skonto"],
      ["p", "Rabatt ist ein Preisnachlass (z. B. Mengenrabatt). Skonto ist ein Abzug, wenn man schnell bezahlt (z. B. 2 % bei Zahlung in 10 Tagen). Beide werden vom Preis abgezogen."],
      ["f", "Endpreis = G · (1 − p / 100)"],
      ["h", "Umsatzsteuer"],
      ["p", "In Österreich beträgt die normale Umsatzsteuer 20 %. Für manche Waren (z. B. viele Lebensmittel) gibt es einen ermäßigten Satz."],
      ["f", "Brutto = Netto · 1,2", "Netto = Brutto / 1,2"],
      ["warn", "Typischer Fehler: Vom Bruttopreis 20 % abziehen ergibt NICHT den Nettopreis! 120 € brutto → netto 100 € (nicht 96 €)."],
    ],
    q: [
      ["Was ist Skonto?", ["Ein Abzug bei schneller Zahlung", "Ein Mengenrabatt", "Die Umsatzsteuer"], 0, "Skonto bekommt man, wenn man innerhalb einer Frist zahlt."],
      ["Wie rechnet man aus 120 € brutto den Nettopreis (20 %)?", ["120 / 1,2 = 100 €", "120 − 20 % = 96 €", "120 · 0,8 = 96 €"], 0, "Brutto durch 1,2 teilen – nicht 20 % abziehen."],
      ["Was bedeutet „Prozent“?", ["Von Hundert", "Von Tausend", "Pro Stück"], 0, "Lateinisch „pro centum“ = von hundert."],
    ] },
  { id: "lehrlingseinkommen", sec: "awl", t: "Lehrlingseinkommen und Sonderzahlungen", min: 4, ft: ["sz"],
    b: [
      ["p", "Lehrlinge bekommen ein Lehrlingseinkommen. Wie hoch es ist, steht im Kollektivvertrag (KV) deiner Branche – es steigt mit jedem Lehrjahr."],
      ["h", "Brutto und Netto"],
      ["p", "Brutto ist der Betrag laut KV. Davon werden Sozialversicherungsbeiträge (Kranken-, Pensions-, Unfall-, Arbeitslosenversicherung) und eventuell Lohnsteuer abgezogen. Was übrig bleibt und aufs Konto kommt, ist das Netto."],
      ["h", "Sonderzahlungen (13. und 14.)"],
      ["p", "Zusätzlich gibt es meist zwei Sonderzahlungen: den Urlaubszuschuss (UZ) und die Weihnachtsremuneration (WR). Wie hoch sie sind, regelt der Kollektivvertrag – oft je ein Monatseinkommen. Sie werden steuerlich begünstigt."],
      ["p", "Wer nicht das ganze Jahr im Betrieb war, bekommt die Sonderzahlung aliquot – also nur den Teil, der den gearbeiteten Monaten (oder Wochen) entspricht."],
      ["f", "aliquote SZ = Sonderzahlung · Monate / 12", "oder · Wochen / 52"],
      ["ex", "Lehrling verdient 950 €, Lehrbeginn 1. September, Weihnachtsremuneration im Dezember:", ["September bis Dezember = 4 Monate", "WR = 950 € · 4 / 12 ≈ 316,67 €"]],
      ["tip", "Bei Fragen zu deinem Einkommen: Lehrlingsbeauftragte/r im Betrieb, Arbeiterkammer oder Gewerkschaftsjugend helfen kostenlos."],
    ],
    q: [
      ["Wo steht, wie hoch dein Lehrlingseinkommen ist?", ["Im Kollektivvertrag", "Im Lehrlingsausweis", "In der Gewerbeordnung"], 0, "Der KV der Branche legt das Einkommen je Lehrjahr fest."],
      ["Was bedeutet „aliquot“?", ["Anteilig – nur für die gearbeitete Zeit", "Doppelt", "Steuerfrei"], 0, "Man bekommt den Anteil, der der Beschäftigungszeit entspricht."],
      ["Wofür stehen UZ und WR?", ["Urlaubszuschuss und Weihnachtsremuneration", "Unfallzuschlag und Wochenrate", "Überstundenzuschlag und Werkzeugrente"], 0, "Die beiden Sonderzahlungen („13. und 14.“)."],
    ] },
  /* ================= Politische Bildung ================= */
  { id: "duale-ausbildung", sec: "pb", t: "Duale Ausbildung: Lehrling in der Berufsschule", min: 3, ft: [],
    b: [
      ["p", "Die Lehre in Österreich heißt „duale Ausbildung“, weil sie an ZWEI Lernorten stattfindet: im Lehrbetrieb und in der Berufsschule."],
      ["list", ["Lehrbetrieb: ca. 80 % der Ausbildungszeit – Praxis, Arbeiten am echten Auftrag", "Berufsschule: ca. 20 % – Allgemeinbildung (z. B. Politische Bildung, Deutsch) und Fachtheorie", "Am Ende: Lehrabschlussprüfung (LAP)"]],
      ["h", "Berufsschulpflicht"],
      ["p", "Wer einen Lehrvertrag hat, MUSS die Berufsschule besuchen. Sie dauert je nach Lehrberuf meist drei Jahre. Den Lehrling zur Berufsschule anmelden muss der Lehrbetrieb."],
      ["list", ["Ganzjährig: mindestens 1 ganzer oder 2 halbe Schultage pro Woche", "Lehrgangsmäßig: geblockt, meist ca. 10 Wochen am Stück (z. B. LBS Voitsberg)", "Saisonmäßig: geblockt auf eine bestimmte Jahreszeit"]],
      ["tip", "Berufsschulzeit ist Arbeitszeit – das Lehrlingseinkommen läuft während der Schule normal weiter."],
      ["p", "Die Kosten für das Internat (Schülerheim) bei lehrgangsmäßiger Berufsschule trägt der Lehrberechtigte – er kann sie sich bei der Lehrlingsstelle ersetzen lassen."],
    ],
    q: [
      ["Warum heißt die Lehre „duale“ Ausbildung?", ["Weil an zwei Orten gelernt wird: Betrieb und Berufsschule", "Weil sie zwei Jahre dauert", "Weil es zwei Prüfungen gibt"], 0, "Dual = zweifach: Lehrbetrieb und Berufsschule."],
      ["Wie viel der Ausbildungszeit ist ungefähr Berufsschule?", ["ca. 20 %", "ca. 50 %", "ca. 80 %"], 0, "Rund 80 % Betrieb, 20 % Berufsschule."],
      ["Wer trägt die Internatskosten bei lehrgangsmäßiger Berufsschule?", ["Der Lehrberechtigte", "Der Lehrling", "Die Eltern"], 0, "§ 9 BAG – er kann sie sich von der Lehrlingsstelle ersetzen lassen."],
    ] },
  { id: "bag-pflichten", sec: "pb", t: "BAG: Pflichten von Lehrling und Lehrberechtigtem", min: 4, ft: [],
    b: [
      ["p", "Das Berufsausbildungsgesetz (BAG) regelt die Lehre. In § 9 stehen die Pflichten des Lehrberechtigten (Chef/Lehrbetrieb), in § 10 die Pflichten des Lehrlings."],
      ["h", "Pflichten des Lehrberechtigten (§ 9)"],
      ["list", ["Für die Ausbildung sorgen – selbst oder durch einen Ausbilder, nach den Ausbildungsvorschriften", "Nur Arbeiten geben, die zur Ausbildung gehören und die Kräfte des Lehrlings nicht übersteigen", "Zu ordentlicher Arbeit anleiten, Vorbild sein; keine Misshandlung oder körperliche Züchtigung – und davor auch durch andere schützen", "Bei minderjährigen Lehrlingen die Eltern über wichtige Vorkommnisse informieren", "Für die Berufsschule freistellen, zum Schulbesuch anhalten, Internatskosten tragen", "Für die Lehrabschlussprüfung freistellen und die Prüfungstaxe beim ersten Antritt ersetzen"]],
      ["h", "Pflichten des Lehrlings (§ 10)"],
      ["list", ["Sich bemühen, den Beruf zu lernen", "Übertragene Arbeiten gewissenhaft erledigen", "Sich dem Betrieb entsprechend verhalten", "Betriebs- und Geschäftsgeheimnisse wahren", "Werkzeug, Material und Geräte pfleglich behandeln", "Bei Krankheit oder Verhinderung den Betrieb SOFORT („ohne Verzug“) verständigen", "Das Berufsschulzeugnis sofort vorlegen, auf Verlangen auch Hefte und Schularbeiten"]],
      ["tip", "Merkhilfe Lehrling: LERNEN – ARBEITEN – BENEHMEN – SCHWEIGEN – PFLEGEN – MELDEN – ZEUGNIS ZEIGEN."],
    ],
    q: [
      ["Was muss ein Lehrling bei Krankheit tun?", ["Den Betrieb ohne Verzug verständigen", "Erst nach drei Tagen Bescheid geben", "Nur der Berufsschule Bescheid geben"], 0, "§ 10: ohne Verzug selbst oder durch andere verständigen."],
      ["Welche Arbeiten darf der Lehrberechtigte dem Lehrling geben?", ["Nur solche, die zur Ausbildung gehören und ihn nicht überfordern", "Alle Arbeiten im Betrieb", "Nur Hilfsarbeiten"], 0, "§ 9 Abs. 2."],
      ["Was gehört zu den Pflichten des Lehrlings?", ["Betriebsgeheimnisse wahren", "Die Prüfungstaxe zahlen", "Die Internatskosten tragen"], 0, "Prüfungstaxe (erster Antritt) und Internat zahlt der Lehrberechtigte."],
    ] },
  { id: "bag-aufloesung", sec: "pb", t: "BAG: Vorzeitige Auflösung des Lehrverhältnisses", min: 5, ft: [],
    b: [
      ["p", "Normalerweise endet die Lehre mit Ablauf der Lehrzeit. „Vorzeitig“ auflösen heißt: früher beenden. Das regelt § 15 BAG."],
      ["h", "Probezeit"],
      ["p", "In den ersten 3 Monaten können beide Seiten JEDERZEIT ohne Grund auflösen. Bei lehrgangsmäßiger Berufsschule in dieser Zeit: die ersten 6 Wochen im Lehrbetrieb."],
      ["h", "Danach nur so:"],
      ["list", ["einvernehmlich (beide sind einverstanden)", "einseitig aus einem wichtigen Grund (§ 15 Abs. 3 bzw. 4)", "außerordentlich nach § 15a (Ende des 1. bzw. 2. Lehrjahres, mit eigenem Verfahren)"]],
      ["warn", "Die Auflösung gilt nur SCHRIFTLICH. Ein minderjähriger Lehrling braucht für seine Auflösung die Zustimmung der Eltern (gesetzlicher Vertreter)."],
      ["h", "Gründe für den Lehrberechtigten (§ 15 Abs. 3)"],
      ["list", ["Diebstahl, Veruntreuung oder andere strafbare Handlung (Vertrauensunwürdigkeit) – oder mehr als 1 Monat Haft (U-Haft ausgenommen)", "Tätliche oder grobe Beleidigung / gefährliche Drohung gegen Chef oder Kollegen", "Pflichtverletzungen TROTZ wiederholter Ermahnung (BAG, Schulpflicht, Lehrvertrag)", "Betriebsgeheimnisse verraten, schädlicher Nebenjob, Arbeiten für andere ohne Erlaubnis", "Unbefugtes Verlassen des Lehrplatzes", "Unfähigkeit, den Beruf zu erlernen (nicht mehr behebbar in der Lehrzeit)", "Schwere Pflichtverletzung im Ausbildungsverbund"]],
      ["h", "Gründe für den Lehrling (§ 15 Abs. 4)"],
      ["list", ["Weitermachen ist ohne Schaden für die Gesundheit nicht möglich", "Lehrberechtigter/Ausbilder vernachlässigt Pflichten grob, misshandelt, beleidigt erheblich oder verleitet zu gesetzwidrigem Tun – oder schützt nicht davor", "Lehrberechtigter mehr als 1 Monat in Haft (ohne Stellvertreter/Ausbilder)", "Lehrberechtigter kann seine Pflichten dauerhaft nicht erfüllen", "Betrieb zieht in eine andere Gemeinde und der Weg ist unzumutbar (bzw. der Lehrling zieht um)", "Eltern brauchen ihn wegen geänderter Verhältnisse zur Unterstützung oder im eigenen Betrieb", "Der Lehrling gibt den Lehrberuf auf", "Ausbildungsverbund wird ohne Grund nicht vermittelt"]],
      ["tip", "Faustregel: Der Chef darf bei schwerem FEHLVERHALTEN des Lehrlings auflösen, der Lehrling bei schlechter BEHANDLUNG, GESUNDHEIT, UMZUG/Familie oder wenn er den Beruf AUFGIBT."],
    ],
    q: [
      ["Wie lange darf in der Probezeit (Normalfall) jederzeit aufgelöst werden?", ["3 Monate", "6 Monate", "1 Monat"], 0, "§ 15 Abs. 1: die ersten drei Monate."],
      ["In welcher Form muss die Auflösung erfolgen?", ["Schriftlich", "Mündlich reicht", "Per Handschlag vor Zeugen"], 0, "§ 15 Abs. 2: nur schriftlich wirksam."],
      ["Welcher Grund berechtigt den LEHRLING zur vorzeitigen Auflösung?", ["Er wird vom Ausbilder misshandelt", "Er hat ein Betriebsgeheimnis verraten", "Er verlässt unbefugt den Lehrplatz"], 0, "Misshandlung ist ein Grund nach Abs. 4 – die anderen sind Gründe für den Lehrberechtigten."],
      ["Wann darf der Lehrberechtigte wegen Pflichtverletzungen auflösen?", ["Wenn sie trotz wiederholter Ermahnung weitergehen", "Schon beim ersten Zuspätkommen", "Nie"], 0, "Abs. 3 lit. c: trotz wiederholter Ermahnung."],
      ["Was braucht ein minderjähriger Lehrling, wenn er selbst auflöst?", ["Die Zustimmung der Eltern", "Eine Genehmigung vom Gericht", "Die Zustimmung der Berufsschule"], 0, "Zustimmung des gesetzlichen Vertreters; ein Gericht ist nicht nötig."],
    ] },
];

/** Zusatzfragen für Probetests (z. B. Testvorbereitung), je Abschnitt */
export const EXTRA_Q = {
  pb: [
    ["Wer trägt die Internatskosten bei einer lehrgangsmäßigen Berufsschule?", ["Der Lehrberechtigte", "Der Lehrling", "Die Eltern", "Die Berufsschule"], 0, "§ 9 BAG: Der Lehrberechtigte – er kann sie sich von der Lehrlingsstelle ersetzen lassen."],
    ["Welche ist eine Pflicht des LEHRLINGS (§ 10 BAG)?", ["Bei Krankheit den Betrieb ohne Verzug verständigen", "Die Prüfungstaxe für die LAP bezahlen", "Die Eltern über Vorkommnisse informieren", "Für die Berufsschule freistellen"], 0, "Die anderen drei sind Pflichten des Lehrberechtigten (§ 9)."],
    ["Was muss der Lehrling mit dem Berufsschulzeugnis machen?", ["Es unverzüglich dem Lehrberechtigten vorlegen", "Nichts, es gehört nur ihm", "Es nur auf Nachfrage zeigen", "Es an die Lehrlingsstelle schicken"], 0, "§ 10 BAG: Zeugnis sofort vorlegen; Hefte und Schularbeiten auf Verlangen."],
    ["Welcher Grund berechtigt den LEHRBERECHTIGTEN zur vorzeitigen Auflösung?", ["Der Lehrling verlässt unbefugt den Lehrplatz", "Der Betrieb zieht in eine andere Gemeinde", "Der Lehrling gibt den Lehrberuf auf", "Die Arbeit schadet der Gesundheit des Lehrlings"], 0, "§ 15 Abs. 3. Die anderen sind Gründe für den Lehrling (Abs. 4)."],
    ["Was gehört NICHT zu den Pflichten des Lehrberechtigten?", ["Betriebsgeheimnisse wahren", "Keine Arbeiten geben, die die Kräfte des Lehrlings übersteigen", "Den Lehrling vor Misshandlung durch andere schützen", "Für die Lehrabschlussprüfung freistellen"], 0, "Betriebsgeheimnisse wahren muss der Lehrling (§ 10). Die anderen stehen in § 9."],
    ["Was gilt, wenn der Lehrling in den ersten 3 Monaten eine lehrgangsmäßige Berufsschule besucht?", ["Probezeit = die ersten 6 Wochen im Lehrbetrieb", "Es gibt keine Probezeit", "Die Probezeit verlängert sich auf 6 Monate", "Nur der Lehrling darf auflösen"], 0, "§ 15 Abs. 1: dann gelten die ersten sechs Wochen der Ausbildung im Betrieb."],
    ["Welcher Grund berechtigt den LEHRLING zur vorzeitigen Auflösung?", ["Der Betrieb zieht dauerhaft in eine andere Gemeinde und der Weg ist unzumutbar", "Er hat Betriebsgeheimnisse verraten", "Er war mehr als einen Monat in Haft", "Er hat einen ausbildungsschädlichen Nebenjob"], 0, "§ 15 Abs. 4 lit. e. Die anderen sind Gründe für den Lehrberechtigten."],
  ],
};

export const SECTIONS_READ = [
  { id: "aet", e: "⚡", name: "AET" }, { id: "elektronik", e: "🔌", name: "Elektronik" },
  { id: "install", e: "🏠", name: "Installation" }, { id: "mathe", e: "📐", name: "Mathe" }, { id: "awl", e: "💶", name: "AWL" }, { id: "pb", e: "🏛️", name: "Politische Bildung" },
];

/** Gelesen-Status / Quiz-Ergebnis (pro Gerät) */
const KEY = "sk-lesen-v1";
export function loadProgress(store = globalThis.localStorage) { try { return JSON.parse(store.getItem(KEY) || "{}") || {}; } catch { return {}; } }
export function saveProgress(p, store = globalThis.localStorage) { try { store.setItem(KEY, JSON.stringify(p)); } catch { /* egal */ } }
export function markRead(p, id, score = null, total = null, now = Date.now()) {
  const o = { ...(p[id] || {}), read: true, at: now };
  if (score != null) { o.last = score; o.total = total; o.best = Math.max(o.best || 0, score); }
  return { ...p, [id]: o };
}
/** Lesezeit grob aus der Textlänge (≈ 150 Wörter/min) */
export function readMinutes(ch) {
  const words = ch.b.flatMap((x) => x.slice(1)).flat().join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / 150));
}
