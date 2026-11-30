var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
if (s.indexOf(`0 0 76 76`) !== -1) { console.log(`DEJA APPLIQUEE (marges donut)`); process.exit(0); }
var D1O = `                        <svg width=~480~ height=~480~ viewBox=~0 0 70 70~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
D1O = dec(D1O);
var D1W = `                        <svg width=~500~ height=~500~ viewBox=~0 0 76 76~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
D1W = dec(D1W);
var D2O = `cx=~35~ cy=~35~ fill=~none~`;
D2O = dec(D2O);
var D2W = `cx=~38~ cy=~38~ fill=~none~`;
D2W = dec(D2W);
var D3O = `                          const nx = 35 + (big ? 11.5 : 25) * Math.sin(mid);
                          const ny = 35 - (big ? 11.5 : 25) * Math.cos(mid);
                          return (
                            <g key={oi}>
                              <text x={35 + 25 * Math.sin(mid)} y={35 - 25 * Math.cos(mid)} fill={cols2[oi % cols2.length]} fontSize=~3.1~ fontWeight=~700~ textAnchor=~middle~>{(o.label || ~~).slice(0, 8)}{big ? ~~ : ~ ~ + o.n}</text>
                              {big ? (
                                <text x={nx} y={ny} fill=~#ffffff~ fontSize=~4.2~ fontWeight=~800~ textAnchor=~middle~>{o.n}</text>
                              ) : null}
                            </g>
                          );`;
D3O = dec(D3O);
var D3W = `                          const nx = 38 + (big ? 16 : 26) * Math.sin(mid);
                          const ny = 38 - (big ? 16 : 26) * Math.cos(mid);
                          return (
                            <g key={oi}>
                              <text x={38 + 26 * Math.sin(mid)} y={38 - 26 * Math.cos(mid)} fill={cols2[oi % cols2.length]} fontSize=~3.3~ fontWeight=~700~ textAnchor=~middle~ dominantBaseline=~middle~>{(o.label || ~~).slice(0, 6)}{big ? ~~ : ~ ~ + o.n}</text>
                              {big ? (
                                <text x={nx} y={ny} fill=~#ffffff~ fontSize=~3.6~ fontWeight=~800~ textAnchor=~middle~ dominantBaseline=~middle~>{o.n}</text>
                              ) : null}
                            </g>
                          );`;
D3W = dec(D3W);
if (s.indexOf(D1O) === -1) { console.log(`ANCRE D1 INTROUVABLE`); process.exit(1); }
if (s.indexOf(D2O) === -1) { console.log(`ANCRE D2 INTROUVABLE`); process.exit(1); }
if (s.indexOf(D3O) === -1) { console.log(`ANCRE D3 INTROUVABLE`); process.exit(1); }
if (s.indexOf(D2O) !== s.lastIndexOf(D2O)) { console.log(`ANCRE D2 NON UNIQUE`); process.exit(1); }
s = s.replace(D1O, D1W);
s = s.replace(D2O, D2W);
s = s.replace(D3O, D3W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (comptes centres dans l anneau, noms degages du donut)`);
