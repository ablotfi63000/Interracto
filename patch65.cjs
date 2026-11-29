const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const OS = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let os = fs.readFileSync(OS, String.fromCharCode(117,116,102,56));
if (os.includes(`navRun`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `      setMsg(val ? ${Q}Defile suspendu.${Q} : ${Q}Reprise du defile.${Q});
    }
  }`;
const b1 = `      setMsg(val ? ${Q}Defile suspendu.${Q} : ${Q}Reprise du defile.${Q});
    }
  }

  async function navRun(dir) {
    if (!playing || !current) return;
    const idx = acts.findIndex((a) => a.id === current.id);
    const tgt = acts[idx + dir];
    if (!tgt) { setMsg(dir < 0 ? ${Q}Premiere question du defile.${Q} : ${Q}Derniere question du defile.${Q}); return; }
    await supabase.from(${Q}activities${Q}).update({ status: ${Q}closed${Q} }).eq(${Q}id${Q}, current.id);
    await supabase.from(${Q}activities${Q}).update({ status: ${Q}open${Q}, opened_at: new Date().toISOString() }).eq(${Q}id${Q}, tgt.id);
    await supabase.from(${Q}presentations${Q}).update({ current_activity_id: tgt.id }).eq(${Q}id${Q}, presId);
    setMsg(${Q}Question ${Q} + (idx + dir + 1) + ${Q} / ${Q} + acts.length);
  }

  async function setDur(s) {
    if (!current || current.status !== ${Q}open${Q}) return;
    await supabase.from(${Q}activities${Q}).update({ duration_sec: s, opened_at: new Date().toISOString() }).eq(${Q}id${Q}, current.id);
    setCurrent((c) => (c ? { ...c, duration_sec: s, opened_at: new Date().toISOString() } : c));
  }`;
const n1 = os.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
os = os.split(a1).join(b1);
const a2 = `          {playing && (
            <button className=${Q}btn${Q} onClick={togglePause}>{paused ? ${Q}Reprendre${Q} : ${Q}Pause${Q}}</button>
          )}`;
const b2 = `          {playing && (
            <>
              <button className=${Q}btn${Q} onClick={() => navRun(-1)}>←</button>
              <button className=${Q}btn${Q} onClick={togglePause}>{paused ? ${Q}Reprendre${Q} : ${Q}Pause${Q}}</button>
              <button className=${Q}btn${Q} onClick={() => navRun(1)}>→</button>
            </>
          )}
          {current?.status === ${Q}open${Q} && (
            <div className=${Q}row gap${Q}>
              {[15, 30, 60].map((s) => (
                <button key={s} className={${Q}btn slim${Q} + (current.duration_sec === s ? ${Q} primary${Q} : ${Q}${Q})} onClick={() => setDur(s)}>{s}s</button>
              ))}
            </div>
          )}`;
const n2 = os.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
os = os.split(a2).join(b2);
const a3 = `  const totalVotes =
    current?.kind === ${Q}cloud${Q}
      ? Object.values(counts).reduce((s, n) => s + n, 0)
      : current?.kind === ${Q}rank${Q}
      ? counts[current.options?.[0]?.id] ?? 0
      : current
      ? current.options.reduce((s, o) => s + (counts[o.id] ?? 0), 0)
      : 0;`;
const b3 = `  const totalVotes =
    current?.kind === ${Q}cloud${Q}
      ? Object.values(counts).reduce((s, n) => s + n, 0)
      : current?.kind === ${Q}rank${Q}
      ? counts[current.options?.[0]?.id] ?? 0
      : current
      ? current.options.reduce((s, o) => s + (counts[o.id] ?? 0), 0)
      : 0;

  const beepRef = useRef(0);
  useEffect(() => {
    if (!playing || !current || current.status !== ${Q}open${Q} || !online || online < 1) return;
    if (totalVotes >= online && beepRef.current !== current.id) {
      beepRef.current = current.id;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.15, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        o.start();
        o.stop(ctx.currentTime + 0.4);
      } catch (e) {}
    }
  }, [playing, totalVotes, online, current?.id, current?.status]);`;
const n3 = os.split(a3).length - 1;
if (n3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + n3 + `)`); process.exit(1); }
os = os.split(a3).join(b3);
fs.writeFileSync(OS, os);
console.log(`PATCH OK (navigation defile, chrono personnalisable, bip tous repondu)`);
