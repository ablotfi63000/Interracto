var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`reussite moyenne`) !== -1) { console.log(`DEJA APPLIQUEE (capsules par type + detail plein ecran)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var B0O = `                <h3 style={{ marginTop: ~8px~ }}>Resultats par question</h3>`;
B0O = dec(B0O);
var B0W = `                <h3 style={{ marginTop: ~8px~ }}>Resultats par type de question</h3>`;
B0W = dec(B0W);
if (s.indexOf(B0O) === -1) { console.log(`ANCRE B0OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(B0O) !== s.lastIndexOf(B0O)) { console.log(`ANCRE B0OLD NON UNIQUE`); process.exit(1); }
s = s.replace(B0O, B0W);
var B1O = `          <div className=~recap~>
            <h3>Scores finaux par participant (quiz)</h3>`;
B1O = dec(B1O);
var B1W = `          <div className=~recap~>
            {recapView === ~general~ && (
            <>
            <h3>Scores finaux par participant (quiz)</h3>`;
B1W = dec(B1W);
if (s.indexOf(B1O) === -1) { console.log(`ANCRE B1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(B1O) !== s.lastIndexOf(B1O)) { console.log(`ANCRE B1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(B1O, B1W);
var B2O = `                <b>{correct}/{tot}</b>
              </div>
            ))}
            <div className=~row gap~ style={{ marginTop: ~14px~, flexWrap: ~wrap~ }}>`;
B2O = dec(B2O);
var B2W = `                <b>{correct}/{tot}</b>
              </div>
            ))}
            </>
            )}
            <div className=~row gap~ style={{ marginTop: ~14px~, flexWrap: ~wrap~ }}>`;
B2W = dec(B2W);
if (s.indexOf(B2O) === -1) { console.log(`ANCRE B2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(B2O) !== s.lastIndexOf(B2O)) { console.log(`ANCRE B2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(B2O, B2W);
var B3O = `                <div style={{ display: ~grid~, gridTemplateColumns: ~repeat(auto-fill, minmax(240px, 1fr))~, gap: ~10px~, marginTop: ~10px~ }}>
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
B3O = dec(B3O);
var B3W = `                <div style={{ display: ~grid~, gridTemplateColumns: ~repeat(auto-fill, minmax(230px, 1fr))~, gap: ~10px~, marginTop: ~10px~ }}>
                  {[~quiz~, ~poll~, ~rank~, ~cloud~, ~open~, ~rating~].map((k) => {
                    const qs = recapData?.[k] ?? [];
                    if (!qs.length) return null;
                    const cols = { quiz: ~#f59e0b~, poll: ~#22c55e~, rank: ~#a855f7~, cloud: ~#0ea5e9~, rating: ~#ef4444~, open: ~#6366f1~ };
                    const labs = { quiz: ~Quiz~, poll: ~Sondages~, rank: ~Classements~, cloud: ~Nuees de mots~, rating: ~Jauges 1-5~, open: ~Textes libres~ };
                    let stat = qs.length + ~ question~ + (qs.length > 1 ? ~s~ : ~~);
                    if (k === ~quiz~) {
                      const wa = qs.filter((q) => q.pct != null);
                      if (wa.length) stat += ~ - ~ + Math.round(wa.reduce((s2, q) => s2 + q.pct, 0) / wa.length) + ~% de reussite moyenne~;
                    } else if (k === ~rating~) {
                      const av = qs.filter((q) => q.avg != null);
                      if (av.length) stat += ~ - moyenne ~ + (av.reduce((s2, q) => s2 + q.avg, 0) / av.length).toFixed(1) + ~/5~;
                    } else if (k === ~cloud~ || k === ~open~) {
                      const nw = qs.reduce((s2, q) => s2 + ((q.words ?? []).reduce((s3, w) => s3 + w[1], 0)), 0);
                      stat += ~ - ~ + nw + ~ mot~ + (nw > 1 ? ~s~ : ~~);
                    } else {
                      const nr = qs.reduce((s2, q) => s2 + (q.options ?? []).reduce((s3, o) => s3 + o.n, 0), 0);
                      stat += ~ - ~ + nr + ~ reponse~ + (nr > 1 ? ~s~ : ~~);
                    }
                    return (
                      <div key={k} className=~card~ style={{ padding: ~14px~, cursor: ~pointer~, borderColor: cols[k], gap: ~6px~ }} onClick={() => { setRecapView(k); setRecapFocus(null); }}>
                        <p className=~grp-t~ style={{ color: cols[k], margin: 0 }}>{labs[k]}</p>
                        <b style={{ display: ~block~ }}>{stat}</b>
                      </div>
                    );
                  })}
                </div>`;
B3W = dec(B3W);
if (s.indexOf(B3O) === -1) { console.log(`ANCRE B3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(B3O) !== s.lastIndexOf(B3O)) { console.log(`ANCRE B3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(B3O, B3W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (capsules par type + detail plein ecran)`);
