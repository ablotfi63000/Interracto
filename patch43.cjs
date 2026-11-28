const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
const DF = String.fromCharCode(47,97,112,112,47,100,101,102,105,108,101,114,46,106,115);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (h.includes(String.fromCharCode(68,101,102,105,108,101,32,78,65,83))) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA1 = `  function stopRun() {
    setPlaying(false);
    if (playTimer.current) { clearTimeout(playTimer.current); playTimer.current = null; }
    if (playGap.current) { clearTimeout(playGap.current); playGap.current = null; }
  }`;
const cB1 = `  function stopRun() {
    setPlaying(false);
    if (playTimer.current) { clearTimeout(playTimer.current); playTimer.current = null; }
    if (playGap.current) { clearTimeout(playGap.current); playGap.current = null; }
    if (presId) supabase.from(${Q}presentations${Q}).update({ defile: false }).eq(${Q}id${Q}, presId);
  }`;
const nA1 = h.split(cA1).length - 1;
if (nA1 !== 1) { console.log(`BLOC 1 (stopRun) INTROUVABLE (` + nA1 + `)`); process.exit(1); }
h = h.split(cA1).join(cB1);
const S = `  async function startRun() {`;
const E = `
  async function focusActivity(a) {`;
const si = h.indexOf(S);
const ei = h.indexOf(E, si);
if (si < 0 || ei < 0) { console.log(`BLOC 2 (startRun) INTROUVABLE`); process.exit(1); }
h = h.slice(0, si) + `  async function startRun() {
    if (!acts.length) { setMsg(${Q}Aucune question dans la seance.${Q}); return; }
    stopRun();
    setEndRecap(false);
    setPlaying(true);
    setMsg(${Q}Defile NAS en route : il continue meme en arriere-plan.${Q});
    supabase.from(${Q}presentations${Q}).update({ defile: true }).eq(${Q}id${Q}, presId);
  }
` + h.slice(ei);
const cA3 = `  }, [playing, current?.id, current?.status, totalVotes, online]);

  return (`;
const cB3 = `  }, [playing, current?.id, current?.status, totalVotes, online]);

  useEffect(() => {
    if (!playing || !presId) return;
    let alive = true;
    const poll = async () => {
      const { data: pres } = await supabase.from(${Q}presentations${Q}).select(${Q}current_activity_id, defile${Q}).eq(${Q}id${Q}, presId).single();
      if (!alive || !pres) return;
      if (!pres.defile) { setPlaying(false); return; }
      if (pres.current_activity_id && current?.id !== pres.current_activity_id) {
        await showActivity(pres.current_activity_id);
        return;
      }
      if (!current || current.id !== pres.current_activity_id) return;
      const { data: act } = await supabase.from(${Q}activities${Q}).select(${Q}status, revealed, opened_at${Q}).eq(${Q}id${Q}, current.id).single();
      if (!alive || !act) return;
      if (act.status === ${Q}closed${Q} && current.status === ${Q}open${Q}) {
        setRevealed(true);
        setCurrent((c) => (c ? { ...c, status: ${Q}closed${Q}, revealed: true, opened_at: act.opened_at } : c));
      }
      if (act.status === ${Q}open${Q} && current.status === ${Q}closed${Q}) {
        setCurrent((c) => (c ? { ...c, status: ${Q}open${Q}, opened_at: act.opened_at } : c));
      }
      if (act.status === ${Q}closed${Q} && acts.length && acts[acts.length - 1].id === current.id) {
        setPlaying(false);
        await showBoard();
        await showStats();
        setEndRecap(true);
        setMsg(${Q}Defile termine : classement et stats affiches ci-dessous.${Q});
      }
    };
    poll();
    const t = setInterval(poll, 2500);
    return () => { alive = false; clearInterval(t); };
  }, [playing, presId, current?.id, current?.status, acts.length]);

  return (`;
const nA3 = h.split(cA3).length - 1;
if (nA3 !== 1) { console.log(`BLOC 3 (effet) INTROUVABLE (` + nA3 + `)`); process.exit(1); }
h = h.split(cA3).join(cB3);
fs.writeFileSync(HF, h);
fs.writeFileSync(DF, `const BASE = process.env.VITE_SUPABASE_URL || ${Q}${Q};
const KEY = process.env.VITE_SUPABASE_ANON_KEY || ${Q}${Q};
const H = { apikey: KEY, Authorization: ${Q}Bearer ${Q} + KEY, ${Q}Content-Type${Q}: ${Q}application/json${Q} };
const closeAt = {};

async function jget(url) { const r = await fetch(url, { headers: H }); return r.json(); }
async function jpatch(url, body) { const r = await fetch(url, { method: ${Q}PATCH${Q}, headers: H, body: JSON.stringify(body) }); return r.json(); }

async function handle(p) {
  const acts = await jget(BASE + ${Q}/rest/v1/activities?select=id,status,opened_at,duration_sec&presentation_id=eq.${Q} + p.id + ${Q}&order=position.asc${Q});
  if (!Array.isArray(acts) || !acts.length) {
    await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { defile: false });
    return;
  }
  const now = Date.now();
  const idx = acts.findIndex((a) => a.id === p.current_activity_id);
  const cur = idx >= 0 ? acts[idx] : null;
  if (!cur) {
    const a0 = acts[0];
    await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + a0.id, { status: ${Q}open${Q}, revealed: false, opened_at: new Date().toISOString() });
    await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { current_activity_id: a0.id });
    return;
  }
  if (cur.status === ${Q}open${Q}) {
    const dur = (cur.duration_sec || 30) * 1000;
    const startT = cur.opened_at ? new Date(cur.opened_at).getTime() : 0;
    if (now - startT >= dur) {
      await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + cur.id, { status: ${Q}closed${Q}, revealed: true });
      closeAt[p.id] = now;
    }
    return;
  }
  if (cur.status === ${Q}closed${Q}) {
    const since = now - (closeAt[p.id] || 0);
    if (since < 10000) return;
    const next = acts[idx + 1];
    if (next) {
      await jpatch(BASE + ${Q}/rest/v1/activities?id=eq.${Q} + next.id, { status: ${Q}open${Q}, revealed: false, opened_at: new Date().toISOString() });
      await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { current_activity_id: next.id });
    } else {
      await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { defile: false });
      console.log(new Date().toISOString() + ${Q} - seance ${Q} + p.id + ${Q} terminee${Q});
    }
  }
}

async function main() {
  console.log(new Date().toISOString() + ${Q} - defiler NAS demarre${Q});
  while (true) {
    try {
      const list = await jget(BASE + ${Q}/rest/v1/presentations?select=id,current_activity_id,defile&defile=eq.true${Q});
      if (Array.isArray(list)) for (const p of list) await handle(p);
    } catch (e) {
      console.log(new Date().toISOString() + ${Q} - erreur : ${Q} + e.message);
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
}
main();
`);
console.log(`PATCH OK (Host.jsx + defiler.js)`);
