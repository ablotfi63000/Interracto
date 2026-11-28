const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
const PF = String.fromCharCode(47,97,112,112,47,115,114,99,47,80,97,114,116,105,99,105,112,97,110,116,46,106,115,120);
const DF = String.fromCharCode(47,97,112,112,47,100,101,102,105,108,101,114,46,106,115);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (fs.readFileSync(PF, String.fromCharCode(117,116,102,56)).includes(String.fromCharCode(115,101,116,69,110,100,101,100,40,33,33,112,46,101,110,100,101,100,41))) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA1 = `      if (!pres.defile) { if (Date.now() - playStart.current > 6000) setPlaying(false); return; }`;
const cB1 = `      if (!pres.defile) {
        if (current && current.status === ${Q}closed${Q} && acts.length && acts[acts.length - 1].id === current.id) {
          await showBoard();
          await showStats();
          setEndRecap(true);
          setMsg(${Q}Defile termine : classement et stats affiches ci-dessous.${Q});
          setPlaying(false);
          return;
        }
        if (Date.now() - playStart.current > 6000) setPlaying(false);
        return;
      }`;
const nA1 = h.split(cA1).length - 1;
if (nA1 !== 1) { console.log(`BLOC H1 INTROUVABLE (` + nA1 + `)`); process.exit(1); }
h = h.split(cA1).join(cB1);
fs.writeFileSync(HF, h);
let p = fs.readFileSync(PF, String.fromCharCode(117,116,102,56));
const cA2 = `  const [pres, setPres] = useState(null);`;
const cB2 = `  const [pres, setPres] = useState(null);
  const [ended, setEnded] = useState(false);`;
const cA3 = `.select(${Q}id, current_activity_id${Q})`;
const cB3 = `.select(${Q}id, current_activity_id, ended${Q})`;
const cA4 = `      setPres(p);`;
const cB4 = `      setPres(p);
      setEnded(!!p.ended);`;
const cA5 = `{!activity && <p className=${Q}muted big waiting${Q}>En attente du présentateur...</p>}`;
const cB5 = `{ended && (
        <div>
          <p className=${Q}muted big${Q}>Seance terminee !</p>
          <p className=${Q}muted${Q}>Merci d'avoir participe, {nickname || ${Q}cher participant${Q}}.</p>
        </div>
      )}
      {!activity && !ended && <p className=${Q}muted big waiting${Q}>En attente du présentateur...</p>}`;
const cA6 = `{activity && (`;
const cB6 = `{activity && !ended && (`;
[[cA2,cB2],[cA3,cB3],[cA4,cB4],[cA5,cB5],[cA6,cB6]].forEach(([a,b],ix) => {
  const c = p.split(a).length - 1;
  if (c !== 1) { console.log(`BLOC P` + (ix+1) + ` INTROUVABLE (` + c + `)`); process.exit(1); }
  p = p.split(a).join(b);
});
fs.writeFileSync(PF, p);
let d = fs.readFileSync(DF, String.fromCharCode(117,116,102,56));
const dA1 = `await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { current_activity_id: a0.id });`;
const dB1 = `await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { current_activity_id: a0.id, ended: false });`;
const dA2 = `await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { defile: false });`;
const dB2 = `await jpatch(BASE + ${Q}/rest/v1/presentations?id=eq.${Q} + p.id, { defile: false, ended: true });`;
if (d.includes(dA1)) { d = d.split(dA1).join(dB1); } else { console.log(`BLOC D1 INTROUVABLE`); process.exit(1); }
if (d.includes(dA2)) { d = d.split(dA2).join(dB2); } else { console.log(`BLOC D2 INTROUVABLE`); process.exit(1); }
d = d.replace(String.fromCharCode(118,53,32,100,101,109,97,114,114,101), String.fromCharCode(118,54,32,100,101,109,97,114,114,101));
fs.writeFileSync(DF, d);
console.log(`PATCH OK (Host + Participant + defiler v6)`);
