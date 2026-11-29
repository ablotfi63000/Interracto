var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`errA`) !== -1) { console.log(`DEJA APPLIQUEE (erreurs visibles)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var O1 = `    const { data: act } = await supabase
      .from(~activities~)
      .insert({`;
O1 = dec(O1);
var W1 = `    const { data: act, error: errA } = await supabase
      .from(~activities~)
      .insert({`;
W1 = dec(W1);
if (s.indexOf(O1) === -1) { console.log(`ANCRE A1OLD INTROUVABLE`); process.exit(1); }
s = s.replace(O1, W1);
var O2 = `      .single();
    if (![~cloud~, ~open~, ~rating~].includes(form.kind)) {`;
O2 = dec(O2);
var W2 = `      .single();
    if (!act) { setMsg(~Erreur ajout question : ~ + (errA ? errA.message : ~inconnue~)); return; }
    if (![~cloud~, ~open~, ~rating~].includes(form.kind)) {`;
W2 = dec(W2);
if (s.indexOf(O2) === -1) { console.log(`ANCRE A2OLD INTROUVABLE`); process.exit(1); }
s = s.replace(O2, W2);
var O3 = `        const { data: act } = await supabase.from(~activities~).insert({`;
O3 = dec(O3);
var W3 = `        const { data: act, error: errB } = await supabase.from(~activities~).insert({`;
W3 = dec(W3);
if (s.indexOf(O3) === -1) { console.log(`ANCRE A3OLD INTROUVABLE`); process.exit(1); }
s = s.replace(O3, W3);
var O4 = `        }).select().single();
        if (!isCloud && !isFree) {`;
O4 = dec(O4);
var W4 = `        }).select().single();
        if (!act) { ko++; continue; }
        if (!isCloud && !isFree) {`;
W4 = dec(W4);
if (s.indexOf(O4) === -1) { console.log(`ANCRE A4OLD INTROUVABLE`); process.exit(1); }
s = s.replace(O4, W4);
fs.writeFileSync(p, s);
console.log(`PATCH OK (erreurs d ajout affichees)`);
