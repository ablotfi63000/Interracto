const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const DF = String.fromCharCode(47,97,112,112,47,100,101,102,105,108,101,114,46,106,115);
const marker = String.fromCharCode(118,53,32,100,101,109,97,114,114,101);
if (fs.existsSync(DF) && fs.readFileSync(DF, String.fromCharCode(117,116,102,56)).includes(marker)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
fs.writeFileSync(DF, `const BASE = (process.env.VITE_SUPABASE_URL || ${Q}${Q}).trim();
const KEY = (process.env.VITE_SUPABASE_ANON_KEY || ${Q}${Q}).trim();
const H = { apikey: KEY, Authorization: ${Q}Bearer ${Q} + KEY, ${Q}Content-Type${Q}: ${Q}application/json${Q} };
const closeAt = {};
const seen = {};
const stObs = {};
function log(m) { console.log(new Date().toISOString() + ${Q} - ${Q} + m); }
async function jget(url) {
  let r;
  try { r = await fetch(url, { headers: H }); } catch (e) { log(${Q}GET ERREUR RESEAU : ${Q} + e.message); return null; }
  const txt = await r.text();
  if (!r.ok) { log(${Q}GET KO ${Q} + r.status + ${Q} : ${Q} + txt.slice(0, 200)); return null; }
  try { return JSON.parse(txt); } catch (e) { log(${Q}GET PAS JSON : ${Q} + txt.slice(0, 200)); return null; }
}
async function jpatch(url, body) {
  let r;
  try { r = await fetch(url, { method: ${Q}PATCH${Q}, headers: H, body: JSON.stringify(body) }); } catch (e) { log(${Q}PATCH ERREUR RESEAU : ${Q} + e.message); return false; }
  const txt = await r.text();
  if (!r.ok) { log(${Q}PATCH KO ${Q} + r.status + ${Q} : ${Q} + txt.slice(0, 200)); return false; }
  return true;
}
async function openQ(id) {
  await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + id, { status: ${Q}open${Q}, revealed: false, opened_at: new Date().toISOString() });
}
async function closeQ(pId, id, idx, raison) {
  await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + id, { status: ${Q}closed${Q}, revealed: true });
  closeAt[pId] = Date.now();
  log(${Q}seance ${Q} + pId + ${Q} : question ${Q} + (idx + 1) + ${Q} fermee (${Q} + raison + ${Q})${Q});
}
async function tousRepondu(acts, cur) {
  const ids = acts.map((a) => a.id).join(${Q},${Q});
  const resp = await jget(BASE + ${Q}/rest/v1/responses?select=participant_key&activity_id=eq.${Q} + cur.id);
  if (!Array.isArray(resp)) return false;
  const curSet = new Set(resp.map((r) => r.participant_key));
  if (curSet.size === 0) return false;
  const all = await jget(BASE + ${Q}/rest/v1/responses?select=participant_key&activity_id=in.(${Q} + ids + ${Q})${Q});
  if (!Array.isArray(all) || all.length === 0) return curSet.size > 0;
  const allSet = new Set(all.map((r) => r.participant_key));
  return curSet.size >= allSet.size;
}
async function handle(p) {
  const acts = await jget(BASE + ${Q}/rest/v1/activities?select=id,status,opened_at,duration_sec&presentation_id=eq.${Q} + p.id + ${Q}&order=position.asc${Q});
  if (!acts) return;
  if (!Array.isArray(acts) || !acts.length) {
    await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { defile: false });
    log(${Q}seance ${Q} + p.id + ${Q} : aucune question, defile arrete${Q});
    return;
  }
  const now = Date.now();
  const key = p.id;
  const idx = acts.findIndex((a) => a.id === p.current_activity_id);
  const cur = idx >= 0 ? acts[idx] : null;
  if (!cur) {
    const a0 = acts[0];
    await openQ(a0.id);
    await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { current_activity_id: a0.id });
    seen[key] = true;
    stObs[key] = { id: a0.id, status: ${Q}open${Q} };
    log(${Q}seance ${Q} + key + ${Q} : ouverture question 1${Q});
    return;
  }
  const obs = stObs[key];
  if (obs && obs.id === cur.id && obs.status === ${Q}open${Q} && cur.status === ${Q}closed${Q}) {
    closeAt[key] = now;
    log(${Q}seance ${Q} + key + ${Q} : question ${Q} + (idx + 1) + ${Q} fermee par le presentateur (avance rapide)${Q});
  }
  stObs[key] = { id: cur.id, status: cur.status };
  if (cur.status === ${Q}open${Q}) {
    seen[key] = true;
    const dur = (cur.duration_sec || 30) * 1000;
    const startT = cur.opened_at ? new Date(cur.opened_at).getTime() : 0;
    if (now - startT >= 3000 && (await tousRepondu(acts, cur))) {
      await closeQ(key, cur.id, idx, ${Q}tous les participants ont repondu${Q});
      return;
    }
    if (now - startT >= dur) {
      await closeQ(key, cur.id, idx, ${Q}temps ecoule${Q});
    }
    return;
  }
  if (cur.status === ${Q}closed${Q}) {
    const known = closeAt[key] !== undefined;
    const since = now - (closeAt[key] || 0);
    if (known && since < 10000) return;
    if (!known && !seen[key]) {
      await openQ(cur.id);
      seen[key] = true;
      stObs[key] = { id: cur.id, status: ${Q}open${Q} };
      log(${Q}seance ${Q} + key + ${Q} : ouverture de la question courante ${Q} + (idx + 1));
      return;
    }
    const next = acts[idx + 1];
    if (next) {
      await openQ(next.id);
      await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { current_activity_id: next.id });
      stObs[key] = { id: next.id, status: ${Q}open${Q} };
      log(${Q}seance ${Q} + key + ${Q} : ouverture question ${Q} + (idx + 2));
    } else {
      await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { defile: false });
      log(${Q}seance ${Q} + key + ${Q} terminee${Q});
    }
  }
}
async function main() {
  log(${Q}defiler NAS v5 demarre${Q});
  log(${Q}BASE = ${Q} + BASE + ${Q} / CLE = ${Q} + (KEY ? KEY.length + ${Q} caracteres${Q} : ${Q}MANQUANTE${Q}));
  while (true) {
    try {
      const list = await jget(BASE + ${Q}/rest/v1/presentations?select=id,current_activity_id,defile&defile=eq.true${Q});
      if (Array.isArray(list)) for (const p of list) await handle(p);
    } catch (e) {
      log(${Q}erreur : ${Q} + e.message);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
}
main();
`);
console.log(`PATCH OK (defiler.js v5)`);
