export interface Message {
  id: string;
  agentId: string;
  agentName: string;
  agentRole: string;
  agentColor: string;
  agentDim: string;
  agentBorder: string;
  agentSymbol: string;
  content: string;
  time: string;
  isUser?: boolean;
  claps?: number;
  /** Le modèle qui a réellement écrit la réplique (ex. « Gemini · gemini-2.5-flash »). */
  ecritPar?: string;
  /** Vrai si la réplique a été écrite par une autre IA que celle affichée (relais faute de clé). */
  relais?: boolean;
  /** Camp ou rôle imposé par le format (« Camp POUR », « l'Avocat du diable »), ou IA interpellée. */
  etiquette?: string;
  /** Message de l'animateur adressé à une IA précise. */
  cible?: string;
}

export interface Topic {
  id: number | string;
  category: string;
  title: string;
  description: string;
  isCustom?: boolean;
}

export interface Archive {
  key: string;
  topic: Topic;
  messages: Message[];
  summary: string;
  verdict?: Verdict;
  closedAt: string;
  roundCount: number;
}

export interface Verdict {
  winnerId: string;
  winnerReason: string;
  agentScores: { [key: string]: number };
  agentBadges: { [key: string]: string };
  critiqueGénérale: string;
  keyCitation: string;
  /** Carte du Juge : 2 points d'accord, le vrai point de blocage, l'argument le plus solide. */
  accords?: string[];
  blocage?: string;
  meilleurArgument?: { agentId: string; texte: string };
  /** IA qui a vraiment rendu ce verdict (« Mistral · mistral-large-latest »). */
  ecritPar?: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  color: string;
  dim: string;
  border: string;
  symbol: string;
  badge: string;
  systemPrompt: string;
}

export type AlphabettePlanType = 
  | "trial_7d"               // Essai 7 jours offerts (Clé Alphabette incluse)
  | "individual_byok"        // Application Seule BYOK (39 € / an - Clé client)
  | "individual_confort"     // Application Seule Confort (59 € / an - Clé Alphabette incluse)
  | "pass_toutes_byok"           // Le Pass Toutes applis BYOK (99 € / an - Toutes les apps avec clé client)
  | "pass_toutes_integral"       // Le Pass Toutes applis Intégral (199 € / an - Toutes les apps avec clés incluses)
  // Rétrocompatibilité
  | "pass_alphabette"
  | "individual_iadebat";

export interface AlphabetteAccount {
  alphabetteId: string;
  email: string;
  name: string;
  organization?: string;
  plan: AlphabettePlanType;
  planTitle: string;
  priceAnnualEur: number;
  status: "active" | "trial" | "expired";
  createdAt: string;
  expiresAt: string;
  trialStartedAt: string;
  trialEndsAt: string;
  isTrialActive: boolean;
  accessibleApps: string[];
  sovereignSignature: string;
  lastOriginApp: string;
  exportCode: string;
  // Configuration Mistral AI (BYOK & Souveraineté RGPD)
  mistralApiKey?: string;
  mistralBaseUrl?: string; // https://api.mistral.ai/v1 ou http://localhost:11434/v1
  mistralModel?: string;   // mistral-large-latest, mistral-small-latest, etc.
}
