// patch-etudiant.cjs - Rustine 111 : remplacer "etudiant" par "etudiant" partout
// A executer dans le conteneur interacto-builder avec /app monte sur le dossier du site.
// Idempotent : relance = 0 remplacement. Affiche chaque ligne modifiee pour verification.
// Les categories "Question des étudiants" (code ET base) deviennent "Question des etudiants".

const fs = require("fs");
const path = require("path");

const ROOT = process.argv[2] || "/app";
const NEW_LABEL = "Question des étudiants";

// Frontieres de mots fiables avec les accents (evite de toucher "relever", "elever"... )
const B = "(?<![A-Za-zÀ-ÖØ-öø-ÿ])";
const A = "(?![A-Za-zÀ-ÖØ-öø-ÿ])";

// 1) Cas particulier : la fonctionnalite "Question des étudiants" -> "Question des étudiants"
//    (apostrophe droite ou typographique, espace, avec ou sans accents, pluriel compris)
const SPECIAL = [
  new RegExp(B + "question d['’`´ ]?é?lèves?" + A, "gi"),
  new RegExp(B + "question d['’`´ ]?e?lèves?" + A, "gi"),
  new RegExp(B + "question d['’`´ ]?é?lè?e?ve" + A, "gi"),
  new RegExp(B + "question d['’`´ ]?etudiant" + A, "gi"),
];
// 2) Remplacement generique (pluriels AVANT singuliers)
const GENERIC = [
  [new RegExp(B + "Étudiants" + A, "g"), "Étudiants"],
  [new RegExp(B + "étudiants" + A, "g"), "étudiants"],
  [new RegExp(B + "Etudiants" + A, "g"), "Etudiants"],
  [new RegExp(B + "etudiants" + A, "g"), "etudiants"],
  [new RegExp(B + "Étudiant" + A, "g"), "Étudiant"],
  [new RegExp(B + "étudiant" + A, "g"), "étudiant"],
  [new RegExp(B + "Etudiant" + A, "g"), "Etudiant"],
  [new RegExp(B + "etudiant" + A, "g"), "etudiant"],
];
const RESTE = new RegExp(B + "[eéè]l[eéè]?ve s?|etudiant" + A, "gi");

function walk(dir, acc) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (["node_modules", ".git", "dist"].includes(e.name)) continue;
      walk(p, acc);
    } else if (/\.(jsx?|cjs|mjs|html|css|json|md|txt)$/i.test(e.name)) {
      acc.push(p);
    }
  }
  return acc;
}

const files = walk(ROOT, []).concat(
  [path.join(ROOT, "index.html"), path.join(ROOT, "public", "backup.html")]
    .filter(p => { try { return fs.statSync(p).isFile(); } catch { return false; } })
).filter((p, i, a) => a.indexOf(p) === i);

let total = 0;
for (const f of files) {
  let s;
  try { s = fs.readFileSync(f, "utf8"); } catch { continue; }
  if (!RESTE.test(s)) continue;
  const before = s;
  for (const re of SPECIAL) s = s.replace(re, NEW_LABEL);
  for (const [re, to] of GENERIC) s = s.replace(re, to);
  if (s === before) continue;
  // rapport : chaque ligne modifiee
  const oldL = before.split("\n"), newL = s.split("\n");
  let n = 0;
  console.log("\n=== " + f.replace(ROOT + "/", "") + " ===");
  for (let i = 0; i < oldL.length; i++) {
    if (oldL[i] !== newL[i]) {
      n++;
      console.log("- " + oldL[i].trim().slice(0, 110));
      console.log("+ " + newL[i].trim().slice(0, 110));
    }
  }
  fs.writeFileSync(f, s);
  total += n;
  console.log("(" + n + " ligne(s) modifiée(s))");
}
console.log("\nTOTAL lignes modifiées : " + total);

// 3) Verif : reste-t-il des occurrences ?
let rest = 0;
for (const f of files) {
  let s;
  try { s = fs.readFileSync(f, "utf8"); } catch { continue; }
  const m = s.match(RESTE);
  if (m) { rest += m.length; console.log("RESTE dans " + f.replace(ROOT + "/", "") + " : " + m.join(", ")); }
}
console.log(rest === 0 ? "AUCUNE occurrence restante. PATCH OK." : "ATTENTION : " + rest + " occurrence(s) restante(s) a verifier.");

console.log("\nRAPPEL SQL (Supabase > SQL editor) pour renommer la categorie en base :");
console.log("  update biblio set category = 'Question des étudiants' where category ilike 'question d%l_ve';");
console.log("  update activities set category = 'Question des étudiants' where category ilike 'question d%l_ve';");
