const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
const SF = String.fromCharCode(47,97,112,112,47,115,114,99,47,115,116,121,108,101,115,46,99,115,115);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (h.includes(String.fromCharCode(101,110,100,82,101,99,97,112))) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA1 = `  const [stats, setStats] = useState(null);`;
const cB1 = `  const [stats, setStats] = useState(null);
  const [endRecap, setEndRecap] = useState(false);`;
const cA2 = `      if (i >= acts.length) { stopRun(); await showBoard(); await showStats(); setMsg(${Q}Defile termine : classement et stats affiches ci-dessous.${Q}); return; }`;
const cB2 = `      if (i >= acts.length) { stopRun(); await showBoard(); await showStats(); setEndRecap(true); setMsg(${Q}Defile termine : classement et stats affiches ci-dessous.${Q}); return; }`;
const cA3 = `  async function focusActivity(a) {
    await supabase.from(${Q}presentations${Q}).update({ current_activity_id: a.id }).eq(${Q}id${Q}, presId);`;
const cB3 = `  async function focusActivity(a) {
    setEndRecap(false);
    await supabase.from(${Q}presentations${Q}).update({ current_activity_id: a.id }).eq(${Q}id${Q}, presId);`;
const cA4 = `    stopRun();
    setPlaying(true);`;
const cB4 = `    stopRun();
    setEndRecap(false);
    setPlaying(true);`;
const cA5 = `          <p className=${Q}muted big${Q}>Créez ou sélectionnez une activité ci-dessous.</p>
        )}
      </div>`;
const cB5 = `          <p className=${Q}muted big${Q}>Créez ou sélectionnez une activité ci-dessous.</p>
        )}
        {endRecap && (
          <div className=${Q}recap${Q}>
            <h3>Classement (quiz)</h3>
            {board && (board.length === 0 ? <p className=${Q}muted${Q}>Aucune bonne reponse.</p> : board.map(([name, s], i) => (
              <div key={name} className=${Q}row spread${Q}><span>{i + 1}. {name}</span><b>{s}</b></div>
            )))}
            <h3>Stats eleves</h3>
            {stats && (stats.length === 0 ? <p className=${Q}muted${Q}>Aucune reponse.</p> : stats.map(([name, answered, correct, tot], i) => (
              <div key={i} className=${Q}row spread${Q}><span>{i + 1}. {name}</span><b>{answered}/{acts.length} questions - {correct}/{tot} quiz OK</b></div>
            )))}
          </div>
        )}
      </div>`;
[[cA1,cB1,1],[cA2,cB2,1],[cA3,cB3,1],[cA4,cB4,1],[cA5,cB5,1]].forEach(([a,b,n],ix) => {
  const c = h.split(a).length - 1;
  if (c !== n) { console.log(`BLOC ` + (ix+1) + ` INTROUVABLE (` + c + `)`); process.exit(1); }
  h = h.split(a).join(b);
});
fs.writeFileSync(HF, h);
let s = fs.readFileSync(SF, String.fromCharCode(117,116,102,56));
if (!s.includes(`.recap {`)) {
  const cA6 = `.bar-fill.bad { background: #f9b8a6; }`;
  const cB6 = `.bar-fill.bad { background: #f9b8a6; }\n.recap { margin-top: 18px; background: rgba(255,255,255,0.06); border-radius: 12px; padding: 12px 16px; text-align: left; }\n.recap h3 { margin: 8px 0 6px; font-size: 18px; }`;
  if (s.split(cA6).length - 1 !== 1) { console.log(`CSS INTROUVABLE`); process.exit(1); }
  s = s.split(cA6).join(cB6);
  fs.writeFileSync(SF, s);
}
console.log(`PATCH OK`);
