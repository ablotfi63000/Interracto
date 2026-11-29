var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var pC = F + `app` + F + `src` + F + `styles.css`;
var c = fs.readFileSync(pC, String.fromCharCode(117,116,102,56));
if (c.indexOf(`.row.wrap.ctrlbar { flex-direction: row;`) !== -1) { console.log(`DEJA APPLIQUEE (ctrlbar horizontale)`); process.exit(0); }
var O = `.row.wrap.ctrlbar { flex-wrap: nowrap; overflow-x: auto; }`;
if (c.indexOf(O) === -1) { console.log(`ANCRE CTRLBAR INTROUVABLE (rustine 88 requise)`); process.exit(1); }
c = c.replace(O, `.row.wrap.ctrlbar { flex-direction: row; flex-wrap: nowrap; overflow-x: auto; }`);
fs.writeFileSync(pC, c);
console.log(`PATCH OK (telecommande horizontale)`);
