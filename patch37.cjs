const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
const SF = String.fromCharCode(47,97,112,112,47,115,114,99,47,115,116,121,108,101,115,46,99,115,115);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (h.includes(String.fromCharCode(68,101,102,105,108,101,32,116,101,114,109,105,110,101))) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA1 = `      if (i >= acts.length) { stopRun(); return; }`;
const cB1 = `      if (i >= acts.length) { stopRun(); await showBoard(); await showStats(); setMsg(${Q}Defile termine : classement et stats affiches ci-dessous.${Q}); return; }`;
const nA1 = h.split(cA1).length - 1;
if (nA1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + nA1 + `)`); process.exit(1); }
h = h.split(cA1).join(cB1);
const cA2 = `<div className={${Q}bar-fill${Q} + (good ? ${Q} good${Q} : ${Q}${Q})} style={{ width: pct + ${Q}%${Q} }} />`;
const cB2 = `<div className={${Q}bar-fill${Q} + (good ? ${Q} good${Q} : current.kind === ${Q}quiz${Q} ? ${Q} bad${Q} : ${Q}${Q})} style={{ width: pct + ${Q}%${Q} }} />`;
const nA2 = h.split(cA2).length - 1;
if (nA2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + nA2 + `)`); process.exit(1); }
h = h.split(cA2).join(cB2);
fs.writeFileSync(HF, h);
let s = fs.readFileSync(SF, String.fromCharCode(117,116,102,56));
if (!s.includes(`.bar-fill.bad`)) {
  const cA3 = `.bar-fill.good { background: #22c55e; }`;
  const cB3 = `.bar-fill.good { background: #22c55e; }\n.bar-fill.bad { background: #f9b8a6; }`;
  if (s.split(cA3).length - 1 !== 1) { console.log(`CSS INTROUVABLE PAS TROUVE`); process.exit(1); }
  s = s.split(cA3).join(cB3);
  fs.writeFileSync(SF, s);
}
console.log(`PATCH OK`);
