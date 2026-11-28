const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const A = String.fromCharCode(39);
const F = String.fromCharCode(47,97,112,112,47,115,114,99,47,80,97,114,116,105,99,105,112,97,110,116,46,106,115,120);
let p = fs.readFileSync(F, String.fromCharCode(117,116,102,56));
if (p.includes(`setScore({ correct`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const sA1 = `  const [ended, setEnded] = useState(false);`;
const sB1 = `  const [ended, setEnded] = useState(false);
  const [score, setScore] = useState(null);`;
const eA1 = `  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);`;
const eB1 = `  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!ended || !pres) return;
    let alive = true;
    (async () => {
      const { data: acts } = await supabase.from(${Q}activities${Q}).select(${Q}id, kind, multi, correct_id${Q}).eq(${Q}presentation_id${Q}, pres.id);
      const quizzes = (acts ?? []).filter((a) => a.kind === ${Q}quiz${Q});
      if (!quizzes.length) { if (alive) setScore(null); return; }
      const ids = quizzes.map((a) => a.id);
      const { data: opts } = await supabase.from(${Q}options${Q}).select(${Q}id, activity_id, is_correct${Q}).in(${Q}activity_id${Q}, ids);
      const { data: mine } = await supabase.from(${Q}responses${Q}).select(${Q}activity_id, option_id, option_ids${Q}).eq(${Q}participant_key${Q}, participantKey).in(${Q}activity_id${Q}, ids);
      const map = new Map((mine ?? []).map((r) => [r.activity_id, r]));
      let nbOk = 0; let nbRep = 0;
      quizzes.forEach((a) => {
        const r = map.get(a.id);
        if (!r) return;
        nbRep++;
        let good = false;
        if (a.multi) {
          const cs = new Set((opts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
          good = (r.option_ids ?? []).length === cs.size && (r.option_ids ?? []).every((x) => cs.has(x));
        } else {
          good = r.option_id === a.correct_id;
        }
        if (good) nbOk++;
      });
      if (alive) setScore({ correct: nbOk, total: quizzes.length, answered: nbRep });
    })();
    return () => { alive = false; };
  }, [ended, pres?.id, participantKey]);`;
const rA1 = `          <p className=${Q}muted${Q}>Merci d${A}avoir participe, {nickname || ${Q}cher participant${Q}}.</p>`;
const rB1 = `          <p className=${Q}muted${Q}>Merci d${A}avoir participe, {nickname || ${Q}cher participant${Q}}.</p>
          {score && (
            <p className=${Q}muted${Q}>Votre score : {score.correct} / {score.total}</p>
          )}`;
const n1 = p.split(sA1).length - 1;
if (n1 !== 1) { console.log(`BLOC S1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
p = p.split(sA1).join(sB1);
const n2 = p.split(eA1).length - 1;
if (n2 !== 1) { console.log(`BLOC E1 INTROUVABLE (` + n2 + `)`); process.exit(1); }
p = p.split(eA1).join(eB1);
const n3 = p.split(rA1).length - 1;
if (n3 !== 1) { console.log(`BLOC R1 INTROUVABLE (` + n3 + `)`); process.exit(1); }
p = p.split(rA1).join(rB1);
fs.writeFileSync(F, p);
console.log(`PATCH OK (score individuel participant)`);
