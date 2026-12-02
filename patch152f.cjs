const fs = require(`fs`);
const HOST = `/app/src/Host.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`setCold((cv)`)) { console.log(`DEJA APPLIQUEE`); process.exit(0); }
const a1 = `.select("current_activity_id, defile, paused, ended").eq("id", presId).single();`;
const b1 = `.select("current_activity_id, defile, paused, ended, cold_mode").eq("id", presId).single();`;
const n1 = h.split(a1).length - 1;
if (n1 !== 2) { console.log(`ANCRE 1 INVALIDE (trouvee ` + n1 + ` fois, attendu 2) - RIEN MODIFIE`); process.exit(1); }
h = h.split(a1).join(b1);
const a2 = `\n      if (pres.paused !== undefined) setPaused((pv) => (pv === !!pres.paused ? pv : !!pres.paused));`;
const b2 = `\n      if (pres.paused !== undefined) setPaused((pv) => (pv === !!pres.paused ? pv : !!pres.paused));\n      if (pres.cold_mode !== undefined) setCold((cv) => (cv === !!pres.cold_mode ? cv : !!pres.cold_mode));`;
const n2 = h.split(a2).length - 1;
if (n2 !== 2) { console.log(`ANCRE 2 INVALIDE (trouvee ` + n2 + ` fois, attendu 2) - RIEN MODIFIE`); process.exit(1); }
h = h.split(a2).join(b2);
fs.writeFileSync(HOST, h);
console.log(`PATCH OK mode froid synchronise dans poll et beat (2 ancres, 2 sites)`);
