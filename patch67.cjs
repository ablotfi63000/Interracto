const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const OS = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
const PA = String.fromCharCode(47,97,112,112,47,115,114,99,47,80,97,114,116,105,99,105,112,97,110,116,46,106,115,120);
let os = fs.readFileSync(OS, String.fromCharCode(117,116,102,56));
let pa = fs.readFileSync(PA, String.fromCharCode(117,116,102,56));
if (os.includes(`isFree`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `          {["poll", "quiz", "cloud", "rank"].map((k) => (`;
const b1 = `          {["poll", "quiz", "cloud", "rank", "open", "rating"].map((k) => (`;
const n1 = os.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
os = os.split(a1).join(b1);
const a2 = `              {k === ${Q}poll${Q} ? ${Q}Sondage${Q} : k === ${Q}quiz${Q} ? ${Q}Quiz${Q} : k === ${Q}cloud${Q} ? ${Q}Nuage${Q} : ${Q}Classement${Q}}`;
const b2 = `              {k === ${Q}poll${Q} ? ${Q}Sondage${Q} : k === ${Q}quiz${Q} ? ${Q}Quiz${Q} : k === ${Q}cloud${Q} ? ${Q}Nuage${Q} : k === ${Q}rank${Q} ? ${Q}Classement${Q} : k === ${Q}open${Q} ? ${Q}Texte libre${Q} : ${Q}Jauge 1-5${Q}}`;
const n2 = os.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
os = os.split(a2).join(b2);
const a3 = `    if (form.kind !== ${Q}cloud${Q} && labels.length < 2) return setMsg(${Q}Au moins 2 options.${Q});`;
const b3 = `    if (![${Q}cloud${Q}, ${Q}open${Q}, ${Q}rating${Q}].includes(form.kind) && labels.length < 2) return setMsg(${Q}Au moins 2 options.${Q});`;
const n3 = os.split(a3).length - 1;
if (n3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + n3 + `)`); process.exit(1); }
os = os.split(a3).join(b3);
const a4 = `        duration_sec: form.kind === ${Q}quiz${Q} ? Number(form.duration) : null,`;
const b4 = `        duration_sec: form.kind === ${Q}quiz${Q} || form.kind === ${Q}rating${Q} ? Number(form.duration) : null,`;
const n4 = os.split(a4).length - 1;
if (n4 !== 1) { console.log(`BLOC 4 INTROUVABLE (` + n4 + `)`); process.exit(1); }
os = os.split(a4).join(b4);
const a5 = `        explanation: form.explanation?.trim() || null,`;
const b5 = `        explanation: form.explanation?.trim() || null,
        keywords: form.kind === ${Q}open${Q} ? (form.keywords ?? ${Q}${Q}) : null,`;
const n5 = os.split(a5).length - 1;
if (n5 !== 1) { console.log(`BLOC 5 INTROUVABLE (` + n5 + `)`); process.exit(1); }
os = os.split(a5).join(b5);
const a6 = `    if (form.kind !== ${Q}cloud${Q}) {
      const { data: opts } = await supabase
        .from(${Q}options${Q})
        .insert(
          labels.map((label, i) => ({`;
const b6 = `    if (![${Q}cloud${Q}, ${Q}open${Q}, ${Q}rating${Q}].includes(form.kind)) {
      const { data: opts } = await supabase
        .from(${Q}options${Q})
        .insert(
          labels.map((label, i) => ({`;
const n6 = os.split(a6).length - 1;
if (n6 !== 1) { console.log(`BLOC 6 INTROUVABLE (` + n6 + `)`); process.exit(1); }
os = os.split(a6).join(b6);
const a7 = `    setForm({ ...form, question: ${Q}${Q}, options: [${Q}${Q}, ${Q}${Q}], corrects: [], vf: false, image_url: null, explanation: ${Q}${Q} });`;
const b7 = `    setForm({ ...form, question: ${Q}${Q}, options: [${Q}${Q}, ${Q}${Q}], corrects: [], vf: false, image_url: null, explanation: ${Q}${Q}, keywords: ${Q}${Q} });`;
const n7 = os.split(a7).length - 1;
if (n7 !== 1) { console.log(`BLOC 7 INTROUVABLE (` + n7 + `)`); process.exit(1); }
os = os.split(a7).join(b7);
const a8 = `        <textarea
          className=${Q}input${Q}
          rows=${Q}2${Q}
          placeholder=${Q}Explication (affichee avec le corrige)${Q}
          value={form.explanation ?? ${Q}${Q}}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
        />`;
const b8 = `        <textarea
          className=${Q}input${Q}
          rows=${Q}2${Q}
          placeholder=${Q}Explication (affichee avec le corrige)${Q}
          value={form.explanation ?? ${Q}${Q}}
          onChange={(e) => setForm({ ...form, explanation: e.target.value })}
        />
        {form.kind === ${Q}open${Q} && (
          <input
            className=${Q}input${Q}
            placeholder=${Q}Mots-cles attendus, separes par des virgules (facultatif)${Q}
            value={form.keywords ?? ${Q}${Q}}
            onChange={(e) => setForm({ ...form, keywords: e.target.value })}
          />
        )}`;
const n8 = os.split(a8).length - 1;
if (n8 !== 1) { console.log(`BLOC 8 INTROUVABLE (` + n8 + `)`); process.exit(1); }
os = os.split(a8).join(b8);
const a9 = `        {form.kind !== ${Q}cloud${Q} &&
          form.options.map((opt, i) => (`;
const b9 = `        {![${Q}cloud${Q}, ${Q}open${Q}, ${Q}rating${Q}].includes(form.kind) &&
          form.options.map((opt, i) => (`;
const n9 = os.split(a9).length - 1;
if (n9 !== 1) { console.log(`BLOC 9 INTROUVABLE (` + n9 + `)`); process.exit(1); }
os = os.split(a9).join(b9);
const a10 = `        {form.kind !== ${Q}cloud${Q} && form.options.length < 6 && (`;
const b10 = `        {![${Q}cloud${Q}, ${Q}open${Q}, ${Q}rating${Q}].includes(form.kind) && form.options.length < 6 && (`;
const n10 = os.split(a10).length - 1;
if (n10 !== 1) { console.log(`BLOC 10 INTROUVABLE (` + n10 + `)`); process.exit(1); }
os = os.split(a10).join(b10);
const a11 = `        {form.kind === ${Q}quiz${Q} && (
          <input
            className=${Q}input narrow${Q}`;
const b11 = `        {(form.kind === ${Q}quiz${Q} || form.kind === ${Q}rating${Q}) && (
          <input
            className=${Q}input narrow${Q}`;
const n11 = os.split(a11).length - 1;
if (n11 !== 1) { console.log(`BLOC 11 INTROUVABLE (` + n11 + `)`); process.exit(1); }
os = os.split(a11).join(b11);
const a12 = `              {i + 1}. {a.kind === ${Q}poll${Q} ? ${Q}Sondage${Q} : a.kind === ${Q}quiz${Q} ? ${Q}Quiz${Q} : a.kind === ${Q}cloud${Q} ? ${Q}Nuage${Q} : ${Q}Classement${Q}} - {a.question.slice(0, 25)}`;
const b12 = `              {i + 1}. {a.kind === ${Q}poll${Q} ? ${Q}Sondage${Q} : a.kind === ${Q}quiz${Q} ? ${Q}Quiz${Q} : a.kind === ${Q}cloud${Q} ? ${Q}Nuage${Q} : a.kind === ${Q}open${Q} ? ${Q}Texte libre${Q} : a.kind === ${Q}rating${Q} ? ${Q}Jauge${Q} : ${Q}Classement${Q}} - {a.question.slice(0, 25)}`;
const n12 = os.split(a12).length - 1;
if (n12 !== 1) { console.log(`BLOC 12 INTROUVABLE (` + n12 + `)`); process.exit(1); }
os = os.split(a12).join(b12);
const a13 = `        if (![${Q}poll${Q}, ${Q}quiz${Q}, ${Q}cloud${Q}, ${Q}rank${Q}].includes(type)) { ko++; continue; }`;
const b13 = `        if (![${Q}poll${Q}, ${Q}quiz${Q}, ${Q}cloud${Q}, ${Q}rank${Q}, ${Q}open${Q}, ${Q}rating${Q}].includes(type)) { ko++; continue; }`;
const n13 = os.split(a13).length - 1;
if (n13 !== 1) { console.log(`BLOC 13 INTROUVABLE (` + n13 + `)`); process.exit(1); }
os = os.split(a13).join(b13);
const a14 = `        const isCloud = type === ${Q}cloud${Q};
        if (!isCloud && rest.length < 2) { ko++; continue; }`;
const b14 = `        const isCloud = type === ${Q}cloud${Q};
        const isFree = type === ${Q}open${Q} || type === ${Q}rating${Q};
        if (!isCloud && !isFree && rest.length < 2) { ko++; continue; }`;
const n14 = os.split(a14).length - 1;
if (n14 !== 1) { console.log(`BLOC 14 INTROUVABLE (` + n14 + `)`); process.exit(1); }
os = os.split(a14).join(b14);
const a15 = `          explanation: exp || null,
        }).select().single();`;
const b15 = `          explanation: exp || null,
          keywords: type === ${Q}open${Q} ? rest.join(${Q},${Q}) : null,
        }).select().single();`;
const n15 = os.split(a15).length - 1;
if (n15 !== 1) { console.log(`BLOC 15 INTROUVABLE (` + n15 + `)`); process.exit(1); }
os = os.split(a15).join(b15);
const a16 = `        if (!isCloud) {
          const { data: opts } = await supabase.from(${Q}options${Q}).insert(
            rest.map((label, i) =>`;
const b16 = `        if (!isCloud && !isFree) {
          const { data: opts } = await supabase.from(${Q}options${Q}).insert(
            rest.map((label, i) =>`;
const n16 = os.split(a16).length - 1;
if (n16 !== 1) { console.log(`BLOC 16 INTROUVABLE (` + n16 + `)`); process.exit(1); }
os = os.split(a16).join(b16);
const a17 = `          duration_sec: type === ${Q}quiz${Q} ? 30 : null,`;
const b17 = `          duration_sec: type === ${Q}quiz${Q} || type === ${Q}rating${Q} ? 30 : null,`;
const n17 = os.split(a17).length - 1;
if (n17 !== 1) { console.log(`BLOC 17 INTROUVABLE (` + n17 + `)`); process.exit(1); }
os = os.split(a17).join(b17);
const a18 = `Une question par ligne : type;question;reponse A;*bonne reponse;C. Types : poll, quiz (asterisque = bonne reponse), quizm (plusieurs bonnes reponses), vf, cloud, rank. Optionnel en fin de ligne : img=URL;exp=explication.`;
const b18 = `Une question par ligne : type;question;reponse A;*bonne reponse;C. Types : poll, quiz (asterisque = bonne reponse), quizm (plusieurs bonnes reponses), vf, cloud, rank, open (mots-cles apres la question, separes par ;) ou rating (jauge 1-5). Optionnel en fin de ligne : img=URL;exp=explication.`;
const n18 = os.split(a18).length - 1;
if (n18 !== 1) { console.log(`BLOC 18 INTROUVABLE (` + n18 + `)`); process.exit(1); }
os = os.split(a18).join(b18);
const a19 = `  const [tcol, setTcol] = useState({});`;
const b19 = `  const [tcol, setTcol] = useState({});
  const [ratings, setRatings] = useState([]);`;
const n19 = os.split(a19).length - 1;
if (n19 !== 1) { console.log(`BLOC 19 INTROUVABLE (` + n19 + `)`); process.exit(1); }
os = os.split(a19).join(b19);
const a20 = `    const c = {};
    const f = {};
    const tw = {};`;
const b20 = `    const c = {};
    const f = {};
    const tw = {};
    const ra = [];`;
const n20 = os.split(a20).length - 1;
if (n20 !== 1) { console.log(`BLOC 20 INTROUVABLE (` + n20 + `)`); process.exit(1); }
os = os.split(a20).join(b20);
const a21 = `      } else {
        const k = norm(r.word);
        c[k] = (c[k] ?? 0) + 1;
        f[k] = f[k] || {};
        f[k][r.word] = (f[k][r.word] ?? 0) + 1;
        tw[k] = tw[k] || {};
        tw[k][String(r.team || 0)] = (tw[k][String(r.team || 0)] ?? 0) + 1;
      }`;
const b21 = `      } else if (r.rating != null) {
        ra.push(r.rating);
      } else {
        const k = norm(r.word);
        c[k] = (c[k] ?? 0) + 1;
        f[k] = f[k] || {};
        f[k][r.word] = (f[k][r.word] ?? 0) + 1;
        tw[k] = tw[k] || {};
        tw[k][String(r.team || 0)] = (tw[k][String(r.team || 0)] ?? 0) + 1;
      }`;
const n21 = os.split(a21).length - 1;
if (n21 !== 1) { console.log(`BLOC 21 INTROUVABLE (` + n21 + `)`); process.exit(1); }
os = os.split(a21).join(b21);
const a22 = `    setCounts(c);
    setForms(best);
    setTcol(tbest);`;
const b22 = `    setCounts(c);
    setForms(best);
    setTcol(tbest);
    setRatings(ra);`;
const n22 = os.split(a22).length - 1;
if (n22 !== 1) { console.log(`BLOC 22 INTROUVABLE (` + n22 + `)`); process.exit(1); }
os = os.split(a22).join(b22);
const a23 = `            } else {
              const k = norm(r.word);`;
const b23 = `            } else if (r.rating != null) {
              setRatings((rr) => [...rr, r.rating]);
            } else {
              const k = norm(r.word);`;
const n23 = os.split(a23).length - 1;
if (n23 !== 1) { console.log(`BLOC 23 INTROUVABLE (` + n23 + `)`); process.exit(1); }
os = os.split(a23).join(b23);
const a24 = `  const totalVotes =
    current?.kind === ${Q}cloud${Q}
      ? Object.values(counts).reduce((s, n) => s + n, 0)`;
const b24 = `  const totalVotes =
    current?.kind === ${Q}cloud${Q} || current?.kind === ${Q}open${Q}
      ? Object.values(counts).reduce((s, n) => s + n, 0)
      : current?.kind === ${Q}rating${Q}
      ? ratings.length
      : current`;
const n24 = os.split(a24).length - 1;
if (n24 !== 1) { console.log(`BLOC 24 INTROUVABLE (` + n24 + `)`); process.exit(1); }
os = os.split(a24).join(b24);
const a25 = `                  {totalVotes === 0 && <p className=${Q}muted${Q}>En attente des réponses...</p>}
                </div>
              ) : current.kind === ${Q}rank${Q} ? (`;
const b25 = `                  {totalVotes === 0 && <p className=${Q}muted${Q}>En attente des réponses...</p>}
                </div>
              ) : current.kind === ${Q}open${Q} ? (
                <div>
                  {Object.entries(counts).map(([w, n]) => {
                    const kws = (current.keywords || ${Q}${Q}).split(${Q},${Q}).map((x) => x.trim()).filter(Boolean);
                    const hit = kws.some((kw) => norm(forms[w] || w).includes(norm(kw)));
                    return (
                      <p key={w} className={hit ? ${Q}ok-msg${Q} : ${Q}muted${Q}} style={{ marginBottom: ${Q}6px${Q}, textAlign: ${Q}left${Q} }}>
                        {hit ? ${Q}OK - ${Q} : ${Q}${Q}}{forms[w] || w} ({n})
                      </p>
                    );
                  })}
                  {totalVotes === 0 && <p className=${Q}muted${Q}>En attente des réponses...</p>}
                </div>
              ) : current.kind === ${Q}rating${Q} ? (
                <div className=${Q}bars${Q}>
                  <p style={{ fontSize: ${Q}5vw${Q}, fontWeight: 900, margin: ${Q}10px 0${Q}, color: ${Q}#fbbf24${Q} }}>
                    {ratings.length ? (ratings.reduce((s2, x) => s2 + x, 0) / ratings.length).toFixed(1) : ${Q}-${Q}} / 5
                  </p>
                  {[5, 4, 3, 2, 1].map((v) => {
                    const n = ratings.filter((x) => x === v).length;
                    const pct = ratings.length ? Math.round((n / ratings.length) * 100) : 0;
                    return (
                      <div key={v} className=${Q}bar-row${Q}>
                        <span className=${Q}bar-label${Q}>{v} etoile{v > 1 ? ${Q}s${Q} : ${Q}${Q}}</span>
                        <div className=${Q}bar-track${Q}><div className=${Q}bar-fill${Q} style={{ width: pct + ${Q}%${Q} }}></div></div>
                        <span className=${Q}bar-n${Q}>{n} ({pct}%)</span>
                      </div>
                    );
                  })}
                  {ratings.length === 0 && <p className=${Q}muted${Q}>En attente des réponses...</p>}
                </div>
              ) : current.kind === ${Q}rank${Q} ? (`;
const n25 = os.split(a25).length - 1;
if (n25 !== 1) { console.log(`BLOC 25 INTROUVABLE (` + n25 + `)`); process.exit(1); }
os = os.split(a25).join(b25);
const a26 = `    const w = word.trim().toLowerCase();`;
const b26 = `    const w = activity.kind === ${Q}open${Q} ? word.trim() : word.trim().toLowerCase();`;
const n26 = pa.split(a26).length - 1;
if (n26 !== 1) { console.log(`BLOC 26 INTROUVABLE (` + n26 + `)`); process.exit(1); }
pa = pa.split(a26).join(b26);
const a27 = `    setAnswered(true); localStorage.setItem(${Q}interacto_rep_${Q} + activity.id, ${Q}1${Q});
    setWord(${Q}${Q});
  };`;
const b27 = `    setAnswered(true); localStorage.setItem(${Q}interacto_rep_${Q} + activity.id, ${Q}1${Q});
    setWord(${Q}${Q});
  };

  const sendRating = async (v) => {
    if (answered || locked) return;
    const { error: err } = await supabase.from(${Q}responses${Q}).upsert(
      { activity_id: activity.id, rating: v, participant_key: participantKey, nickname: nickname || null, team: team },
      { onConflict: ${Q}activity_id,participant_key${Q} }
    );
    if (err) { setError(${Q}Envoi impossible : ${Q} + err.message); return; }
    setAnswered(true); localStorage.setItem(${Q}interacto_rep_${Q} + activity.id, ${Q}1${Q});
  };`;
const n27 = pa.split(a27).length - 1;
if (n27 !== 1) { console.log(`BLOC 27 INTROUVABLE (` + n27 + `)`); process.exit(1); }
pa = pa.split(a27).join(b27);
const a28 = `          ) : activity.kind === ${Q}cloud${Q} ? (
            answered ? (`;
const b28 = `          ) : activity.kind === ${Q}rating${Q} ? (
            answered ? (
              <p className=${Q}ok-msg${Q}>Vote envoye !</p>
            ) : (
              <div className=${Q}row gap wrap${Q} style={{ justifyContent: ${Q}center${Q} }}>
                {[1, 2, 3, 4, 5].map((v) => (
                  <button key={v} className=${Q}btn slim${Q} style={{ fontSize: ${Q}22px${Q}, padding: ${Q}16px 22px${Q} }} onClick={() => sendRating(v)}>
                    {v}
                  </button>
                ))}
              </div>
            )
          ) : activity.kind === ${Q}open${Q} ? (
            answered ? (
              <p className=${Q}ok-msg${Q}>Reponse envoyee !</p>
            ) : (
              <div>
                <textarea
                  className=${Q}input${Q}
                  rows=${Q}3${Q}
                  maxLength=${Q}140${Q}
                  placeholder=${Q}Votre reponse...${Q}
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                ></textarea>
                <button className=${Q}btn primary full${Q} onClick={sendWord}>Envoyer</button>
              </div>
            )
          ) : activity.kind === ${Q}cloud${Q} ? (
            answered ? (`;
const n28 = pa.split(a28).length - 1;
if (n28 !== 1) { console.log(`BLOC 28 INTROUVABLE (` + n28 + `)`); process.exit(1); }
pa = pa.split(a28).join(b28);
fs.writeFileSync(OS, os);
fs.writeFileSync(PA, pa);
console.log(`PATCH OK (texte libre et jauge 1-5)`);
