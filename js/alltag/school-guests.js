// 🤝 KI-Zugänge für Mitschüler (nur für den Besitzer sichtbar).
// Gäste bekommen nur die Lern-KI (keine Werkzeuge, kein Zugriff auf deine Daten), mit Ablaufdatum und Monatsbudget.
// Das Bezahlen läuft zwischen euch – die App verwaltet nur, bis wann jemand freigeschaltet ist.
import { esc } from "./school-core.js";
import { aiAvailable, isServerOwner, idToken, serverUrl } from "./ai-client.js";

export const addMonth = (day, n = 1) => { const d = new Date(`${day}T12:00:00Z`); const m = d.getUTCMonth() + n; d.setUTCDate(1); d.setUTCMonth(m); const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(Number(day.slice(8, 10)), last)); return d.toISOString().slice(0, 10); };
const deDay = (d) => d.split("-").reverse().join(".");

async function api(method, body) {
  const tok = await idToken();
  const res = await fetch(serverUrl() + "/ki-guests", { method, headers: { "Content-Type": "application/json", Authorization: "Bearer " + tok }, body: body ? JSON.stringify(body) : undefined });
  let data = null; try { data = await res.json(); } catch { /* leer */ }
  if (!res.ok) throw new Error((data && data.error) || `Fehler ${res.status}`);
  return data;
}

export function guestsCardHTML() {
  if (!aiAvailable() || !isServerOwner()) return "";
  return `<section class="card ss-card kg-card"><h3 class="ss-h">🤝 KI-Zugänge für Mitschüler</h3>
    <p class="note">Freigeschaltete bekommen nur die <b>Lern-KI</b> (Üben, Formel-Foto, Mindmaps, Lesetexte, Stundenplan-Foto) – mit eigenen Daten, ohne Zugriff auf deine. Das Geld macht ihr euch untereinander aus.</p>
    <div class="row"><button type="button" class="btn sm" data-kg="open">Zugänge verwalten</button></div></section>`;
}
export function wireGuests(root, S) { const b = root.querySelector("[data-kg=open]"); if (b) b.addEventListener("click", () => sheet(S)); }

function sheet(S) {
  const ui = S.ctx.ui;
  ui.openSheet({ title: "🤝 KI-Zugänge", bodyHTML: `<div class="kg" data-kg-box><p class="note">Lade …</p></div>`,
    onMount(el) {
      const box = el.querySelector("[data-kg-box]");
      let today = new Date().toISOString().slice(0, 10), list = [];
      const draw = () => {
        box.innerHTML = `${list.length ? `<ul class="ss-list kg-list">${list.map((g) => `<li class="kg-g${g.active ? "" : " off"}">
            <div class="kg-tx"><b>${esc(g.name || g.email)}</b><small>${g.name ? `${esc(g.email)} · ` : ""}${g.active ? `✅ aktiv bis ${deDay(g.until)}` : `⛔ abgelaufen seit ${deDay(g.until)}`} · ${String(g.usedUsd).replace(".", ",")} / ${String(g.capUsd).replace(".", ",")} $ diesen Monat${g.seen ? "" : " · noch nie benutzt"}</small>
              <span class="kg-bar"><i style="width:${Math.min(100, (g.usedUsd / g.capUsd) * 100)}%"></i></span></div>
            <div class="row kg-act"><button type="button" class="btn sm primary" data-ext="${esc(g.email)}">+1 Monat</button><button type="button" class="btn sm ghost danger" data-del="${esc(g.email)}">Entfernen</button></div></li>`).join("")}</ul>` : `<p class="note">Noch niemand freigeschaltet.</p>`}
          <form class="form kg-f" id="kg-f"><div class="lbl">Mitschüler freischalten</div>
            <label>Name<input id="kg-n" maxlength="40" placeholder="z. B. Max" autocomplete="off"></label>
            <label>Google-E-Mail<input id="kg-e" type="email" required autocomplete="off" autocapitalize="off" placeholder="name@gmail.com"></label>
            <label>Freigeschaltet bis<input id="kg-u" type="date" required value="${addMonth(today)}"></label>
            <label>Budget pro Monat (in $ API-Kosten)<input id="kg-c" type="number" min="0.5" max="20" step="0.5" value="2"></label>
            <p class="note">💡 Mit dem Budget bestimmst du, wie viel dich sein Zugang höchstens kostet. 2 $ reichen für sehr viele Lern-Aufgaben. Ist es aufgebraucht, geht seine KI bis zum Monatsende nicht mehr.</p>
            <p class="note">🔑 Damit er sich überhaupt anmelden kann, trägst du seine E-Mail selbst im GitHub-Secret <code>ALLOWED_EMAILS</code> ein (wie bei deiner Mama).</p>
            <div class="row"><button class="btn primary" type="submit">Freischalten</button></div></form>`;
      };
      const load = async (p) => { try { const d = await p; list = d.guests; today = d.today || today; draw(); } catch (e) { box.innerHTML = `<p class="note">⚠️ ${esc(e.message)}</p>`; } };
      box.addEventListener("submit", (e) => {
        e.preventDefault();
        load(api("POST", { action: "set", name: box.querySelector("#kg-n").value, email: box.querySelector("#kg-e").value, until: box.querySelector("#kg-u").value, capUsd: Number(box.querySelector("#kg-c").value) }).then((d) => { ui.toast("✅ Freigeschaltet"); return d; }));
      });
      box.addEventListener("click", (e) => {
        const ext = e.target.closest("[data-ext]"), del = e.target.closest("[data-del]");
        if (ext) { const g = list.find((x) => x.email === ext.dataset.ext); load(api("POST", { action: "set", ...g, until: addMonth(g.until >= today ? g.until : today) }).then((d) => { ui.toast(`✅ Verlängert bis ${deDay(addMonth(g.until >= today ? g.until : today))}`); return d; })); }
        if (del) {
          if (!del.dataset.armed) { del.dataset.armed = "1"; del.textContent = "Sicher?"; setTimeout(() => { if (del.isConnected) { delete del.dataset.armed; del.textContent = "Entfernen"; } }, 3500); return; }
          load(api("POST", { action: "remove", email: del.dataset.del }).then((d) => { ui.toast("Zugang entfernt"); return d; }));
        }
      });
      load(api("GET"));
    } });
}
