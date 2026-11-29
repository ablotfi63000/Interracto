const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const F = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,109,101,46,106,115,120);
let p = fs.readFileSync(F, String.fromCharCode(117,116,102,56));
if (p.includes(`Se deconnecter`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
const A = `        {error && <p className=${Q}error${Q}>{error}</p>}
      </div>`;
const B = `        {error && <p className=${Q}error${Q}>{error}</p>}
        <button className=${Q}btn slim mt${Q} onClick={() => supabase.auth.signOut()}>Se deconnecter</button>
      </div>`;
const n = p.split(A).length - 1;
if (n !== 1) { console.log(`BLOC INTROUVABLE (` + n + `)`); process.exit(1); }
p = p.split(A).join(B);
fs.writeFileSync(F, p);
console.log(`PATCH OK (bouton Se deconnecter)`);
