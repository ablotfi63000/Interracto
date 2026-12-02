const fs = require(`fs`);
const Q = String.fromCharCode(34);
const PART = `/app/src/Participant.jsx`;
let p = fs.readFileSync(PART, `utf8`);
if (p.includes(`setPicked([option.id])`)) { console.log(`DEJA APPLIQUEE`); }
else {
  const a1 = `  const vote = async (option) => {`;
  const b1 = `  const vote = async (option) => { setPicked([option.id]);`;
  const a2 = `const cs = new Set((os ?? []).filter((o) => o.is_correct).map((o) => o.id)); const mine = picked;`;
  const b2 = `const cs = new Set((os ?? []).filter((o) => o.is_correct).map((o) => o.id)); const { data: rrs } = await supabase.from(` + Q + `responses` + Q + `).select(` + Q + `option_id, option_ids` + Q + `).eq(` + Q + `participant_key` + Q + `, participantKey).eq(` + Q + `activity_id` + Q + `, activity.id).limit(1); const rr = (rrs ?? [])[0]; const mine = picked.length ? picked : (rr ? (rr.option_ids ?? (rr.option_id ? [rr.option_id] : [])) : []);`;
  if (p.split(a1).length !== 2) { console.log(`ANCRE 1 VOTE INVALIDE - RIEN MODIFIE`); process.exit(1); }
  if (p.split(a2).length !== 2) { console.log(`ANCRE 2 VERDICT INVALIDE - RIEN MODIFIE`); process.exit(1); }
  p = p.replace(a1, b1);
  p = p.replace(a2, b2);
  fs.writeFileSync(PART, p);
  console.log(`PATCH OK verdict choix unique (2 ancres)`);
}
