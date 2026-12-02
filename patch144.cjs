patch144.cjsconst fs = require(`fs`);
const CSS = `/app/src/styles.css`;
let s = fs.readFileSync(CSS, `utf8`);
if (s.includes(`.theme-clair .option`)) { console.log(`DEJA APPLIQUEE`); }
else {
  s = s + `

/* Rustine 144 : contraste des options et champs par theme */
.theme-clair .option { background: #ffffff; border-color: #9aa8bd; color: #1e293b; }
.theme-clair .option:hover { border-color: #0f4c81; }
.theme-clair .option.picked { background: #dcfce7; border-color: #16a34a; color: #052e16; }
.theme-clair .input { background: #ffffff; border-color: #9aa8bd; color: #1e293b; }
.theme-clair .expl { background: #eef2f7; color: #334155; border-left: 3px solid #0f4c81; }
.theme-clair .ok-msg { color: #166534; }
.theme-clair .error { color: #b91c1c; }
.theme-clair .timer { color: #b45309; }
.theme-pastel .option { background: #ffffff; border-color: #c9b3ef; color: #3b2d5f; }
.theme-pastel .option:hover { border-color: #7c3aed; }
.theme-pastel .option.picked { background: #dcfce7; border-color: #16a34a; color: #052e16; }
.theme-pastel .input { background: #ffffff; border-color: #c9b3ef; color: #3b2d5f; }
.theme-pastel .expl { background: #f6f0fe; color: #4c3d80; border-left: 3px solid #7c3aed; }
.theme-pastel .ok-msg { color: #166534; }
.theme-pastel .error { color: #b91c1c; }
.theme-pastel .timer { color: #92400e; }
.theme-kahoot .option { background: #ffe300; border-color: #ffe300; color: #3a0d73; }
.theme-kahoot .option:hover { border-color: #ffffff; }
.theme-kahoot .option.picked { background: #22c55e; border-color: #22c55e; color: #052e16; }
.theme-kahoot .input { background: #ffffff; border-color: #ffe300; color: #3a0d73; }
.theme-kahoot .expl { background: #2f1d52; color: #c9b8ff; border-left: 3px solid #ffe300; }
.theme-kahoot .ok-msg { color: #ffe300; }
.theme-neon .option { background: #120425; border-color: #00e5ff; color: #f0f9ff; }
.theme-neon .option:hover { border-color: #ff2bd6; }
.theme-neon .option.picked { background: rgba(0, 229, 255, 0.15); border-color: #00e5ff; color: #00e5ff; }
.theme-neon .input { background: #120425; border-color: #ff2bd6; color: #f0f9ff; }
.theme-neon .expl { background: #120425; color: #7dd3fc; border-left: 3px solid #ff2bd6; }`;
  fs.writeFileSync(CSS, s);
  console.log(`PATCH OK contrastes (CSS)`);
}
