import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";
import Login from "./Login.jsx";
import { APP_VERSION } from "./version";

const fmtDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
};

export default function Home() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recent, setRecent] = useState([]);
  const [ntitle, setNtitle] = useState("");
  const [nteams, setNteams] = useState("");
  const [me, setMe] = useState(undefined);
  const [light, setLight] = useState(localStorage.getItem("interacto_theme") === "light");
  useEffect(() => { document.body.classList.toggle("light", light); }, [light]);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setMe(data.session ? data.session.user : null); });
    const sub = supabase.auth.onAuthStateChange((evt, s) => { setMe(s ? s.user : null); });
    return () => { sub.data.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    supabase
      .from("presentations")
      .select("code, created_at, title, ended")
      .order("created_at", { ascending: false })
      .limit(12)
      .then(({ data, error }) => {
        if (!error) setRecent(data ?? []);
      });
  }, []);

  useEffect(() => { supabase.from("presentations").update({ ended: true }).eq("ended", false).lt("created_at", new Date(Date.now() - 7 * 86400000).toISOString()).then(() => {}); }, []); // T20NET purge
  const createSession = async () => {
    setBusy(true);
    setError("");
    const newCode = String(Math.floor(100000 + Math.random() * 900000));
    const { error: err } = await supabase
      .from("presentations")
      .insert({ code: newCode, title: ntitle.trim() || null, teams: Math.min(8, Math.max(0, parseInt(nteams, 10) || 0)) });
    setBusy(false);
    if (err) {
      setError("Création impossible : " + err.message);
      return;
    }
    window.location.hash = "#/host/" + newCode;
  };
  const removeSession = async (c) => {
    if (!window.confirm("Supprimer la session " + c + " et toutes ses données ?")) return;
    const { data: pres } = await supabase.from("presentations").select("id").eq("code", c).single();
    if (!pres) { setError("Session introuvable."); return; }
    const { data: acts } = await supabase.from("activities").select("id").eq("presentation_id", pres.id);
    const ids = (acts ?? []).map((a) => a.id);
    if (ids.length) { await supabase.from("responses").delete().in("activity_id", ids); await supabase.from("options").delete().in("activity_id", ids); }
    const d1 = await supabase.from("activities").delete().eq("presentation_id", pres.id);
    const d2 = await supabase.from("questions").delete().eq("presentation_id", pres.id);
    const d3 = await supabase.from("reactions").delete().eq("presentation_id", pres.id);
    const d4 = await supabase.from("presentations").delete().eq("id", pres.id);
    const errD = d1.error || d2.error || d3.error || d4.error;
    if (errD) { setError("Suppression impossible : " + errD.message); return; } /* DEL124 */
    setRecent((r) => r.filter((s) => s.code !== c));
  };
  const duplicateSession = async (c) => {
    setBusy(true);
    setError("");
    const { data: pres } = await supabase.from("presentations").select("id, title, teams").eq("code", c).single();
    if (!pres) { setBusy(false); setError("Session introuvable."); return; }
    const newCode = String(Math.floor(100000 + Math.random() * 900000));
    const { data: np } = await supabase.from("presentations").insert({ code: newCode, title: pres.title, teams: pres.teams ?? 0 }).select().single();
    if (!np) { setBusy(false); setError("Duplication impossible."); return; }
    const { data: acts } = await supabase.from("activities").select("*").eq("presentation_id", pres.id).order("position");
    for (const a of acts ?? []) {
      const { data: na } = await supabase.from("activities").insert({
        presentation_id: np.id,
        kind: a.kind,
        question: a.question,
        category: a.category ?? null,
        multi: a.multi ?? false,
        duration_sec: a.duration_sec,
        position: a.position,
        status: "closed",
        image_url: a.image_url ?? null,
        explanation: a.explanation ?? null
      }).select().single();
      if (!na) continue;
      const { data: opts } = await supabase.from("options").select("*").eq("activity_id", a.id).order("position");
      if (opts?.length) {
        const { data: no } = await supabase.from("options").insert(opts.map((o) => ({ activity_id: na.id, label: o.label, position: o.position, is_correct: o.is_correct ?? false }))).select();
        if (!a.multi && a.correct_id && no) {
          const src = opts.find((x) => x.id === a.correct_id);
          const good = src ? no.find((x) => x.label === src.label) : null;
          if (good) await supabase.from("activities").update({ correct_id: good.id }).eq("id", na.id);
        }
      }
    }
    setBusy(false);
    goTo("host", newCode);
  };

  const goTo = (prefix, c) => {
    window.location.hash = "#/" + prefix + "/" + c;
  };

  if (me === undefined) return null;
  if (!me || window.location.hash.includes("type=recovery")) return <Login />;
  const typed = code.replace(/\D/g, "");

  return (
    <div className="wrap center">
      <div className="card narrow">
        <div className="row spread" style={{ alignItems: "center" }}>
          <h1>Interacto <span className="ver">1.3 {APP_VERSION}</span> <span className="byline">By Dr A. BELHAKEM</span></h1>
          <button
            className="btn slim"
            onClick={() => { const v = !light; setLight(v); localStorage.setItem("interacto_theme", v ? "light" : "dark"); }}
          >
            {light ? "Mode sombre" : "Mode clair"}
          </button>
        </div>
        <p className="muted">Sondages, quiz et nuages de mots en direct. Gratuit, sans compte.</p>

        <input
          className="input title-input"
          placeholder="Titre de la séance (optionnel)"
          value={ntitle}
          onChange={(e) => setNtitle(e.target.value)}
        />
        <input
          className="input"
          placeholder="Nombre d equipes (optionnel, 2 a 8)"
          value={nteams}
          onChange={(e) => setNteams(e.target.value.replace(/\D/g, "").slice(0, 1))}
        />
        <button className="btn primary full" onClick={createSession} disabled={busy}>
          {busy ? "Création..." : "Créer une session présentateur"}
        </button>

        <div className="sep">ou</div>

        <input
          className="input"
          placeholder="Code à 6 chiffres"
          inputMode="numeric"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        />
        <div className="row gap">
          <button
            className="btn full"
            onClick={() => (typed.length === 6 ? goTo("host", typed) : setError("Entrez un code à 6 chiffres"))}
          >
            Ouvrir la session
          </button>
          <button
            className="btn primary full"
            onClick={() => (typed.length === 6 ? goTo("j", typed) : setError("Entrez un code à 6 chiffres"))}
          >
            Rejoindre
          </button>
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn slim mt" onClick={() => supabase.auth.signOut()}>Se deconnecter</button>
      </div>

      {recent.length > 0 && (
        <div className="card">
          <h3>Sessions récentes</h3>
          {recent.map((s) => (
            <div key={s.code} className="row spread wrap">
              <div>
                <span className="recent-code">{s.code.slice(0, 3)} {s.code.slice(3)}</span>
                {s.title && <p className="muted small recent-title"><b>{s.title}</b></p>}
                {s.created_at && <p className="muted small">{fmtDate(s.created_at)}</p>}
              </div>
                            <div className="row">
                <button className="btn slim" onClick={() => goTo("host", s.code)}>Présentateur</button>
                <button className="btn slim" onClick={() => goTo("j", s.code)}>Rejoindre</button>
                <button className="btn slim" onClick={() => { window.location.hash = "#/host/" + s.code; }}>Ouvrir</button>
                <button className="btn slim" onClick={() => duplicateSession(s.code)} disabled={busy}>Dupliquer</button>
                <button className="btn slim" onClick={() => removeSession(s.code)}>Supprimer</button>
              </div>
                
                
              
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
