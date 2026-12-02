const fs = require(`fs`);
const Q = String.fromCharCode(34);
const HOST = `/app/src/Host.jsx`;
const PART = `/app/src/Participant.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`Question {acts.findIndex`)) { console.log(`HOST PROG : DEJA APPLIQUEE`); }
else {
  const a1 = `        <div className="row gap wrap ctrlbar">`;
  if (h.split(a1).length !== 2) { console.log(`ANCRE 1 CTRLBAR INVALIDE - RIEN MODIFIE`); process.exit(1); }
  const idx = `acts.findIndex((a) => a.id === current.id)`;
  const b1 = `        {acts.length > 0 && current && (<div className="row gap" style={{ alignItems: "center", gap: 8 }}><span className="muted small">Question {` + idx + ` + 1} / {acts.length}</span><div style={{ flex: 1, height: 6, background: "#334155", borderRadius: 3, minWidth: 80 }}><div style={{ width: Math.round(((` + idx + ` + 1) / acts.length) * 100) + "%", height: 6, background: "#22c55e", borderRadius: 3 }} /></div></div>)}
` + a1;
  h = h.replace(a1, b1);
  fs.writeFileSync(HOST, h);
  console.log(`PATCH OK progression ecran (1 ancre)`);
}
let p = fs.readFileSync(PART, `utf8`);
if (p.includes(`prog.i`)) { console.log(`PART PROG : DEJA APPLIQUEE`); }
else {
  const a2 = `      {activity && !ended && (
        <>
          {activity.category && (`;
  const a3 = `  const [corrOn, setCorrOn] = useState(false);`;
  if (p.split(a2).length !== 2) { console.log(`ANCRE 2 ACTIVITE INVALIDE - RIEN MODIFIE`); process.exit(1); }
  if (p.split(a3).length !== 2) { console.log(`ANCRE 3 CORRON INVALIDE - RIEN MODIFIE`); process.exit(1); }
  const b2 = `      {prog && prog.n > 0 && (<p className="muted small">Question {prog.i} / {prog.n}</p>)}
` + a2;
  const b3 = `  const [prog, setProg] = useState(null); useEffect(() => { if (!pres?.id || !activity?.id) return; let alive = true; (async () => { const { data: as } = await supabase.from(` + Q + `activities` + Q + `).select(` + Q + `id` + Q + `).eq(` + Q + `presentation_id` + Q + `, pres.id).order(` + Q + `position` + Q + `); if (!alive || !as) return; const i = as.findIndex((a) => a.id === activity.id); if (alive) setProg({ i: i + 1, n: as.length }); })(); return () => { alive = false; }; }, [pres?.id, activity?.id]);
` + a3;
  p = p.replace(a2, b2);
  p = p.replace(a3, b3);
  fs.writeFileSync(PART, p);
  console.log(`PATCH OK progression telephones (2 ancres)`);
}
