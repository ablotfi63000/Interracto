const BASE = (process.env.VITE_SUPABASE_URL || "").trim();
const KEY = (process.env.VITE_SUPABASE_ANON_KEY || "").trim();
const H = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
const closeAt = {};
const seen = {};
const stObs = {};
function log(m) { console.log(new Date().toISOString() + " - " + m); }
async function jget(url) {
  let r;
  try { r = await fetch(url, { headers: H }); } catch (e) { log("GET ERREUR RESEAU : " + e.message); return null; }
  const txt = await r.text();
  if (!r.ok) { log("GET KO " + r.status + " : " + txt.slice(0, 200)); return null; }
  try { return JSON.parse(txt); } catch (e) { log("GET PAS JSON : " + txt.slice(0, 200)); return null; }
}
async function jpatch(url, body) {
  let r;
  try { r = await fetch(url, { method: "PATCH", headers: H, body: JSON.stringify(body) }); } catch (e) { log("PATCH ERREUR RESEAU : " + e.message); return false; }
  const txt = await r.text();
  if (!r.ok) { log("PATCH KO " + r.status + " : " + txt.slice(0, 200)); return false; }
  return true;
}
async function openQ(id) {
  await jpatch(BASE + "/rest/v1/activities?id=eq." + id, { status: "open", revealed: false, opened_at: new Date().toISOString() });
}
async function closeQ(pId, id, idx, raison) {
  await jpatch(BASE + "/rest/v1/activities?id=eq." + id, { status: "closed", revealed: true });
  closeAt[pId] = Date.now();
  log("seance " + pId + " : question " + (idx + 1) + " fermee (" + raison + ")");
}
async function tousRepondu(acts, cur) {
  const resp = await jget(BASE + "/rest/v1/responses?select=participant_key&activity_id=eq." + cur.id);
  if (!Array.isArray(resp)) return false;
  const curSet = new Set(resp.map((r) => r.participant_key));
  if (curSet.size === 0) return false;
  const idx = acts.findIndex((a) => a.id === cur.id);
  for (let j = idx - 1; j >= 0; j--) {
    const prev = await jget(BASE + "/rest/v1/responses?select=participant_key&activity_id=eq." + acts[j].id);
    if (!Array.isArray(prev) || prev.length === 0) continue;
    const prevSet = new Set(prev.map((r) => r.participant_key));
    for (const k of prevSet) { if (!curSet.has(k)) return false; }
    return true;
  }
  return true;
}
async function handle(p) {
  const acts = await jget(BASE + "/rest/v1/activities?select=id,status,opened_at,duration_sec&presentation_id=eq." + p.id + "&order=position.asc");
  if (!acts) return;
  if (!Array.isArray(acts) || !acts.length) {
    await jpatch(BASE + "/rest/v1/presentations?id=eq." + p.id, { defile: false, ended: true });
    log("seance " + p.id + " : aucune question, defile arrete");
    return;
  }
  const now = Date.now();
  const key = p.id;
  const idx = acts.findIndex((a) => a.id === p.current_activity_id);
  const cur = idx >= 0 ? acts[idx] : null;
  if (!cur) {
    const a0 = acts[0];
    await openQ(a0.id);
    await jpatch(BASE + "/rest/v1/presentations?id=eq." + p.id, { current_activity_id: a0.id, ended: false });
    seen[key] = true;
    stObs[key] = { id: a0.id, status: "open" };
    log("seance " + key + " : ouverture question 1");
    return;
  }
  const obs = stObs[key];
  if (obs && obs.id === cur.id && obs.status === "open" && cur.status === "closed") {
    closeAt[key] = now;
    log("seance " + key + " : question " + (idx + 1) + " fermee par le presentateur (avance rapide)");
  }
  stObs[key] = { id: cur.id, status: cur.status };
  if (cur.status === "open") {
    seen[key] = true;
    const dur = (cur.duration_sec || 30) * 1000;
    const startT = cur.opened_at ? new Date(cur.opened_at).getTime() : 0;
    if (now - startT >= 3000 && (await tousRepondu(acts, cur))) {
      await closeQ(key, cur.id, idx, "tous les participants ont repondu");
      return;
    }
    if (now - startT >= dur) {
      await closeQ(key, cur.id, idx, "temps ecoule");
    }
    return;
  }
  if (cur.status === "closed") {
    const known = closeAt[key] !== undefined;
    const since = now - (closeAt[key] || 0);
    if (known && since < 5000) return;
    if (!known && !seen[key]) {
      await openQ(cur.id);
      seen[key] = true;
      stObs[key] = { id: cur.id, status: "open" };
      log("seance " + key + " : ouverture de la question courante " + (idx + 1));
      return;
    }
    const next = acts[idx + 1];
    if (next) {
      await openQ(next.id);
      await jpatch(BASE + "/rest/v1/presentations?id=eq." + p.id, { current_activity_id: next.id });
      stObs[key] = { id: next.id, status: "open" };
      log("seance " + key + " : ouverture question " + (idx + 2));
    } else {
      await jpatch(BASE + "/rest/v1/presentations?id=eq." + p.id, { defile: false, ended: true });
      log("seance " + key + " terminee");
    }
  }
}
async function main() {
  log("defiler NAS v7 demarre");
  log("BASE = " + BASE + " / CLE = " + (KEY ? KEY.length + " caracteres" : "MANQUANTE"));
  while (true) {
    try {
      const list = await jget(BASE + "/rest/v1/presentations?select=id,current_activity_id,defile,paused&defile=eq.true");
      if (Array.isArray(list)) for (const p of list) { if (p.paused) continue; await handle(p); }
    } catch (e) {
      log("erreur : " + e.message);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
}
main();
