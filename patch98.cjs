var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`recapFocus`) !== -1) { console.log(`DEJA APPLIQUEE (sommaire cartes + detail au clic)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var A1O = `  const [recapData, setRecapData] = useState(null);`;
A1O = dec(A1O);
var A1W = `  const [recapData, setRecapData] = useState(null);
  const [recapFocus, setRecapFocus] = useState(null);`;
A1W = dec(A1W);
if (s.indexOf(A1O) === -1) { console.log(`ANCRE A1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A1O) !== s.lastIndexOf(A1O)) { console.log(`ANCRE A1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A1O, A1W);
var A2O = `    setRecapView(~general~);
  }`;
A2O = dec(A2O);
var A2W = `    setRecapView(~general~);
    setRecapFocus(null);
  }`;
A2W = dec(A2W);
if (s.indexOf(A2O) === -1) { console.log(`ANCRE A2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A2O) !== s.lastIndexOf(A2O)) { console.log(`ANCRE A2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A2O, A2W);
var A3O = `                {[~quiz~, ~poll~, ~rank~, ~cloud~, ~open~, ~rating~].map((k) => {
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
A3O = dec(A3O);
var A3W = `                <div style={{ display: ~grid~, gridTemplateColumns: ~repeat(auto-fill, minmax(240px, 1fr))~, gap: ~10px~, marginTop: ~10px~ }}>
                  {pstats[0].map((x, i) => {
                    const cols = { quiz: ~#f59e0b~, poll: ~#22c55e~, rank: ~#a855f7~, cloud: ~#0ea5e9~, rating: ~#ef4444~, open: ~#6366f1~ };
                    const labs = { quiz: ~Quiz~, poll: ~Sondage~, rank: ~Classement~, cloud: ~Nuage~, rating: ~Jauge~, open: ~Texte libre~ };
                    return (
                      <div key={i} className=~card~ style={{ padding: ~10px~, cursor: ~pointer~, borderColor: cols[x.kind], gap: ~6px~ }} onClick={() => { const idx = (recapData?.[x.kind] ?? []).findIndex((y) => y.question === x.question); setRecapFocus(idx >= 0 ? idx : null); setRecapView(x.kind); }}>
                        <p className=~grp-t~ style={{ color: cols[x.kind], margin: 0 }}>{labs[x.kind]}</p>
                        <b style={{ display: ~block~, minHeight: ~38px~ }}>{(x.question || ~~).slice(0, 60)}</b>
                        <div className=~bar-track~ style={{ marginTop: ~4px~ }}>
                          <div className=~bar-fill~ style={{ width: Math.round((x.n / pstats[1]) * 100) + ~%~, background: cols[x.kind] }}></div>
                        </div>
                        <div className=~row spread~ style={{ alignItems: ~center~ }}>
                          <span className=~muted small~>{x.n} reponse{x.n > 1 ? ~s~ : ~~}</span>
                          <span className=~small~ style={{ color: cols[x.kind], fontWeight: 700 }}>{x.extra}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>`;
A3W = dec(A3W);
if (s.indexOf(A3O) === -1) { console.log(`ANCRE A3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A3O) !== s.lastIndexOf(A3O)) { console.log(`ANCRE A3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A3O, A3W);
var A4O = `                <button key={k} className={~btn slim~ + (recapView === k ? ~ primary~ : ~~)} onClick={() => setRecapView(k)}>`;
A4O = dec(A4O);
var A4W = `                <button key={k} className={~btn slim~ + (recapView === k ? ~ primary~ : ~~)} onClick={() => { setRecapView(k); setRecapFocus(null); }}>`;
A4W = dec(A4W);
if (s.indexOf(A4O) === -1) { console.log(`ANCRE A4OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A4O) !== s.lastIndexOf(A4O)) { console.log(`ANCRE A4OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A4O, A4W);
var A5O = `                {(recapData[recapView] ?? []).length === 0 && <p className=~muted~>Aucune question de ce type dans la seance.</p>}
                {(recapData[recapView] ?? []).map((q, qi) => (`;
A5O = dec(A5O);
var A5W = `                {(recapData[recapView] ?? []).length === 0 && <p className=~muted~>Aucune question de ce type dans la seance.</p>}
                {recapFocus != null && (
                  <div className=~row gap~ style={{ marginTop: ~8px~ }}>
                    <button className=~btn slim~ onClick={() => { setRecapView(~general~); setRecapFocus(null); }}>Retour au sommaire</button>
                  </div>
                )}
                {(recapFocus != null ? [(recapData[recapView] ?? [])[recapFocus]] : (recapData[recapView] ?? [])).filter(Boolean).map((q, qi) => (`;
A5W = dec(A5W);
if (s.indexOf(A5O) === -1) { console.log(`ANCRE A5OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A5O) !== s.lastIndexOf(A5O)) { console.log(`ANCRE A5OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A5O, A5W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (sommaire cartes + detail au clic)`);
