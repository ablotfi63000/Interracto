const fs = require(`fs`);
const Q = String.fromCharCode(34);
const HOST = `/app/src/Host.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`{ status: "closed", revealed: false }`)) { console.log(`DEJA APPLIQUEE`); process.exit(0); }
if (!h.includes(`toggleCold`)) { console.log(`PREREQUIS MANQUANT : appliquer d abord la 152b - RIEN MODIFIE`); process.exit(1); }
const a1 = `    const { error } = await supabase.from(` + Q + `activities` + Q + `).update({ status: "open", opened_at: new Date().toISOString(), revealed: false }).eq(` + Q + `id` + Q + `, acts[0].id);`;
const b1 = `    const { error } = await supabase.from(` + Q + `activities` + Q + `).update(cold ? { status: "closed", revealed: false } : { status: "open", opened_at: new Date().toISOString(), revealed: false }).eq(` + Q + `id` + Q + `, acts[0].id);`;
if (h.split(a1).length !== 2) { console.log(`ANCRE 1 INVALIDE - RIEN MODIFIE`); process.exit(1); }
h = h.replace(a1, b1);
fs.writeFileSync(HOST, h);
console.log(`PATCH OK rejouer tout respecte le mode froid (1 ancre)`);
