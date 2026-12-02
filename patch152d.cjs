const fs = require(`fs`);
const HOST = `/app/src/Host.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`if (status === "open") patch.opened_at = new Date().toISOString();`)) { console.log(`DEJA APPLIQUEE`); process.exit(0); }
const a1 = `    if (status === "open" && !a.opened_at) patch.opened_at = new Date().toISOString();`;
const b1 = `    if (status === "open") patch.opened_at = new Date().toISOString();`;
if (h.split(a1).length !== 2) { console.log(`ANCRE 1 INVALIDE - RIEN MODIFIE`); process.exit(1); }
h = h.replace(a1, b1);
fs.writeFileSync(HOST, h);
console.log(`PATCH OK chrono repart a zero a chaque ouverture (1 ancre)`);
