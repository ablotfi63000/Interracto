const fs = require(`fs`);
const Q = String.fromCharCode(34);
const E = String.fromCharCode(233);
const HOST = `/app/src/Host.jsx`;
const PART = `/app/src/Participant.jsx`;
let h = fs.readFileSync(HOST, `utf8`);
if (h.includes(`gap: 8, flex: 1`)) { console.log(`HOST REPAIR : DEJA APPLIQUE`); }
else {
  const bad1 = `        {acts.length > 0 && current && (<div className="row gap" style={{ alignItems: "center", gap: 8 }}><span className="muted small">Question {acts.findIndex((a) => a.id === current.id) + 1} / {acts.length}</span><div style={{ flex: 1, height: 6, background: "#334155", borderRadius: 3, minWidth: 80 }}><div style={{ width: Math.round(((acts.findIndex((a) => a.id === current.id) + 1) / acts.length) * 100) + "%", height: 6, background: "#22c55e", borderRadius: 3 }} /></div></div>)}
        <div className="row gap wrap ctrlbar">`;
  if (h.split(bad1).length !== 2) { console.log(`ANCRE HOST INVALIDE - RIEN MODIFIE`); process.exit(1); }
  const good1 = `        <div className="row gap wrap ctrlbar">
          {acts.length > 0 && (<div className="row gap" style={{ alignItems: "center", gap: 8, flex: 1 }}><span className="muted small" style={{ whiteSpace: "nowrap" }}>Question {acts.findIndex((a) => a.id === current.id) + 1} / {acts.length}</span><div style={{ flex: 1, height: 6, background: "#334155", borderRadius: 3 }}><div style={{ width: Math.round(((acts.findIndex((a) => a.id === current.id) + 1) / acts.length) * 100) + "%", height: 6, background: "#22c55e", borderRadius: 3 }} /></div></div>)}`;
  h = h.replace(bad1, good1);
  fs.writeFileSync(HOST, h);
  console.log(`PATCH OK repair ecran (progression dans ctrlbar)`);
}
let p = fs.readFileSync(PART, `utf8`);
if (p.includes(`<>{answered && verdict === true`)) { console.log(`PART REPAIR : DEJA APPLIQUE`); }
else {
  const bad2 = `            {answered && verdict === true && (<p className="ok-msg" style={{ fontSize: "20px" }}>Bonne reponse !</p>)}
            {answered && verdict === false && (<p className="error" style={{ fontSize: "20px" }}>Mauvaise reponse</p>)}
            <p className="muted big">R` + E + `ponses verrouill` + E + `es</p>`;
  if (p.split(bad2).length !== 2) { console.log(`ANCRE PART INVALIDE - RIEN MODIFIE`); process.exit(1); }
  const good2 = `            <>{answered && verdict === true && (<p className="ok-msg" style={{ fontSize: "20px" }}>Bonne reponse !</p>)}{answered && verdict === false && (<p className="error" style={{ fontSize: "20px" }}>Mauvaise reponse</p>)}<p className="muted big">R` + E + `ponses verrouill` + E + `es</p></>`;
  p = p.replace(bad2, good2);
  fs.writeFileSync(PART, p);
  console.log(`PATCH OK repair telephones (fragment)`);
}
