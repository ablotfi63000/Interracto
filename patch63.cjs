const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HO = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,109,101,46,106,115,120);
const PA = String.fromCharCode(47,97,112,112,47,115,114,99,47,80,97,114,116,105,99,105,112,97,110,116,46,106,115,120);
const OS = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let ho = fs.readFileSync(HO, String.fromCharCode(117,116,102,56));
let pa = fs.readFileSync(PA, String.fromCharCode(117,116,102,56));
let os = fs.readFileSync(OS, String.fromCharCode(117,116,102,56));
if (ho.includes(`nteams`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `  const [ntitle, setNtitle] = useState(${Q}${Q});`;
const b1 = `  const [ntitle, setNtitle] = useState(${Q}${Q});
  const [nteams, setNteams] = useState(${Q}${Q});`;
const n1 = ho.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
ho = ho.split(a1).join(b1);
const a2 = `      .insert({ code: newCode, title: ntitle.trim() || null });`;
const b2 = `      .insert({ code: newCode, title: ntitle.trim() || null, teams: Math.min(8, Math.max(0, parseInt(nteams, 10) || 0)) });`;
const n2 = ho.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
ho = ho.split(a2).join(b2);
const a3 = `        <input
          className=${Q}input${Q}
          placeholder=${Q}Titre de la séance (optionnel)${Q}
          value={ntitle}
          onChange={(e) => setNtitle(e.target.value)}
        />`;
const b3 = `        <input
          className=${Q}input${Q}
          placeholder=${Q}Titre de la séance (optionnel)${Q}
          value={ntitle}
          onChange={(e) => setNtitle(e.target.value)}
        />
        <input
          className=${Q}input${Q}
          placeholder=${Q}Nombre d equipes (optionnel, 2 a 8)${Q}
          value={nteams}
          onChange={(e) => setNteams(e.target.value.replace(/\\D/g, ${Q}${Q}).slice(0, 1))}
        />`;
const n3 = ho.split(a3).length - 1;
if (n3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + n3 + `)`); process.exit(1); }
ho = ho.split(a3).join(b3);
const a4 = `  const [nickname, setNickname] = useState(() => localStorage.getItem(${Q}interacto_name${Q}) ?? ${Q}${Q});`;
const b4 = `  const [nickname, setNickname] = useState(() => localStorage.getItem(${Q}interacto_name${Q}) ?? ${Q}${Q});
  const [team, setTeam] = useState(() => {
    const t = localStorage.getItem(${Q}interacto_team_${Q} + code);
    return t ? parseInt(t, 10) : null;
  });
  const TCOLP = [${Q}#ef4444${Q}, ${Q}#3b82f6${Q}, ${Q}#22c55e${Q}, ${Q}#f59e0b${Q}, ${Q}#8b5cf6${Q}, ${Q}#ec4899${Q}, ${Q}#14b8a6${Q}, ${Q}#6b7280${Q}];`;
const n4 = pa.split(a4).length - 1;
if (n4 !== 1) { console.log(`BLOC 4 INTROUVABLE (` + n4 + `)`); process.exit(1); }
pa = pa.split(a4).join(b4);
const a5 = `        .select(${Q}id, current_activity_id, ended${Q})`;
const b5 = `        .select(${Q}id, current_activity_id, ended, teams${Q})`;
const n5 = pa.split(a5).length - 1;
if (n5 !== 1) { console.log(`BLOC 5 INTROUVABLE (` + n5 + `)`); process.exit(1); }
pa = pa.split(a5).join(b5);
const a6 = `            { activity_id: activity.id, option_id: option.id, participant_key: participantKey, nickname: nickname || null },`;
const b6 = `            { activity_id: activity.id, option_id: option.id, participant_key: participantKey, nickname: nickname || null, team: team },`;
const n6 = pa.split(a6).length - 1;
if (n6 !== 1) { console.log(`BLOC 6 INTROUVABLE (` + n6 + `)`); process.exit(1); }
pa = pa.split(a6).join(b6);
const a7 = `            { activity_id: activity.id, option_ids: picked, participant_key: participantKey, nickname: nickname || null },`;
const b7 = `            { activity_id: activity.id, option_ids: picked, participant_key: participantKey, nickname: nickname || null, team: team },`;
const n7 = pa.split(a7).length - 1;
if (n7 !== 1) { console.log(`BLOC 7 INTROUVABLE (` + n7 + `)`); process.exit(1); }
pa = pa.split(a7).join(b7);
const a8 = `            { activity_id: activity.id, word: w, participant_key: participantKey, nickname: nickname || null },`;
const b8 = `            { activity_id: activity.id, word: w, participant_key: participantKey, nickname: nickname || null, team: team },`;
const n8 = pa.split(a8).length - 1;
if (n8 !== 1) { console.log(`BLOC 8 INTROUVABLE (` + n8 + `)`); process.exit(1); }
pa = pa.split(a8).join(b8);
const a9 = `  return (
    <div className=${Q}wrap mobile${Q}>`;
const b9 = `  if (joined && pres?.teams > 0 && !team) {
    return (
      <div className=${Q}wrap center${Q}>
        <div className=${Q}card narrow${Q}>
          <h1>Choisissez votre equipe</h1>
          <p className=${Q}muted${Q}>Session {code}</p>
          <div className=${Q}row gap wrap${Q} style={{ justifyContent: ${Q}center${Q} }}>
            {Array.from({ length: pres.teams }, (_, i) => i + 1).map((t) => (
              <button key={t} className=${Q}btn slim${Q} style={{ background: TCOLP[t - 1], color: ${Q}#fff${Q}, fontSize: ${Q}20px${Q}, padding: ${Q}16px 24px${Q}, borderRadius: ${Q}14px${Q} }} onClick={() => { localStorage.setItem(${Q}interacto_team_${Q} + code, String(t)); setTeam(t); }}>
                Equipe {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className=${Q}wrap mobile${Q}>`;
const n9 = pa.split(a9).length - 1;
if (n9 !== 1) { console.log(`BLOC 9 INTROUVABLE (` + n9 + `)`); process.exit(1); }
pa = pa.split(a9).join(b9);
const a10 = `        {code.slice(0, 3)} {code.slice(3)} {nickname ? ${Q}- ${Q} + nickname : ${Q}${Q}}`;
const b10 = `        {code.slice(0, 3)} {code.slice(3)} {nickname ? ${Q}- ${Q} + nickname : ${Q}${Q}} {team ? <span style={{ color: TCOLP[team - 1], fontWeight: 800 }}>[Equipe {team}]</span> : null}`;
const n10 = pa.split(a10).length - 1;
if (n10 !== 1) { console.log(`BLOC 10 INTROUVABLE (` + n10 + `)`); process.exit(1); }
pa = pa.split(a10).join(b10);
const a11 = `  const [forms, setForms] = useState({});`;
const b11 = `  const [forms, setForms] = useState({});
  const [tcol, setTcol] = useState({});
  const TCOL = [${Q}#ef4444${Q}, ${Q}#3b82f6${Q}, ${Q}#22c55e${Q}, ${Q}#f59e0b${Q}, ${Q}#8b5cf6${Q}, ${Q}#ec4899${Q}, ${Q}#14b8a6${Q}, ${Q}#6b7280${Q}];`;
const n11 = os.split(a11).length - 1;
if (n11 !== 1) { console.log(`BLOC 11 INTROUVABLE (` + n11 + `)`); process.exit(1); }
os = os.split(a11).join(b11);
const a12 = `  const [stats, setStats] = useState(null);`;
const b12 = `  const [stats, setStats] = useState(null);
  const [tstats, setTstats] = useState(null);`;
const n12 = os.split(a12).length - 1;
if (n12 !== 1) { console.log(`BLOC 12 INTROUVABLE (` + n12 + `)`); process.exit(1); }
os = os.split(a12).join(b12);
const a13 = `    const c = {};
    const f = {};`;
const b13 = `    const c = {};
    const f = {};
    const tw = {};`;
const n13 = os.split(a13).length - 1;
if (n13 !== 1) { console.log(`BLOC 13 INTROUVABLE (` + n13 + `)`); process.exit(1); }
os = os.split(a13).join(b13);
const a14 = `      } else {
        const k = norm(r.word);
        c[k] = (c[k] ?? 0) + 1;
        f[k] = f[k] || {};
        f[k][r.word] = (f[k][r.word] ?? 0) + 1;
      }
    });
    const best = {};
    Object.entries(f).forEach(([k, m]) => { best[k] = Object.entries(m).sort((x, y) => y[1] - x[1])[0][0]; });
    setCounts(c);
    setForms(best);`;
const b14 = `      } else {
        const k = norm(r.word);
        c[k] = (c[k] ?? 0) + 1;
        f[k] = f[k] || {};
        f[k][r.word] = (f[k][r.word] ?? 0) + 1;
        tw[k] = tw[k] || {};
        tw[k][String(r.team || 0)] = (tw[k][String(r.team || 0)] ?? 0) + 1;
      }
    });
    const best = {};
    Object.entries(f).forEach(([k, m]) => { best[k] = Object.entries(m).sort((x, y) => y[1] - x[1])[0][0]; });
    const tbest = {};
    Object.entries(tw).forEach(([k, m]) => { tbest[k] = Object.entries(m).sort((x, y) => y[1] - x[1])[0][0]; });
    setCounts(c);
    setForms(best);
    setTcol(tbest);`;
const n14 = os.split(a14).length - 1;
if (n14 !== 1) { console.log(`BLOC 14 INTROUVABLE (` + n14 + `)`); process.exit(1); }
os = os.split(a14).join(b14);
const a15 = `              setForms((f0) => ({ ...f0, [k]: f0[k] || r.word }));`;
const b15 = `              setForms((f0) => ({ ...f0, [k]: f0[k] || r.word }));
              if (r.team) setTcol((tc) => ({ ...tc, [k]: tc[k] || String(r.team) }));`;
const n15 = os.split(a15).length - 1;
if (n15 !== 1) { console.log(`BLOC 15 INTROUVABLE (` + n15 + `)`); process.exit(1); }
os = os.split(a15).join(b15);
const a16 = `                    <span key={w} style={{ fontSize: (0.9 + n * 0.35) + ${Q}rem${Q} }}>{forms[w] || w} </span>`;
const b16 = `                    <span key={w} style={{ fontSize: (0.9 + n * 0.35) + ${Q}rem${Q}, color: TCOL[(parseInt(tcol[w], 10) || 0) - 1] || undefined }}>{forms[w] || w} </span>`;
const n16 = os.split(a16).length - 1;
if (n16 !== 1) { console.log(`BLOC 16 INTROUVABLE (` + n16 + `)`); process.exit(1); }
os = os.split(a16).join(b16);
const a17 = `    const tot = quizzes.length;
    setStats(
      [...map.values()]
        .sort((x, y) => y.correct - x.correct || y.answered - x.answered)
        .slice(0, 20)
        .map((p) => [p.name, p.answered, p.correct, tot])
    );
  }`;
const b17 = `    const tot = quizzes.length;
    setStats(
      [...map.values()]
        .sort((x, y) => y.correct - x.correct || y.answered - x.answered)
        .slice(0, 20)
        .map((p) => [p.name, p.answered, p.correct, tot])
    );
    const tm = new Map();
    (resps ?? []).forEach((r) => {
      const a = actById.get(r.activity_id);
      if (!a || !r.team || a.kind !== ${Q}quiz${Q}) return;
      const tk = String(r.team);
      const dedup = tk + ${Q}|${Q} + r.activity_id;
      if (seen.has(dedup)) return;
      seen.add(dedup);
      const p = tm.get(tk) || { correct: 0, nb: 0 };
      let ok = false;
      if (a.multi) {
        const correctSet = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
        ok = r.option_ids?.length === correctSet.size && r.option_ids.every((x) => correctSet.has(x));
      } else {
        ok = r.option_id === a.correct_id;
      }
      if (ok) p.correct++;
      p.nb++;
      tm.set(tk, p);
    });
    setTstats(
      [...tm.entries()]
        .sort((x, y) => y[1].correct - x[1].correct)
        .map(([k, p]) => [parseInt(k, 10), p.nb, p.correct, tot])
    );
  }`;
const n17 = os.split(a17).length - 1;
if (n17 !== 1) { console.log(`BLOC 17 INTROUVABLE (` + n17 + `)`); process.exit(1); }
os = os.split(a17).join(b17);
const a18 = `            {stats && stats.length === 0 && <p className=${Q}muted${Q}>Aucune reponse.</p>}`;
const b18 = `            {tstats && tstats.length > 0 && (
              <div>
                <h3 style={{ marginTop: ${Q}8px${Q} }}>Scores par equipe</h3>
                {tstats.map(([t, nb, correct, tot], i) => (
                  <div key={i} className=${Q}row spread${Q} style={{ alignItems: ${Q}center${Q}, gap: ${Q}10px${Q}, marginBottom: ${Q}6px${Q} }}>
                    <span style={{ minWidth: ${Q}140px${Q}, color: TCOL[t - 1], fontWeight: 700 }}>Equipe {t} ({nb} rep.)</span>
                    <div className=${Q}bar-track${Q} style={{ flex: 1 }}>
                      <div className=${Q}bar-fill${Q} style={{ width: Math.round((correct / Math.max(1, tot)) * 100) + ${Q}%${Q}, background: TCOL[t - 1] }}></div>
                    </div>
                    <b>{correct}/{tot}</b>
                  </div>
                ))}
              </div>
            )}
            {stats && stats.length === 0 && <p className=${Q}muted${Q}>Aucune reponse.</p>}`;
const n18 = os.split(a18).length - 1;
if (n18 !== 1) { console.log(`BLOC 18 INTROUVABLE (` + n18 + `)`); process.exit(1); }
os = os.split(a18).join(b18);
fs.writeFileSync(HO, ho);
fs.writeFileSync(PA, pa);
fs.writeFileSync(OS, os);
console.log(`PATCH OK (mode equipes)`);
