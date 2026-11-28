const fs = require(String.fromCharCode(102,115));
const F = String.fromCharCode(47,97,112,112,47,115,114,99,47,115,116,121,108,101,115,46,99,115,115);
let p = fs.readFileSync(F, String.fromCharCode(117,116,102,56));
const A = `.wrap { max-width: 900px; margin: 0 auto; padding: 16px; display: flex; flex-direction: column; gap: 16px; }`;
const B = `.wrap { max-width: 100%; margin: 0 auto; padding: 16px; display: flex; flex-direction: column; gap: 16px; }`;
if (p.includes(B)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const n = p.split(A).length - 1;
if (n !== 1) { console.log(`BLOC INTROUVABLE (` + n + `)`); process.exit(1); }
p = p.split(A).join(B);
fs.writeFileSync(F, p);
console.log(`PATCH OK (pleine largeur)`);
