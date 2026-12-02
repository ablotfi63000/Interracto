const fs = require(`fs`);
const Q = String.fromCharCode(34);
const PART = `/app/src/Participant.jsx`;
let p = fs.readFileSync(PART, `utf8`);
if (p.includes(`pres?.theme`)) { console.log(`DEJA APPLIQUEE`); }
else {
  const a1 = `.select(` + Q + `id, current_activity_id, ended, teams, title, allow_questions` + Q + `)`;
  const b1 = `.select(` + Q + `id, current_activity_id, ended, teams, title, allow_questions, theme` + Q + `)`;
  const a2 = `    <div className=` + Q + `wrap mobile` + Q + `>`;
  const b2 = `    <div className={` + Q + `wrap mobile theme-` + Q + ` + (pres?.theme || ` + Q + `classique` + Q + `)}>`;
  if (!p.includes(a1)) { console.log(`ANCRE 1 INTROUVABLE - RIEN MODIFIE`); process.exit(1); }
  if (!p.includes(a2)) { console.log(`ANCRE 2 INTROUVABLE - RIEN MODIFIE`); process.exit(1); }
  p = p.split(a1).join(b1);
  p = p.replace(a2, b2);
  fs.writeFileSync(PART, p);
  console.log(`PATCH OK themes telephones (2 ancres)`);
}
