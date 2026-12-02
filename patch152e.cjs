const fs = require(`fs`);
const HOST = `/app/src/Host.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`(current.duration_sec || 30) * 1000`)) { console.log(`DEJA APPLIQUEE`); process.exit(0); }
const a1 = `      ? Math.max(0, Math.round((new Date(current.opened_at).getTime() + current.duration_sec * 1000 - now) / 1000))`;
const b1 = `      ? Math.max(0, Math.round((new Date(current.opened_at).getTime() + (current.duration_sec || 30) * 1000 - now) / 1000))`;
if (h.split(a1).length !== 2) { console.log(`ANCRE 1 INVALIDE - RIEN MODIFIE`); process.exit(1); }
h = h.replace(a1, b1);
fs.writeFileSync(HOST, h);
console.log(`PATCH OK ecran aligne sur telephone : repli 30s si duree absente (1 ancre)`);
