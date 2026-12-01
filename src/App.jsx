import { Suspense, lazy, useEffect, useState } from "react";
import Home from "./Home.jsx";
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

export default function App() {
  const hash = useHash();
  return (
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
  );
}
