var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var O = `    await supabase.from(~activities~).update({ duration_sec: s, opened_at: new Date().toISOString() }).eq(~id~, current.id);
    try { localStorage.setItem(~interacto_durn~, String(s)); } catch (e) {}`;
O = dec(O);
var W = `    await supabase.from(~activities~).update({ duration_sec: s, opened_at: new Date().toISOString() }).eq(~id~, current.id);
    try { await supabase.from(~activities~).update({ duration_sec: s }).eq(~presentation_id~, presId).is(~opened_at~, null); } catch (e) {}
    try { localStorage.setItem(~interacto_durn~, String(s)); } catch (e) {}`;
W = dec(W);
if (s.indexOf(O) !== -1) {
  s = s.replace(O, W);
  fs.writeFileSync(p, s);
  console.log(`PATCH OK (tempo applique aux questions a venir)`);
} else if (s.indexOf(`presId).is(`) !== -1) {
  console.log(`DEJA APPLIQUEE (tempo defile)`);
} else {
  console.log(`ANCRE SETDUR INTROUVABLE (rustine 90 requise)`);
  process.exit(1);
}
