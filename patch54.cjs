const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const F = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,109,101,46,106,115,120);
let p = fs.readFileSync(F, String.fromCharCode(117,116,102,56));
if (p.includes(`setNtitle`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const a1 = `  const [recent, setRecent] = useState([]);`;
const b1 = `  const [recent, setRecent] = useState([]);
  const [ntitle, setNtitle] = useState(${Q}${Q});`;
const a2 = `      .select(${Q}code, created_at${Q})`;
const b2 = `      .select(${Q}code, created_at, title${Q})`;
const a3 = `      .insert({ code: newCode });`;
const b3 = `      .insert({ code: newCode, title: ntitle.trim() || null });`;
const a4 = `        <button className=${Q}btn primary full${Q} onClick={createSession} disabled={busy}>`;
const b4 = `        <input
          className=${Q}input${Q}
          placeholder=${Q}Titre de la séance (optionnel)${Q}
          value={ntitle}
          onChange={(e) => setNtitle(e.target.value)}
        />
        <button className=${Q}btn primary full${Q} onClick={createSession} disabled={busy}>`;
const a5 = `                {s.created_at && <p className=${Q}muted small${Q}>{fmtDate(s.created_at)}</p>}`;
const b5 = `                {s.title && <p className=${Q}muted small${Q}><b>{s.title}</b></p>}
                {s.created_at && <p className=${Q}muted small${Q}>{fmtDate(s.created_at)}</p>}`;
const n1 = p.split(a1).length - 1;
if (n1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
p = p.split(a1).join(b1);
const n2 = p.split(a2).length - 1;
if (n2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
p = p.split(a2).join(b2);
const n3 = p.split(a3).length - 1;
if (n3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + n3 + `)`); process.exit(1); }
p = p.split(a3).join(b3);
const n4 = p.split(a4).length - 1;
if (n4 !== 1) { console.log(`BLOC 4 INTROUVABLE (` + n4 + `)`); process.exit(1); }
p = p.split(a4).join(b4);
const n5 = p.split(a5).length - 1;
if (n5 !== 1) { console.log(`BLOC 5 INTROUVABLE (` + n5 + `)`); process.exit(1); }
p = p.split(a5).join(b5);
fs.writeFileSync(F, p);
console.log(`PATCH OK (titre de seance)`);
