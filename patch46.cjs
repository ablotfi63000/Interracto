const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const DF = String.fromCharCode(47,97,112,112,47,100,101,102,105,108,101,114,46,106,115);
const marker = String.fromCharCode(118,51,32,100,101,109,97,114,114,101);
if (fs.existsSync(DF) && fs.readFileSync(DF, String.fromCharCode(117,116,102,56)).includes(marker)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
fs.writeFileSync(DF, `const BASE = (process.env.VITE_SUPABASE_URL || ${Q}${Q}).trim();
const KEY = (process.env.VITE_SUPABASE_ANON_KEY || ${Q}${Q}).trim();
const H = { apikey: KEY, Authorization: ${Q}Bearer ${Q} + KEY, ${Q}Content-Type${Q}: ${Q}application/json${Q} };
const closeAt = {};
function log(m) { console.log(new Date().toISOString() + ${Q} - ${Q} + m); }
async function jget(url) {
  let r;
  try { r = await fetch(url, { headers: H }); } catch (e) { log(${Q}GET ERREUR RESEAU : ${Q} + e.message + ${Q} ${Q} + url); return null; }
  const txt = await r.text();
  log(${Q}GET ${Q} + r.status + ${Q} (${Q} + txt.length + ${Q} octets) ${Q} + url.slice(BASE.length, BASE.length + 60));
  if (!r.ok) { log(${Q}GET KO corps : ${Q} + txt.slice(0, 200)); return null; }
  if (!txt.length) { log(${Q}GET REPERTOIRE VIDE (200 sans corps)${Q}); return null; }
  try { return JSON.parse(txt); } catch (e) { log(${Q}GET PAS JSON : ${Q} + txt.slice(0, 200)); return null; }
}
async function jpatch(url, body) {
  let r;
  try { r = await fetch(url, { method: ${Q}PATCH${Q}, headers: H, body: JSON.stringify(body) }); } catch (e) { log(${Q}PATCH ERREUR RESEAU : ${Q} + e.message); return null; }
  const txt = await r.text();
  log(${Q}PATCH ${Q} + r.status + ${Q} (${Q} + txt.length + ${Q} octets)${Q});
  if (!r.ok) { log(${Q}PATCH KO corps : ${Q} + txt.slice(0, 200)); return null; }
  return null;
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
  const idx = acts.findIndex((a) => a.id === p.current_activity_id);
  const cur = idx >= 0 ? acts[idx] : null;
  if (!cur) {
    const a0 = acts[0];
    await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + a0.id, { status: ${Q}open${Q}, revealed: false, opened_at: new Date().toISOString() });
    await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { current_activity_id: a0.id });
    log(${Q}seance ${Q} + p.id + ${Q} : ouverture question 1${Q});
    return;
  }
  if (cur.status === ${Q}open${Q}) {
    const dur = (cur.duration_sec || 30) * 1000;
    const startT = cur.opened_at ? new Date(cur.opened_at).getTime() : 0;
    if (now - startT >= dur) {
      await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + cur.id, { status: ${Q}closed${Q}, revealed: true });
      closeAt[p.id] = now;
      log(${Q}seance ${Q} + p.id + ${Q} : question ${Q} + (idx + 1) + ${Q} fermee (temps ecoule)${Q});
    }
    return;
  }
  if (cur.status === ${Q}closed${Q}) {
    const known = closeAt[p.id] !== undefined;
    const since = now - (closeAt[p.id] || 0);
    if (known && since < 10000) return;
    if (!known) {
      await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + cur.id, { status: ${Q}open${Q}, revealed: false, opened_at: new Date().toISOString() });
      log(${Q}seance ${Q} + p.id + ${Q} : ouverture de la question courante ${Q} + (idx + 1));
      return;
    }
    const next = acts[idx + 1];
    if (next) {
      await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + next.id, { status: ${Q}open${Q}, revealed: false, opened_at: new Date().toISOString() });
      await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { current_activity_id: next.id });
      log(${Q}seance ${Q} + p.id + ${Q} : ouverture question ${Q} + (idx + 2));
    } else {
      await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { defile: false });
      log(${Q}seance ${Q} + p.id + ${Q} terminee${Q});
    }
  }
}
async function main() {
  log(${Q}defiler NAS v3 demarre${Q});
  log(${Q}BASE = [${Q} + BASE + ${Q}] (longueur ${Q} + BASE.length + ${Q})${Q});
  log(${Q}CLE = ${Q} + (KEY ? KEY.length + ${Q} caracteres${Q} : ${Q}MANQUANTE${Q}));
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
console.log(`PATCH OK (defiler.js v3)`);
