import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

export default function Login() {
  const [mode, setMode] = useState("in");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setMode("renew");
    const sub = supabase.auth.onAuthStateChange((evt) => {
      if (evt === "PASSWORD_RECOVERY") setMode("renew");
    });
    return () => { sub.data.subscription.unsubscribe(); };
  }, []);

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
    setMsg(error ? "Erreur : " + error.message : "");
  };
  const signUp = async () => {
    const { error } = await supabase.auth.signUp({ email: email.trim(), password: pass });
    setMsg(error ? "Erreur : " + error.message : "Compte cree. Si un email de confirmation arrive, cliquez dessus puis connectez-vous.");
  };
  const forgot = async () => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + window.location.pathname });
    setMsg(error ? "Erreur : " + error.message : "Lien envoye. Verifiez votre boite email et cliquez sur le lien recu.");
  };
  const renew = async () => {
    const { error } = await supabase.auth.updateUser({ password: pass });
    setMsg(error ? "Erreur : " + error.message : "Mot de passe modifie. Vous pouvez ouvrir l outil normalement.");
  };

  return (
    <div className="wrap center">
      <div className="card narrow">
        <h1>Interacto</h1>
        <p className="muted">Acces presentateur</p>
        {mode === "renew" ? (
          <div>
            <p className="muted">Definissez votre nouveau mot de passe.</p>
            <input className="input" type="password" placeholder="Nouveau mot de passe" value={pass} onChange={(e) => setPass(e.target.value)} />
            <button className="btn primary full" onClick={renew}>Valider</button>
          </div>
        ) : (
          <div>
            <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className="input" type="password" placeholder="Mot de passe" value={pass} onChange={(e) => setPass(e.target.value)} />
            {mode === "in" && <button className="btn primary full" onClick={signIn}>Connexion</button>}
            {mode === "up" && <button className="btn primary full" onClick={signUp}>Creer mon compte</button>}
            {mode === "fg" && <button className="btn primary full" onClick={forgot}>Envoyer le lien</button>}
            <p className="muted small mt">
              {mode === "in" ? (
                <span>
                  <button className="btn slim" onClick={() => setMode("fg")}>Mot de passe oublie</button>
                </span>
              ) : (
                <button className="btn slim" onClick={() => setMode("in")}>Retour a la connexion</button>
              )}
            </p>
          </div>
        )}
        {msg && <p className="error">{msg}</p>}
      </div>
    </div>
  );
}
