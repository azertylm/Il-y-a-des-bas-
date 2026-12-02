import { test, expect } from "bun:test";
import { avecReessais, classerErreur, couperALaDernierePhrase, estEnPause, finPhraseComplete, leverPause, mettreEnPause, terminerProprement } from "../server/fiabilite";

test("classement des erreurs", () => {
  expect(classerErreur(400, "Your credit balance is too low")).toBe("credit");
  expect(classerErreur(402, "")).toBe("credit");
  expect(classerErreur(429, "insufficient_quota")).toBe("credit");
  expect(classerErreur(401, "bad")).toBe("invalide");
  expect(classerErreur(503, "")).toBe("surcharge");
  expect(classerErreur(200, "This model is experiencing high demand")).toBe("surcharge");
  expect(classerErreur(429, "rate limit")).toBe("autre");
});
test("pause de session", () => {
  mettreEnPause("claude", "sk-x", "credit");
  expect(estEnPause("claude", "sk-x")).toBe(true);
  expect(estEnPause("claude", "sk-y")).toBe(false);
  leverPause();
  expect(estEnPause("claude", "sk-x")).toBe(false);
});
test("2 réessais silencieux sur surcharge puis succès", async () => {
  (globalThis as any).__IADEBAT_DELAI_REESSAI_MS = 5;
  let n = 0;
  const r = await avecReessais(async () => { n++; if (n < 3) { const e: any = new Error("503"); e.status = 503; throw e; } return "ok"; });
  expect(r).toBe("ok"); expect(n).toBe(3);
});
test("pas de réessai sur crédit épuisé", async () => {
  let n = 0;
  await expect(avecReessais(async () => { n++; const e: any = new Error("x"); e.genre = "credit"; throw e; })).rejects.toThrow();
  expect(n).toBe(1);
});
test("phrases jamais coupées", async () => {
  expect(finPhraseComplete("Bonjour.")).toBe(true);
  expect(finPhraseComplete("Bonjour, je pense que")).toBe(false);
  const a = await terminerProprement("Je pense que le débat est utile et que nous devons continuer, car", async () => "c'est important.");
  expect(finPhraseComplete(a.texte)).toBe(true); expect(a.continue).toBe(true);
  const b = await terminerProprement("Première phrase complète et assez longue pour être gardée. Seconde phrase coupée en plein", async () => { throw new Error("x"); });
  expect(b.texte).toBe("Première phrase complète et assez longue pour être gardée."); expect(b.coupe).toBe(true);
  expect(couperALaDernierePhrase("Fini.")).toBe("Fini.");
});
