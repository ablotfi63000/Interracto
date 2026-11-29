var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`pcol`) !== -1) { console.log(`DEJA APPLIQUEE (couleurs par eleve)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var AH = `  async function showStats() {`;
var iH = s.indexOf(AH);
if (iH === -1) { console.log(`ANCRE SHOWSTATS INTROUVABLE`); process.exit(1); }
var HELPER = `  const pcol = (nm) => WCOL[(nm || ~~).split(~~).reduce((s2, ch) => s2 + ch.charCodeAt(0), 0) % WCOL.length];`;
HELPER = dec(HELPER);
var O1 = `                <span style={{ minWidth: ~140px~ }}>{i + 1}. {name}</span>
                <div className=~bar-track~ style={{ flex: 1 }}>
                  <div className=~bar-fill~ style={{ width: Math.round((correct / Math.max(1, tot)) * 100) + ~%~ }}></div>
                </div>`;
O1 = dec(O1);
var W1 = `                <span style={{ minWidth: ~140px~, color: pcol(name), fontWeight: 700 }}>{i + 1}. {name}</span>
                <div className=~bar-track~ style={{ flex: 1 }}>
                  <div className=~bar-fill~ style={{ width: Math.round((correct / Math.max(1, tot)) * 100) + ~%~, background: pcol(name) }}></div>
                </div>`;
W1 = dec(W1);
if (s.indexOf(O1) === -1) { console.log(`ANCRE RECAP INTROUVABLE`); process.exit(1); }
s = s.replace(O1, W1);
var O2 = `                <span>{i + 1}. {name}</span>`;
O2 = dec(O2);
var W2 = `                <span style={{ color: pcol(name), fontWeight: 700 }}>{i + 1}. {name}</span>`;
W2 = dec(W2);
var nb = s.split(O2).length - 1;
if (nb < 1) { console.log(`ANCRE SPAN INTROUVABLE`); process.exit(1); }
s = s.split(O2).join(W2);
s = s.slice(0, iH) + HELPER + String.fromCharCode(10) + s.slice(iH);
fs.writeFileSync(p, s);
console.log(`PATCH OK (couleurs par eleve, ` + nb + ` emplacements)`);
