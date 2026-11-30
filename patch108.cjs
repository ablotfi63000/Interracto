var Q = String.fromCharCode(34);
var F = String.fromCharCode(47);
var fs = require(String.fromCharCode(102,115));
var p = F + `app` + F + `src` + F + `Host.jsx`;
var s = fs.readFileSync(p, String.fromCharCode(117,116,102,56));
var T = String.fromCharCode(126);
var dec = (x) => x.split(T).join(Q);
var MKO = `                          })()}
                        </svg>
                        {(q.options ?? []).map((o, oi) => {`;
MKO = dec(MKO);
if (s.indexOf(MKO) === -1 && s.indexOf(`0 0 70 70`) !== -1) { console.log(`DEJA APPLIQUEE (etiquettes deja dans le svg)`); process.exit(0); }
var A1O = `                          })()}
                        </svg>
                        {(q.options ?? []).map((o, oi) => {`;
A1O = dec(A1O);
var A1W = `                          })()}
                        {(q.options ?? []).map((o, oi) => {`;
A1W = dec(A1W);
var A2O = `                            </g>
                          );
                        })}
                      </div>`;
A2O = dec(A2O);
var A2W = `                            </g>
                          );
                        })}
                        </svg>
                      </div>`;
A2W = dec(A2W);
if (s.indexOf(A1O) === -1) { console.log(`ANCRE A1 INTROUVABLE (rustine 107 requise)`); process.exit(1); }
if (s.indexOf(A2O) === -1) { console.log(`ANCRE A2 INTROUVABLE (rustine 107 requise)`); process.exit(1); }
if (s.indexOf(A1O) !== s.lastIndexOf(A1O)) { console.log(`ANCRE A1 NON UNIQUE`); process.exit(1); }
if (s.indexOf(A2O) !== s.lastIndexOf(A2O)) { console.log(`ANCRE A2 NON UNIQUE`); process.exit(1); }
s = s.replace(A1O, A1W);
s = s.replace(A2O, A2W);
fs.writeFileSync(p, s);
console.log(`PATCH OK (etiquettes du donut deplacees dans le svg)`);
