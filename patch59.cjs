const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const F = String.fromCharCode(47,97,112,112,47,115,114,99,47,76,111,103,105,110,46,106,115,120);
let p = fs.readFileSync(F, String.fromCharCode(117,116,102,56));
if (!p.includes(`Creer un compte`)) { console.log(`DEJA APPLIQUE (ou bouton absent)`); process.exit(0); }
const A = `                  <button className=${Q}btn slim${Q} onClick={() => setMode(${Q}up${Q})}>Creer un compte</button>
                  <button className=${Q}btn slim${Q} onClick={() => setMode(${Q}fg${Q})}>Mot de passe oublie</button>`;
const B = `                  <button className=${Q}btn slim${Q} onClick={() => setMode(${Q}fg${Q})}>Mot de passe oublie</button>`;
const n = p.split(A).length - 1;
if (n !== 1) { console.log(`BLOC INTROUVABLE (` + n + `)`); process.exit(1); }
p = p.split(A).join(B);
fs.writeFileSync(F, p);
console.log(`PATCH OK (bouton Creer un compte retire)`);
