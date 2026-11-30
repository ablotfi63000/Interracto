var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`Resultats par question`) !== -1) { console.log(`DEJA APPLIQUEE (recap par sections)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var A1O = `    const { data: allOpts } = await supabase.from(~options~).select(~*~).in(~activity_id~, quizIds);`;
A1O = dec(A1O);
var A1W = `    const { data: allOpts } = await supabase.from(~options~).select(~*~).in(~activity_id~, ids);`;
A1W = dec(A1W);
if (s.indexOf(A1O) === -1) { console.log(`ANCRE A1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A1O) !== s.lastIndexOf(A1O)) { console.log(`ANCRE A1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A1O, A1W);
var A2O = `    const pp = acts.map((a) => {
      const n = new Set((resps ?? []).filter((r) => r.activity_id === a.id).map((r) => mergeKey(r))).size;
      return [a.question, n];
    });
    const maxp = Math.max(1, ...(pp.map((x) => x[1])));
    setPstats([pp, maxp]);`;
A2O = dec(A2O);
var A2W = `    const respByAct = new Map();
    (resps ?? []).forEach((r) => {
      if (!respByAct.has(r.activity_id)) respByAct.set(r.activity_id, []);
      respByAct.get(r.activity_id).push(r);
    });
    const pp = acts.map((a) => {
      const rs = respByAct.get(a.id) ?? [];
      const n = new Set(rs.map((r) => mergeKey(r))).size;
      let extra = ~~;
      if (a.kind === ~quiz~) {
        let ok = 0;
        rs.forEach((r) => {
          let good = false;
          if (a.multi) {
            const cs = new Set((allOpts ?? []).filter((o) => o.activity_id === a.id && o.is_correct).map((o) => o.id));
            good = r.option_ids?.length === cs.size && r.option_ids.every((x) => cs.has(x));
          } else {
            good = r.option_id === a.correct_id;
          }
          if (good) ok++;
        });
        extra = rs.length ? Math.round((ok / rs.length) * 100) + ~% de reussite~ : ~~;
      } else if (a.kind === ~poll~) {
        const c = {};
        rs.forEach((r) => { if (r.option_id) c[r.option_id] = (c[r.option_id] ?? 0) + 1; });
        let bestL = null; let bestN = 0;
        (allOpts ?? []).filter((o) => o.activity_id === a.id).forEach((o) => { if ((c[o.id] ?? 0) > bestN) { bestN = c[o.id]; bestL = o.label; } });
        extra = bestN ? ~Top : ~ + bestL : ~~;
      } else if (a.kind === ~rank~) {
        const c = {};
        rs.forEach((r) => { const f = r.option_ids?.[0]; if (f) c[f] = (c[f] ?? 0) + 1; });
        let bestL = null; let bestN = 0;
        (allOpts ?? []).filter((o) => o.activity_id === a.id).forEach((o) => { if ((c[o.id] ?? 0) > bestN) { bestN = c[o.id]; bestL = o.label; } });
        extra = bestN ? ~Le plus place 1er : ~ + bestL : ~~;
      } else if (a.kind === ~rating~) {
        const vals = rs.map((r) => r.rating).filter((v) => v != null);
        extra = vals.length ? ~Moyenne : ~ + (vals.reduce((s2, v) => s2 + v, 0) / vals.length).toFixed(1) + ~/5~ : ~~;
      } else {
        const c = {};
        rs.forEach((r) => { const w = (r.word || ~~).trim().toLowerCase(); if (w) c[w] = (c[w] ?? 0) + 1; });
        const top = Object.entries(c).sort((x, y) => y[1] - x[1])[0];
        extra = top ? ~Dominant : ~ + top[0] : ~~;
      }
      return { kind: a.kind, question: a.question, n, extra };
    });
    const maxp = Math.max(1, ...(pp.map((x) => x.n)));
    setPstats([pp, maxp]);`;
A2W = dec(A2W);
if (s.indexOf(A2O) === -1) { console.log(`ANCRE A2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A2O) !== s.lastIndexOf(A2O)) { console.log(`ANCRE A2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A2O, A2W);
var A3O = `                <h3 style={{ marginTop: ~8px~ }}>Participation par question</h3>
                {pstats[0].map(([q, n], i) => (
                  <div key={i} className=~row spread~ style={{ alignItems: ~center~, gap: ~10px~, marginBottom: ~6px~ }}>
                    <span style={{ minWidth: ~140px~ }}>{i + 1}. {(q || ~~).slice(0, 22)}</span>
                    <div className=~bar-track~ style={{ flex: 1 }}>
                      <div className=~bar-fill~ style={{ width: Math.round((n / pstats[1]) * 100) + ~%~ }}></div>
                    </div>
                    <b>{n}</b>
                  </div>
                ))}`;
A3O = dec(A3O);
var A3W = `                <h3 style={{ marginTop: ~8px~ }}>Resultats par question</h3>
                {[~quiz~, ~poll~, ~rank~, ~cloud~, ~open~, ~rating~].map((k) => {
                  const qs = pstats[0].filter((x) => x.kind === k);
                  if (!qs.length) return null;
                  const title = k === ~quiz~ ? ~Quiz~ : k === ~poll~ ? ~Sondages~ : k === ~rank~ ? ~Classements~ : k === ~cloud~ ? ~Nuages de mots~ : k === ~open~ ? ~Textes libres~ : ~Jauges 1-5~;
                  return (
                    <div key={k}>
                      <p className=~grp-t~ style={{ marginTop: ~10px~ }}>{title}</p>
                      {qs.map((x, i) => (
                        <div key={i} className=~row spread~ style={{ alignItems: ~center~, gap: ~10px~, marginBottom: ~6px~ }}>
                          <span style={{ minWidth: ~140px~ }}>{i + 1}. {(x.question || ~~).slice(0, 22)}</span>
                          <div className=~bar-track~ style={{ flex: 1 }}>
                            <div className=~bar-fill~ style={{ width: Math.round((x.n / pstats[1]) * 100) + ~%~ }}></div>
                          </div>
                          <b style={{ minWidth: ~40px~, textAlign: ~right~ }}>{x.n}</b>
                          <span className=~muted small~ style={{ minWidth: ~160px~, textAlign: ~right~ }}>{x.extra}</span>
                        </div>
                      ))}
                    </div>
                  );
                })}`;
A3W = dec(A3W);
if (s.indexOf(A3O) === -1) { console.log(`ANCRE A3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A3O) !== s.lastIndexOf(A3O)) { console.log(`ANCRE A3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A3O, A3W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (recap par type de question)`);
