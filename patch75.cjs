var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `defiler.js`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`prevSet`) !== -1) { console.log(`DEJA APPLIQUEE (defiler v7)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var NB = `async function tousRepondu(acts, cur) {
  const resp = await jget(BASE + ~/rest/v1/responses?select=participant_key&activity_id=eq.~ + cur.id);
  if (!Array.isArray(resp)) return false;
  const curSet = new Set(resp.map((r) => r.participant_key));
  if (curSet.size === 0) return false;
  const idx = acts.findIndex((a) => a.id === cur.id);
  for (let j = idx - 1; j >= 0; j--) {
    const prev = await jget(BASE + ~/rest/v1/responses?select=participant_key&activity_id=eq.~ + acts[j].id);
    if (!Array.isArray(prev) || prev.length === 0) continue;
    const prevSet = new Set(prev.map((r) => r.participant_key));
    for (const k of prevSet) { if (!curSet.has(k)) return false; }
    return true;
  }
  return true;
}`;
NB = dec(NB);
var A1 = `async function tousRepondu(acts, cur) {`;
var AEND = `return curSet.size >= allSet.size;
}`;
var i1 = s.indexOf(A1);
var i2 = s.indexOf(AEND);
if (i1 === -1 || i2 === -1 || i2 < i1) { console.log(`ANCRE INTROUVABLE`); process.exit(1); }
var V6 = `defiler NAS v6 demarre`;
var V7 = `defiler NAS v7 demarre`;
if (s.indexOf(V6) === -1) { console.log(`VERSION v6 INTROUVABLE`); process.exit(1); }
var out = s.slice(0, i1) + NB + s.slice(i2 + AEND.length);
out = out.replace(V6, V7);
fs.writeFileSync(p, out);
console.log(`PATCH OK (defiler v7 : reference = question precedente)`);
