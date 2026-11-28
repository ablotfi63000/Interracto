const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (h.includes(String.fromCharCode(99,108,111,115,101,81,32,61,32,97,115,121,110,99))) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA1 = `    closeQ = () => {
      const a = acts[i];
      if (a) supabase.from("activities").update({ status: "closed", revealed: true }).eq("id", a.id);
      setRevealed(true);
      i++;
      playGap.current = setTimeout(step, 7000);
    };`;
const cB1 = `    closeQ = async () => {
      const a = acts[i];
      if (a) {
        const clp = await supabase.from("activities").update({ status: "closed", revealed: true }).eq("id", a.id);
        if (clp.error) await supabase.from("activities").update({ status: "closed" }).eq("id", a.id);
      }
      setRevealed(true);
      setCurrent((c) => (c && a && c.id === a.id ? { ...c, status: "closed", revealed: true } : c));
      i++;
      playGap.current = setTimeout(step, 10000);
    };`;
const nA1 = h.split(cA1).length - 1;
if (nA1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + nA1 + `)`); process.exit(1); }
h = h.split(cA1).join(cB1);
const cA2 = `    current?.kind === "quiz" && current.opened_at
      ? Math.max(0, Math.round((new Date(current.opened_at).getTime() + current.duration_sec * 1000 - now) / 1000))
      : null;`;
const cB2 = `    current?.kind === "quiz" && current.opened_at && current.status === "open"
      ? Math.max(0, Math.round((new Date(current.opened_at).getTime() + current.duration_sec * 1000 - now) / 1000))
      : null;`;
const nA2 = h.split(cA2).length - 1;
if (nA2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + nA2 + `)`); process.exit(1); }
h = h.split(cA2).join(cB2);
fs.writeFileSync(HF, h);
console.log(`PATCH OK`);
