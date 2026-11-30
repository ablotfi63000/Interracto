var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var MK = `width=` + Q + `340`;
if (s.indexOf(MK) !== -1) { console.log(`DEJA APPLIQUEE (graphiques centres et agrandis)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var C1O = `                        <svg width=~260~ height=~260~ viewBox=~0 0 42 42~>`;
C1O = dec(C1O);
var C1W = `                        <svg width=~340~ height=~340~ viewBox=~0 0 42 42~>`;
C1W = dec(C1W);
var C2O = `                      <div className=~row gap~ style={{ gap: ~10px~, alignItems: ~center~, flexWrap: ~wrap~ }}>`;
C2O = dec(C2O);
var C2W = `                      <div className=~row gap~ style={{ gap: ~10px~, alignItems: ~center~, flexWrap: ~wrap~, justifyContent: ~center~ }}>`;
C2W = dec(C2W);
var C3O = `                      <svg width=~520~ height=~520~ viewBox=~0 0 320 320~ style={{ maxWidth: ~100%~ }}>`;
C3O = dec(C3O);
var C3W = `                      <svg width=~640~ height=~640~ viewBox=~0 0 320 320~ style={{ maxWidth: ~100%~, display: ~block~, margin: ~0 auto~ }}>`;
C3W = dec(C3W);
if (s.indexOf(C1O) === -1) { console.log(`ANCRE C1 INTROUVABLE (rustine 100 requise)`); process.exit(1); }
if (s.indexOf(C2O) === -1) { console.log(`ANCRE C2 INTROUVABLE (rustine 97 requise)`); process.exit(1); }
if (s.indexOf(C3O) === -1) { console.log(`ANCRE C3 INTROUVABLE (rustine 100 requise)`); process.exit(1); }
s = s.replace(C1O, C1W);
s = s.replace(C2O, C2W);
s = s.replace(C3O, C3W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (graphiques centres et agrandis)`);
