var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var MK = `: ` + Q + Q + `}{it.label}`;
if (s.indexOf(MK) !== -1) { console.log(`DEJA APPLIQUEE (correction podium)`); process.exit(0); }
var O = `i === 2 ? ` + Q + `3e ` + Q + ` : ` + Q + `}{it.label}`;
var W = `i === 2 ? ` + Q + `3e ` + Q + ` : ` + Q + Q + `}{it.label}`;
if (s.indexOf(O) === -1) { console.log(`ANCRE PODIUM INTROUVABLE (rustine 102 pas appliquee ?)`); process.exit(1); }
if (s.indexOf(O) !== s.lastIndexOf(O)) { console.log(`ANCRE NON UNIQUE`); process.exit(1); }
s = s.replace(O, W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (correction guillemet podium)`);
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
                            <span style={{ minWidth: ~160px~, fontWeight: i < 3 ? 800 : 400 }}>{i === 0 ? ~1er ~ : i === 1 ? ~2e ~ : i === 2 ? ~3e ~ : ~ ~}{it.label}</span>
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
