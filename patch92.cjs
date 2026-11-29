var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`Tout nettoyer`) !== -1) { console.log(`DEJA APPLIQUEE (tout nettoyer)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var A1O = `  const delQ = async (q) => { await supabase.from(~questions~).delete().eq(~id~, q.id); loadStuQs(); };`;
A1O = dec(A1O);
var A1W = `  const delQ = async (q) => { await supabase.from(~questions~).delete().eq(~id~, q.id); loadStuQs(); };
  const clearQs = async () => { if (!window.confirm(~Effacer toutes les questions des eleves de la seance ?~)) return; const { error } = await supabase.from(~questions~).delete().eq(~presentation_id~, presId); if (error) { setMsg(~Nettoyage impossible : ~ + error.message); return; } setMsg(~Questions des eleves nettoyees.~); loadStuQs(); };`;
A1W = dec(A1W);
if (s.indexOf(A1O) === -1) { console.log(`ANCRE A1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A1O) !== s.lastIndexOf(A1O)) { console.log(`ANCRE A1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A1O, A1W);
var A2O = `        <h3>Questions des eleves ({stuQs.filter((q) => !q.answered).length})</h3>`;
A2O = dec(A2O);
var A2W = `        <h3>Questions des eleves ({stuQs.filter((q) => !q.answered).length})</h3>
        {stuQs.length > 0 && <button className=~btn slim~ onClick={clearQs}>Tout nettoyer</button>}`;
A2W = dec(A2W);
if (s.indexOf(A2O) === -1) { console.log(`ANCRE A2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A2O) !== s.lastIndexOf(A2O)) { console.log(`ANCRE A2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A2O, A2W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (bouton tout nettoyer)`);
