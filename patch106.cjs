var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`viewBox=` + Q + `0 0 64 64`) !== -1) { console.log(`DEJA APPLIQUEE (donut etiquettes sur le camembert)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var P1O = `                        <svg width=~420~ height=~420~ viewBox=~0 0 42 42~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
P1O = dec(P1O);
var P1W = `                        <svg width=~480~ height=~480~ viewBox=~0 0 64 64~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
P1W = dec(P1W);
if (s.indexOf(P1O) === -1) { console.log(`ANCRE P1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(P1O) !== s.lastIndexOf(P1O)) { console.log(`ANCRE P1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(P1O, P1W);
var P2O = `                              const el = <circle key={oi} r=~15.9155~ cx=~21~ cy=~21~ fill=~none~ stroke={cols[oi % cols.length]} strokeWidth=~8~ strokeDasharray={dash + ~ ~ + (100 - dash)} strokeDashoffset={25 - acc} />;`;
P2O = dec(P2O);
var P2W = `                              const el = <circle key={oi} r=~15.9155~ cx=~32~ cy=~32~ fill=~none~ stroke={cols[oi % cols.length]} strokeWidth=~8~ strokeDasharray={dash + ~ ~ + (100 - dash)} strokeDashoffset={25 - acc} />;`;
P2W = dec(P2W);
if (s.indexOf(P2O) === -1) { console.log(`ANCRE P2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(P2O) !== s.lastIndexOf(P2O)) { console.log(`ANCRE P2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(P2O, P2W);
var P3O = `                        {(q.options ?? []).map((o, oi) => (
                          <span key={oi} style={{ color: [~#6366f1~, ~#f59e0b~, ~#22c55e~, ~#ef4444~, ~#a855f7~, ~#0ea5e9~][oi % 6], fontWeight: 700 }}>{o.label} : {o.n}</span>
                        ))}
                        <div className=~row gap~ style={{ gap: ~10px~, alignItems: ~center~, flexWrap: ~wrap~, justifyContent: ~center~, marginTop: ~8px~ }}>
                        {(q.options ?? []).map((o, oi) => (
                          <span key={oi} style={{ color: [~#6366f1~, ~#f59e0b~, ~#22c55e~, ~#ef4444~, ~#a855f7~, ~#0ea5e9~][oi % 6], fontWeight: 700 }}>{o.label} : {o.n}</span>
                        ))}
                        </div>`;
P3O = dec(P3O);
var P3W = `                        {(q.options ?? []).map((o, oi) => {
                          const tot2 = (q.options ?? []).reduce((s2, x2) => s2 + x2.n, 0);
                          if (!tot2) return null;
                          const cols2 = [~#6366f1~, ~#f59e0b~, ~#22c55e~, ~#ef4444~, ~#a855f7~, ~#0ea5e9~];
                          const parts = (q.options ?? []).map((x2) => (x2.n / tot2) * 100);
                          let acc2 = 0;
                          for (let j2 = 0; j2 < oi; j2++) acc2 += parts[j2];
                          const mid = (acc2 + parts[oi] / 2) * 3.6 * (Math.PI / 180);
                          const lx = 32 + 22 * Math.sin(mid);
                          const ly = 32 - 22 * Math.cos(mid);
                          return (
                            <text key={oi} x={lx} y={ly} fill={cols2[oi % cols2.length]} fontSize=~3~ fontWeight=~700~ textAnchor=~middle~>{(o.label || ~~).slice(0, 10)} {o.n}</text>
                          );
                        })}`;
P3W = dec(P3W);
if (s.indexOf(P3O) === -1) { console.log(`ANCRE P3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(P3O) !== s.lastIndexOf(P3O)) { console.log(`ANCRE P3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(P3O, P3W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (donut : etiquettes sur le camembert, plus de doublon)`);
