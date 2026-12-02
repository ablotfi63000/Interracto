const fs = require(`fs`);
const Q = String.fromCharCode(34);
const PART = `/app/src/Participant.jsx`;
let p = fs.readFileSync(PART, `utf8`);
if (p.includes(`const naid = p.current_activity_id`)) { console.log(`DEJA APPLIQUEE`); }
else {
  const a1 = `        setAnswered(localStorage.getItem(` + Q + `interacto_rep_` + Q + ` + (p.current_activity_id ?? ` + Q + Q + `)) === ` + Q + `1` + Q + `);`;
  const b1 = `        const naid = p.current_activity_id ?? ` + Q + Q + `;
        if (localStorage.getItem(` + Q + `interacto_rep_` + Q + ` + naid) === ` + Q + `1` + Q + `) {
          setAnswered(true);
          const { data: rrs } = await supabase.from(` + Q + `responses` + Q + `).select(` + Q + `id` + Q + `).eq(` + Q + `participant_key` + Q + `, participantKey).eq(` + Q + `activity_id` + Q + `, naid).limit(1);
          if (!rrs || !rrs.length) { localStorage.removeItem(` + Q + `interacto_rep_` + Q + ` + naid); setAnswered(false); setPicked([]); }
        } else { setAnswered(false); }`;
  if (p.split(a1).length !== 2) { console.log(`ANCRE 1 INVALIDE - RIEN MODIFIE`); process.exit(1); }
  p = p.replace(a1, b1);
  fs.writeFileSync(PART, p);
  console.log(`PATCH OK memoire reponse verifiee en base (1 ancre)`);
}
