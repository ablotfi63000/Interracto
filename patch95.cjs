var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Participant.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
if (s.indexOf(`spamGuard`) !== -1) { console.log(`DEJA APPLIQUEE (anti-spam)`); process.exit(0); }
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var A1O = `  const actIdRef = useRef(null);`;
A1O = dec(A1O);
var A1W = `  const actIdRef = useRef(null);
  const lastSentRef = useRef(0);
  const spamGuard = () => {
    if (Date.now() - lastSentRef.current < 5000) { setError(~Trop rapide ! Patientez quelques secondes.~); return false; }
    lastSentRef.current = Date.now();
    return true;
  };`;
A1W = dec(A1W);
if (s.indexOf(A1O) === -1) { console.log(`ANCRE A1OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A1O) !== s.lastIndexOf(A1O)) { console.log(`ANCRE A1OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A1O, A1W);
var A2O = `    if (!b || !pres) return;`;
A2O = dec(A2O);
var A2W = `    if (!b || !pres || !spamGuard()) return;`;
A2W = dec(A2W);
if (s.indexOf(A2O) === -1) { console.log(`ANCRE A2OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A2O) !== s.lastIndexOf(A2O)) { console.log(`ANCRE A2OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A2O, A2W);
var A3O = `  const react = async (emoji) => {
    if (!pres) return;`;
A3O = dec(A3O);
var A3W = `  const react = async (emoji) => {
    if (!pres || !spamGuard()) return;`;
A3W = dec(A3W);
if (s.indexOf(A3O) === -1) { console.log(`ANCRE A3OLD INTROUVABLE`); process.exit(1); }
if (s.indexOf(A3O) !== s.lastIndexOf(A3O)) { console.log(`ANCRE A3OLD NON UNIQUE`); process.exit(1); }
s = s.replace(A3O, A3W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (anti-spam 5 s sur questions et reactions)`);
