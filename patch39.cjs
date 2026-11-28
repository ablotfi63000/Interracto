const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (h.includes(String.fromCharCode(97,100,118,70,110))) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA1 = `  const [endRecap, setEndRecap] = useState(false);`;
const cB1 = `  const [endRecap, setEndRecap] = useState(false);
  const advFn = useRef(null);
  const advBusy = useRef(false);`;
const cA3 = `      : 0;

  return (`;
const cB3 = `  useEffect(() => {
    if (!current || current.status !== ${Q}open${Q} || online <= 0 || totalVotes < online || advBusy.current) return;
    advBusy.current = true;
    if (playing && advFn.current) {
      advFn.current();
    } else {
      setRevealed(true);
      supabase.from(${Q}activities${Q}).update({ status: ${Q}closed${Q}, revealed: true }).eq(${Q}id${Q}, current.id);
      setCurrent((c) => (c ? { ...c, status: ${Q}closed${Q}, revealed: true } : c));
      setMsg(${Q}Tous les connectes ont repondu : question verrouillee.${Q});
    }
    setTimeout(() => { advBusy.current = false; }, 8000);
  }, [playing, current?.id, current?.status, totalVotes, online]);

  return (`;
const nA1 = h.split(cA1).length - 1;
if (nA1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + nA1 + `)`); process.exit(1); }
h = h.split(cA1).join(cB1);
const nA3 = h.split(cA3).length - 1;
if (nA3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + nA3 + `)`); process.exit(1); }
h = h.split(cA3).join(cB3);
const S = `  async function startRun() {`;
const E = `
  async function focusActivity(a) {`;
const si = h.indexOf(S);
const ei = h.indexOf(E, si);
if (si < 0 || ei < 0) { console.log(`BLOC 2 (startRun) INTROUVABLE`); process.exit(1); }
h = h.slice(0, si) + `  async function startRun() {
    if (!acts.length) { setMsg(${Q}Aucune question dans la seance.${Q}); return; }
    stopRun();
    setEndRecap(false);
    setPlaying(true);
    let i = 0;
    let step = async () => {};
    let closeQ = () => {};
    step = async () => {
      if (i >= acts.length) { stopRun(); await showBoard(); await showStats(); setEndRecap(true); setMsg(${Q}Defile termine : classement et stats affiches ci-dessous.${Q}); return; }
      advBusy.current = false;
      const a = acts[i];
      await focusActivity(a);
      const oup = await supabase.from(${Q}activities${Q}).update({ status: ${Q}open${Q}, revealed: false, opened_at: new Date().toISOString() }).eq(${Q}id${Q}, a.id);
      if (oup.error) {
        const oup2 = await supabase.from(${Q}activities${Q}).update({ status: ${Q}open${Q}, opened_at: new Date().toISOString() }).eq(${Q}id${Q}, a.id);
        if (oup2.error) { setMsg(${Q}Defile : ${Q} + oup2.error.message); stopRun(); return; }
        setMsg(${Q}Defile : ouverture en version simple (${Q} + oup.error.message + ${Q})${Q});
      }
      const dur = Math.max(10, a.duration_sec || 30);
      playTimer.current = setTimeout(closeQ, dur * 1000);
    };
    closeQ = () => {
      const a = acts[i];
      if (a) supabase.from(${Q}activities${Q}).update({ status: ${Q}closed${Q}, revealed: true }).eq(${Q}id${Q}, a.id);
      setRevealed(true);
      i++;
      playGap.current = setTimeout(step, 7000);
    };
    advFn.current = () => {
      if (playTimer.current) { clearTimeout(playTimer.current); playTimer.current = null; }
      setMsg(${Q}Tous les connectes ont repondu : question suivante.${Q});
      closeQ();
    };
    step();
  }
` + h.slice(ei);
fs.writeFileSync(HF, h);
console.log(`PATCH OK`);
