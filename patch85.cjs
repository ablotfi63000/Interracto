var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var pH = F + `app` + F + `src` + F + `Host.jsx`;
var pC = F + `app` + F + `src` + F + `styles.css`;
var s = fs.readFileSync(pH, String.fromCharCode(117,116,102,56));
var c = fs.readFileSync(pC, String.fromCharCode(117,116,102,56));
if (s.indexOf(`hostwrap`) !== -1) { console.log(`DEJA APPLIQUEE (telecommande fixe)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var HO = `  return (
    <div className=~wrap~>`;
HO = dec(HO);
var HW = `  return (
    <div className=~wrap hostwrap~>`;
HW = dec(HW);
if (s.indexOf(HO) === -1) { console.log(`ANCRE H85OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(HO) !== s.lastIndexOf(HO)) { console.log(`ANCRE H85OLD NON UNIQUE`); process.exit(1); }
s = s.replace(HO, HW);
var CO = `.grp-b { border-color: rgba(14, 165, 233, 0.45); } .grp-b .grp-t { color: #0ea5e9; }`;
CO = dec(CO);
var CW = `.grp-b { border-color: rgba(14, 165, 233, 0.45); } .grp-b .grp-t { color: #0ea5e9; }
.ctrlbar { position: fixed; bottom: 0; left: 0; right: 0; background: rgba(15, 23, 42, 0.96); border-top: 2px solid #334155; padding: 10px 14px 14px; z-index: 60; backdrop-filter: blur(6px); justify-content: center; box-shadow: 0 -6px 18px rgba(0, 0, 0, 0.4); }
.hostwrap { padding-bottom: 130px; }`;
CW = dec(CW);
if (c.indexOf(CO) === -1) { console.log(`ANCRE C85OLD INTROUVABLE`); process.exit(1); }
if (c.indexOf(CO) !== c.lastIndexOf(CO)) { console.log(`ANCRE C85OLD NON UNIQUE`); process.exit(1); }
c = c.replace(CO, CW);
fs.writeFileSync(pH, s);
fs.writeFileSync(pC, c);
console.log(`PATCH OK (telecommande fixe en bas)`);
