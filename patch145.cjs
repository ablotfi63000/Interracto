const fs = require(`fs`);
const Q = String.fromCharCode(34);
const B = String.fromCharCode(96);
const E = String.fromCharCode(233);
const HOST = `/app/src/Host.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
const SPEC = `Sp` + E + `cial`;
if (h.includes(SPEC)) { console.log(`DEJA APPLIQUEE`); }
else {
  const a1 = Q + `Kahoot` + Q;
  const a2 = `const v = t.toLowerCase();`;
  const b2 = `const v = t === ` + B + SPEC + B + ` ? ` + B + `kahoot` + B + ` : t.toLowerCase();`;
  if (!h.includes(a1)) { console.log(`ANCRE 1 INTROUVABLE - RIEN MODIFIE`); process.exit(1); }
  if (!h.includes(a2)) { console.log(`ANCRE 2 INTROUVABLE - RIEN MODIFIE`); process.exit(1); }
  h = h.split(a1).join(Q + SPEC + Q);
  h = h.replace(a2, b2);
  fs.writeFileSync(HOST, h);
  console.log(`PATCH OK bouton Special (2 ancres)`);
}
