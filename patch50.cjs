const fs = require(String.fromCharCode(102,115));
const F = String.fromCharCode(47,97,112,112,47,100,101,102,105,108,101,114,46,106,115);
const A = `if (known && since < 10000) return;`;
const B = `if (known && since < 5000) return;`;
let d = fs.readFileSync(F, String.fromCharCode(117,116,102,56));
if (d.includes(`since < 5000`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const n = d.split(A).length - 1;
if (n !== 1) { console.log(`BLOC INTROUVABLE (` + n + `)`); process.exit(1); }
d = d.split(A).join(B);
fs.writeFileSync(F, d);
console.log(`PATCH OK (pause lecture 10s -> 5s)`);
