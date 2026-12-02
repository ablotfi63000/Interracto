const fs = require(`fs`);
const Q = String.fromCharCode(34);
const HOST = `/app/src/Host.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`clear_responses`)) { console.log(`DEJA APPLIQUEE`); }
else {
  const a1 = `if (efface) { const { error } = await supabase.from(` + Q + `responses` + Q + `).delete().in(` + Q + `activity_id` + Q + `, ids); if (error) { setMsg(` + Q + `Erreur effacement : ` + Q + ` + error.message); return; } }`;
  const b1 = `if (efface) { const { error } = await supabase.rpc(` + Q + `clear_responses` + Q + `, { p_code: code }); if (error) { setMsg(` + Q + `Erreur effacement : ` + Q + ` + error.message); return; } }`;
  if (h.split(a1).length !== 2) { console.log(`ANCRE 1 INVALIDE - RIEN MODIFIE`); process.exit(1); }
  h = h.replace(a1, b1);
  fs.writeFileSync(HOST, h);
  console.log(`PATCH OK rejouer effacement via RPC (1 ancre)`);
}
