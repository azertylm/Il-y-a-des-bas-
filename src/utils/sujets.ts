/**
 * Catalogue de sujets de débat originaux (français) + mémoire des sujets déjà vus.
 * Clé de stockage : iadebat_sujets_vus_v1 (aucun sujet n'est reproposé tant que la réserve n'est pas épuisée).
 */
export interface SujetCatalogue { id: number; category: string; title: string; description: string }

const CATALOGUE: Record<string, { description: string; titres: string[] }> = {
  "VIE QUOTIDIENNE & CHOIX CONCRETS": {
    description: "Un choix de tous les jours, mais qui dit beaucoup de nous.",
    titres: [
      "Faut-il manger ensemble, sans écran, à chaque repas de famille ?",
      "Vaut-il mieux acheter un logement ou rester locataire toute sa vie ?",
      "Le vélo doit-il devenir le premier moyen de transport en ville ?",
      "Faut-il garder une voiture quand on vit en centre-ville ?",
      "Peut-on vraiment bien vivre avec un seul téléphone et aucun réseau social ?",
      "Mieux vaut-il cuisiner chaque soir ou commander quand on est fatigué ?",
      "Faut-il toujours dire la vérité sur un cadeau qui ne nous plaît pas ?",
      "Les animaux de compagnie ont-ils leur place dans un petit appartement ?",
      "Vaut-il mieux voyager loin rarement ou près très souvent ?",
      "Faut-il ranger son bureau pour bien travailler, ou le désordre est-il créatif ?",
      "Doit-on prêter de l'argent à un ami proche ?",
      "Les courses en ligne tuent-elles le plaisir de faire son marché ?",
      "Faut-il donner de l'argent de poche aux enfants en échange de tâches ménagères ?",
    ],
  },
  "SOCIÉTÉ & VIVRE-ENSEMBLE": {
    description: "Une question qui concerne la façon dont on habite le même monde.",
    titres: [
      "Faut-il connaître ses voisins pour se sentir en sécurité ?",
      "Le service civique devrait-il être obligatoire pour tous les jeunes ?",
      "Peut-on rire de tout, et avec tout le monde ?",
      "Faut-il limiter la publicité dans les rues et les transports ?",
      "Les fêtes de quartier ont-elles encore un avenir à l'heure des écrans ?",
      "La politesse est-elle une faiblesse ou une force ?",
      "Faut-il rendre le vote obligatoire ?",
      "Un pays doit-il pouvoir interdire un livre ?",
      "Les célébrités ont-elles un devoir d'exemple ?",
      "La solitude est-elle devenue un problème de société plus grave que la pauvreté ?",
      "Faut-il plus de règles ou plus de confiance dans l'espace public ?",
      "Les files d'attente révèlent-elles notre sens de la justice ?",
      "Les petites communes doivent-elles fusionner pour survivre ?",
    ],
  },
  "SCIENCE, ESPACE & DÉCOUVERTES": {
    description: "Aux frontières de ce que l'on sait, et de ce que l'on ose.",
    titres: [
      "Faut-il dépenser des milliards pour aller sur Mars quand la Terre a des urgences ?",
      "Si l'on découvrait une vie microbienne ailleurs, cela changerait-il quelque chose pour nous ?",
      "Doit-on redonner vie à des espèces disparues grâce à la génétique ?",
      "Le hasard existe-t-il vraiment, ou seulement notre ignorance ?",
      "Faut-il envoyer un message aux extraterrestres, au risque d'être entendus ?",
      "La science doit-elle s'interdire certaines questions ?",
      "Les océans méritent-ils plus d'exploration que l'espace ?",
      "Peut-on faire confiance à une science qui change d'avis ?",
      "Faut-il rendre toutes les recherches publiques financées par l'impôt librement accessibles ?",
      "Un jour sans nuit sur Terre serait-il un progrès ?",
      "Les mathématiques sont-elles inventées ou découvertes ?",
      "Faut-il protéger le ciel étoilé comme un patrimoine ?",
      "Peut-on se passer de la Lune pour comprendre la Terre ?"
    ],
  },
  "CULTURE, ART & MÉDIAS": {
    description: "Ce qui nous touche, nous divise, et finalement nous rassemble.",
    titres: [
      "Un chef-d'œuvre peut-il être séparé de la vie de son auteur ?",
      "Le livre papier survivra-t-il au livre numérique ?",
      "Les musées doivent-ils être gratuits pour tout le monde ?",
      "La télévision est-elle encore capable de nous rassembler ?",
      "Faut-il apprendre à lire les images comme on apprend à lire les mots ?",
      "Une œuvre faite par une IA peut-elle être de l'art ?",
      "Le spoiler est-il vraiment un crime ?",
      "Faut-il préférer la nostalgie ou la nouveauté en matière de musique ?",
      "Les séries ont-elles remplacé le roman ?",
      "Peut-on aimer un film que tout le monde déteste sans avoir tort ?",
      "Les journaux doivent-ils survivre à tout prix ?",
      "Faut-il garder les vieux films tels quels ou les restaurer et les moderniser ?",
      "Une bibliothèque de quartier vaut-elle plus qu'un cinéma multiplexe ?",
    ],
  },
  "ÉDUCATION, TRAVAIL & GÉNÉRATIONS": {
    description: "Apprendre, travailler, transmettre : qui doit quoi à qui ?",
    titres: [
      "Faut-il supprimer les notes à l'école ?",
      "Le télétravail rend-il vraiment les gens plus heureux ?",
      "La semaine de quatre jours devrait-elle devenir la norme ?",
      "Faut-il apprendre à coder aussi tôt qu'à lire ?",
      "Les jeunes travaillent-ils moins, ou autrement ?",
      "Un diplôme compte-t-il encore plus que l'expérience ?",
      "Faut-il pouvoir prendre sa retraite à 55 ans pour les métiers pénibles ?",
      "Les grands-parents sont-ils les meilleurs éducateurs ?",
      "L'école doit-elle enseigner à bien gérer son argent ?",
      "Faut-il interdire les téléphones portables dans les écoles ?",
      "Peut-on réussir sans ambition ?",
      "Faut-il mélanger les âges dans les classes comme dans les entreprises ?",
      "Un stage non payé est-il un investissement ou une injustice ?",
    ],
  },
  "ÉCOLOGIE, VILLE & FUTUR": {
    description: "Comment vivre demain sans abîmer ce qui nous porte aujourd'hui.",
    titres: [
      "Les villes de demain doivent-elles interdire la voiture individuelle ?",
      "Faut-il autoriser le jardin partagé sur tous les toits ?",
      "Manger moins de viande est-il un devoir ou un choix ?",
      "Faut-il taxer davantage les vols en avion de courte distance ?",
      "La campagne a-t-elle plus d'avenir que la grande ville ?",
      "Peut-on être écolo et aimer la technologie ?",
      "Faut-il rendre les réparations obligatoires avant de racheter du neuf ?",
      "Les forêts doivent-elles avoir des droits comme des personnes ?",
      "Faut-il interdire les feux d'artifice pour les animaux ?",
      "Les bâtiments anciens doivent-ils toujours passer avant les logements neufs ?",
      "L'énergie nucléaire est-elle un mal nécessaire ou un faux espoir ?",
      "Vivre dans un petit logement est-il l'avenir de tous ?",
      "Faut-il rouvrir les canaux et les rivières enterrés sous les villes ?",
    ],
  },
  "DILEMMES HUMAINS & ÉTHIQUE": {
    description: "Un vrai dilemme : aucune réponse n'est confortable.",
    titres: [
      "Faut-il sauver un inconnu au risque de perdre un proche ?",
      "Peut-on pardonner sans oublier ?",
      "Le mensonge est-il parfois un acte d'amour ?",
      "A-t-on le droit de savoir tout ce que l'on est génétiquement ?",
      "Faut-il toujours dire à quelqu'un qu'il se trompe ?",
      "Une promesse faite à un mort reste-t-elle une promesse ?",
      "Est-il juste de récompenser l'effort plutôt que le résultat ?",
      "Peut-on être heureux sans liberté ?",
      "Faut-il pouvoir effacer ses erreurs de jeunesse d'Internet ?",
      "Le courage est-il de partir ou de rester ?",
      "A-t-on le droit de ne pas vouloir d'enfants ?",
      "Peut-on aimer quelqu'un sans le respecter ?",
      "Faut-il rendre service à quelqu'un qui ne l'a pas demandé ?",
    ],
  },
  "INSOLITE, LÉGER & DÉCALÉ": {
    description: "Léger en apparence, plus sérieux qu'il n'en a l'air.",
    titres: [
      "L'ananas a-t-il sa place sur une pizza, vraiment ?",
      "Faut-il applaudir quand l'avion atterrit ?",
      "Le chat est-il plus intelligent que le chien ?",
      "Vaut-il mieux être matinal ou couche-tard ?",
      "Les mots croisés sont-ils un sport ?",
      "Faut-il garder les emballages cadeaux ou les jeter sans remords ?",
      "Un robot aspirateur peut-il devenir un membre de la famille ?",
      "Le croissant se mange-t-il avec ou sans confiture ?",
      "Faut-il décorer Noël dès le 1er novembre ?",
      "Les chaussettes dépareillées sont-elles un art de vivre ?",
      "Mieux vaut-il perdre un jeu avec élégance ou gagner en trichant un peu ?",
      "Le dernier morceau du plat appartient-il à celui qui ose le prendre ?",
      "Faut-il donner un nom à sa voiture ?",
    ],
  },
};

export const SUJETS: SujetCatalogue[] = (() => {
  const liste: SujetCatalogue[] = [];
  let id = 1000;
  for (const [category, { description, titres }] of Object.entries(CATALOGUE)) {
    for (const title of titres) liste.push({ id: id++, category, title, description });
  }
  return liste;
})();

export const CATEGORIES_SUJETS = Object.keys(CATALOGUE);
const CLE_VUS = "iadebat_sujets_vus_v1";

const norm = (t: string) => t.toLowerCase().replace(/\s+/g, " ").trim();

export function lireSujetsVus(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLE_VUS) || "[]");
    return Array.isArray(v) ? v.map(String) : [];
  } catch { return []; }
}
export function marquerSujetVu(titre: string): void {
  try {
    const vus = lireSujetsVus();
    const n = norm(titre);
    if (!vus.includes(n)) { vus.push(n); localStorage.setItem(CLE_VUS, JSON.stringify(vus.slice(-1000))); }
  } catch { /* stockage indisponible : pas de mémoire, tant pis */ }
}
export function estVu(titre: string): boolean { return lireSujetsVus().includes(norm(titre)); }

/** Sujet jamais vu du catalogue (filtrable par catégorie) ; la réserve épuisée, on repart de zéro pour cette sélection. */
export function sujetAuHasard(categorie?: string, exclus: string[] = []): SujetCatalogue {
  const vus = new Set([...lireSujetsVus(), ...exclus.map(norm)]);
  const base = SUJETS.filter((s) => !categorie || s.category === categorie);
  let reste = base.filter((s) => !vus.has(norm(s.title)));
  if (reste.length === 0) {
    try {
      const gardes = lireSujetsVus().filter((t) => !base.some((s) => norm(s.title) === t));
      localStorage.setItem(CLE_VUS, JSON.stringify(gardes));
    } catch { /* ignore */ }
    reste = base.filter((s) => !exclus.map(norm).includes(norm(s.title)));
  }
  return reste[Math.floor(Math.random() * reste.length)];
}
