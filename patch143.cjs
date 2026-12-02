const fs = require(`fs`);
const Q = String.fromCharCode(34);
const HOST = `/app/src/Host.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`rejouerTout(`)) { console.log(`DEJA APPLIQUEE`); }
else {
  const a1 = `  async function reposer(a) {`;
  const b1 = `  const [rejAsk, setRejAsk] = useState(false);
  async function rejouerTout(efface) {
    setRejAsk(false);
    if (acts.length === 0) { setMsg(` + Q + `Aucune question dans cette session.` + Q + `); return; }
    const ids = acts.map((a) => a.id);
    if (efface) { const { error } = await supabase.from(` + Q + `responses` + Q + `).delete().in(` + Q + `activity_id` + Q + `, ids); if (error) { setMsg(` + Q + `Erreur effacement : ` + Q + ` + error.message); return; } }
    const { error } = await supabase.from(` + Q + `activities` + Q + `).update({ status: ` + Q + `open` + Q + `, opened_at: new Date().toISOString(), revealed: false }).eq(` + Q + `id` + Q + `, acts[0].id);
    if (error) { setMsg(` + Q + `Erreur ouverture : ` + Q + ` + error.message); return; }
    const { error: errP } = await supabase.from(` + Q + `presentations` + Q + `).update({ current_activity_id: acts[0].id, defile: false, paused: false, ended: false }).eq(` + Q + `id` + Q + `, presId);
    if (errP) { setMsg(` + Q + `Erreur rejouer : ` + Q + ` + errP.message); return; }
    await showActivity(acts[0].id);
  }
` + a1;
  const a2 = `            <button className=` + Q + `btn slim` + Q + ` onClick={() => reposer(current)}>Reposer</button>`;
  const b2 = a2 + `
            {rejAsk ? (<><button className=` + Q + `btn slim good` + Q + ` onClick={() => rejouerTout(true)}>Tout effacer</button><button className=` + Q + `btn slim primary` + Q + ` onClick={() => rejouerTout(false)}>Garder les reponses</button><button className=` + Q + `btn slim` + Q + ` onClick={() => setRejAsk(false)}>Annuler</button></>) : (<button className=` + Q + `btn slim` + Q + ` onClick={() => setRejAsk(true)}>Rejouer tout</button>)}`;
  if (!h.includes(a1)) { console.log(`ANCRE 1 INTROUVABLE - RIEN MODIFIE`); process.exit(1); }
  if (!h.includes(a2)) { console.log(`ANCRE 2 INTROUVABLE - RIEN MODIFIE`); process.exit(1); }
  h = h.replace(a1, b1);
  h = h.replace(a2, b2);
  fs.writeFileSync(HOST, h);
  console.log(`PATCH OK rejouer tout (2 ancres)`);
}
