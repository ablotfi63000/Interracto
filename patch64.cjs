const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HO = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,109,101,46,106,115,120);
const PA = String.fromCharCode(47,97,112,112,47,115,114,99,47,80,97,114,116,105,99,105,112,97,110,116,46,106,115,120);
const OS = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let ho = fs.readFileSync(HO, String.fromCharCode(117,116,102,56));
let pa = fs.readFileSync(PA, String.fromCharCode(117,116,102,56));
let os = fs.readFileSync(OS, String.fromCharCode(117,116,102,56));
if (ho.includes(`Dupliquer`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `    await supabase.from(${Q}presentations${Q}).delete().eq(${Q}code${Q}, c);
    setRecent((r) => r.filter((s) => s.code !== c));
  };`;
const b1 = `    await supabase.from(${Q}presentations${Q}).delete().eq(${Q}code${Q}, c);
    setRecent((r) => r.filter((s) => s.code !== c));
  };
  const duplicateSession = async (c) => {
    setBusy(true);
    setError(${Q}${Q});
    const { data: pres } = await supabase.from(${Q}presentations${Q}).select(${Q}id, title, teams${Q}).eq(${Q}code${Q}, c).single();
    if (!pres) { setBusy(false); setError(${Q}Session introuvable.${Q}); return; }
    const newCode = String(Math.floor(100000 + Math.random() * 900000));
    const { data: np } = await supabase.from(${Q}presentations${Q}).insert({ code: newCode, title: pres.title, teams: pres.teams ?? 0 }).select().single();
    if (!np) { setBusy(false); setError(${Q}Duplication impossible.${Q}); return; }
    const { data: acts } = await supabase.from(${Q}activities${Q}).select(${Q}*${Q}).eq(${Q}presentation_id${Q}, pres.id).order(${Q}position${Q});
    for (const a of acts ?? []) {
      const { data: na } = await supabase.from(${Q}activities${Q}).insert({
        presentation_id: np.id,
        kind: a.kind,
        question: a.question,
        category: a.category ?? null,
        multi: a.multi ?? false,
        duration_sec: a.duration_sec,
        position: a.position,
        status: ${Q}closed${Q},
        image_url: a.image_url ?? null,
        explanation: a.explanation ?? null
      }).select().single();
      if (!na) continue;
      const { data: opts } = await supabase.from(${Q}options${Q}).select(${Q}*${Q}).eq(${Q}activity_id${Q}, a.id).order(${Q}position${Q});
      if (opts?.length) {
        const { data: no } = await supabase.from(${Q}options${Q}).insert(opts.map((o) => ({ activity_id: na.id, label: o.label, position: o.position, is_correct: o.is_correct ?? false }))).select();
        if (!a.multi && a.correct_id && no) {
          const src = opts.find((x) => x.id === a.correct_id);
          const good = src ? no.find((x) => x.label === src.label) : null;
          if (good) await supabase.from(${Q}activities${Q}).update({ correct_id: good.id }).eq(${Q}id${Q}, na.id);
        }
      }
    }
    setBusy(false);
    goTo(${Q}host${Q}, newCode);
  };`;
const n1 = ho.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
ho = ho.split(a1).join(b1);
const a2 = `                <button className=${Q}btn slim${Q} onClick={() => goTo(${Q}j${Q}, s.code)}>Rejoindre</button>
                <button className=${Q}btn slim${Q} onClick={() => removeSession(s.code)}>Supprimer</button>`;
const b2 = `                <button className=${Q}btn slim${Q} onClick={() => goTo(${Q}j${Q}, s.code)}>Rejoindre</button>
                <button className=${Q}btn slim${Q} onClick={() => duplicateSession(s.code)} disabled={busy}>Dupliquer</button>
                <button className=${Q}btn slim${Q} onClick={() => removeSession(s.code)}>Supprimer</button>`;
const n2 = ho.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
ho = ho.split(a2).join(b2);
const a3 = `        .select(${Q}id, current_activity_id, ended, teams${Q})`;
const b3 = `        .select(${Q}id, current_activity_id, ended, teams, title${Q})`;
const n3 = pa.split(a3).length - 1;
if (n3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + n3 + `)`); process.exit(1); }
pa = pa.split(a3).join(b3);
const a4 = `      {!activity && !ended && <p className=${Q}muted big waiting${Q}>En attente du présentateur...</p>}`;
const b4 = `      {!activity && !ended && (
        <div>
          {pres?.title && <p className=${Q}muted small${Q}>{pres.title}</p>}
          <p className=${Q}muted big waiting${Q}>En attente du présentateur...</p>
          {team && <p style={{ color: TCOLP[team - 1], fontWeight: 800, fontSize: ${Q}20px${Q} }}>Equipe {team}</p>}
        </div>
      )}`;
const n4 = pa.split(a4).length - 1;
if (n4 !== 1) { console.log(`BLOC 4 INTROUVABLE (` + n4 + `)`); process.exit(1); }
pa = pa.split(a4).join(b4);
const a5 = `  const [tstats, setTstats] = useState(null);`;
const b5 = `  const [tstats, setTstats] = useState(null);
  const [pstats, setPstats] = useState(null);`;
const n5 = os.split(a5).length - 1;
if (n5 !== 1) { console.log(`BLOC 5 INTROUVABLE (` + n5 + `)`); process.exit(1); }
os = os.split(a5).join(b5);
const a6 = `  async function showStats() {
    if (!acts.length) { setMsg(${Q}Aucune question dans la seance.${Q}); return; }`;
const b6 = `  async function showStats() {
    if (!acts.length) { setMsg(${Q}Aucune question dans la seance.${Q}); return; }
    setEndRecap(true);`;
const n6 = os.split(a6).length - 1;
if (n6 !== 1) { console.log(`BLOC 6 INTROUVABLE (` + n6 + `)`); process.exit(1); }
os = os.split(a6).join(b6);
const a7 = `    setTstats(
      [...tm.entries()]
        .sort((x, y) => y[1].correct - x[1].correct)
        .map(([k, p]) => [parseInt(k, 10), p.nb, p.correct, tot])
    );
  }`;
const b7 = `    setTstats(
      [...tm.entries()]
        .sort((x, y) => y[1].correct - x[1].correct)
        .map(([k, p]) => [parseInt(k, 10), p.nb, p.correct, tot])
    );
    const pp = acts.map((a) => {
      const n = new Set((resps ?? []).filter((r) => r.activity_id === a.id).map((r) => r.participant_key || String(r.id))).size;
      return [a.question, n];
    });
    const maxp = Math.max(1, ...(pp.map((x) => x[1])));
    setPstats([pp, maxp]);
  }`;
const n7 = os.split(a7).length - 1;
if (n7 !== 1) { console.log(`BLOC 7 INTROUVABLE (` + n7 + `)`); process.exit(1); }
os = os.split(a7).join(b7);
const a8 = `            {stats && stats.length === 0 && <p className=${Q}muted${Q}>Aucune reponse.</p>}`;
const b8 = `            {pstats && pstats[0] && pstats[0].length > 0 && (
              <div>
                <h3 style={{ marginTop: ${Q}8px${Q} }}>Participation par question</h3>
                {pstats[0].map(([q, n], i) => (
                  <div key={i} className=${Q}row spread${Q} style={{ alignItems: ${Q}center${Q}, gap: ${Q}10px${Q}, marginBottom: ${Q}6px${Q} }}>
                    <span style={{ minWidth: ${Q}140px${Q} }}>{i + 1}. {(q || ${Q}${Q}).slice(0, 22)}</span>
                    <div className=${Q}bar-track${Q} style={{ flex: 1 }}>
                      <div className=${Q}bar-fill${Q} style={{ width: Math.round((n / pstats[1]) * 100) + ${Q}%${Q} }}></div>
                    </div>
                    <b>{n}</b>
                  </div>
                ))}
              </div>
            )}
            {stats && stats.length === 0 && <p className=${Q}muted${Q}>Aucune reponse.</p>}`;
const n8 = os.split(a8).length - 1;
if (n8 !== 1) { console.log(`BLOC 8 INTROUVABLE (` + n8 + `)`); process.exit(1); }
os = os.split(a8).join(b8);
fs.writeFileSync(HO, ho);
fs.writeFileSync(PA, pa);
fs.writeFileSync(OS, os);
console.log(`PATCH OK (attente personnalisee, duplication, participation)`);
