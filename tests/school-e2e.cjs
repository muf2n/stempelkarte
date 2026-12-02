// Playwright-Test „Schule & Lernen“: Fächer-Karten, Fach-Detail, Lernplaner-Kalender, KI-Plan (gestubbtes /chat),
// Übernehmen, Rückfall auf den automatischen Plan, Smoke-Test Claude-Assistent.
//   cd <worktree> && python3 -m http.server 8854 &   then   node tests/school-e2e.cjs [screenshot-dir]
// Fremde Domains werden abgefangen. Test-Haken window.__skAiTest (nur localhost) ersetzt die Firebase-Anmeldung.
const { chromium } = require("playwright");
const path = require("path");
const BASE = "http://localhost:8854/";
const HARNESS = BASE + "tests/school-harness.html";
const OUT = process.argv[2] || require("os").tmpdir();

const pad = (n) => String(n).padStart(2, "0");
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return key(d); };
const T = day(0);

const SEED = {
  timetable: [
    { id: "l1", weekday: 1, period: 1, periods: 2, from: "08:00", to: "09:40", subject: "Elektrotechnik", room: "E 204", color: "#f59e0b" },
    { id: "l2", weekday: 1, period: 3, periods: 1, from: "09:55", to: "10:45", subject: "Angewandte Mathematik", room: "M 1", color: "#5b7cfa" },
    { id: "l3", weekday: 3, period: 1, periods: 2, from: "08:00", to: "09:40", subject: "Englisch", color: "#14b8a6" },
    { id: "l4", weekday: 3, period: 3, periods: 2, from: "09:55", to: "11:35", subject: "Werkstätte", color: "#ec4899" },
  ],
  tasks: [
    { id: "t1", subject: "Elektrotechnik", title: "Übungsblatt Ohmsches Gesetz", due: day(1), done: false, prio: "high" },
    { id: "t2", subject: "Elektrotechnik", title: "Schaltplan zeichnen", due: day(3), done: true, doneAt: 1 },
    { id: "t3", subject: "Elektrotechnik", title: "Formelsammlung ergänzen", due: day(6), done: false },
    { id: "t4", subject: "Angewandte Mathematik", title: "Seite 42 Nr. 1–5", due: day(2), done: false },
    { id: "t5", subject: "Englisch", title: "Vocabulary Unit 4", due: day(0), done: true, doneAt: 2 },
  ],
  exams: [
    { id: "e1", subject: "Elektrotechnik", kind: "Schularbeit", date: day(4), topics: "Ohmsches Gesetz\nReihenschaltung\nParallelschaltung\nLeistung", progress: 0 },
    { id: "e2", subject: "Angewandte Mathematik", kind: "Test", date: day(9), topics: "Bruchrechnen\nGleichungen", progress: 0 },
  ],
  grades: [
    { id: "g1", subject: "Elektrotechnik", grade: 2, weight: 2, kind: "Schularbeit", date: day(-20) },
    { id: "g2", subject: "Elektrotechnik", grade: 1, weight: 1, kind: "Mitarbeit", date: day(-10) },
    { id: "g3", subject: "Englisch", grade: 3, weight: 1, kind: "Test", date: day(-5) },
  ],
  plan: [
    { id: "p1", subject: "Elektrotechnik", examId: "e1", date: day(0), title: "Ohmsches Gesetz", minutes: 30, order: 0, done: true },
    { id: "p2", subject: "Elektrotechnik", examId: "e1", date: day(1), title: "Reihenschaltung", minutes: 30, order: 1, done: false },
  ],
  sessions: [{ id: "s1", subject: "Elektrotechnik", start: Date.now() - 86400000, end: Date.now() - 86400000 + 1500000, minutes: 25, date: day(-1) }],
  docs: [{ id: "d1", subject: "Elektrotechnik", title: "Formelsammlung ET", date: day(-3), size: 120000, type: "application/pdf", created: 5 }],
  meta: [],
};

const AI_REPLY = `Gerne! Hier ist dein Plan:
\`\`\`json
[
  {"date":"${day(1)}","subject":"elektrotechnik","topic":"Parallelschaltung üben","minutes":30},
  {"date":"${day(2)}","subject":"Elektrotechnik","topic":"Leistung und Arbeit","minutes":40},
  {"date":"${day(3)}","subject":"Elektrotechnik","topic":"Wiederholung Schularbeit","minutes":45},
  {"date":"${day(5)}","subject":"Angewandte Mathematik","topic":"Bruchrechnen","minutes":30},
  {"date":"${day(30)}","subject":"Englisch","topic":"zu weit weg","minutes":30},
  {"date":"kaputt","subject":"Englisch","topic":"ungültig"},
]
\`\`\`
Viel Erfolg!`;

let failures = 0;
const ok = (c, msg) => { if (c) console.log("  ✓ " + msg); else { failures++; console.log("  ✗ " + msg); } };

async function newPage(browser, { scheme = "light", viewport = { width: 390, height: 844 }, hook = true, chat = "ok" } = {}, errors) {
  const ctx = await browser.newContext({ viewport, colorScheme: scheme });
  await ctx.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.hostname === "localhost" || u.hostname === "127.0.0.1") return route.continue();
    return route.abort();
  });
  const chatReqs = [];
  await ctx.route("**/chat", async (route) => {
    const req = route.request();
    chatReqs.push({ body: JSON.parse(req.postData() || "{}"), auth: req.headers()["authorization"] });
    if (chat === "fail") return route.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ error: "Claude ist gerade nicht erreichbar." }) });
    const body = chatReqs[chatReqs.length - 1].body;
    const last = body.messages[body.messages.length - 1].content;
    const pm = body.mode === "pruefen" && /≈ ([\d.,\u202f\u00a0 ]+?) ?([^\s\d]*)\s*$/m.exec(last);
    const reply = body.mode === "lesen" ? RD_REPLY : body.mode === "pruefen" ? JSON.stringify(pm ? { result: pm[1].trim(), unit: pm[2], readable: true, steps_ok: true, feedback: "Sauber umgestellt!", fehler: [] } : { result: "", readable: false }) : body.mode === "uebung" ? PR_REPLY : body.mode === "mindmap" ? MM_REPLY : body.mode === "stundenplan" ? PLAN_REPLY : /Lernplaner/.test(last) ? AI_REPLY : "Hallo **Welt**\n- Punkt eins";
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ reply, actions: [], usage: { usd: 0.12, capUsd: 5 } }) });
  });
  await ctx.addInitScript(({ seed, hook }) => {
    if (hook) window.__skAiTest = { token: "test-token", url: location.origin };
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.clear();
      for (const [n, items] of Object.entries(seed)) localStorage.setItem("sk-a-school_" + n, JSON.stringify(items));
      localStorage.setItem("sk-school-tab", "heute");
    }
  }, { seed: SEED, hook });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(HARNESS);
  await page.waitForFunction(() => window.__schoolMounted);
  await page.waitForSelector(".ss-tabs");
  return { ctx, page, chatReqs };
}

const PLAN_REPLY = JSON.stringify({ lessons: [
  { weekday: 1, period: 1, periods: 2, subject: "Elektrotechnik", room: "E 204" },
  { weekday: 2, period: 1, periods: 2, subject: "Deutsch", from: "08:00", to: "09:40", teacher: "Fr. Maier" },
  { weekday: 3, period: 2, periods: 1, subject: "Politische Bildung" },
], note: "Raum am Dienstag war unscharf." });
const MM_REPLY = JSON.stringify({ title: "Drehstrom", children: [{ t: "Schaltungen", children: [{ t: "Stern (Y)" }, { t: "Dreieck (Δ)" }] }, { t: "Spannungen", children: ["U = 400 V", "U_Strang = 230 V"] }, "Leistung P = √3 · U · I · cos φ"] });
const PR_REPLY = JSON.stringify({ title: "Aliquote Sonderzahlungen", tasks: [
  { q: "LE 950 €, 7 Monate. Aliquote Sonderzahlung?", calc: "950*7/12", answer: 554.17, unit: "€", hint: "Monate durch 12", steps: ["950 × 7 / 12 = 554,17 €"] },
  { q: "LE 1.120 €, 18 Wochen?", calc: "1120*18/52", answer: 390, unit: "€", steps: ["1120 × 18 / 52"] },
  { q: "Wofür steht UZ?", choices: ["Urlaubszuschuss", "Überstundenzuschlag", "Unterhalt"], answer: 0, steps: ["UZ = Urlaubszuschuss"] },
] });
const RD_REPLY = JSON.stringify({ title: "Der Elektromotor", paras: ["Ein Elektromotor wandelt elektrische Energie in Bewegung um.", "Dabei wirkt eine Kraft auf stromdurchflossene Leiter im Magnetfeld."], merke: "Strom + Magnetfeld = Kraft.", questions: [{ q: "Was wandelt ein Elektromotor um?", choices: ["Elektrische Energie in Bewegung", "Wärme in Strom", "Licht in Strom"], answer: 0, why: "Steht im 1. Absatz." }, { q: "Worauf wirkt die Kraft?", choices: ["Auf stromdurchflossene Leiter im Magnetfeld", "Auf die Isolierung", "Auf das Gehäuse"], answer: 0, why: "2. Absatz." }] });
const tab = (page, id) => page.click(`.ss-tabs [data-tab="${id}"]`);
const shot = async (page, name) => { await page.waitForTimeout(500); return page.screenshot({ path: path.join(OUT, name), fullPage: true }); };

(async () => {
  const browser = await chromium.launch();
  const errors = [];

  console.log("Stundenplan vom Foto (gestubbtes /chat)");
  {
    const { ctx, page, chatReqs } = await newPage(browser, {}, errors);
    await tab(page, "stundenplan"); await page.waitForSelector("[data-act=photo-plan]");
    const fc = page.waitForEvent("filechooser");
    await page.click("[data-act=photo-plan]");
    await (await fc).setFiles(path.join(__dirname, "fixtures", "stundenplan.png"));
    await page.waitForSelector(".tt-ph", { timeout: 15000 });
    const b = chatReqs[chatReqs.length - 1].body;
    ok(b.mode === "stundenplan" && b.image && b.image.type === "image/jpeg" && b.image.data.length > 100, "Foto als JPEG im Modus stundenplan gesendet");
    const t = await page.textContent(".tt-ph");
    ok(/Raum am Dienstag war unscharf/.test(t) && /Deutsch/.test(t) && /Fr\. Maier/.test(t), "Vorschau mit Hinweis und Stunden");
    ok(/schon eingetragen/.test(t) && /überschneidet sich mit Englisch/.test(t), "Doppelte erkannt, Überschneidung gewarnt");
    await page.screenshot({ path: path.join(OUT, "stundenplan-foto.png"), fullPage: true });
    await page.click("#tt-ph-save"); await page.waitForTimeout(400);
    const tt = await page.evaluate(() => JSON.parse(localStorage.getItem("sk-a-school_timetable") || "[]"));
    ok(tt.length === 6 && tt.some((l) => l.subject === "Deutsch" && l.weekday === 2 && l.teacher === "Fr. Maier"), `2 neue Stunden eingetragen (${tt.length})`);
    await page.keyboard.press("Escape"); await page.waitForTimeout(200);
    await page.click("[data-act=untis-plan]"); await page.waitForSelector("#un-f");
    ok(/Freigaben/.test(await page.textContent("#un-f")) && /Kalender publizieren/.test(await page.textContent("#un-f")), "WebUntis: Anleitung zum Kalender-Link");
    await page.fill("#un-u", "https://htl-test.webuntis.com/home"); await page.click("#un-go"); await page.waitForTimeout(300);
    ok(/Freigaben/.test(await page.textContent("body")) && await page.isVisible("#un-f"), "WebUntis: falscher Link → Hilfe, nichts gespeichert");
    await page.screenshot({ path: path.join(OUT, "webuntis.png") });
    await ctx.close();
  }

  console.log("Üben mit Claude");
  {
    const { ctx, page, chatReqs } = await newPage(browser, {}, errors);
    await tab(page, "lernen"); await page.waitForSelector("[data-pr=new-topic]");
    await page.click("[data-pr=new-topic]"); await page.fill("#pr-t", "Aliquote Sonderzahlungen"); await page.click("#pr-go");
    await page.waitForSelector(".pr-q", { timeout: 15000 });
    ok(chatReqs.some((r) => r.body.mode === "uebung"), "Claude im Modus uebung gefragt");
    ok(/Aufgabe 1\/3/.test(await page.textContent(".pr-prog")), "Runde mit 3 Aufgaben");
    await page.click("[data-x=hint]"); ok(/Monate durch 12/.test(await page.textContent(".pr-run")), "Tipp anzeigen");
    await page.fill("#pr-in", "554,17"); await page.click("#pr-a button"); await page.waitForTimeout(100);
    ok(/Richtig/.test(await page.textContent(".pr-fb")) && /554,17/.test(await page.textContent(".pr-fb")), "Richtige Antwort erkannt + Rechenweg");
    await page.screenshot({ path: path.join(OUT, "ueben-richtig.png") });
    await page.click("[data-x=next]"); await page.fill("#pr-in", "390"); await page.click("#pr-a button"); await page.waitForTimeout(100);
    ok(/Leider nicht/.test(await page.textContent(".pr-fb")) && /387,69/.test(await page.textContent(".pr-fb")), "Falsches KI-Ergebnis nachgerechnet (387,69 statt 390)");
    await page.click("[data-x=next]"); await page.click(".pr-ch[data-ch='0']"); await page.waitForTimeout(100);
    ok(/Richtig/.test(await page.textContent(".pr-fb")), "Auswahlfrage richtig");
    await page.click("[data-x=next]"); await page.waitForSelector(".pr-end");
    ok(/2\/3/.test(await page.textContent(".pr-score")) && await page.isVisible("[data-x=again-wrong]"), "Ergebnis 2/3 + Falsche nochmal");
    await page.screenshot({ path: path.join(OUT, "ueben-ende.png") });
    await page.click("[data-x=again-wrong]"); await page.waitForSelector(".pr-q");
    ok(/Aufgabe 1\/1/.test(await page.textContent(".pr-prog")) && /18 Wochen/.test(await page.textContent(".pr-q")), "Nur die falsche wird wiederholt");
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    const pr = await page.evaluate(() => JSON.parse(localStorage.getItem("sk-a-school_practice") || "[]"));
    ok(pr.length === 1 && pr[0].stats && pr[0].stats.last === 67, `Übung gespeichert mit Ergebnis (${pr[0] && pr[0].stats && pr[0].stats.last} %)`);
    ok(/zuletzt 67 %/.test(await page.textContent(".pr-card")), "Liste zeigt das Ergebnis");
    await page.click("[data-pr-sec=aet]"); await page.waitForSelector(".pr-topic");
    ok(/Ohmsches Gesetz/.test(await page.textContent(".pr-topics")) && /Drehstrom/.test(await page.textContent(".pr-topics")), "Abschnitt AET mit Themen");
    await page.screenshot({ path: path.join(OUT, "ueben-aet.png") });
    await page.click(".pr-topic[data-t='Ohmsches Gesetz']"); await page.waitForSelector(".pr-q", { timeout: 15000 });
    ok(chatReqs.some((r) => r.body.mode === "uebung" && /Angewandte Elektrotechnik/.test(r.body.messages[0].content) && /Ohmsches Gesetz/.test(r.body.messages[0].content)), "Thema + Fach an Claude");
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    ok(/⚡ AET/.test(await page.textContent(".pr-card")), "Übungen nach Abschnitt gruppiert");
    await page.screenshot({ path: path.join(OUT, "ueben-karte.png"), fullPage: true });
    await ctx.close();
  }

  console.log("Lesen & Verstehen");
  {
    const { ctx, page, chatReqs } = await newPage(browser, {}, errors);
    await tab(page, "lernen"); await page.waitForSelector("[data-rd=ohm]");
    ok(/0\/\d+/.test(await page.textContent(".rd-card .ss-count")), "Lesen-Karte mit Fortschritt");
    await page.click("[data-rd=ohm]"); await page.waitForSelector(".rd-text");
    const txt = await page.textContent(".rd-text");
    ok(/Georg Simon Ohm/.test(txt) && /U = R · I/.test(txt) && /Beispiel/.test(txt) && /Merke/.test(txt), "Kapitel mit Text, Formel, Beispiel, Merke");
    await page.click("[data-x=bigger]"); ok(Number(await page.$eval(".rd", (e) => getComputedStyle(e).getPropertyValue("--rd"))) > 1, "Schrift größer");
    await page.screenshot({ path: path.join(OUT, "lesen-kapitel.png") });
    await page.click("[data-x=quiz]"); await page.waitForSelector(".rd-quiz .pr-ch");
    for (let k = 0; k < 3; k++) { await page.click(".rd-quiz .pr-ch[data-ch='0']"); await page.waitForSelector("[data-x=nextq]"); if (k === 0) ok(/Strom und Spannung/.test(await page.textContent(".rd-quiz .pr-fb")), "Begründung zur Antwort"); await page.click("[data-x=nextq]"); }
    await page.waitForSelector(".rd-quiz .pr-score"); ok(/3\/3/.test(await page.textContent(".rd-quiz .pr-score")), "Fragen zum Text: 3/3");
    await page.screenshot({ path: path.join(OUT, "lesen-fragen.png") });
    await page.click("[data-x=practice]"); await page.waitForSelector(".ft-run .pr-q");
    ok(/Ohmsches/.test(await page.textContent(".ft-run .pr-q")) || (await page.$$(".ft-run .pr-ch")).length > 0, "Danach passende Formeln üben");
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    ok(/1\/\d+/.test(await page.textContent(".rd-card .ss-count")) && await page.isVisible("[data-rd=ohm].read"), "Kapitel als gelesen markiert");
    await page.click("[data-rd-test=pb]"); await page.waitForSelector(".rd-quiz .pr-ch");
    const n = Number((/Frage 1\/(\d+)/.exec(await page.textContent(".rd-quiz .pr-prog")) || [])[1]);
    ok(n >= 12, `Probetest Politische Bildung mit ${n} gemischten Fragen`);
    for (let k = 0; k < n; k++) { await page.click(".rd-quiz .pr-ch[data-ch='0']"); await page.click("[data-x=nextq]"); }
    await page.waitForSelector(".rd-quiz .pr-score"); ok(new RegExp(`${n}/${n}`).test(await page.textContent(".rd-quiz .pr-score")), "Probetest ausgewertet");
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    ok(/best \d+\/\d+/.test(await page.textContent("[data-rd-test=pb]")), "Bestes Probetest-Ergebnis gespeichert");
    await page.click("[data-rd-new]"); await page.fill("#rd-t", "Elektromotor"); await page.click("#rd-go");
    await page.waitForSelector(".rd-text"); ok(chatReqs.some((r) => r.body.mode === "lesen"), "Claude im Modus lesen");
    ok(/Elektromotor wandelt/.test(await page.textContent(".rd-text")) && /Merke/.test(await page.textContent(".rd-text")), "Eigener Lesetext angezeigt");
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    ok(/Der Elektromotor/.test(await page.textContent(".rd-card")), "Lesetext gespeichert");
    await ctx.close();
  }

  console.log("Formel-Trainer");
  {
    const { ctx, page, chatReqs } = await newPage(browser, {}, errors);
    await tab(page, "lernen"); await page.waitForSelector("[data-ft=setup]");
    await page.click("[data-ft=setup]"); await page.waitForSelector("#ft-f");
    await page.click("[data-all='0']"); await page.check("input[name=id][value=ohm]"); await page.check("input[name=id][value=prozent]");
    await page.click(".ft-seg input[value=rechnen] + span"); await page.click(".ft-seg input[value='10'] + span");
    await page.screenshot({ path: path.join(OUT, "formel-setup.png") });
    await page.click("#ft-f button[type=submit]"); await page.waitForSelector(".ft-run .pr-q");
    let okCount = 0;
    for (let k = 0; k < 10; k++) {
      const q = await page.textContent(".ft-run .pr-q"); ok(/Ohmsches|Prozentwert/.test(q), `nur gewählte Formeln (${k + 1})`);
        await page.click("[data-x=skip]");
      const last = await page.$$eval(".pr-steps li", (l) => l[l.length - 1].textContent);
      ok(/≈/.test(last), "Rechenweg mit Ergebnis");
      if (k === 0) await page.screenshot({ path: path.join(OUT, "formel-loesung.png") });
      await page.click("[data-x=next]"); okCount++;
    }
    await page.waitForSelector(".pr-end"); ok(/0\/10/.test(await page.textContent(".pr-score")), "Rundenende 0/10 (alles aufgedeckt)");
    await page.click("[data-x=again]"); await page.waitForSelector(".ft-run .pc-btn");
    const fc = page.waitForEvent("filechooser"); await page.click(".ft-run .pc-btn"); await (await fc).setFiles(path.join(__dirname, "fixtures", "stundenplan.png"));
    await page.waitForSelector(".pm-ov img"); await page.waitForFunction(() => document.querySelector(".pm-ov img").naturalWidth > 0);
    ok(await page.isDisabled(".pm-ov [data-x=ok]"), "Markieren: erst nach dem Rahmen-Ziehen bestätigbar");
    const ib = await (await page.$(".pm-ov img")).boundingBox();
    await page.mouse.move(ib.x + ib.width * 0.1, ib.y + ib.height * 0.1); await page.mouse.down();
    await page.mouse.move(ib.x + ib.width * 0.6, ib.y + ib.height * 0.5, { steps: 5 }); await page.mouse.up();
    ok(await page.isVisible(".pm-box") && !(await page.isDisabled(".pm-ov [data-x=ok]")), "Markieren: Rahmen gezogen");
    await page.screenshot({ path: path.join(OUT, "foto-markieren.png") });
    await page.click(".pm-ov [data-x=ok]");
    await page.waitForSelector(".pc-res", { timeout: 15000 });
    ok(/Ausschnitt/.test(chatReqs[chatReqs.length - 1].body.messages[0].content), "Nur der markierte Ausschnitt wird geprüft");
    const fbt = await page.textContent(".pr-fb");
    ok(/Richtig/.test(fbt) && /Sauber umgestellt/.test(fbt) && /nicht gespeichert/.test(fbt), "Foto vom Rechenweg: Claude liest, App prüft → richtig");
    await page.screenshot({ path: path.join(OUT, "formel-foto.png") });
    await page.keyboard.press("Escape"); await page.waitForTimeout(200);
    await page.click("[data-ft=setup]"); await page.click(".ft-seg input[value=umformen] + span"); await page.click("#ft-f button[type=submit]");
    await page.waitForSelector(".ft-run .pr-ch");
    ok((await page.$$(".ft-run .pr-ch")).length >= 3, "Umformen: mehrere Antwortmöglichkeiten");
    await page.click(".ft-run .pr-ch"); await page.waitForSelector(".pr-fb.ok, .pr-fb.bad");
    ok(await page.isVisible(".pr-ch.right"), "Richtige Umstellung wird markiert");
    await page.screenshot({ path: path.join(OUT, "formel-umformen.png") });
    await ctx.close();
  }

  console.log("Mindmaps");
  {
    const { ctx, page, chatReqs } = await newPage(browser, {}, errors);
    await tab(page, "mindmaps"); await page.waitForSelector("[data-act=mm-new]");
    await page.click("[data-act=mm-new]"); await page.fill("#mm-t", "Ohmsches Gesetz"); await page.fill("#mm-s", "Elektrotechnik");
    await page.click("#mm-f button[type=submit]"); await page.waitForSelector(".mm-ed .mm-n");
    const tapNode = async (txt) => { const box = await page.$$eval(".mm-n", (gs, t) => { const g = gs.find((x) => x.textContent.includes(t)); const r = g.querySelector("rect").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, txt); await page.mouse.click(box.x, box.y); await page.waitForTimeout(120); };
    await tapNode("Ohmsches"); ok(await page.isVisible(".mm-bar"), "Mitte antippen → Werkzeugleiste");
    await page.click(".mm-bar [data-x=child]"); await page.fill(".mm-edit input", "Formel"); await page.press(".mm-edit input", "Enter"); await page.waitForTimeout(150);
    await page.click(".mm-bar [data-x=child]"); await page.fill(".mm-edit input", "U = R · I"); await page.press(".mm-edit input", "Enter"); await page.waitForTimeout(150);
    await page.click(".mm-bar [data-x=sib]"); await page.fill(".mm-edit input", "R = U / I"); await page.press(".mm-edit input", "Enter"); await page.waitForTimeout(150);
    await page.click("[data-x=fit]"); await tapNode("Ohmsches"); await page.click(".mm-bar [data-x=child]"); await page.fill(".mm-edit input", "Einheiten"); await page.press(".mm-edit input", "Enter"); await page.waitForTimeout(150);
    ok(await page.$$eval(".mm-n", (l) => l.length) === 5, "5 Punkte in der Mindmap");
    await page.screenshot({ path: path.join(OUT, "mindmap-edit.png") });
    await page.click("[data-x=learn]"); await page.waitForTimeout(150);
    ok(await page.$$eval(".mm-n.hid", (l) => l.length) === 4, "Lernmodus verdeckt alle 4 Punkte");
    await tapNode("❓"); ok(/1\/4 aufgedeckt/.test(await page.textContent(".mm-learnbar")), "Antippen deckt auf (1/4)");
    await page.screenshot({ path: path.join(OUT, "mindmap-lernen.png") });
    await page.click("[data-x=learn]"); await page.click("[data-x=zout]"); await page.click("[data-x=zout]"); await tapNode("Einheiten");
    await page.click(".mm-bar [data-x=del]"); await page.click(".mm-bar [data-x=del]"); await page.waitForTimeout(100);
    ok(await page.$$eval(".mm-n", (l) => l.length) === 4, "Löschen mit Zweifach-Tipp");
    await page.click("[data-x=close]");
    await page.waitForFunction(() => { const m = JSON.parse(localStorage.getItem("sk-a-school_mindmaps") || "[]"); return m.length === 1 && m[0].nodes.length === 4; }, null, { timeout: 5000 }).catch(() => {});
    let mm = await page.evaluate(() => JSON.parse(localStorage.getItem("sk-a-school_mindmaps") || "[]"));
    ok(mm.length === 1 && mm[0].nodes.length === 4 && mm[0].subject === "Elektrotechnik" && mm[0].title === "Ohmsches Gesetz", "Gespeichert (4 Punkte, Fach)");
    await page.waitForFunction(() => /3 Punkte/.test((document.querySelector(".mm-list") || {}).textContent || ""), null, { timeout: 5000 }).catch(() => {});
    ok(/Ohmsches Gesetz/.test(await page.textContent(".mm-list")) && /3 Punkte/.test(await page.textContent(".mm-list")), "Liste zeigt die Mindmap");
    await page.click("[data-act=mm-ai]"); await page.fill("#mm-at", "Drehstrom"); await page.click("#mm-ago");
    await page.waitForSelector(".mm-ed .mm-n"); await page.waitForTimeout(300);
    ok(chatReqs.some((r) => r.body.mode === "mindmap" && /Drehstrom/.test(r.body.messages[0].content)), "Claude im Modus mindmap gefragt");
    ok(await page.$$eval(".mm-n", (l) => l.length) === 8, "KI-Mindmap mit 8 Punkten");
    await page.screenshot({ path: path.join(OUT, "mindmap-ki.png") });
    await page.click("[data-x=close]"); await page.waitForTimeout(200);
    mm = await page.evaluate(() => JSON.parse(localStorage.getItem("sk-a-school_mindmaps") || "[]"));
    ok(mm.length === 2, "Zwei Mindmaps gespeichert");
    await ctx.close();
  }

  console.log("Fächer + Detail (390, hell)");
  {
    const { ctx, page } = await newPage(browser, {}, errors);
    const first = await page.$eval(".ss-tabs [data-tab]", (b) => b.dataset.tab);
    ok(first === "faecher", "Fächer ist erster Reiter");
    await tab(page, "faecher");
    await page.waitForSelector(".ss-fach");
    const cards = await page.$$eval(".ss-faecher .ss-fach", (l) => l.map((b) => ({ n: b.querySelector(".ss-fach-n").textContent, t: b.textContent, e: b.querySelector(".ss-fach-emo").textContent.trim() })));
    ok(cards.length === 4, `4 Fach-Karten (${cards.map((c) => c.n).join(", ")})`);
    const et = cards.find((c) => c.n === "Elektrotechnik");
    ok(et && et.e === "⚡", "Elektrotechnik hat ⚡");
    ok(et && /1\/3\s*Aufgaben erledigt/.test(et.t), "ET: 1/3 Aufgaben erledigt");
    ok(et && /Schularbeit · noch 4 Tage/.test(et.t), "ET: Countdown Schularbeit");
    ok(et && /Ø 1,67/.test(et.t), "ET: Notenschnitt 1,67");
    ok(et && /40 %/.test(et.t), "ET: Fortschritt 40 % (2 von 5)");
    ok(cards.find((c) => c.n === "Angewandte Mathematik").e === "📐", "Mathe hat 📐");
    ok(cards.find((c) => c.n === "Englisch").e === "🇬🇧" && cards.find((c) => c.n === "Werkstätte").e === "🛠️", "Englisch 🇬🇧, Werkstätte 🛠️");
    const ov = await page.$eval(".ss-overall", (e) => e.textContent.replace(/\s+/g, " "));
    ok(/4\s*Fächer/.test(ov) && /5\s*Aufgaben gesamt/.test(ov) && /2\s*erledigt/.test(ov), "Gesamtfortschritt: 4 Fächer · 5 Aufgaben · 2 erledigt");
    await shot(page, "faecher-390-light.png");

    await page.click('[data-sopen="Elektrotechnik"]');
    await page.waitForSelector(".ss-fach-hero");
    const det = await page.$eval(".ss-body", (e) => e.textContent.replace(/\s+/g, " "));
    ok(/Übungsblatt Ohmsches Gesetz/.test(det) && /Formelsammlung ergänzen/.test(det) && !/Seite 42/.test(det), "Detail: nur ET-Aufgaben");
    ok(/Leistung/.test(det) && /Schularbeit/.test(det), "Detail: Prüfung mit Stoff");
    ok(await page.$$eval(".ss-grades [data-gedit]", (l) => l.length) === 2, "Detail: 2 Noten");
    ok(/Reihenschaltung/.test(det), "Detail: Lerneinheit");
    ok(/E 204/.test(det) && /2 Stunden pro Woche/.test(det), "Detail: Stundenplan (2 Std./Woche)");
    ok(/Formelsammlung ET/.test(det), "Detail: Dokument");
    ok(/25 min/.test(det), "Detail: Lernzeit");
    await shot(page, "fach-detail-390-light.png");
    // Symbol ändern
    await page.click("[data-semoji]");
    await page.waitForSelector(".ss-emojis");
    await page.click('.ss-emojis [data-emo="💡"]');
    await page.click("#em-save");
    await page.waitForFunction(() => document.querySelector(".ss-fach-hero .ss-fach-emo")?.textContent.includes("💡"));
    ok(true, "Symbol auf 💡 geändert");
    // Aufgabe abhaken im Detail
    await page.click('[data-tdone="t1"]');
    await page.waitForFunction(() => document.querySelector('[data-tdone="t1"]')?.getAttribute("aria-checked") === "true");
    ok(true, "Aufgabe im Detail abgehakt");
    await page.click("[data-sback]");
    await page.waitForSelector(".ss-faecher");
    const et2 = await page.$eval('[data-sopen="Elektrotechnik"]', (b) => b.textContent);
    ok(/2\/3/.test(et2) && et2.includes("💡"), "Karte aktualisiert (2/3, 💡)");
    await ctx.close();
  }

  console.log("Planer + KI-Plan (390, hell)");
  {
    const { ctx, page, chatReqs } = await newPage(browser, {}, errors);
    await tab(page, "planer");
    await page.waitForSelector(".ss-cal");
    const nDays = await page.$$eval(".ss-cal-d", (l) => l.length);
    ok(nDays >= 28 && nDays <= 31, `Monatskalender mit ${nDays} Tagen`);
    const todayCell = await page.$(`.ss-cal-d[data-cday="${T}"]`);
    ok(todayCell && (await todayCell.getAttribute("class")).includes("sel"), "Heute ausgewählt");
    if (day(4).slice(0, 7) === T.slice(0, 7)) {
      ok(await page.$(`.ss-cal-d[data-cday="${day(4)}"] i.ex`), "Punkt für Prüfung");
      ok(await page.$(`.ss-cal-d[data-cday="${day(1)}"] i.tk`) && await page.$(`.ss-cal-d[data-cday="${day(1)}"] i.pl`), "Punkte für Aufgabe + Lerneinheit");
      await page.click(`.ss-cal-d[data-cday="${day(1)}"]`);
      await page.waitForFunction((k) => document.querySelector(`.ss-cal-d[data-cday="${k}"]`)?.classList.contains("sel"), day(1));
      const list = await page.$eval(".ss-calday", (e) => e.textContent);
      ok(/Morgen/.test(list) && /Übungsblatt Ohmsches Gesetz/.test(list) && /Reihenschaltung/.test(list), "Tagesliste für morgen");
    }
    await page.click('[data-cm="1"]'); await page.click('[data-cm="-1"]');
    ok(true, "Monat vor/zurück");
    await page.click(`.ss-cal-d[data-cday="${T}"]`).catch(() => {});
    await shot(page, "planer-390-light.png");

    await page.click("#pl-ai");
    await page.waitForSelector(".ss-pv");
    ok(chatReqs.length === 1, "/chat einmal aufgerufen");
    const prompt = chatReqs[0].body.messages[0].content;
    ok(chatReqs[0].auth === "Bearer test-token", "Authorization-Header gesetzt");
    ok(/NUR mit einem JSON-Array/.test(prompt) && /"pruefungen":\[/.test(prompt) && /Parallelschaltung/.test(prompt) && /"aufgaben":\[/.test(prompt), "Prompt deutsch mit Prüfungen, Stoff, Aufgaben (JSON)");
    const units = await page.$$eval("[data-pvi]", (l) => l.length);
    ok(units === 4, `Vorschau: 4 gültige Einheiten (ungültige/zu weite verworfen) – ${units}`);
    const pvTxt = await page.$eval(".ss-pv", (e) => e.textContent);
    ok(/Elektrotechnik/.test(pvTxt) && !/elektrotechnik ·/.test(pvTxt), "Fachname normalisiert");
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "ki-vorschau-390-light.png") });
    await page.uncheck('[data-pvi="3"]');
    ok(/Übernehmen \(3\)/.test(await page.textContent("#pv-go")), "Häkchen entfernen → Übernehmen (3)");
    await page.click("#pv-go");
    await page.waitForFunction(() => !document.querySelector(".ss-pv"));
    const plan = await page.evaluate(() => JSON.parse(localStorage.getItem("sk-a-school_plan")));
    const ai = plan.filter((p) => p.source === "ai");
    ok(ai.length === 3, "3 KI-Einheiten in school_plan");
    ok(ai.every((p) => p.title && p.date && p.minutes && p.done === false && "examId" in p && "order" in p), "Form wie school_plan (title, date, minutes, order, examId, done)");
    ok(ai.filter((p) => p.subject === "Elektrotechnik").every((p) => p.examId === "e1"), "ET-Einheiten der Schularbeit zugeordnet");
    ok(plan.length === 5, "Bestehende Einheiten bleiben");
    // zweites Mal: ersetzen
    await page.click("#pl-ai");
    await page.waitForSelector("#pv-repl");
    await page.click("#pv-go");
    await page.waitForFunction(() => !document.querySelector(".ss-pv"));
    const plan2 = await page.evaluate(() => JSON.parse(localStorage.getItem("sk-a-school_plan")));
    ok(plan2.filter((p) => p.source === "ai").length === 4 && plan2.length === 6, "Erneut planen ersetzt alte KI-Einheiten (keine Duplikate)");
    // Lernen-Tab und Prüfungen funktionieren weiter
    for (const t of ["heute", "stundenplan", "aufgaben", "pruefungen", "noten", "lernen", "projekte", "dokumente"]) {
      await tab(page, t);
      await page.waitForTimeout(80);
      const txt = await page.$eval(".ss-body", (e) => e.textContent);
      if (/Fehler beim Anzeigen/.test(txt)) ok(false, "Reiter " + t);
    }
    ok(true, "Alle bestehenden Reiter zeigen an");
    await ctx.close();
  }

  console.log("Rückfall: lokal ohne Server / Serverfehler");
  {
    const { ctx, page, chatReqs } = await newPage(browser, { hook: false }, errors);
    await tab(page, "planer");
    await page.click("#pl-ai");
    await page.waitForSelector(".ss-pv");
    ok(chatReqs.length === 0, "Lokal: kein /chat-Aufruf");
    const note = await page.$eval(".ss-pv-note", (e) => e.textContent);
    ok(/lokaler Modus/.test(note) && /automatische Plan/.test(note) && /1 Prüfung hat schon einen Plan/.test(note), "Freundlicher Hinweis + automatischer Plan");
    const n = await page.$$eval("[data-pvi]", (l) => l.length);
    ok(n >= 2, `Automatischer Plan für Mathe-Test: ${n} Einheiten`);
    await page.click("#pv-go");
    await page.waitForFunction(() => !document.querySelector(".ss-pv"));
    const plan = await page.evaluate(() => JSON.parse(localStorage.getItem("sk-a-school_plan")));
    ok(plan.filter((p) => p.source === "auto" && p.examId === "e2").length === n, "Automatische Einheiten übernommen (examId e2)");
    await ctx.close();
  }
  {
    const { ctx, page, chatReqs } = await newPage(browser, { chat: "fail" }, errors);
    await tab(page, "planer");
    await page.click("#pl-ai");
    await page.waitForSelector(".ss-pv");
    const note = await page.$eval(".ss-pv-note", (e) => e.textContent);
    ok(chatReqs.length === 1 && /nicht erreichbar/.test(note) && /automatische Plan/.test(note), "Serverfehler 502 → Rückfall mit Hinweis");
    await ctx.close();
  }

  console.log("Claude-Assistent Smoke-Test");
  {
    const { ctx, page, chatReqs } = await newPage(browser, {}, errors);
    await page.evaluate(async () => {
      const m = await import("/js/alltag/assistant.js");
      const ui = await import("/js/ui.js");
      const div = document.createElement("div"); div.id = "ai-test"; document.querySelector("main").appendChild(div);
      window.__aiOff = m.mount(div, { toast: ui.toast });
    });
    await page.waitForSelector("#ai-test .ai-form:not([hidden])");
    await page.fill("#ai-test .ai-in", "Hallo Claude");
    await page.click("#ai-test .ai-send");
    await page.waitForSelector("#ai-test .ai-msg.bot b");
    const bot = await page.$eval("#ai-test .ai-msg.bot", (e) => e.innerHTML);
    ok(/<b>Welt<\/b>/.test(bot) && /<li>Punkt eins<\/li>/.test(bot), "Antwort mit Markdown angezeigt");
    ok(chatReqs[0].body.messages[0].content === "Hallo Claude" && chatReqs[0].auth === "Bearer test-token", "Assistent schickt Verlauf über askClaude");
    ok(/0,12 \$ von 5 \$/.test(await page.textContent("#ai-test .ai-usage")), "Kosten-Anzeige");
    await page.evaluate(() => window.__aiOff());
    await ctx.close();
  }
  {
    const { ctx, page } = await newPage(browser, { hook: false }, errors);
    await page.evaluate(async () => {
      const m = await import("/js/alltag/assistant.js");
      const div = document.createElement("div"); div.id = "ai-test"; document.querySelector("main").appendChild(div);
      m.mount(div, {});
    });
    const t = await page.textContent("#ai-test .ai-log");
    ok(/lokalen Modus/.test(t) && await page.$eval("#ai-test .ai-form", (f) => f.hidden), "Assistent lokal: Hinweis, kein Formular");
    await ctx.close();
  }

  console.log("Screenshots dunkel + Desktop");
  for (const [scheme, vp, sfx] of [["dark", { width: 390, height: 844 }, "390-dark"], ["light", { width: 1440, height: 900 }, "1440-light"], ["dark", { width: 1440, height: 900 }, "1440-dark"]]) {
    const { ctx, page } = await newPage(browser, { scheme, viewport: vp }, errors);
    await tab(page, "faecher"); await page.waitForSelector(".ss-fach");
    await shot(page, `faecher-${sfx}.png`);
    await page.click('[data-sopen="Elektrotechnik"]'); await page.waitForSelector(".ss-fach-hero");
    await shot(page, `fach-detail-${sfx}.png`);
    await tab(page, "planer"); await page.waitForSelector(".ss-cal");
    await shot(page, `planer-${sfx}.png`);
    await page.click("#pl-ai"); await page.waitForSelector(".ss-pv"); await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, `ki-vorschau-${sfx}.png`) });
    const ow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(ow <= 0, `${sfx}: kein horizontales Scrollen`);
    await ctx.close();
  }

  const errs = errors.filter((e) => !/ERR_FAILED|net::|status of 502/.test(e)); // 502 = absichtlicher Stub-Fehler
  ok(!errs.length, "Keine Konsolenfehler" + (errs.length ? ": " + errs.join(" | ") : ""));
  await browser.close();
  console.log(failures ? `\n${failures} FEHLER` : "\nAlles grün");
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
