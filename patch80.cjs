var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`Erreur interrupteur`) !== -1) { console.log(`DEJA APPLIQUEE (interrupteur verbeux)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var O = `        <button className={~btn slim~ + (allowQ ? ~ good~ : ~~)} onClick={() => { const v = !allowQ; setAllowQ(v); supabase.from(~presentations~).update({ allow_questions: v }).eq(~id~, presId); }}>{allowQ ? ~Autorisees~ : ~Bloquees~}</button>`;
O = dec(O);
var W = `        <button className={~btn slim~ + (allowQ ? ~ good~ : ~~)} onClick={async () => { const v = !allowQ; const { error } = await supabase.from(~presentations~).update({ allow_questions: v }).eq(~id~, presId); if (error) { setMsg(~Erreur interrupteur : ~ + error.message); return; } setAllowQ(v); }}>{allowQ ? ~Autorisees~ : ~Bloquees~}</button>`;
W = dec(W);
if (s.indexOf(O) === -1) { console.log(`ANCRE B1 INTROUVABLE (rustine 79 requise)`); process.exit(1); }
s = s.replace(O, W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (interrupteur verbeux)`);
