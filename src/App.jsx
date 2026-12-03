import { Suspense, lazy, useEffect, useState } from "react";
import Home from "./Home.jsx";
import { supabase } from "./lib/supabase.js";
const Host = lazy(() => import("./Host.jsx")); /* LAZY125 */
const Participant = lazy(() => import("./Participant.jsx"));
const Telecommande = lazy(() => import("./T.jsx"));

function useHash() {
  const [hash, setHash] = useState(window.location.hash.slice(1) || "/");
  useEffect(() => {
    const on = () => setHash(window.location.hash.slice(1) || "/");
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

let netWasOff = false;
function useNet() { const [net, setNet] = useState(true); const [back, setBack] = useState(false); const check = async () => { const { error } = await supabase.from("presentations").select("code", { head: true, count: "exact" }); const ok = !error; if (ok && netWasOff) { setBack(true); setTimeout(() => setBack(false), 4000); } netWasOff = !ok; setNet(ok); }; useEffect(() => { check(); const t = setInterval(check, 15000); return () => clearInterval(t); }, []); return [net, back]; }
export default function App() {
  const hash = useHash();
  const [net, back] = useNet();
  return (
    <>
    {!net && (<div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 99999, background: "#7f1d1d", color: "#fecaca", padding: "10px", font: "12px monospace", textAlign: "center" }}>Connexion a la base perdue ou page perimee : rechargez la page (T20NET)</div>)}
    <span style={{ position: "fixed", top: 8, right: 8, zIndex: 99998, width: 9, height: 9, borderRadius: "50%", background: net ? "#16a34a" : "#dc2626", opacity: 0.65 }} />
    {back && (<div style={{ position: "fixed", bottom: 12, left: "50%", transform: "translateX(-50%)", zIndex: 99999, background: "#14532d", color: "#bbf7d0", padding: "8px 16px", borderRadius: "999px", font: "13px monospace" }}>Reconnecte a la base</div>)}
    <Suspense fallback={<div className="wrap center"><p className="muted big waiting">Chargement...</p></div>}>
      {hash.startsWith("/host/") ? (
        <Host code={hash.slice(6)} />
      ) : hash.startsWith("/t/") ? (
        <Telecommande code={hash.slice(3)} />
      ) : hash.startsWith("/j/") ? (
        <Participant code={hash.slice(3)} />
      ) : (
        <Home />
      )}
    </Suspense>
    </>
  );
}
