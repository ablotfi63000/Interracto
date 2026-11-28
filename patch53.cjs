const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const F = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let p = fs.readFileSync(F, String.fromCharCode(117,116,102,56));
if (p.includes(`Scores finaux par participant`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `        {current ? (`;
const b1 = `        {endRecap ? null : current ? (`;
const a2 = `        {endRecap && (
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
        )}`;
const b2 = `        {endRecap && (
          <div className=${Q}recap${Q}>
            <h3>Scores finaux par participant (quiz)</h3>
            {stats && stats.length === 0 && <p className=${Q}muted${Q}>Aucune reponse.</p>}
            {stats && stats.length > 0 && stats.map(([name, answered, correct, tot], i) => (
              <div key={i} className=${Q}row spread${Q} style={{ alignItems: ${Q}center${Q}, gap: ${Q}10px${Q}, marginBottom: ${Q}6px${Q} }}>
                <span style={{ minWidth: ${Q}140px${Q} }}>{i + 1}. {name}</span>
                <div className=${Q}bar-track${Q} style={{ flex: 1 }}>
                  <div className=${Q}bar-fill${Q} style={{ width: Math.round((correct / Math.max(1, tot)) * 100) + ${Q}%${Q} }}></div>
                </div>
                <b>{correct}/{tot}</b>
              </div>
            ))}
          </div>
        )}`;
const n1 = p.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC A1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
p = p.split(a1).join(b1);
const n2 = p.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC A2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
p = p.split(a2).join(b2);
fs.writeFileSync(F, p);
console.log(`PATCH OK (ecran final : graphique scores par participant)`);
