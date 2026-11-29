const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const OS = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let os = fs.readFileSync(OS, String.fromCharCode(117,116,102,56));
const BROKEN = [
  String.fromCharCode(32,32,32,32,32,32,58,32,99,117,114,114,101,110,116,63,46,107,105,110,100,32,61,61,61,32) + Q + String.fromCharCode(114,97,116,105,110,103) + Q,
  String.fromCharCode(32,32,32,32,32,32,63,32,114,97,116,105,110,103,115,46,108,101,110,103,116,104),
  String.fromCharCode(32,32,32,32,32,32,58,32,99,117,114,114,101,110,116),
  String.fromCharCode(32,32,32,32,32,32,58,32,99,117,114,114,101,110,116,63,46,107,105,110,100,32,61,61,61,32) + Q + String.fromCharCode(114,97,110,107) + Q
].join(String.fromCharCode(10));
const FIXED = [
  String.fromCharCode(32,32,32,32,32,32,58,32,99,117,114,114,101,110,116,63,46,107,105,110,100,32,61,61,61,32) + Q + String.fromCharCode(114,97,116,105,110,103) + Q,
  String.fromCharCode(32,32,32,32,32,32,63,32,114,97,116,105,110,103,115,46,108,101,110,103,116,104),
  String.fromCharCode(32,32,32,32,32,32,58,32,99,117,114,114,101,110,116,63,46,107,105,110,100,32,61,61,61,32) + Q + String.fromCharCode(114,97,110,107) + Q
].join(String.fromCharCode(10));
if (os.includes(FIXED)) { console.log(String.fromCharCode(68,69,74,65,32,65,80,80,76,73,81,85,69)); process.exit(0); }
if (!os.includes(BROKEN)) { console.log(String.fromCharCode(65,78,67,82,69,32,78,79,78,32,84,82,79,85,86,69,69)); process.exit(1); }
os = os.replace(BROKEN, FIXED);
fs.writeFileSync(OS, os);
console.log(String.fromCharCode(80,65,84,67,72,32,79,75,32,40,114,101,112,97,114,97,116,105,111,110,32,116,111,116,97,108,86,111,116,101,115,41));
