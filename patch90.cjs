var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`interacto_durn`) !== -1) { console.log(`DEJA APPLIQUEE (memo chrono)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var A1O = `  async function setDur(s) {
    if (!current || current.status !== ~open~) return;
    await supabase.from(~activities~).update({ duration_sec: s, opened_at: new Date().toISOString() }).eq(~id~, current.id);
    setCurrent((c) => (c ? { ...c, duration_sec: s, opened_at: new Date().toISOString() } : c));
  }`;
A1O = dec(A1O);
var A1W = `  async function setDur(s) {
    if (!current || current.status !== ~open~) return;
    await supabase.from(~activities~).update({ duration_sec: s, opened_at: new Date().toISOString() }).eq(~id~, current.id);
    try { localStorage.setItem(~interacto_durn~, String(s)); } catch (e) {}
    setCurrent((c) => (c ? { ...c, duration_sec: s, opened_at: new Date().toISOString() } : c));
  }`;
A1W = dec(A1W);
if (s.indexOf(A1O) === -1) { console.log(`ANCRE A1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A1O) !== s.lastIndexOf(A1O)) { console.log(`ANCRE A1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A1O, A1W);
var A2O = `    duration: 30,`;
A2O = dec(A2O);
var A2W = `    duration: Number(localStorage.getItem(~interacto_durn~)) || 30,`;
A2W = dec(A2W);
if (s.indexOf(A2O) === -1) { console.log(`ANCRE A2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A2O) !== s.lastIndexOf(A2O)) { console.log(`ANCRE A2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A2O, A2W);
var A3O = `          duration_sec: type === ~quiz~ || type === ~rating~ ? 30 : null,`;
A3O = dec(A3O);
var A3W = `          duration_sec: type === ~quiz~ || type === ~rating~ ? (Number(localStorage.getItem(~interacto_durn~)) || 30) : null,`;
A3W = dec(A3W);
if (s.indexOf(A3O) === -1) { console.log(`ANCRE A3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A3O) !== s.lastIndexOf(A3O)) { console.log(`ANCRE A3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A3O, A3W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (memo du chrono)`);
