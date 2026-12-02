import { test } from "node:test";
import assert from "node:assert/strict";
import * as L from "../js/alltag/lernstoff.js";
import { FORMULAS } from "../js/alltag/formula-core.js";

test("Lerntexte: vollständig, Fragen gültig, Formel-Verweise existieren", () => {
  const ids = new Set(); const fids = new Set(FORMULAS.map((f) => f.id)), secs = new Set(L.SECTIONS_READ.map((s) => s.id));
  for (const c of L.CHAPTERS) {
    assert.ok(!ids.has(c.id), c.id); ids.add(c.id); assert.ok(secs.has(c.sec), c.id);
    assert.ok(c.b.length >= 3 && c.q.length >= 3, c.id);
    for (const [q, ch, a, why] of c.q) { assert.ok(q && ch.length >= 2 && a >= 0 && a < ch.length && why, `${c.id}: ${q}`); }
    for (const f of c.ft) assert.ok(fids.has(f), `${c.id} → ${f}`);
    for (const b of c.b) assert.ok(["p", "h", "f", "ex", "tip", "warn", "list"].includes(b[0]), `${c.id}: ${b[0]}`);
    assert.ok(L.readMinutes(c) >= 1);
  }
  const mem = new Map(), store = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  let p = L.markRead({}, "ohm", 2, 3); p = L.markRead(p, "ohm", 1, 3); L.saveProgress(p, store);
  assert.deepEqual([L.loadProgress(store).ohm.best, L.loadProgress(store).ohm.last], [2, 1]);
});

test("Probetest-Zusatzfragen gültig", () => {
  for (const [sec, qs] of Object.entries(L.EXTRA_Q)) {
    assert.ok(L.SECTIONS_READ.some((s) => s.id === sec));
    for (const [q, ch, a, why] of qs) assert.ok(q && ch.length >= 2 && a >= 0 && a < ch.length && why, q);
  }
});
