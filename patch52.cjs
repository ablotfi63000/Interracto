const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const F = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let p = fs.readFileSync(F, String.fromCharCode(117,116,102,56));
if (p.includes(`pres.ended && acts.length`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `      const { data: pres } = await supabase.from(${Q}presentations${Q}).select(${Q}current_activity_id, defile${Q}).eq(${Q}id${Q}, presId).single();`;
const b1 = `      const { data: pres } = await supabase.from(${Q}presentations${Q}).select(${Q}current_activity_id, defile, ended${Q}).eq(${Q}id${Q}, presId).single();`;
const a2 = `      if (!pres.defile) {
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
const b2 = `      if (!pres.defile) {
        if (pres.ended && acts.length) {
          const last = acts[acts.length - 1];
          if (!current || current.id !== last.id) {
            await showActivity(last.id);
            supabase.from(${Q}activities${Q}).update({ revealed: true }).eq(${Q}id${Q}, last.id);
            setRevealed(true);
          }
          await showBoard();
          await showStats();
          setEndRecap(true);
          setMsg(${Q}Defile termine : classement et stats affiches ci-dessous.${Q});
          setPlaying(false);
          return;
        }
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
const n1 = p.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC A1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
p = p.split(a1).join(b1);
const n2 = p.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC A2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
p = p.split(a2).join(b2);
fs.writeFileSync(F, p);
console.log(`PATCH OK (recap final force via ended)`);
