var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`viewBox=` + Q + `0 0 460 460`) !== -1) { console.log(`DEJA APPLIQUEE (retouches graphiques)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var S1O = `                      <svg width=~640~ height=~640~ viewBox=~0 0 320 320~ style={{ maxWidth: ~100%~, display: ~block~, margin: ~0 auto~ }}>`;
S1O = dec(S1O);
var S1W = `                      <svg width=~720~ height=~720~ viewBox=~0 0 460 460~ style={{ maxWidth: ~100%~, display: ~block~, margin: ~0 auto~ }}>`;
S1W = dec(S1W);
if (s.indexOf(S1O) === -1) { console.log(`ANCRE S1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(S1O) !== s.lastIndexOf(S1O)) { console.log(`ANCRE S1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(S1O, S1W);
var S2O = `                          const cx = 160, cy = 160, R = 120;`;
S2O = dec(S2O);
var S2W = `                          const cx = 230, cy = 230, R = 130;`;
S2W = dec(S2W);
if (s.indexOf(S2O) === -1) { console.log(`ANCRE S2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(S2O) !== s.lastIndexOf(S2O)) { console.log(`ANCRE S2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(S2O, S2W);
var S3O = `                            <text key={i} x={cx + (R + 20) * Math.cos(ang(i))} y={cy + (R + 20) * Math.sin(ang(i))} fill=~#f1f5f9~ fontSize=~12~ textAnchor=~middle~>{it.label.slice(0, 14)}{(it.avg != null ? ~ (~ + it.avg.toFixed(1) + ~)~ : ~~)}</text>`;
S3O = dec(S3O);
var S3W = `                            <text key={i} x={cx + (R + 28) * Math.cos(ang(i))} y={cy + (R + 28) * Math.sin(ang(i))} fill=~#f1f5f9~ fontSize=~12~ textAnchor=~middle~>{it.label.slice(0, 16)}{(it.avg != null ? ~ (~ + it.avg.toFixed(1) + ~)~ : ~~)}</text>`;
S3W = dec(S3W);
if (s.indexOf(S3O) === -1) { console.log(`ANCRE S3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(S3O) !== s.lastIndexOf(S3O)) { console.log(`ANCRE S3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(S3O, S3W);
var S4O = `                    {recapView === ~poll~ && (
                      <div className=~row gap~ style={{ gap: ~10px~, alignItems: ~center~, flexWrap: ~wrap~, justifyContent: ~center~ }}>
                        <svg width=~340~ height=~340~ viewBox=~0 0 42 42~>`;
S4O = dec(S4O);
var S4W = `                    {recapView === ~poll~ && (
                      <div style={{ textAlign: ~center~ }}>
                        <svg width=~420~ height=~420~ viewBox=~0 0 42 42~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
S4W = dec(S4W);
if (s.indexOf(S4O) === -1) { console.log(`ANCRE S4OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(S4O) !== s.lastIndexOf(S4O)) { console.log(`ANCRE S4OLD NON UNIQUE`); process.exit(1); }
s = s.replace(S4O, S4W);
var S5O = `                        ))}
                      </div>
                    )}
                    {recapView === ~rank~ && (`;
S5O = dec(S5O);
var S5W = `                        ))}
                        <div className=~row gap~ style={{ gap: ~10px~, alignItems: ~center~, flexWrap: ~wrap~, justifyContent: ~center~, marginTop: ~8px~ }}>
                        {(q.options ?? []).map((o, oi) => (
                          <span key={oi} style={{ color: [~#6366f1~, ~#f59e0b~, ~#22c55e~, ~#ef4444~, ~#a855f7~, ~#0ea5e9~][oi % 6], fontWeight: 700 }}>{o.label} : {o.n}</span>
                        ))}
                        </div>
                      </div>
                    )}
                    {recapView === ~rank~ && (`;
S5W = dec(S5W);
if (s.indexOf(S5O) === -1) { console.log(`ANCRE S5OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(S5O) !== s.lastIndexOf(S5O)) { console.log(`ANCRE S5OLD NON UNIQUE`); process.exit(1); }
s = s.replace(S5O, S5W);
var S6O = `                      <div style={{ marginTop: ~10px~, maxWidth: ~640px~, margin: ~0 auto~ }}>`;
S6O = dec(S6O);
var S6W = `                      <div style={{ marginTop: ~10px~, maxWidth: ~760px~, margin: ~0 auto~, fontSize: ~17px~ }}>`;
S6W = dec(S6W);
if (s.indexOf(S6O) === -1) { console.log(`ANCRE S6OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(S6O) !== s.lastIndexOf(S6O)) { console.log(`ANCRE S6OLD NON UNIQUE`); process.exit(1); }
s = s.replace(S6O, S6W);
var S7O = `                            <span style={{ minWidth: ~160px~, fontWeight: i < 3 ? 800 : 400 }}>{i === 0 ? ~1er ~ : i === 1 ? ~2e ~ : i === 2 ? ~3e ~ : ~~}{it.label}</span>
                            <div className=~bar-track~ style={{ flex: 1 }}>`;
S7O = dec(S7O);
var S7W = `                            <span style={{ minWidth: ~220px~, fontWeight: i < 3 ? 800 : 400 }}>{i === 0 ? ~1er ~ : i === 1 ? ~2e ~ : i === 2 ? ~3e ~ : ~~}{it.label}</span>
                            <div className=~bar-track~ style={{ flex: 1, height: ~18px~ }}>`;
S7W = dec(S7W);
if (s.indexOf(S7O) === -1) { console.log(`ANCRE S7OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(S7O) !== s.lastIndexOf(S7O)) { console.log(`ANCRE S7OLD NON UNIQUE`); process.exit(1); }
s = s.replace(S7O, S7W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (araignee marges, donut centre empile, podium agrandi)`);
var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var MK = `Podium (position moyenne)`;
if (s.indexOf(MK) !== -1) { console.log(`DEJA APPLIQUEE (podium classement)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var CO = `                      </svg>
                    )}
                    {recapView === ~cloud~ && (`;
CO = dec(CO);
var CW = `                      </svg>
                    )}
                    {recapView === ~rank~ && (
                      <div style={{ marginTop: ~10px~, maxWidth: ~640px~, margin: ~0 auto~ }}>
                        <p className=~grp-t~>Podium (position moyenne)</p>
                        {[...(q.items ?? [])].filter((it) => it.avg != null).sort((a, b) => a.avg - b.avg).map((it, i) => (
                          <div key={i} className=~row gap~ style={{ alignItems: ~center~, gap: ~8px~, marginBottom: ~6px~ }}>
                            <span style={{ minWidth: ~160px~, fontWeight: i < 3 ? 800 : 400 }}>{i === 0 ? ~1er ~ : i === 1 ? ~2e ~ : i === 2 ? ~3e ~ : ~~}{it.label}</span>
                            <div className=~bar-track~ style={{ flex: 1 }}>
                              <div className=~bar-fill~ style={{ width: Math.max(4, ((q.items.length - it.avg) / Math.max(1, q.items.length - 1)) * 100) + ~%~, background: [~#f59e0b~, ~#94a3b8~, ~#b45309~, ~#6366f1~][Math.min(i, 3)] }}></div>
                            </div>
                            <b>{it.avg.toFixed(1)}</b>
                          </div>
                        ))}
                      </div>
                    )}
                    {recapView === ~cloud~ && (`;
CW = dec(CW);
if (s.indexOf(CO) === -1) { console.log(`ANCRE PODIUM INTROUVABLE (rustine 97 requise)`); process.exit(1); }
s = s.replace(CO, CW);
fs.writeFileSync(p, s);
console.log(`PATCH OK (podium sous l araignee)`);
