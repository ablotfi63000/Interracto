const fs = require(String.fromCharCode(102,115));
const Q = String.fromCharCode(34);
const L = String.fromCharCode(47,97,112,112,47,115,114,99,47,76,111,103,105,110,46,106,115,120);
const H = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,109,101,46,106,115,120);
const S = String.fromCharCode(47,97,112,112,47,115,114,99,47,72,111,115,116,46,106,115,120);
let h = fs.readFileSync(H, String.fromCharCode(117,116,102,56));
let s = fs.readFileSync(S, String.fromCharCode(117,116,102,56));
if (s.includes(`HostInner`)) { console.log(`DEJA APPLIQUE`); process.exit(0); }
fs.writeFileSync(L, `import { useEffect, useState } from ${Q}react${Q};
import { supabase } from ${Q}./lib/supabase.js${Q};

export default function Login() {
  const [mode, setMode] = useState(${Q}in${Q});
  const [email, setEmail] = useState(${Q}${Q});
  const [pass, setPass] = useState(${Q}${Q});
  const [msg, setMsg] = useState(${Q}${Q});

  useEffect(() => {
    if (window.location.hash.includes(${Q}type=recovery${Q})) setMode(${Q}renew${Q});
    const sub = supabase.auth.onAuthStateChange((evt) => {
      if (evt === ${Q}PASSWORD_RECOVERY${Q}) setMode(${Q}renew${Q});
    });
    return () => { sub.data.subscription.unsubscribe(); };
  }, []);

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
    setMsg(error ? ${Q}Erreur : ${Q} + error.message : ${Q}${Q});
  };
  const signUp = async () => {
    const { error } = await supabase.auth.signUp({ email: email.trim(), password: pass });
    setMsg(error ? ${Q}Erreur : ${Q} + error.message : ${Q}Compte cree. Si un email de confirmation arrive, cliquez dessus puis connectez-vous.${Q});
  };
  const forgot = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + window.location.pathname });
    setMsg(error ? ${Q}Erreur : ${Q} + error.message : ${Q}Lien envoye. Verifiez votre boite email et cliquez sur le lien recu.${Q});
  };
  const renew = async () => {
    const { error } = await supabase.auth.updateUser({ password: pass });
    setMsg(error ? ${Q}Erreur : ${Q} + error.message : ${Q}Mot de passe modifie. Vous pouvez ouvrir l outil normalement.${Q});
  };

  return (
    <div className=${Q}wrap center${Q}>
      <div className=${Q}card narrow${Q}>
        <h1>Interacto</h1>
        <p className=${Q}muted${Q}>Acces presentateur</p>
        {mode === ${Q}renew${Q} ? (
          <div>
            <p className=${Q}muted${Q}>Definissez votre nouveau mot de passe.</p>
            <input className=${Q}input${Q} type=${Q}password${Q} placeholder=${Q}Nouveau mot de passe${Q} value={pass} onChange={(e) => setPass(e.target.value)} />
            <button className=${Q}btn primary full${Q} onClick={renew}>Valider</button>
          </div>
        ) : (
          <div>
            <input className=${Q}input${Q} type=${Q}email${Q} placeholder=${Q}Email${Q} value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className=${Q}input${Q} type=${Q}password${Q} placeholder=${Q}Mot de passe${Q} value={pass} onChange={(e) => setPass(e.target.value)} />
            {mode === ${Q}in${Q} && <button className=${Q}btn primary full${Q} onClick={signIn}>Connexion</button>}
            {mode === ${Q}up${Q} && <button className=${Q}btn primary full${Q} onClick={signUp}>Creer mon compte</button>}
            {mode === ${Q}fg${Q} && <button className=${Q}btn primary full${Q} onClick={forgot}>Envoyer le lien</button>}
            <p className=${Q}muted small mt${Q}>
              {mode === ${Q}in${Q} ? (
                <span>
                  <button className=${Q}btn slim${Q} onClick={() => setMode(${Q}up${Q})}>Creer un compte</button>
                  <button className=${Q}btn slim${Q} onClick={() => setMode(${Q}fg${Q})}>Mot de passe oublie</button>
                </span>
              ) : (
                <button className=${Q}btn slim${Q} onClick={() => setMode(${Q}in${Q})}>Retour a la connexion</button>
              )}
            </p>
          </div>
        )}
        {msg && <p className=${Q}error${Q}>{msg}</p>}
      </div>
    </div>
  );
}
`);
console.log(`Login.jsx cree`);
const ha1 = `import { supabase } from ${Q}./lib/supabase.js${Q};`;
const hb1 = `import { supabase } from ${Q}./lib/supabase.js${Q};
import Login from ${Q}./Login.jsx${Q};`;
const ha2 = `  const [ntitle, setNtitle] = useState(${Q}${Q});`;
const hb2 = `  const [ntitle, setNtitle] = useState(${Q}${Q});
  const [me, setMe] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setMe(data.session ? data.session.user : null); });
    const sub = supabase.auth.onAuthStateChange((evt, s) => { setMe(s ? s.user : null); });
    return () => { sub.data.subscription.unsubscribe(); };
  }, []);`;
const ha3 = `  const typed = code.replace(/\\D/g, ${Q}${Q});`;
const hb3 = `  if (me === undefined) return null;
  if (!me || window.location.hash.includes(${Q}type=recovery${Q})) return <Login />;
  const typed = code.replace(/\\D/g, ${Q}${Q});`;
const sa1 = `import { supabase, baseUrl } from ${Q}./lib/supabase.js${Q};`;
const sb1 = `import { supabase, baseUrl } from ${Q}./lib/supabase.js${Q};
import Login from ${Q}./Login.jsx${Q};`;
const sa2 = `export default function Host({ code }) {`;
const sb2 = `export default function Host(props) {
  const [me, setMe] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setMe(data.session ? data.session.user : null); });
    const sub = supabase.auth.onAuthStateChange((evt, s) => { setMe(s ? s.user : null); });
    return () => { sub.data.subscription.unsubscribe(); };
  }, []);
  if (me === undefined) return null;
  if (!me || window.location.hash.includes(${Q}type=recovery${Q})) return <Login />;
  return <HostInner {...props} />;
}

function HostInner({ code }) {`;
const n1 = h.split(ha1).length - 1;
if (n1 !== 1) { console.log(`BLOC 1 INTROUVABLE (` + n1 + `)`); process.exit(1); }
h = h.split(ha1).join(hb1);
const n2 = h.split(ha2).length - 1;
if (n2 !== 1) { console.log(`BLOC 2 INTROUVABLE (` + n2 + `)`); process.exit(1); }
h = h.split(ha2).join(hb2);
const n3 = h.split(ha3).length - 1;
if (n3 !== 1) { console.log(`BLOC 3 INTROUVABLE (` + n3 + `)`); process.exit(1); }
h = h.split(ha3).join(hb3);
const n4 = s.split(sa1).length - 1;
if (n4 !== 1) { console.log(`BLOC 4 INTROUVABLE (` + n4 + `)`); process.exit(1); }
s = s.split(sa1).join(sb1);
const n5 = s.split(sa2).length - 1;
if (n5 !== 1) { console.log(`BLOC 5 INTROUVABLE (` + n5 + `)`); process.exit(1); }
s = s.split(sa2).join(sb2);
fs.writeFileSync(H, h);
fs.writeFileSync(S, s);
console.log(`PATCH OK (connexion presentateur obligatoire)`);
