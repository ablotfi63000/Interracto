const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const H = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
const C = String.fromCharCode(47,97,112,112,47,115,114,99,47,115,116,121,108,101,115,46,99,115,115);
const D = String.fromCharCode(47,97,112,112,47,100,101,102,105,108,101,114,46,106,115);
let h = fs.readFileSync(H, String.fromCharCode(117,116,102,56));
let c = fs.readFileSync(C, String.fromCharCode(117,116,102,56));
let d = fs.readFileSync(D, String.fromCharCode(117,116,102,56));
if (h.includes(`bigtimer`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `    current?.kind === ${Q}quiz${Q} && current.opened_at && current.status === ${Q}open${Q}`;
const b1 = `    current?.opened_at && current?.status === ${Q}open${Q}`;
const n1 = h.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
h = h.split(a1).join(b1);
const a2 = `            {remaining !== null && current.status === ${Q}open${Q} && (
              <p className={${Q}timer${Q} + (remaining <= 5 ? ${Q} hot${Q} : ${Q}${Q})}>{remaining}s</p>
            )}`;
const b2 = `            {playing && paused && <p className=${Q}pauseribbon${Q}>Pause</p>}
            {remaining !== null && current.status === ${Q}open${Q} && !paused && (
              <p className={${Q}bigtimer${Q} + (remaining <= 5 ? ${Q} hot${Q} : ${Q}${Q})}>{remaining}s</p>
            )}`;
const n2 = h.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
h = h.split(a2).join(b2);
const a3 = `  const [endRecap, setEndRecap] = useState(false);`;
const b3 = `  const [endRecap, setEndRecap] = useState(false);
  const [paused, setPaused] = useState(false);`;
const n3 = h.split(a3).length - 1;
if (n3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + n3 + `)`); process.exit(1); }
h = h.split(a3).join(b3);
const a4 = `    if (presId) supabase.from(${Q}presentations${Q}).update({ defile: false }).eq(${Q}id${Q}, presId);
  }`;
const b4 = `    if (presId) supabase.from(${Q}presentations${Q}).update({ defile: false, paused: false }).eq(${Q}id${Q}, presId);
  }

  async function togglePause() {
    if (!presId) return;
    const val = !paused;
    setPaused(val);
    const { error } = await supabase.from(${Q}presentations${Q}).update({ paused: val }).eq(${Q}id${Q}, presId);
    if (error) { setPaused(!val); setMsg(${Q}Pause impossible : ${Q} + error.message); return; }
    if (!val && current && current.status === ${Q}open${Q}) {
      await supabase.from(${Q}activities${Q}).update({ opened_at: new Date().toISOString() }).eq(${Q}id${Q}, current.id);
      setMsg(${Q}Reprise : chrono de la question relance.${Q});
    } else {
      setMsg(val ? ${Q}Defile suspendu.${Q} : ${Q}Reprise du defile.${Q});
    }
  }`;
const n4 = h.split(a4).length - 1;
if (n4 !== 1) { console.log(`BLOC 4 INTROUVABLE (` + n4 + `)`); process.exit(1); }
h = h.split(a4).join(b4);
const a5 = `    const upd = await supabase.from(${Q}presentations${Q}).update({ defile: true }).eq(${Q}id${Q}, presId);`;
const b5 = `    const upd = await supabase.from(${Q}presentations${Q}).update({ defile: true, paused: false }).eq(${Q}id${Q}, presId);`;
const n5 = h.split(a5).length - 1;
if (n5 !== 1) { console.log(`BLOC 5 INTROUVABLE (` + n5 + `)`); process.exit(1); }
h = h.split(a5).join(b5);
const a6 = `    setPlaying(true);`;
const b6 = `    setPlaying(true);
    setPaused(false);`;
const n6 = h.split(a6).length - 1;
if (n6 !== 1) { console.log(`BLOC 6 INTROUVABLE (` + n6 + `)`); process.exit(1); }
h = h.split(a6).join(b6);
const a7 = `          {!playing ? (
            <button className=${Q}btn primary${Q} onClick={startRun}>Defiler</button>
          ) : (
            <button className=${Q}btn primary${Q} onClick={stopRun}>Stop defilement</button>
           )}`;
const b7 = `          {!playing ? (
            <button className=${Q}btn primary${Q} onClick={startRun}>Defiler</button>
          ) : (
            <button className=${Q}btn primary${Q} onClick={stopRun}>Stop defilement</button>
           )}
          {playing && (
            <button className=${Q}btn${Q} onClick={togglePause}>{paused ? ${Q}Reprendre${Q} : ${Q}Pause${Q}}</button>
          )}`;
const n7 = h.split(a7).length - 1;
if (n7 !== 1) { console.log(`BLOC 7 INTROUVABLE (` + n7 + `)`); process.exit(1); }
h = h.split(a7).join(b7);
const a8 = `  const [counts, setCounts] = useState({});`;
const b8 = `  const [counts, setCounts] = useState({});
  const [forms, setForms] = useState({});`;
const n8 = h.split(a8).length - 1;
if (n8 !== 1) { console.log(`BLOC 8 INTROUVABLE (` + n8 + `)`); process.exit(1); }
h = h.split(a8).join(b8);
const a9 = `    const c = {};
    (resps ?? []).forEach((r) => {`;
const b9 = `    const c = {};
    const f = {};
    (resps ?? []).forEach((r) => {`;
const n9 = h.split(a9).length - 1;
if (n9 !== 1) { console.log(`BLOC 9 INTROUVABLE (` + n9 + `)`); process.exit(1); }
h = h.split(a9).join(b9);
const a10 = `      } else {
        const k = norm(r.word);
        c[k] = (c[k] ?? 0) + 1;
      }
    });
    setCounts(c);`;
const b10 = `      } else {
        const k = norm(r.word);
        c[k] = (c[k] ?? 0) + 1;
        f[k] = f[k] || {};
        f[k][r.word] = (f[k][r.word] ?? 0) + 1;
      }
    });
    const best = {};
    Object.entries(f).forEach(([k, m]) => { best[k] = Object.entries(m).sort((x, y) => y[1] - x[1])[0][0]; });
    setCounts(c);
    setForms(best);`;
const n10 = h.split(a10).length - 1;
if (n10 !== 1) { console.log(`BLOC 10 INTROUVABLE (` + n10 + `)`); process.exit(1); }
h = h.split(a10).join(b10);
const a11 = `              const k = norm(r.word);
              setCounts((c) => ({ ...c, [k]: (c[k] ?? 0) + 1 }));`;
const b11 = `              const k = norm(r.word);
              setCounts((c) => ({ ...c, [k]: (c[k] ?? 0) + 1 }));
              setForms((f0) => ({ ...f0, [k]: f0[k] || r.word }));`;
const n11 = h.split(a11).length - 1;
if (n11 !== 1) { console.log(`BLOC 11 INTROUVABLE (` + n11 + `)`); process.exit(1); }
h = h.split(a11).join(b11);
const a12 = `                    <span key={w} style={{ fontSize: (0.9 + n * 0.35) + ${Q}rem${Q} }}>{w} </span>`;
const b12 = `                    <span key={w} style={{ fontSize: (0.9 + n * 0.35) + ${Q}rem${Q} }}>{forms[w] || w} </span>`;
const n12 = h.split(a12).length - 1;
if (n12 !== 1) { console.log(`BLOC 12 INTROUVABLE (` + n12 + `)`); process.exit(1); }
h = h.split(a12).join(b12);
const a13 = `.timer.hot { color: #f87171; }`;
const b13 = `.timer.hot { color: #f87171; }
.bigtimer { position: fixed; top: 1vh; right: 2vw; font-size: 9vw; font-weight: 900; color: #fbbf24; margin: 0; z-index: 60; text-shadow: 0 2px 20px rgba(0,0,0,0.5); }
.bigtimer.hot { color: #f87171; }
.pauseribbon { position: fixed; top: 1vh; left: 2vw; font-size: 4vw; font-weight: 900; color: #fbbf24; background: rgba(0,0,0,0.45); padding: 0.5vh 2vw; border-radius: 2vw; z-index: 60; }`;
const n13 = c.split(a13).length - 1;
if (n13 !== 1) { console.log(`BLOC 13 INTROUVABLE (` + n13 + `)`); process.exit(1); }
c = c.split(a13).join(b13);
const a14 = `const list = await jget(BASE + ${Q}/rest/v1/presentations?select=id,current_activity_id,defile&defile=eq.true${Q});`;
const b14 = `const list = await jget(BASE + ${Q}/rest/v1/presentations?select=id,current_activity_id,defile,paused&defile=eq.true${Q});`;
const n14 = d.split(a14).length - 1;
if (n14 !== 1) { console.log(`BLOC 14 INTROUVABLE (` + n14 + `)`); process.exit(1); }
d = d.split(a14).join(b14);
const a15 = `      if (Array.isArray(list)) for (const p of list) await handle(p);`;
const b15 = `      if (Array.isArray(list)) for (const p of list) { if (p.paused) continue; await handle(p); }`;
const n15 = d.split(a15).length - 1;
if (n15 !== 1) { console.log(`BLOC 15 INTROUVABLE (` + n15 + `)`); process.exit(1); }
d = d.split(a15).join(b15);
fs.writeFileSync(H, h);
fs.writeFileSync(C, c);
fs.writeFileSync(D, d);
console.log(`PATCH OK (chrono geant, pause, nuage de mots)`);
