var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`viewBox=` + Q + `0 0 70 70`) !== -1) { console.log(`DEJA APPLIQUEE (comptes dans les parts + couleurs classement)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var D1O = `                        <svg width=~480~ height=~480~ viewBox=~0 0 64 64~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
D1O = dec(D1O);
var D1W = `                        <svg width=~480~ height=~480~ viewBox=~0 0 70 70~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
D1W = dec(D1W);
if (s.indexOf(D1O) === -1) { console.log(`ANCRE D1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(D1O) !== s.lastIndexOf(D1O)) { console.log(`ANCRE D1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(D1O, D1W);
var D2O = `                              const el = <circle key={oi} r=~15.9155~ cx=~32~ cy=~32~ fill=~none~ stroke={cols[oi % cols.length]} strokeWidth=~8~ strokeDasharray={dash + ~ ~ + (100 - dash)} strokeDashoffset={25 - acc} />;`;
D2O = dec(D2O);
var D2W = `                              const el = <circle key={oi} r=~15.9155~ cx=~35~ cy=~35~ fill=~none~ stroke={cols[oi % cols.length]} strokeWidth=~8~ strokeDasharray={dash + ~ ~ + (100 - dash)} strokeDashoffset={25 - acc} />;`;
D2W = dec(D2W);
if (s.indexOf(D2O) === -1) { console.log(`ANCRE D2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(D2O) !== s.lastIndexOf(D2O)) { console.log(`ANCRE D2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(D2O, D2W);
var D3O = `                        {(q.options ?? []).map((o, oi) => {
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
D3O = dec(D3O);
var D3W = `                        {(q.options ?? []).map((o, oi) => {
                          const tot2 = (q.options ?? []).reduce((s2, x2) => s2 + x2.n, 0);
                          if (!tot2) return null;
                          const cols2 = [~#6366f1~, ~#f59e0b~, ~#22c55e~, ~#ef4444~, ~#a855f7~, ~#0ea5e9~];
                          const parts = (q.options ?? []).map((x2) => (x2.n / tot2) * 100);
                          let acc2 = 0;
                          for (let j2 = 0; j2 < oi; j2++) acc2 += parts[j2];
                          const mid = (acc2 + parts[oi] / 2) * 3.6 * (Math.PI / 180);
                          const big = parts[oi] >= 12;
                          const nx = 35 + (big ? 11.5 : 25) * Math.sin(mid);
                          const ny = 35 - (big ? 11.5 : 25) * Math.cos(mid);
                          return (
                            <g key={oi}>
                              <text x={35 + 25 * Math.sin(mid)} y={35 - 25 * Math.cos(mid)} fill={cols2[oi % cols2.length]} fontSize=~3.1~ fontWeight=~700~ textAnchor=~middle~>{(o.label || ~~).slice(0, 8)}{big ? ~~ : ~ ~ + o.n}</text>
                              {big ? (
                                <text x={nx} y={ny} fill=~#ffffff~ fontSize=~4.2~ fontWeight=~800~ textAnchor=~middle~>{o.n}</text>
                              ) : null}
                            </g>
                          );
                        })}`;
D3W = dec(D3W);
if (s.indexOf(D3O) === -1) { console.log(`ANCRE D3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(D3O) !== s.lastIndexOf(D3O)) { console.log(`ANCRE D3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(D3O, D3W);
var D4O = `                          const items = q.items ?? [];`;
D4O = dec(D4O);
var D4W = `                          const items = q.items ?? [];
                          const sortedItems = items.filter((x2) => x2.avg != null).sort((a, b) => a.avg - b.avg);
                          const rankOf = new Map(sortedItems.map((x2, si) => [x2.label, si]));
                          const MEDC = [~#f59e0b~, ~#94a3b8~, ~#b45309~, ~#6366f1~];
                          const colOf = (lb) => MEDC[Math.min(rankOf.get(lb) ?? 3, 3)];`;
D4W = dec(D4W);
if (s.indexOf(D4O) === -1) { console.log(`ANCRE D4OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(D4O) !== s.lastIndexOf(D4O)) { console.log(`ANCRE D4OLD NON UNIQUE`); process.exit(1); }
s = s.replace(D4O, D4W);
var D5O = `                            <text key={i} x={cx + (R + 28) * Math.cos(ang(i))} y={cy + (R + 28) * Math.sin(ang(i))} fill=~#f1f5f9~ fontSize=~12~ textAnchor=~middle~>{it.label.slice(0, 16)}{(it.avg != null ? ~ (~ + it.avg.toFixed(1) + ~)~ : ~~)}</text>`;
D5O = dec(D5O);
var D5W = `                            <text key={i} x={cx + (R + 28) * Math.cos(ang(i))} y={cy + (R + 28) * Math.sin(ang(i))} fill={colOf(it.label)} fontSize=~12~ fontWeight=~700~ textAnchor=~middle~>{it.label.slice(0, 16)}{(it.avg != null ? ~ (~ + it.avg.toFixed(1) + ~)~ : ~~)}</text>`;
D5W = dec(D5W);
if (s.indexOf(D5O) === -1) { console.log(`ANCRE D5OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(D5O) !== s.lastIndexOf(D5O)) { console.log(`ANCRE D5OLD NON UNIQUE`); process.exit(1); }
s = s.replace(D5O, D5W);
var D6O = `                          const dots = items.map((it, i) => { const r = R * (0.15 + 0.85 * val(it)); return <circle key={i} cx={cx + r * Math.cos(ang(i))} cy={cy + r * Math.sin(ang(i))} r=~4~ fill=~#818cf8~ />; });`;
D6O = dec(D6O);
var D6W = `                          const dots = items.map((it, i) => { const r = R * (0.15 + 0.85 * val(it)); return <circle key={i} cx={cx + r * Math.cos(ang(i))} cy={cy + r * Math.sin(ang(i))} r=~4~ fill={colOf(it.label)} />; });`;
D6W = dec(D6W);
if (s.indexOf(D6O) === -1) { console.log(`ANCRE D6OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(D6O) !== s.lastIndexOf(D6O)) { console.log(`ANCRE D6OLD NON UNIQUE`); process.exit(1); }
s = s.replace(D6O, D6W);
var D7O = `                            <span style={{ minWidth: ~220px~, fontWeight: i < 3 ? 800 : 400 }}>{i === 0 ? ~1er ~ : i === 1 ? ~2e ~ : i === 2 ? ~3e ~ : ~~}{it.label}</span>`;
D7O = dec(D7O);
var D7W = `                            <span style={{ minWidth: ~220px~, fontWeight: i < 3 ? 800 : 400, color: [~#f59e0b~, ~#94a3b8~, ~#b45309~, ~#6366f1~][Math.min(i, 3)] }}>{i === 0 ? ~1er ~ : i === 1 ? ~2e ~ : i === 2 ? ~3e ~ : ~~}{it.label}</span>`;
D7W = dec(D7W);
if (s.indexOf(D7O) === -1) { console.log(`ANCRE D7OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(D7O) !== s.lastIndexOf(D7O)) { console.log(`ANCRE D7OLD NON UNIQUE`); process.exit(1); }
s = s.replace(D7O, D7W);
var D8O = `                            <b>{it.avg.toFixed(1)}</b>`;
D8O = dec(D8O);
var D8W = `                            <b style={{ color: [~#f59e0b~, ~#94a3b8~, ~#b45309~, ~#6366f1~][Math.min(i, 3)] }}>{it.avg.toFixed(1)}</b>`;
D8W = dec(D8W);
if (s.indexOf(D8O) === -1) { console.log(`ANCRE D8OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(D8O) !== s.lastIndexOf(D8O)) { console.log(`ANCRE D8OLD NON UNIQUE`); process.exit(1); }
s = s.replace(D8O, D8W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (comptes dans les parts, couleurs araignee-podium alignees)`);
