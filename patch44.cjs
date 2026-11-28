const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (h.includes(String.fromCharCode(112,108,97,121,83,116,97,114,116))) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA1 = `  const advBusy = useRef(false);`;
const cB1 = `  const advBusy = useRef(false);
  const playStart = useRef(0);`;
const nA1 = h.split(cA1).length - 1;
if (nA1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + nA1 + `)`); process.exit(1); }
h = h.split(cA1).join(cB1);
const S = `  async function startRun() {`;
const E = `
  async function focusActivity(a) {`;
const si = h.indexOf(S);
const ei = h.indexOf(E, si);
if (si < 0 || ei < 0) { console.log(`BLOC 2 (startRun) INTROUVABLE`); process.exit(1); }
h = h.slice(0, si) + `  async function startRun() {
    if (!acts.length) { setMsg(${Q}Aucune question dans la seance.${Q}); return; }
    if (playTimer.current) { clearTimeout(playTimer.current); playTimer.current = null; }
    if (playGap.current) { clearTimeout(playGap.current); playGap.current = null; }
    setEndRecap(false);
    playStart.current = Date.now();
    const upd = await supabase.from(${Q}presentations${Q}).update({ defile: true }).eq(${Q}id${Q}, presId);
    if (upd.error) { setMsg(${Q}Defile impossible : ${Q} + upd.error.message); return; }
    setPlaying(true);
    setMsg(${Q}Defile NAS en route : il continue meme en arriere-plan.${Q});
  }
` + h.slice(ei);
const cA3 = `      if (!pres.defile) { setPlaying(false); return; }`;
const cB3 = `      if (!pres.defile) { if (Date.now() - playStart.current > 6000) setPlaying(false); return; }`;
const nA3 = h.split(cA3).length - 1;
if (nA3 !== 1) { console.log(`BLOC 3 (poll) INTROUVABLE (` + nA3 + `)`); process.exit(1); }
h = h.split(cA3).join(cB3);
fs.writeFileSync(HF, h);
console.log(`PATCH OK`);
