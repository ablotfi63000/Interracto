const fs = require(`fs`);
const Q = String.fromCharCode(34);
const HOST = `/app/src/Host.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`toggleCold`)) { console.log(`DEJA APPLIQUEE`); process.exit(0); }
const a1 = `      .select(` + Q + `id, current_activity_id, allow_questions, title, theme` + Q + `)`;
const b1 = `      .select(` + Q + `id, current_activity_id, allow_questions, title, theme, defile, paused, cold_mode` + Q + `)`;
const a2 = `    setActs(data ?? []);
    await showActivity(pres.current_activity_id);
  }, [code]);`;
const b2 = `    setActs(data ?? []);
    let wasRev = false;
    if (pres.current_activity_id) { const { data: cur } = await supabase.from(` + Q + `activities` + Q + `).select(` + Q + `revealed` + Q + `).eq(` + Q + `id` + Q + `, pres.current_activity_id).single(); wasRev = !!cur?.revealed; }
    await showActivity(pres.current_activity_id);
    if (wasRev) { await new Promise((r) => setTimeout(r, 800)); supabase.from(` + Q + `activities` + Q + `).update({ revealed: true }).eq(` + Q + `id` + Q + `, pres.current_activity_id); setRevealed(true); }
    if (pres.defile) { setPlaying(true); setPaused(!!pres.paused); setMsg(` + Q + `Seance reprise.` + Q + `); }
  }, [code]);`;
const a3 = `    if (pres.theme && pres.theme !== theme) setTheme(pres.theme);`;
const b3 = a3 + `
    if (pres.cold_mode) setCold(true);`;
const a4 = `  const [paused, setPaused] = useState(false);`;
const b4 = `  const [cold, setCold] = useState(false);
` + a4;
const a5 = `  async function toggleOpen(a) {`;
const b5 = `  async function toggleCold() {
    const val = !cold;
    setCold(val);
    const { error } = await supabase.from(` + Q + `presentations` + Q + `).update({ cold_mode: val }).eq(` + Q + `id` + Q + `, presId);
    if (error) { setCold(!val); setMsg(` + Q + `Erreur mode froid.` + Q + `); return; }
    setMsg(val ? ` + Q + `Mode froid : questions projetees verrouillees, cliquez Ouvrir pour lancer les votes.` + Q + ` : ` + Q + `Mode froid desactive.` + Q + `);
  }
` + a5;
const a6 = `            <button className="btn warm" onClick={() => toggleOpen(current)}>`;
const b6 = `            <button className={"btn slim" + (cold ? " lit" : "")} onClick={() => toggleCold()}>Froid</button>
` + a6;
const a7 = `    await supabase.from(` + Q + `activities` + Q + `).update({ status: "open", opened_at: new Date().toISOString() }).eq(` + Q + `id` + Q + `, tgt.id);`;
const b7 = `    await supabase.from(` + Q + `activities` + Q + `).update(cold ? { status: "closed" } : { status: "open", opened_at: new Date().toISOString() }).eq(` + Q + `id` + Q + `, tgt.id);`;
const a8 = `      status: "open",`;
const b8 = `      status: (cold ? "closed" : "open"),`;
const a9 = `      opened_at: new Date().toISOString(),`;
const b9 = `      opened_at: (cold ? null : new Date().toISOString()),`;
const checks = [[a1, 2], [a2, 2], [a3, 2], [a4, 2], [a5, 2], [a6, 2], [a7, 2], [a8, 3], [a9, 3]];
let bad = 0;
checks.forEach(function (c, i) { const n = h.split(c[0]).length; if (n !== c[1]) { console.log(`ANCRE ` + (i + 1) + ` INVALIDE (longueur split ` + n + ` au lieu de ` + c[1] + `) - RIEN MODIFIE`); bad = 1; } });
if (bad) process.exit(1);
h = h.split(a1).join(b1);
h = h.replace(a2, b2);
h = h.replace(a3, b3);
h = h.replace(a4, b4);
h = h.replace(a5, b5);
h = h.replace(a6, b6);
h = h.replace(a7, b7);
h = h.split(a8).join(b8);
h = h.split(a9).join(b9);
fs.writeFileSync(HOST, h);
console.log(`PATCH OK reprise seance + mode froid (9 ancres)`);
