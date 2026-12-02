import React, { useEffect, useRef, useState } from "react";

const CLE_THEME = "iadebat_theme_v1";
const CLE_SENIOR = "iadebat_confort_senior_v1";

export function appliquerConfort() {
  try {
    const th = localStorage.getItem(CLE_THEME) === "clair" ? "clair" : "onyx";
    document.documentElement.dataset.theme = th;
    document.documentElement.classList.toggle("iad-senior", localStorage.getItem(CLE_SENIOR) === "1");
  } catch { /* ignore */ }
}

/** Clés de réglages sauvegardables (jamais les clés API ni les jetons). */
const sauvegardable = (k: string) => /^(iadebat_|alphabette_)/.test(k) && !/byok|key|cle|token|secret/i.test(k);

/** Un seul bouton discret « Confort & Avis » : thème Onyx / Clair, confort senior, sauvegarde, avis. */
export default function ConfortAvis() {
  const [ouvert, setOuvert] = useState(false);
  const [theme, setTheme] = useState<"onyx" | "clair">(() => { try { return localStorage.getItem(CLE_THEME) === "clair" ? "clair" : "onyx"; } catch { return "onyx"; } });
  const [senior, setSenior] = useState(() => { try { return localStorage.getItem(CLE_SENIOR) === "1"; } catch { return false; } });
  const [info, setInfo] = useState("");
  const fichier = useRef<HTMLInputElement>(null);

  useEffect(() => { appliquerConfort(); }, []);
  useEffect(() => { if (!ouvert) return; const f = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false); window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [ouvert]);

  const choisirTheme = (t: "onyx" | "clair") => { setTheme(t); try { localStorage.setItem(CLE_THEME, t); } catch { /* ignore */ } appliquerConfort(); };
  const basculerSenior = () => { const v = !senior; setSenior(v); try { localStorage.setItem(CLE_SENIOR, v ? "1" : "0"); } catch { /* ignore */ } appliquerConfort(); };
  const sauvegarder = () => {
    const out: Record<string, string> = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (sauvegardable(k)) out[k] = localStorage.getItem(k) || ""; } } catch { /* ignore */ }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
    a.download = "iadebat-sauvegarde.json"; a.click(); URL.revokeObjectURL(a.href);
    setInfo("Sauvegarde téléchargée (sans vos clés API).");
  };
  const restaurer = async (f?: File) => {
    if (!f) return;
    try {
      const d = JSON.parse(await f.text()); let n = 0;
      for (const [k, v] of Object.entries(d)) if (sauvegardable(k) && typeof v === "string") { localStorage.setItem(k, v); n++; }
      setInfo(`${n} réglage(s) restauré(s). Rechargement…`); setTimeout(() => location.reload(), 700);
    } catch { setInfo("Fichier illisible : rien n'a été changé."); }
  };

  const btn = "min-h-[48px] w-full rounded-xl border px-3 text-sm font-bold cursor-pointer";
  return (
    <>
      <button type="button" onClick={() => setOuvert(true)} data-testid="confort-avis" aria-haspopup="dialog"
        className="min-h-[48px] min-w-[48px] px-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-100 cursor-pointer">
        Confort &amp; Avis
      </button>
      {ouvert && (
        <div className="fixed inset-0 z-[2000] flex justify-end bg-black/60" onClick={() => setOuvert(false)}>
          <div role="dialog" aria-modal="true" aria-label="Confort et avis" onClick={e => e.stopPropagation()}
            className="iad-tiroir w-full max-w-sm h-full overflow-y-auto bg-[#0b0d12] border-l border-white/15 p-4 space-y-4 text-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Confort &amp; Avis</h2>
              <button onClick={() => setOuvert(false)} className="min-h-[48px] min-w-[48px] rounded-lg bg-white/10 cursor-pointer font-bold" aria-label="Fermer">✕</button>
            </div>
            <section aria-label="Thème" className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-300">Thème</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" aria-pressed={theme === "onyx"} onClick={() => choisirTheme("onyx")} className={`${btn} ${theme === "onyx" ? "border-[#00f5c4] bg-[#00f5c4]/15" : "border-white/20"}`}>Onyx (sombre)</button>
                <button type="button" aria-pressed={theme === "clair"} onClick={() => choisirTheme("clair")} data-testid="theme-clair" className={`${btn} ${theme === "clair" ? "border-[#00f5c4] bg-[#00f5c4]/15" : "border-white/20"}`}>Clair (lisible)</button>
              </div>
            </section>
            <button type="button" aria-pressed={senior} onClick={basculerSenior} data-testid="confort-senior" className={`${btn} ${senior ? "border-[#00f5c4] bg-[#00f5c4]/15" : "border-white/20"}`}>
              Confort senior : texte +20 % et contraste renforcé
            </button>
            <section aria-label="Sauvegarde" className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-300">Mes réglages</p>
              <button type="button" onClick={sauvegarder} className={`${btn} border-white/20`}>Sauvegarder (fichier JSON)</button>
              <button type="button" onClick={() => fichier.current?.click()} className={`${btn} border-white/20`}>Restaurer une sauvegarde</button>
              <input ref={fichier} type="file" accept="application/json" className="hidden" onChange={e => restaurer(e.target.files?.[0])} />
              {info && <p role="status" className="text-xs text-[#00f5c4]">{info}</p>}
            </section>
            <a href="https://alphabette.eu/avis" target="_blank" rel="noopener noreferrer" className={`${btn} border-white/20 flex items-center justify-center`}>Ouvrir la Boîte à avis Alphabette</a>
            <p className="text-[11px] text-gray-400 leading-relaxed">IADébat est une application d'Alphabette SASU. Aucun suivi, aucune publicité ; vos réglages restent dans ce navigateur.</p>
          </div>
        </div>
      )}
    </>
  );
}
