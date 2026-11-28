const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (h.includes(String.fromCharCode(99,46,105,100,32,61,61,61,32,97,46,105,100))) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA = `      }
      const dur = Math.max(10, a.duration_sec || 30);`;
const cB = `      }
      setCurrent((c) => (c && c.id === a.id ? { ...c, status: ${Q}open${Q}, revealed: false, opened_at: new Date().toISOString() } : c));
      const dur = Math.max(10, a.duration_sec || 30);`;
const nA = h.split(cA).length - 1;
if (nA !== 1) { console.log(`BLOC INTROUVABLE (` + nA + `)`); process.exit(1); }
h = h.split(cA).join(cB);
fs.writeFileSync(HF, h);
console.log(`PATCH OK`);
