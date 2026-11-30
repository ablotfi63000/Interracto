var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`recapView`) !== -1) { console.log(`DEJA APPLIQUEE (vues visuelles par type)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var A1O = `  const [endRecap, setEndRecap] = useState(false);`;
A1O = dec(A1O);
var A1W = `  const [endRecap, setEndRecap] = useState(false);
  const [recapView, setRecapView] = useState(~general~);
  const [recapData, setRecapData] = useState(null);`;
A1W = dec(A1W);
if (s.indexOf(A1O) === -1) { console.log(`ANCRE A1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A1O) !== s.lastIndexOf(A1O)) { console.log(`ANCRE A1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A1O, A1W);
var A2O = `    const maxp = Math.max(1, ...(pp.map((x) => x.n)));
    setPstats([pp, maxp]);
  }`;
A2O = dec(A2O);
var A2W = `    const maxp = Math.max(1, ...(pp.map((x) => x.n)));
    setPstats([pp, maxp]);
    const rq = (kind) => acts.filter((a) => a.kind === kind).map((a) => {
      const rs = respByAct.get(a.id) ?? [];
      const base = { question: a.question };
      if (kind === ~rating~) {
        const vals = rs.map((r) => r.rating).filter((v) => v != null);
        const hist = [1, 2, 3, 4, 5].map((v) => vals.filter((x) => x === v).length);
        return { ...base, avg: vals.length ? vals.reduce((s2, v) => s2 + v, 0) / vals.length : null, hist };
      }
      if (kind === ~cloud~ || kind === ~open~) {
        const c = {};
        rs.forEach((r) => { const w = (r.word || ~~).trim().toLowerCase(); if (w) c[w] = (c[w] ?? 0) + 1; });
        return { ...base, words: Object.entries(c).sort((x, y) => y[1] - x[1]).slice(0, 25) };
      }
      if (kind === ~rank~) {
        const sums = {}; const nums = {};
        rs.forEach((r) => { (r.option_ids ?? []).forEach((oid, i) => { sums[oid] = (sums[oid] ?? 0) + i + 1; nums[oid] = (nums[oid] ?? 0) + 1; }); });
        return { ...base, items: (allOpts ?? []).filter((o) => o.activity_id === a.id).sort((x, y) => x.position - y.position).map((o) => ({ label: o.label, avg: nums[o.id] ? sums[o.id] / nums[o.id] : null })) };
      }
      const c = {};
      rs.forEach((r) => { if (r.option_id) c[r.option_id] = (c[r.option_id] ?? 0) + 1; (r.option_ids ?? []).forEach((oid) => { c[oid] = (c[oid] ?? 0) + 1; }); });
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
      const options = (allOpts ?? []).filter((o) => o.activity_id === a.id).sort((x, y) => x.position - y.position).map((o) => ({ label: o.label, n: c[o.id] ?? 0, correct: kind === ~quiz~ && (a.multi ? o.is_correct : o.id === a.correct_id) }));
      return { ...base, options, pct: rs.length ? Math.round((ok / rs.length) * 100) : null };
    });
    setRecapData({ quiz: rq(~quiz~), poll: rq(~poll~), rank: rq(~rank~), cloud: rq(~cloud~), open: rq(~open~), rating: rq(~rating~) });
    setRecapView(~general~);
  }`;
A2W = dec(A2W);
if (s.indexOf(A2O) === -1) { console.log(`ANCRE A2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A2O) !== s.lastIndexOf(A2O)) { console.log(`ANCRE A2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A2O, A2W);
var A3O = `                <b>{correct}/{tot}</b>
              </div>
            ))}
          </div>
        )}`;
A3O = dec(A3O);
var A3W = `                <b>{correct}/{tot}</b>
              </div>
            ))}
            <div className=~row gap~ style={{ marginTop: ~14px~, flexWrap: ~wrap~ }}>
              {[~general~, ~quiz~, ~poll~, ~rank~, ~cloud~, ~rating~, ~open~].map((k) => (
                <button key={k} className={~btn slim~ + (recapView === k ? ~ primary~ : ~~)} onClick={() => setRecapView(k)}>
                  {k === ~general~ ? ~Vue generale~ : k === ~quiz~ ? ~Quiz~ : k === ~poll~ ? ~Sondages~ : k === ~rank~ ? ~Classements~ : k === ~cloud~ ? ~Nuees~ : k === ~rating~ ? ~Jauges~ : ~Textes~}
                </button>
              ))}
            </div>
            {recapData && recapView !== ~general~ && (
              <div>
                {(recapData[recapView] ?? []).length === 0 && <p className=~muted~>Aucune question de ce type dans la seance.</p>}
                {(recapData[recapView] ?? []).map((q, qi) => (
                  <div key={qi} className=~card~ style={{ marginTop: ~10px~ }}>
                    <b>{qi + 1}. {q.question}</b>
                    {recapView === ~quiz~ && (
                      <div>
                        <p className=~grp-t~>{q.pct != null ? q.pct + ~% de reussite~ : ~Aucune reponse~}</p>
                        {(q.options ?? []).map((o, oi) => (
                          <div key={oi} className=~row gap~ style={{ alignItems: ~center~, gap: ~8px~, marginBottom: ~6px~ }}>
                            <span style={{ minWidth: ~160px~, color: o.correct ? ~#22c55e~ : ~#f1f5f9~, fontWeight: o.correct ? 800 : 400 }}>{o.correct ? ~V ~ : ~~}{o.label}</span>
                            <div className=~bar-track~ style={{ flex: 1 }}>
                              <div className=~bar-fill~ style={{ width: (o.n / Math.max(1, ...((q.options ?? []).map((x) => x.n)))) * 100 + ~%~, background: o.correct ? ~#22c55e~ : ~#6366f1~ }}></div>
                            </div>
                            <b>{o.n}</b>
                          </div>
                        ))}
                      </div>
                    )}
                    {recapView === ~poll~ && (
                      <div className=~row gap~ style={{ gap: ~10px~, alignItems: ~center~, flexWrap: ~wrap~ }}>
                        <svg width=~130~ height=~130~ viewBox=~0 0 42 42~>
                          {(() => {
                            const tot2 = (q.options ?? []).reduce((s2, o) => s2 + o.n, 0);
                            const cols = [~#6366f1~, ~#f59e0b~, ~#22c55e~, ~#ef4444~, ~#a855f7~, ~#0ea5e9~];
                            let acc = 0;
                            return (q.options ?? []).map((o, oi) => {
                              if (!tot2) return null;
                              const dash = (o.n / tot2) * 100;
                              const el = <circle key={oi} r=~15.9155~ cx=~21~ cy=~21~ fill=~none~ stroke={cols[oi % cols.length]} strokeWidth=~8~ strokeDasharray={dash + ~ ~ + (100 - dash)} strokeDashoffset={25 - acc} />;
                              acc += dash;
                              return el;
                            });
                          })()}
                        </svg>
                        {(q.options ?? []).map((o, oi) => (
                          <span key={oi} style={{ color: [~#6366f1~, ~#f59e0b~, ~#22c55e~, ~#ef4444~, ~#a855f7~, ~#0ea5e9~][oi % 6], fontWeight: 700 }}>{o.label} : {o.n}</span>
                        ))}
                      </div>
                    )}
                    {recapView === ~rank~ && (
                      <svg width=~320~ height=~320~ viewBox=~0 0 320 320~ style={{ maxWidth: ~100%~ }}>
                        {(() => {
                          const items = q.items ?? [];
                          const nb = items.length || 1;
                          const cx = 160, cy = 160, R = 120;
                          const ang = (i) => (2 * Math.PI * i) / nb - Math.PI / 2;
                          const val = (it) => (it.avg == null ? 0 : Math.max(0, Math.min(1, 1 - (it.avg - 1) / Math.max(1, nb - 1))));
                          const grid = [0.25, 0.5, 0.75, 1].map((g, gi) => (
                            <polygon key={gi} points={items.map((_, i) => { const r = R * g; return (cx + r * Math.cos(ang(i))) + ~,~ + (cy + r * Math.sin(ang(i))); }).join(~ ~)} fill=~none~ stroke=~#334155~ strokeWidth=~1~ />
                          ));
                          const axes = items.map((_, i) => (
                            <line key={i} x1={cx} y1={cy} x2={cx + R * Math.cos(ang(i))} y2={cy + R * Math.sin(ang(i))} stroke=~#334155~ strokeWidth=~1~ />
                          ));
                          const poly = items.length ? (
                            <polygon points={items.map((it, i) => { const r = R * (0.15 + 0.85 * val(it)); return (cx + r * Math.cos(ang(i))) + ~,~ + (cy + r * Math.sin(ang(i))); }).join(~ ~)} fill=~rgba(99, 102, 241, 0.35)~ stroke=~#6366f1~ strokeWidth=~2~ />
                          ) : null;
                          const dots = items.map((it, i) => { const r = R * (0.15 + 0.85 * val(it)); return <circle key={i} cx={cx + r * Math.cos(ang(i))} cy={cy + r * Math.sin(ang(i))} r=~4~ fill=~#818cf8~ />; });
                          const labels = items.map((it, i) => (
                            <text key={i} x={cx + (R + 20) * Math.cos(ang(i))} y={cy + (R + 20) * Math.sin(ang(i))} fill=~#f1f5f9~ fontSize=~12~ textAnchor=~middle~>{it.label.slice(0, 14)}{(it.avg != null ? ~ (~ + it.avg.toFixed(1) + ~)~ : ~~)}</text>
                          ));
                          return [grid, axes, poly, dots, labels];
                        })()}
                      </svg>
                    )}
                    {recapView === ~cloud~ && (
                      <div className=~row gap~ style={{ flexWrap: ~wrap~, alignItems: ~center~, justifyContent: ~center~ }}>
                        {(q.words ?? []).map(([w, n], wi) => (
                          <span key={wi} style={{ fontSize: (0.9 + n * 0.35) + ~rem~, fontWeight: 800, color: [~#6366f1~, ~#f59e0b~, ~#22c55e~, ~#ef4444~, ~#a855f7~, ~#0ea5e9~][wi % 6] }}>{w}</span>
                        ))}
                      </div>
                    )}
                    {recapView === ~open~ && (
                      <div className=~row gap~ style={{ flexWrap: ~wrap~, alignItems: ~center~ }}>
                        {(q.words ?? []).map(([w, n], wi) => (
                          <span key={wi} className=~grp grp-a~ style={{ fontSize: (0.9 + n * 0.12) + ~rem~ }}>{w} <b>{n}</b></span>
                        ))}
                      </div>
                    )}
                    {recapView === ~rating~ && (
                      <div>
                        <p className=~grp-t~>{q.avg != null ? ~Moyenne : ~ + q.avg.toFixed(1) + ~/5~ : ~Aucune reponse~}</p>
                        <div className=~row gap~ style={{ alignItems: ~flex-end~, gap: ~10px~ }}>
                          {(q.hist ?? []).map((n, i) => (
                            <div key={i} style={{ textAlign: ~center~ }}>
                              <div style={{ width: ~34px~, background: ~#6366f1~, height: Math.max(2, (n / Math.max(1, ...((q.hist ?? [1])))) * 70) + ~px~, borderRadius: ~6px~ }}></div>
                              <b className=~small~>{i + 1}</b>
                              <span className=~muted small~ style={{ display: ~block~ }}>{n}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}`;
A3W = dec(A3W);
if (s.indexOf(A3O) === -1) { console.log(`ANCRE A3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A3O) !== s.lastIndexOf(A3O)) { console.log(`ANCRE A3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A3O, A3W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (vues visuelles par type de question)`);
