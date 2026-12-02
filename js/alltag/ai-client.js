// Gemeinsamer Zugang zum eigenen Claude-Server (tools/mcp, Endpunkt POST <server>/chat).
// Genutzt vom Claude-Assistenten (assistant.js) und vom Lernplaner (school-planner.js).
//
//   const { reply, actions, usage } = await askClaude([{ role: "user", content: "…" }], { timeoutMs: 60000 });
//
// Fehler werden als Error mit deutscher Meldung geworfen; err.code = "local" | "auth" | "network" | "timeout" | "http".
// Test-Haken (nur auf localhost): window.__skAiTest = { token: "x", url?: "http://localhost:…" } überspringt die
// Firebase-Anmeldung, damit Playwright /chat abfangen kann.
import * as store from "../store.js";
import { getFirebase } from "../firebase.js";
import * as moneyLock from "./money-lock-state.js";

export const URL_KEY = "stempelkarte.ai.url";
export const DEFAULT_URL = "https://stempelkarte-mcp.lippa-florian.workers.dev";

const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

/** Test-Haken – nur auf localhost wirksam. */
function testHook() {
  try {
    const h = location.hostname;
    if (h !== "localhost" && h !== "127.0.0.1") return null;
    const t = window.__skAiTest;
    return t && typeof t === "object" ? t : null;
  } catch { return null; }
}

export function serverUrl(snap = store.get()) {
  const hook = testHook();
  const s = (hook && hook.url) || (snap && snap.settings && snap.settings.ai && snap.settings.ai.url) || lsGet(URL_KEY) || DEFAULT_URL;
  return String(s).replace(/\/+$/, "").replace(/\/(mcp|chat)$/, "");
}

/** Kann Claude grundsätzlich gefragt werden? (Cloud-Anmeldung nötig – im lokalen Modus nicht.) */
export function aiAvailable(snap = store.get()) {
  if (testHook()) return true;
  return !!(snap && snap.mode && snap.mode !== "local") && isServerOwner(snap);
}

// Claude, Bank, Gmail laufen über den eigenen Server – der ist nur für das Konto des Besitzers eingerichtet.
// Weitere Konten (z. B. Familie) nutzen die App ganz normal, nur ohne diese Server-Funktionen.
export const OWNER_EMAIL = "lippa.florian@gmail.com";
/** Lern-KI (Üben, Formel-Foto, Mindmaps, Lesetexte, Stundenplan-Foto): auch für freigeschaltete Gäste.
 *  Ob ein Gast wirklich darf (Freischaltung, Ablaufdatum, Budget), entscheidet der Server. */
export const LEARN_MODES = new Set(["lehrer", "stundenplan", "mindmap", "uebung", "pruefen", "lesen"]);
export function learnAiAvailable(snap = store.get()) {
  if (testHook()) return true;
  return !!(snap && snap.mode && snap.mode !== "local");
}
export function isServerOwner(snap = store.get()) {
  const e = snap && snap.user && snap.user.email;
  return !e || String(e).toLowerCase() === OWNER_EMAIL;
}
export function notOwnerText() {
  return "Claude, Bank und Gmail sind nur für das Konto des App-Besitzers eingerichtet – alles andere kannst du ganz normal nutzen. 🙂";
}

function fail(code, msg) { const e = new Error(msg); e.code = code; return e; }

/** Firebase-ID-Token für eigene Server-Endpunkte (z. B. /ics). Test-Haken wie askClaude. → String oder wirft (code local|auth). */
export async function idToken(snap = store.get()) {
  const hook = testHook();
  if (hook) return String(hook.token || "test");
  if (!aiAvailable(snap)) throw fail("local", isServerOwner(snap) ? "Nur mit Google-Anmeldung möglich – im lokalen Modus geht das nicht." : notOwnerText());
  const f = await getFirebase();
  const u = f && f.auth.currentUser;
  if (!u) throw fail("auth", "Bitte zuerst mit Google anmelden.");
  return u.getIdToken();
}

const STATUS_MSG = {
  401: "Anmeldung abgelehnt – bitte ab- und wieder anmelden.",
  503: "Der Server ist noch nicht fertig eingerichtet (Claude-Schlüssel fehlt).",
  502: "Claude ist gerade nicht erreichbar. Bitte gleich nochmal probieren.",
};

/** true, wenn die Geld-Sperre gerade aktiv ist (gesperrt und nicht entsperrt). */
export function moneyLockedNow() {
  try { return !!moneyLock.isLocked(); } catch { return false; }
}

/**
 * Schickt einen Verlauf an den Claude-Server.
 * @param {{role:"user"|"assistant", content:string}[]} messages
 * @param {{timeoutMs?:number, signal?:AbortSignal, body?:object}} [opts]
 *   opts.body: zusätzliche Felder für den /chat-Body (z. B. { mode: "voice", short: true, assistantName: "Jarvis" });
 *   messages kann darüber nicht überschrieben werden.
 * @returns {Promise<{reply:string, actions:string[], usage:object|null, data:object|null}>}
 */
export async function askClaude(messages, opts = {}) {
  const snap = store.get();
  const hook = testHook();
  const learn = !!(opts.body && LEARN_MODES.has(opts.body.mode));
  if (!(aiAvailable(snap) || (learn && learnAiAvailable(snap)))) throw fail("local", isServerOwner(snap) ? "Claude braucht die Anmeldung mit Google – im lokalen Modus geht das nicht." : notOwnerText());
  let token;
  if (hook) token = String(hook.token || "test");
  else {
    const f = await getFirebase();
    const u = f && f.auth.currentUser;
    if (!u) throw fail("auth", "Bitte zuerst mit Google anmelden.");
    token = await u.getIdToken();
  }
  const ctrl = new AbortController();
  let timedOut = false;
  const tm = opts.timeoutMs ? setTimeout(() => { timedOut = true; ctrl.abort(); }, opts.timeoutMs) : null;
  const onAbort = () => ctrl.abort();
  if (opts.signal) { if (opts.signal.aborted) ctrl.abort(); else opts.signal.addEventListener("abort", onAbort, { once: true }); }
  let res;
  try {
    res = await fetch(serverUrl(snap) + "/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({
        ...(opts.body && typeof opts.body === "object" ? opts.body : {}),
        // Geld-Sperre: der Server bietet dann keine Geld-Werkzeuge an (gilt für jeden /chat-Aufruf).
        ...(moneyLockedNow() ? { moneyLocked: true } : {}),
        messages: (messages || []).map((m) => ({ role: m.role, content: String(m.content || "") })),
      }),
      signal: ctrl.signal,
    });
  } catch (err) {
    if (timedOut) throw fail("timeout", "Claude hat zu lange gebraucht. Bitte nochmal probieren.");
    if (err && err.name === "AbortError") throw fail("abort", "Abgebrochen.");
    throw fail("network", "Server nicht erreichbar. Ist er schon eingerichtet und bist du online?");
  } finally {
    if (tm) clearTimeout(tm);
    if (opts.signal) opts.signal.removeEventListener("abort", onAbort);
  }
  let data = null;
  try { data = await res.json(); } catch { /* leer */ }
  if (!res.ok) throw fail(res.status === 403 ? "guest" : "http", (data && (data.reply || data.error)) || STATUS_MSG[res.status] || "Fehler " + res.status);
  return {
    reply: String((data && data.reply) || "(keine Antwort)"),
    actions: (data && Array.isArray(data.actions) && data.actions) || [],
    usage: (data && data.usage) || null,
    data,
  };
}
