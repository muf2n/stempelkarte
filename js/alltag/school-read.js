// Schule → Lernen → 📖 Lesen & Verstehen: Grundlagen-Texte lesen, Fragen zum Text, vorlesen lassen, danach üben.
// Fertige Kapitel: lernstoff.js · Eigene Lesetexte von Claude: Sammlung school_reading.
import { col, safeWrite, esc, armDelete } from "./school-core.js";
import { newId } from "./db.js";
import { askClaude, learnAiAvailable as aiAvailable } from "./ai-client.js";
import * as L from "./lernstoff.js";
import { runWith } from "./school-formula.js";

const SIZE_KEY = "sk-lesen-size";
const getSize = () => { try { return Number(localStorage.getItem(SIZE_KEY)) || 1; } catch { return 1; } };
const setSize = (v) => { try { localStorage.setItem(SIZE_KEY, String(v)); } catch { /* egal */ } };

export function readCardHTML(S) {
  const p = L.loadProgress(), done = L.CHAPTERS.filter((c) => p[c.id] && p[c.id].read).length, own = (S.data.reading || []).slice().sort((a, b) => (b.created || 0) - (a.created || 0));
  return `<section class="card ss-card rd-card"><h3 class="ss-h">📖 Lesen & Verstehen <span class="ss-count">${done}/${L.CHAPTERS.length}</span></h3>
    <p class="note">Grundlagen in Ruhe durchlesen – danach Fragen zum Text. Mit 🔊 kannst du dir alles vorlesen lassen.</p>
    <div class="pr-bar rd-bar" aria-label="${done} von ${L.CHAPTERS.length} Kapiteln gelesen"><i style="width:${(done / L.CHAPTERS.length) * 100}%"></i></div>
    ${L.SECTIONS_READ.map((s) => `<div class="pr-group"><div class="rd-sechead"><div class="lbl ss-sub">${s.e} ${esc(s.name)}</div><button type="button" class="btn sm rd-test" data-rd-test="${s.id}">🎯 Probetest${p["test:" + s.id] && p["test:" + s.id].total ? ` · best ${p["test:" + s.id].best}/${p["test:" + s.id].total}` : ""}</button></div><ul class="ss-list rd-list">${L.CHAPTERS.filter((c) => c.sec === s.id).map((c) => {
      const st = p[c.id];
      return `<li><button type="button" class="pr-set rd-ch${st && st.read ? " read" : ""}" data-rd="${c.id}"><span class="rd-ic" aria-hidden="true">${st && st.read ? "✓" : "📄"}</span>
        <span class="pr-tx"><b>${esc(c.t)}</b><small>${L.readMinutes(c)} min lesen · ${c.q.length} Fragen${st && st.total ? ` · ${st.best}/${st.total} richtig` : ""}</small></span><span class="pr-go" aria-hidden="true">›</span></button></li>`;
    }).join("")}</ul></div>`).join("")}
    <div class="pr-group"><div class="lbl ss-sub">🤖 Eigene Lesetexte</div>
      ${own.length ? `<ul class="ss-list rd-list">${own.slice(0, 10).map((r) => `<li><button type="button" class="pr-set rd-ch${r.best != null ? " read" : ""}" data-rd-own="${esc(r.id)}"><span class="rd-ic" aria-hidden="true">${r.best != null ? "✓" : "📝"}</span>
        <span class="pr-tx"><b>${esc(r.title)}</b><small>${r.questions.length} Fragen${r.best != null ? ` · best ${r.best}/${r.questions.length}` : " · neu"}</small></span><span class="pr-go" aria-hidden="true">›</span></button></li>`).join("")}</ul>` : ""}
      <button type="button" class="btn sm" data-rd-new="1">🤖 Lesetext zu einem Thema von Claude</button></div>
  </section>`;
}
export function wireRead(root, S) {
  root.querySelectorAll("[data-rd]").forEach((b) => b.addEventListener("click", () => openChapter(S, b.dataset.rd)));
  root.querySelectorAll("[data-rd-own]").forEach((b) => b.addEventListener("click", () => { const r = (S.data.reading || []).find((x) => x.id === b.dataset.rdOwn); if (r) openOwn(S, r); }));
  root.querySelectorAll("[data-rd-test]").forEach((b) => b.addEventListener("click", () => openTest(S, b.dataset.rdTest)));
  root.querySelectorAll("[data-rd-new]").forEach((b) => b.addEventListener("click", () => newText(S)));
}

/* ---------- Blöcke → HTML ---------- */
function blockHTML(blk) {
  const [type, a, b] = blk;
  if (type === "p") return `<p>${esc(a)}</p>`;
  if (type === "h") return `<h4>${esc(a)}</h4>`;
  if (type === "f") return `<div class="rd-f">${blk.slice(1).filter(Boolean).map((x) => `<code>${esc(x)}</code>`).join("")}</div>`;
  if (type === "list") return `<ul class="rd-ul">${a.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  if (type === "ex") return `<div class="rd-ex"><b>✏️ Beispiel:</b> ${esc(a)}<ol>${b.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>`;
  if (type === "tip") return `<div class="rd-tip">💡 <b>Merke:</b> ${esc(a)}</div>`;
  if (type === "warn") return `<div class="rd-warn">⚠️ ${esc(a)}</div>`;
  return "";
}
const plain = (blocks) => blocks.map(([t, a, b, ...r]) => t === "list" ? a.join(". ") : t === "ex" ? `Beispiel: ${a}. ${b.join(". ")}` : t === "f" ? [a, b, ...r].filter(Boolean).join(". ") : t === "tip" ? `Merke: ${a}` : a).join(". ");

/* ---------- Leser (fertige Kapitel und eigene Texte) ---------- */
function reader(S, { title, bodyHTML, speakText, questions, onDone, extraHTML = "", onExtra = null, next = null }) {
  const ui = S.ctx.ui;
  let size = getSize();
  ui.openSheet({ title: `📖 ${title}`, bodyHTML: `<div class="rd" data-rd-box style="--rd:${size}">
      <div class="rd-tools"><button type="button" class="btn sm" data-x="smaller" aria-label="Schrift kleiner">A−</button><button type="button" class="btn sm" data-x="bigger" aria-label="Schrift größer">A+</button>
        ${"speechSynthesis" in window ? `<button type="button" class="btn sm" data-x="speak" aria-pressed="false">🔊 Vorlesen</button>` : ""}</div>
      <article class="rd-text">${bodyHTML}</article>
      <div class="rd-quiz" data-quiz><button type="button" class="btn primary" data-x="quiz">✅ Gelesen – Fragen zum Text (${questions.length})</button></div>
      ${extraHTML}
    </div>`,
    onMount(el, close) {
      const box = el.querySelector("[data-rd-box]"), quiz = el.querySelector("[data-quiz]");
      const stop = () => { try { speechSynthesis.cancel(); } catch { /* egal */ } const b = el.querySelector("[data-x=speak]"); if (b) { b.setAttribute("aria-pressed", "false"); b.textContent = "🔊 Vorlesen"; } };
      const watch = setInterval(() => { if (!box.isConnected) { clearInterval(watch); stop(); } }, 800);
      let qi = 0, right = 0, answered = false;
      const drawQ = () => {
        if (qi >= questions.length) {
          quiz.innerHTML = `<div class="pr-end"><div class="pr-score">${right === questions.length ? "🏆" : right >= questions.length / 2 ? "👍" : "📖"}<b>${right}/${questions.length}</b><small>Fragen richtig</small></div>
            <p>${right === questions.length ? "Alles verstanden – stark!" : "Lies die Stellen zu den falschen Fragen nochmal nach."}</p>
            <div class="row">${next ? `<button type="button" class="btn primary" data-x="next">Nächstes Kapitel ›</button>` : ""}<button type="button" class="btn" data-x="again">Fragen nochmal</button></div></div>`;
          onDone(right, questions.length); return;
        }
        const [q, ch] = questions[qi];
        const order = ch.map((_, k) => k); for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } // Antworten mischen
        quiz.innerHTML = `<div class="pr-prog"><span>Frage ${qi + 1}/${questions.length}</span><span>✅ ${right}</span></div>
          <p class="pr-q">${esc(q)}</p><div class="pr-choices">${order.map((k) => `<button type="button" class="pr-ch" data-ch="${k}">${esc(ch[k])}</button>`).join("")}</div><div class="pr-fb" aria-live="polite"></div>`;
        answered = false; quiz.scrollIntoView({ block: "start", behavior: "smooth" });
      };
      el.addEventListener("click", (e) => {
        const b = e.target.closest("[data-x],[data-ch]"); if (!b || b.disabled) return;
        if (b.dataset.ch != null) {
          if (answered) return; answered = true;
          const [, , ans, why] = questions[qi], ok = Number(b.dataset.ch) === ans; if (ok) right++;
          quiz.querySelectorAll(".pr-ch").forEach((x) => { x.disabled = true; x.classList.toggle("right", Number(x.dataset.ch) === ans); });
          const fb = quiz.querySelector(".pr-fb"); fb.className = `pr-fb ${ok ? "ok" : "bad"}`;
          fb.innerHTML = `<p class="pr-verdict">${ok ? "✅ Richtig!" : "❌ Nicht ganz."}</p>${why ? `<p>${esc(why)}</p>` : ""}<button type="button" class="btn primary" data-x="nextq">${qi + 1 < questions.length ? "Nächste Frage ›" : "Ergebnis"}</button>`;
          return;
        }
        const x = b.dataset.x;
        if (x === "smaller" || x === "bigger") { size = Math.max(0.85, Math.min(1.6, Math.round((size + (x === "bigger" ? 0.15 : -0.15)) * 100) / 100)); setSize(size); box.style.setProperty("--rd", size); }
        else if (x === "speak") {
          if (b.getAttribute("aria-pressed") === "true") return stop();
          try {
            speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(speakText); u.lang = "de-AT"; u.rate = 0.95;
            const v = speechSynthesis.getVoices().find((vv) => /^de/i.test(vv.lang)); if (v) u.voice = v;
            u.onend = stop; speechSynthesis.speak(u); b.setAttribute("aria-pressed", "true"); b.textContent = "⏹ Stopp";
          } catch { ui.toast("Vorlesen geht auf diesem Gerät nicht."); }
        }
        else if (x === "quiz") { stop(); qi = 0; right = 0; drawQ(); }
        else if (x === "nextq") { qi++; drawQ(); }
        else if (x === "again") { qi = 0; right = 0; drawQ(); }
        else if (x === "next" && next) { stop(); close(); next(); }
        else if (onExtra) onExtra(x, close);
      });
    } });
}

function openChapter(S, id) {
  const i = L.CHAPTERS.findIndex((c) => c.id === id), c = L.CHAPTERS[i]; if (!c) return;
  const nx = L.CHAPTERS[i + 1];
  reader(S, {
    title: c.t, bodyHTML: `<p class="rd-meta">${L.readMinutes(c)} min Lesezeit</p>${c.b.map(blockHTML).join("")}`,
    speakText: `${c.t}. ${plain(c.b)}`, questions: c.q,
    extraHTML: c.ft.length ? `<div class="row rd-more"><button type="button" class="btn sm" data-x="practice">🎲 Formeln dazu üben</button></div>` : "",
    onExtra: (x, close) => { if (x === "practice") { close(); runWith(S, c.ft); } },
    onDone: (right, total) => { L.saveProgress(L.markRead(L.loadProgress(), c.id, right, total)); if (S.rerender) S.rerender(); },
    next: nx ? () => openChapter(S, nx.id) : null,
  });
}

/* ---------- 🎯 Probetest je Fach: alle Fragen gemischt, wie ein Test ---------- */
export function testQuestions(sec, rnd = Math.random) {
  const all = [...L.CHAPTERS.filter((c) => c.sec === sec).flatMap((c) => c.q), ...(L.EXTRA_Q[sec] || [])];
  const seen = new Set(), uniq = all.filter(([q]) => (seen.has(q) ? false : seen.add(q)));
  for (let i = uniq.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [uniq[i], uniq[j]] = [uniq[j], uniq[i]]; }
  return uniq.slice(0, 15);
}
function openTest(S, sec) {
  const s = L.SECTIONS_READ.find((x) => x.id === sec), qs = testQuestions(sec);
  reader(S, {
    title: `Probetest ${s.name}`, bodyHTML: `<p>🎯 <b>${qs.length} Fragen</b> aus allen ${esc(s.name)}-Kapiteln, gemischt wie in einem echten Test. Nach jeder Frage siehst du die Begründung.</p><p class="rd-meta">Tipp: Erst die Kapitel lesen, dann den Probetest – so oft, bis du alles richtig hast.</p>`,
    speakText: `Probetest ${s.name}`, questions: qs,
    onDone: (right, total) => { const p = L.loadProgress(), k = "test:" + sec, o = p[k] || {}; L.saveProgress({ ...p, [k]: { last: right, total, best: Math.max(o.best || 0, right), at: Date.now() } }); if (S.rerender) S.rerender(); },
  });
  setTimeout(() => { const b = document.querySelector(".rd [data-x=quiz]"); if (b) { b.textContent = `🎯 Probetest starten (${qs.length} Fragen)`; b.click(); } }, 60);
}

/* ---------- Eigene Lesetexte (Claude) ---------- */
export function parseReading(reply) {
  const s = String(reply || ""), a = s.indexOf("{"), b = s.lastIndexOf("}");
  let j = null; if (a >= 0 && b > a) try { j = JSON.parse(s.slice(a, b + 1)); } catch { j = null; }
  if (!j || !Array.isArray(j.paras) || !Array.isArray(j.questions)) return null;
  const t = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
  const paras = j.paras.map((p) => t(p, 1400)).filter(Boolean).slice(0, 10);
  const questions = j.questions.map((q) => {
    const ch = Array.isArray(q && q.choices) ? q.choices.map((c) => t(c, 200)).filter(Boolean).slice(0, 4) : [], ans = Math.round(Number(q && q.answer));
    return t(q && q.q, 300) && ch.length >= 2 && ans >= 0 && ans < ch.length ? [t(q.q, 300), ch, ans, t(q.why, 300)] : null;
  }).filter(Boolean).slice(0, 6);
  return paras.length && questions.length ? { title: t(j.title, 80) || "Lesetext", paras, merke: t(j.merke, 300), questions } : null;
}
function newText(S) {
  const ui = S.ctx.ui;
  if (!aiAvailable()) { ui.toast("🤖 Geht mit der Google-Anmeldung und dem Claude-Server.", 3600); return; }
  ui.openSheet({ title: "🤖 Lesetext von Claude", bodyHTML: `<form class="form" id="rd-f">
      <label>Worüber möchtest du lesen?<input id="rd-t" maxlength="200" required placeholder="z. B. Wie funktioniert ein Elektromotor?" autocomplete="off"></label>
      <div class="ft-seg" role="radiogroup">${[["leicht", "Leicht"], ["mittel", "Mittel"], ["schwer", "Schwer"]].map(([v, l], i) => `<label><input type="radio" name="lv" value="${v}"${i === 1 ? " checked" : ""}><span>${l}</span></label>`).join("")}</div>
      <p class="note">Claude schreibt einen kurzen Sachtext und stellt danach Fragen dazu – gut für Deutsch (Leseverständnis) und für Fachwissen. Inhalt kurz kritisch lesen, auch eine KI kann sich irren.</p>
      <div class="row"><button class="btn primary" type="submit" id="rd-go">Text schreiben lassen</button></div></form>`,
    onMount(el, close) {
      el.querySelector("#rd-f").addEventListener("submit", async (e) => {
        e.preventDefault();
        const topic = el.querySelector("#rd-t").value.trim(), lv = el.querySelector("input[name=lv]:checked").value, go = el.querySelector("#rd-go");
        if (!topic) return;
        go.disabled = true; go.textContent = "Claude schreibt … (ca. 20–40 s)";
        try {
          const out = await askClaude([{ role: "user", content: `Thema: ${topic}\nSchwierigkeit: ${lv} (${lv === "leicht" ? "kurze Sätze, einfache Wörter" : lv === "schwer" ? "Fachbegriffe, längere Zusammenhänge" : "normale Berufsschul-Sprache"})` }], { body: { mode: "lesen" }, timeoutMs: 150000 });
          const r = parseReading(out.reply);
          if (!r) throw new Error("Claude hat keinen brauchbaren Text geliefert – bitte nochmal.");
          const doc = { id: newId(), ...r, topic, level: lv, created: Date.now() };
          safeWrite(col("reading").put(doc)); close(); openOwn(S, doc);
        } catch (err) { ui.toast(err.message || "Hat nicht geklappt.", 3600); go.disabled = false; go.textContent = "Text schreiben lassen"; }
      });
    } });
}
function openOwn(S, r) {
  reader(S, {
    title: r.title, bodyHTML: `${r.paras.map((p) => `<p>${esc(p)}</p>`).join("")}${r.merke ? `<div class="rd-tip">💡 <b>Merke:</b> ${esc(r.merke)}</div>` : ""}<p class="rd-meta">🤖 von Claude geschrieben – kurz kritisch lesen</p>`,
    speakText: `${r.title}. ${r.paras.join(" ")} ${r.merke ? `Merke: ${r.merke}` : ""}`, questions: r.questions,
    extraHTML: `<div class="row rd-more"><button type="button" class="btn sm danger" data-x="del">🗑 Text löschen</button></div>`,
    onExtra: (x, close) => { if (x === "del") { /* zweimal tippen */ } },
    onDone: (right) => { safeWrite(col("reading").put({ ...r, best: Math.max(r.best || 0, right), last: right })); },
  });
  setTimeout(() => { const b = document.querySelector(".rd [data-x=del]"); if (b) armDelete(b, () => { safeWrite(col("reading").remove(r.id)); const c = b.closest(".sheet"); const x = c && c.querySelector("[data-close]"); if (x) x.click(); S.ctx.ui.toast("🗑 Lesetext gelöscht"); }); }, 50);
}
