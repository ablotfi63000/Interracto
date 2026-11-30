var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var MK = `height=` + Q + `260`;
if (s.indexOf(MK) !== -1) { console.log(`DEJA APPLIQUEE (graphiques agrandis)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var C1O = `                        <svg width=~130~ height=~130~ viewBox=~0 0 42 42~>`;
C1O = dec(C1O);
var C1W = `                        <svg width=~260~ height=~260~ viewBox=~0 0 42 42~>`;
C1W = dec(C1W);
var C2O = `                      <svg width=~320~ height=~320~ viewBox=~0 0 320 320~ style={{ maxWidth: ~100%~ }}>`;
C2O = dec(C2O);
var C2W = `                      <svg width=~520~ height=~520~ viewBox=~0 0 320 320~ style={{ maxWidth: ~100%~ }}>`;
C2W = dec(C2W);
if (s.indexOf(C1O) === -1) { console.log(`ANCRE C1 INTROUVABLE (rustine 97 requise)`); process.exit(1); }
if (s.indexOf(C2O) === -1) { console.log(`ANCRE C2 INTROUVABLE (rustine 97 requise)`); process.exit(1); }
s = s.replace(C1O, C1W);
s = s.replace(C2O, C2W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (graphiques agrandis)`);
