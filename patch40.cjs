const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const HF = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let h = fs.readFileSync(HF, String.fromCharCode(117,116,102,56));
if (h.split(String.fromCharCode(58,32,48,59,10,10,32,32,117,115,101,69,102,102,101,99,116)).length > 1) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const cA = `      ? current.options.reduce((s, o) => s + (counts[o.id] ?? 0), 0)
  useEffect(() => {`;
const cB = `      ? current.options.reduce((s, o) => s + (counts[o.id] ?? 0), 0)
      : 0;

  useEffect(() => {`;
const nA = h.split(cA).length - 1;
if (nA !== 1) { console.log(`BLOC INTROUVABLE (` + nA + `)`); process.exit(1); }
h = h.split(cA).join(cB);
fs.writeFileSync(HF, h);
console.log(`PATCH OK`);
