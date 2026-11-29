var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var pH = F + `app` + F + `src` + F + `Host.jsx`;
var pP = F + `app` + F + `src` + F + `Participant.jsx`;
var s = fs.readFileSync(pH, String.fromCharCode(117,116,102,56));
var t = fs.readFileSync(pP, String.fromCharCode(117,116,102,56));
if (s.indexOf(`setAllowQ`) !== -1) { console.log(`DEJA APPLIQUEE (interrupteur questions)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var PA1O = `        .select(~id, current_activity_id, ended, teams, title~)`;
PA1O = dec(PA1O);
var PA1W = `        .select(~id, current_activity_id, ended, teams, title, allow_questions~)`;
PA1W = dec(PA1W);
if (t.indexOf(PA1O) === -1) { console.log(`ANCRE PA1OLD INTROUVABLE`); process.exit(1); }
t = t.replace(PA1O, PA1W);
var PA2O = `      {!ended && pres && (
        <div className=~card narrow~ style={{ marginTop: ~14px~, textAlign: ~left~ }}>`;
PA2O = dec(PA2O);
var PA2W = `      {!ended && pres && pres.allow_questions !== false && (
        <div className=~card narrow~ style={{ marginTop: ~14px~, textAlign: ~left~ }}>`;
PA2W = dec(PA2W);
if (t.indexOf(PA2O) === -1) { console.log(`ANCRE PA2OLD INTROUVABLE`); process.exit(1); }
t = t.replace(PA2O, PA2W);
var HA1O = `      .select(~id, current_activity_id~)`;
HA1O = dec(HA1O);
var HA1W = `      .select(~id, current_activity_id, allow_questions~)`;
HA1W = dec(HA1W);
if (s.indexOf(HA1O) === -1) { console.log(`ANCRE HA1OLD INTROUVABLE`); process.exit(1); }
s = s.replace(HA1O, HA1W);
var HA2O = `    setPresId(pres.id);`;
HA2O = dec(HA2O);
var HA2W = `    setPresId(pres.id);
    setAllowQ(pres.allow_questions !== false);`;
HA2W = dec(HA2W);
if (s.indexOf(HA2O) === -1) { console.log(`ANCRE HA2OLD INTROUVABLE`); process.exit(1); }
s = s.replace(HA2O, HA2W);
var HA3O = `  const [stuQs, setStuQs] = useState([]);`;
HA3O = dec(HA3O);
var HA3W = `  const [stuQs, setStuQs] = useState([]);
  const [allowQ, setAllowQ] = useState(true);`;
HA3W = dec(HA3W);
if (s.indexOf(HA3O) === -1) { console.log(`ANCRE HA3OLD INTROUVABLE`); process.exit(1); }
s = s.replace(HA3O, HA3W);
var HA4O = `        <h3>Questions des eleves ({stuQs.filter((q) => !q.answered).length})</h3>`;
HA4O = dec(HA4O);
var HA4W = `        <h3>Questions des eleves ({stuQs.filter((q) => !q.answered).length})</h3>
        <button className={~btn slim~ + (allowQ ? ~ good~ : ~~)} onClick={() => { const v = !allowQ; setAllowQ(v); supabase.from(~presentations~).update({ allow_questions: v }).eq(~id~, presId); }}>{allowQ ? ~Autorisees~ : ~Bloquees~}</button>`;
HA4W = dec(HA4W);
if (s.indexOf(HA4O) === -1) { console.log(`ANCRE HA4OLD INTROUVABLE`); process.exit(1); }
s = s.replace(HA4O, HA4W);
fs.writeFileSync(pH, s);
fs.writeFileSync(pP, t);
console.log(`PATCH OK (interrupteur questions eleves)`);
