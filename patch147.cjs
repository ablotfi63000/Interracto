const fs = require(`fs`);
const Q = String.fromCharCode(34);
const E = String.fromCharCode(233);
const PART = `/app/src/Participant.jsx`;
let p = fs.readFileSync(PART, `utf8`);
if (p.includes(`verdict === true`)) { console.log(`DEJA APPLIQUEE`); }
else {
  const a1 = `  const [corrOn, setCorrOn] = useState(false);`;
  const a2 = `            <p className="muted big">R` + E + `ponses verrouill` + E + `es</p>`;
  if (p.split(a1).length !== 2) { console.log(`ANCRE 1 CORRON INVALIDE - RIEN MODIFIE`); process.exit(1); }
  if (p.split(a2).length !== 2) { console.log(`ANCRE 2 VERROU INVALIDE - RIEN MODIFIE`); process.exit(1); }
  const b1 = `  const [verdict, setVerdict] = useState(null); useEffect(() => { if (!answered || activity?.kind !== ` + Q + `quiz` + Q + `) { setVerdict(null); return; } const check = async () => { const { data: a } = await supabase.from(` + Q + `activities` + Q + `).select(` + Q + `multi, correct_id, status, revealed` + Q + `).eq(` + Q + `id` + Q + `, activity.id).single(); if (!a || a.status !== ` + Q + `closed` + Q + ` || !a.revealed) { return; } const { data: os } = await supabase.from(` + Q + `options` + Q + `).select(` + Q + `id, is_correct` + Q + `).eq(` + Q + `activity_id` + Q + `, activity.id); const cs = new Set((os ?? []).filter((o) => o.is_correct).map((o) => o.id)); const mine = picked; const ok = a.multi ? (mine.length === cs.size && mine.every((x) => cs.has(x))) : (mine.length === 1 && (cs.has(mine[0]) || mine[0] === a.correct_id)); setVerdict(ok); }; setVerdict(null); check(); const t = setInterval(check, 2000); return () => clearInterval(t); }, [answered, activity?.id, activity?.kind]);
` + a1;
  const b2 = `            {answered && verdict === true && (<p className="ok-msg" style={{ fontSize: "20px" }}>Bonne reponse !</p>)}
            {answered && verdict === false && (<p className="error" style={{ fontSize: "20px" }}>Mauvaise reponse</p>)}
` + a2;
  p = p.replace(a1, b1);
  p = p.replace(a2, b2);
  fs.writeFileSync(PART, p);
  console.log(`PATCH OK verdict telephones (2 ancres)`);
}
