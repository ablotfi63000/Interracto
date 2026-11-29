var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var pH = F + `app` + F + `src` + F + `Host.jsx`;
var pC = F + `app` + F + `src` + F + `styles.css`;
var s = fs.readFileSync(pH, String.fromCharCode(117,116,102,56));
var c = fs.readFileSync(pC, String.fromCharCode(117,116,102,56));
if (c.indexOf(`flex-wrap: nowrap; overflow-x: auto`) !== -1) { console.log(`DEJA APPLIQUEE (barre une ligne)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var CAO = `.grp { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 8px 10px; border: 1px solid #334155; border-radius: 14px; }`;
CAO = dec(CAO);
var CAW = `.grp { display: inline-flex; align-items: center; gap: 8px; flex-wrap: nowrap; padding: 6px 8px; border: 1px solid #334155; border-radius: 14px; flex-shrink: 0; }`;
CAW = dec(CAW);
if (c.indexOf(CAO) === -1) { console.log(`ANCRE C86AOLD INTROUVABLE`); process.exit(1); }
c = c.replace(CAO, CAW);
var CBO = `.ctrlbar { position: fixed; bottom: 0; left: 0; right: 0; background: rgba(15, 23, 42, 0.96); border-top: 2px solid #334155; padding: 10px 14px 14px; z-index: 60; backdrop-filter: blur(6px); justify-content: center; box-shadow: 0 -6px 18px rgba(0, 0, 0, 0.4); }
.hostwrap { padding-bottom: 130px; }`;
CBO = dec(CBO);
var CBW = `.ctrlbar { position: fixed; bottom: 0; left: 0; right: 0; background: rgba(15, 23, 42, 0.96); border-top: 2px solid #334155; padding: 8px 14px 10px; z-index: 60; backdrop-filter: blur(6px); justify-content: flex-start; gap: 10px; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: thin; box-shadow: 0 -6px 18px rgba(0, 0, 0, 0.4); }
.hostwrap { padding-bottom: 84px; }`;
CBW = dec(CBW);
if (c.indexOf(CBO) === -1) { console.log(`ANCRE C86BOLD INTROUVABLE`); process.exit(1); }
c = c.replace(CBO, CBW);
var HO = `          <span className=~muted small~ style={{ width: ~100%~ }}>Clavier : Espace = Afficher/Masquer, V = Verrouiller/Ouvrir, M = Musique, P = Pause, fleches = Defile</span>`;
HO = dec(HO);
var HW = `          <span className=~muted small~ style={{ whiteSpace: ~nowrap~, flexShrink: 0 }}>Clavier : Espace = Afficher/Masquer, V = Verrouiller/Ouvrir, M = Musique, P = Pause, fleches = Defile</span>`;
HW = dec(HW);
if (s.indexOf(HO) === -1) { console.log(`ANCRE H86OLD INTROUVABLE`); process.exit(1); }
s = s.replace(HO, HW);
fs.writeFileSync(pH, s);
fs.writeFileSync(pC, c);
console.log(`PATCH OK (telecommande sur une ligne)`);
