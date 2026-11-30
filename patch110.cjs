var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
if (s.indexOf(`0 0 84 84`) !== -1) { console.log(`DEJA APPLIQUEE (noms complets donut)`); process.exit(0); }
var D1O = `<svg width=~500~ height=~500~ viewBox=~0 0 76 76~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
D1O = dec(D1O);
var D1W = `<svg width=~540~ height=~540~ viewBox=~0 0 84 84~ style={{ maxWidth: ~100%~, display: ~inline-block~ }}>`;
D1W = dec(D1W);
var D2O = `cx=~38~ cy=~38~ fill=~none~`;
D2O = dec(D2O);
var D2W = `cx=~42~ cy=~42~ fill=~none~`;
D2W = dec(D2W);
var D3O = `                          const nx = 38 + (big ? 16 : 26) * Math.sin(mid);
                          const ny = 38 - (big ? 16 : 26) * Math.cos(mid);`;
D3O = dec(D3O);
var D3W = `                          const nx = 42 + (big ? 17 : 27) * Math.sin(mid);
                          const ny = 42 - (big ? 17 : 27) * Math.cos(mid);`;
D3W = dec(D3W);
var D4O = `                              <text x={38 + 26 * Math.sin(mid)} y={38 - 26 * Math.cos(mid)} fill={cols2[oi % cols2.length]} fontSize=~3.3~ fontWeight=~700~ textAnchor=~middle~ dominantBaseline=~middle~>{(o.label || ~~).slice(0, 6)}{big ? ~~ : ~ ~ + o.n}</text>`;
D4O = dec(D4O);
var D4W = `                              <text x={42 + 27 * Math.sin(mid)} y={42 - 27 * Math.cos(mid)} fill={cols2[oi % cols2.length]} fontSize=~3.3~ fontWeight=~700~ textAnchor=~middle~ dominantBaseline=~middle~>{(o.label || ~~).slice(0, 14)}{big ? ~~ : ~ ~ + o.n}</text>`;
D4W = dec(D4W);
if (s.indexOf(D1O) === -1) { console.log(`ANCRE D1 INTROUVABLE (109 requise)`); process.exit(1); }
if (s.indexOf(D2O) === -1) { console.log(`ANCRE D2 INTROUVABLE (109 requise)`); process.exit(1); }
if (s.indexOf(D3O) === -1) { console.log(`ANCRE D3 INTROUVABLE (109 requise)`); process.exit(1); }
if (s.indexOf(D4O) === -1) { console.log(`ANCRE D4 INTROUVABLE (109 requise)`); process.exit(1); }
s = s.replace(D1O, D1W);
s = s.replace(D2O, D2W);
s = s.replace(D3O, D3W);
s = s.replace(D4O, D4W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (noms donut complets jusqu a 14 caracteres)`);
