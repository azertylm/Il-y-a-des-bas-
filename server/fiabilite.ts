/**
 * fiabilite.ts — un débat ne se fige JAMAIS.
 *  - clés à sec ou invalides : mises en pause pour la session (plus rappelées inutilement) ;
 *  - surcharge passagère (503, 529, « high demand », délai dépassé) : 2 réessais discrets ;
 *  - phrases coupées : contrôle de ponctuation finale + mini-appel de continuation, ou coupe propre ;
 *  - messages d'erreur en français calme (une ligne).
 * Module pur (aucune dépendance Node) : il tourne aussi dans le navigateur (version statique).
 */

export type GenreErreur = "credit" | "invalide" | "surcharge" | "reseau" | "autre";

/** Pauses de session (mémoire de la page / du serveur : jamais écrites sur disque). */
const pauses = new Map<string, { genre: "credit" | "invalide"; depuis: number }>();

/** Empreinte courte et non réversible d'une clé : on ne garde jamais la clé elle-même. */
function empreinte(cle: string): string {
  let h = 5381;
  for (let i = 0; i < cle.length; i++) h = ((h << 5) + h + cle.charCodeAt(i)) | 0;
  return String(h >>> 0);
}
const cleDePause = (id: string, cle: string) => `${id}:${empreinte(cle)}`;

export function estEnPause(id: string, cle: string): boolean {
  return pauses.has(cleDePause(id, cle));
}
export function mettreEnPause(id: string, cle: string, genre: "credit" | "invalide"): void {
  pauses.set(cleDePause(id, cle), { genre, depuis: Date.now() });
}
export function leverPause(id?: string, cle?: string): void {
  if (id && cle) pauses.delete(cleDePause(id, cle));
  else pauses.clear();
}
/** Fournisseurs en pause (pour la pastille du tiroir « Clés API »). */
export function pausesActives(): { id: string; genre: "credit" | "invalide" }[] {
  return [...pauses.entries()].map(([k, v]) => ({ id: k.split(":")[0], genre: v.genre }));
}

export function classerErreur(statut: number, texte: string): GenreErreur {
  const t = (texte || "").toLowerCase();
  if (
    (statut === 400 && /credit balance is too low/.test(t)) ||
    statut === 402 ||
    (statut === 429 && /insufficient_quota|no credits|credits? remaining|quota (?:exceeded|épuisé)|exceeded your current quota|billing/.test(t)) ||
    (statut === 403 && /credits?|spending limit|billing/.test(t))
  ) return "credit";
  if (statut === 401 || (statut === 400 && /api key not valid|invalid api key|api_key_invalid/.test(t)) || /incorrect api key|invalid x-api-key|authentication/.test(t)) return "invalide";
  if (statut === 503 || statut === 529 || statut === 500 || statut === 502 || /high demand|overloaded|unavailable|spikes in demand|try again later/.test(t)) return "surcharge";
  return "autre";
}

export function genreDepuisException(err: any): GenreErreur {
  if (err?.genre) return err.genre as GenreErreur;
  const n = String(err?.name || "");
  const m = String(err?.message || "");
  if (n === "TimeoutError" || n === "AbortError" || /timeout|timed out|délai/i.test(m)) return "reseau";
  if (/failed to fetch|fetch failed|networkerror|network error|load failed|econnreset|enotfound/i.test(m)) return "reseau";
  return classerErreur(Number(err?.status || err?.statut) || 0, m);
}

const delaiBase = () => Number((globalThis as any).__IADEBAT_DELAI_REESSAI_MS ?? 0) || 0;

/** Réessaie 2 fois (2 à 3 s d'écart) sur une erreur passagère ; les autres erreurs remontent tout de suite. */
export async function avecReessais<T>(fn: () => Promise<T>, essais = 2): Promise<T> {
  let derniere: any;
  for (let i = 0; i <= essais; i++) {
    try {
      return await fn();
    } catch (err: any) {
      derniere = err;
      const g = genreDepuisException(err);
      if ((g !== "surcharge" && g !== "reseau") || i === essais) throw err;
      const attente = delaiBase() || 2000 + Math.floor(Math.random() * 1000);
      await new Promise((r) => setTimeout(r, attente));
    }
  }
  throw derniere;
}

// ───────────────────────── Phrases complètes ─────────────────────────

const FINS_VALIDES = /[.!?…»"”)]\s*$/;
export function finPhraseComplete(texte: string): boolean {
  return FINS_VALIDES.test(String(texte || "").trim());
}

/** Dernier secours : coupe à la dernière phrase complète (jamais en dessous de 40 caractères conservés). */
export function couperALaDernierePhrase(texte: string): string {
  const t = String(texte || "").trim();
  if (finPhraseComplete(t)) return t;
  const i = Math.max(t.lastIndexOf(". "), t.lastIndexOf("! "), t.lastIndexOf("? "), t.lastIndexOf("… "), t.lastIndexOf(".\n"), t.lastIndexOf("»"));
  if (i >= 40) return t.slice(0, i + 1).trim();
  return t.replace(/[,;:\s]+[^\s]*$/, "").trim() + "…";
}

/** Termine proprement une intervention : continuation discrète (≤ 1 essai), sinon coupe propre. */
export async function terminerProprement(
  texte: string,
  continuer: (debut: string) => Promise<string>,
): Promise<{ texte: string; continue: boolean; coupe: boolean }> {
  const t = String(texte || "").trim();
  if (!t || finPhraseComplete(t)) return { texte: t, continue: false, coupe: false };
  try {
    const suite = String((await continuer(t)) || "").trim();
    if (suite) {
      const liaison = /^[,;.!?…]/.test(suite) ? "" : " ";
      const fusion = (t + liaison + suite).replace(/\s+/g, " ").trim();
      if (finPhraseComplete(fusion)) return { texte: fusion, continue: true, coupe: false };
      return { texte: couperALaDernierePhrase(fusion), continue: true, coupe: true };
    }
  } catch { /* on coupe proprement ci-dessous */ }
  return { texte: couperALaDernierePhrase(t), continue: false, coupe: true };
}

// ───────────────────────── Messages calmes ─────────────────────────

export function messageCalme(genre: GenreErreur, nom: string): string {
  switch (genre) {
    case "credit": return `${nom} n'a plus de crédit API`;
    case "invalide": return `La clé de ${nom} n'est pas valide`;
    case "surcharge": return `${nom} est très sollicité en ce moment`;
    case "reseau": return `${nom} ne répond pas (connexion)`;
    default: return `${nom} n'a pas pu répondre`;
  }
}

/** Nettoyage d'un texte d'IA : sans balise markdown parasite ni cliché de la liste noire de début de phrase. */
export const CLICHES_DEBAT = [
  "dans un monde en constante évolution",
  "il est crucial de noter",
  "force est de constater",
  "en somme",
  "en conclusion",
  "un enjeu majeur",
];
