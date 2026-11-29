var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`mergeKey`) !== -1) { console.log(`DEJA APPLIQUEE (fusion par pseudo)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var AH = `  async function showStats() {`;
var iH = s.indexOf(AH);
if (iH === -1) { console.log(`ANCRE SHOWSTATS INTROUVABLE`); process.exit(1); }
var HELPER = `  const mergeKey = (r) => {
    let t = norm(r.nickname || ~~);
    while (t.length > 1 && t.charCodeAt(t.length - 1) >= 48 && t.charCodeAt(t.length - 1) <= 57) t = t.slice(0, -1).trim();
    return t || r.participant_key || String(r.id);
  };`;
HELPER = dec(HELPER);
var O1 = `      const key = r.participant_key || r.id;`;
O1 = dec(O1);
var W1 = `      const key = mergeKey(r);`;
W1 = dec(W1);
if (s.indexOf(O1) === -1) { console.log(`ANCRE KEYOLD INTROUVABLE`); process.exit(1); }
s = s.replace(O1, W1);
var O2 = `      const n = new Set((resps ?? []).filter((r) => r.activity_id === a.id).map((r) => r.participant_key || String(r.id))).size;`;
O2 = dec(O2);
var W2 = `      const n = new Set((resps ?? []).filter((r) => r.activity_id === a.id).map((r) => mergeKey(r))).size;`;
W2 = dec(W2);
if (s.indexOf(O2) === -1) { console.log(`ANCRE PSTATOLD INTROUVABLE`); process.exit(1); }
s = s.replace(O2, W2);
var O3 = `    const scores = new Map();`;
O3 = dec(O3);
var W3 = `    const scores = new Map();
    const bdisp = new Map();`;
W3 = dec(W3);
if (s.indexOf(O3) === -1) { console.log(`ANCRE SCORESOLD INTROUVABLE`); process.exit(1); }
s = s.replace(O3, W3);
var O4 = `      const name = (r.nickname || r.participant_key).slice(0, 20);
      scores.set(name, (scores.get(name) ?? 0) + 1);`;
O4 = dec(O4);
var W4 = `      const k = mergeKey(r);
      const name = (r.nickname || r.participant_key).slice(0, 20);
      if (!bdisp.has(k)) bdisp.set(k, name);
      scores.set(k, (scores.get(k) ?? 0) + 1);`;
W4 = dec(W4);
if (s.indexOf(O4) === -1) { console.log(`ANCRE BNAMEOLD INTROUVABLE`); process.exit(1); }
s = s.replace(O4, W4);
var O5 = `    setBoard([...scores.entries()].sort((x, y) => y[1] - x[1]).slice(0, 10));`;
O5 = dec(O5);
var W5 = `    setBoard([...scores.entries()].sort((x, y) => y[1] - x[1]).slice(0, 10).map(([k, n]) => [bdisp.get(k) || k, n]));`;
W5 = dec(W5);
if (s.indexOf(O5) === -1) { console.log(`ANCRE SETBOARDOLD INTROUVABLE`); process.exit(1); }
s = s.replace(O5, W5);
s = s.slice(0, iH) + HELPER + String.fromCharCode(10) + s.slice(iH);
fs.writeFileSync(p, s);
console.log(`PATCH OK (fusion par pseudo)`);
