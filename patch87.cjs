var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var pC = F + `app` + F + `src` + F + `styles.css`;
var c = fs.readFileSync(pC, String.fromCharCode(117,116,102,56));
if (c.indexOf(`padding-bottom: 170px`) !== -1) { console.log(`DEJA APPLIQUEE (reserve 170px)`); process.exit(0); }
var O = `.hostwrap { padding-bottom: 84px; }`;
if (c.indexOf(O) === -1) { console.log(`ANCRE HOSTWRAP INTROUVABLE`); process.exit(1); }
c = c.replace(O, `.hostwrap { padding-bottom: 170px; }`);
fs.writeFileSync(pC, c);
console.log(`PATCH OK (reserve bas de page 170px)`);
