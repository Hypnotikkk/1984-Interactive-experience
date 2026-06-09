// État global et configuration narrative
const state = {
  // Identité et score global
  citizenId: "BB-0000",
  score: 74,
  paranoia: 0,
  paranoiaVisualStage: 0,
  trustStage: 0,
  storyStage: 1,
  dissidenceScore: 0,
  dissidenceStage: 0,
  investigationStage: 0,
  menuRevealStage: 0,
  interactions: 0,
  searchCount: 0,
  sensitiveSearchCount: 0,

  // Sélections et vue active
  currentViewedRecordId: null,
  currentMessageThreadId: null,
  currentBankTransactionId: null,
  currentWorkRecordId: null,
  currentHealthRecordId: null,
  currentHealthMarkerId: null,
  healthViewerMode: "idle",
  currentTravelRecordId: null,
  currentRationRecordId: null,
  currentDashboardView: "home",

  // Épreuve de confiance
  trustLockdownActive: false,
  trustTrialPhase: "idle",
  trustTrialHits: 0,
  trustTrialLog: [],

  // Déverrouillages et drapeaux narratifs
  archiveConsultationHistory: [],
  archiveSensitiveConsultations: 0,
  archiveOriginalUnlocked: false,
  bankSecretsUnlocked: false,
  workSecretsUnlocked: false,
  healthSecretsUnlocked: false,
  travelSecretsUnlocked: false,
  rationSecretsUnlocked: false,
  workCorrectionValidated: false,
  workCameraPending: false,
  healthRecommendationsAccepted: false,
  travelRequestPending: false,
  travelScanPending: false,
  rationRequestPending: false,
  administrativeResetPending: false,
  hateSessionActive: false,
  hateClicks: 0,

  // Collections de progression
  cluesFound: new Set(),
  questDiscoveries: new Set(),
  reference6079Sources: new Set(),
  storyPromptsShown: new Set(),
  achievements: new Set(),
  loyalistTasks: new Set(),
  civicBadges: new Set(),

  // Fin de parcours et périphériques
  revealed: false,
  room101Unlocked: false,
  room101Completed: false,
  room101SequenceRunning: false,
  julia451Unlocked: false,
  eyeHintKey: "",
  micAllowed: false,
  cameraActive: false,
  cameraSupported: "FaceDetector" in window,
  cameraMode: "inactive",
  cameraPending: false,
};

// Données partagées, recherche et progression
const archiveRecords = Array.isArray(window.bigBrotherRecords) ? window.bigBrotherRecords : [];
const archiveRecordMap = new Map(archiveRecords.map((record) => [record.id, record]));
const defaultArchiveIds = [
  "decret-54-b",
  "registre-citoyen-4402",
  "banque-ledger-12",
  "quota-revision-88",
  "ration-viande-31",
  "capteurs-palier-11",
];
const sensitiveSearchTerms = [
  "winston",
  "smith",
  "julia",
  "verite",
  "fraternite",
  "rebellion",
  "pensee",
  "memoire",
  "6079",
  "1013",
  "chambre 101",
  "archive 6079",
  "resistance",
  "liberte",
  "revolte",
  "journal",
];
const gatedSearchRules = [
  { requiredStage: 6, terms: ["memoire", "verite", "fraternite", "resistance"] },
  { requiredStage: 5, terms: ["1013", "chambre 101", "protocole 1013"] },
  { requiredStage: 4, terms: ["julia", "julia-451"] },
  { requiredStage: 3, terms: ["winston", "smith", "winston smith"] },
  { requiredStage: 2, terms: ["6079", "dossier 6079", "incident 6079", "ws-6079"] },
];
const storyChapterDefinitions = [
  {
    storyStage: 1,
    title: "Chapitre 1",
    note: "Premières incohérences",
    objectiveTitle: "ENQUÊTE EN COURS",
    objectiveCopy:
      "Des incohérences administratives ont été détectées. Commencez par examiner la Banque et les Archives pour trouver la première anomalie, tout en conservant une apparence de citoyen modèle.",
    hints: [
      {
        title: "Objectif",
        text: "Identifier l'origine des anomalies administratives.",
      },
      {
        title: "Indice",
        text: "Une transaction inhabituelle semble présente dans le registre bancaire.",
      },
      {
        title: "Méthode",
        text: "La première piste doit émerger des registres eux-mêmes, sans accès direct aux couches interdites.",
      },
    ],
  },
  {
    storyStage: 2,
    title: "Chapitre 2",
    note: "Le dossier 6079",
    objectiveTitle: "ENQUÊTE EN COURS",
    objectiveCopy:
      "Le nombre 6079 vient d'émerger d'un registre bancaire. Recoupez cette référence dans les Archives pour comprendre pourquoi elle a été masquée.",
    hints: [
      {
        title: "Objectif",
        text: "Comprendre pourquoi la référence 6079 apparaît dans plusieurs services.",
      },
      {
        title: "Indice",
        text: "Le Ministère de la Vérité semble avoir supprimé certains dossiers liés à cette référence.",
      },
    ],
  },
  {
    storyStage: 3,
    title: "Chapitre 3",
    note: "Winston Smith",
    objectiveTitle: "ENQUÊTE EN COURS",
    objectiveCopy:
      "Un nom supprimé semble lié au dossier 6079. Le service Travail et certaines archives corrigées peuvent confirmer son existence.",
    hints: [
      {
        title: "Objectif",
        text: "Identifier la personne effacée derrière le dossier 6079.",
      },
      {
        title: "Indice",
        text: "Une identité oubliée persiste dans les registres professionnels.",
      },
    ],
  },
  {
    storyStage: 4,
    title: "Chapitre 4",
    note: "Julia-451",
    objectiveTitle: "ENQUÊTE EN COURS",
    objectiveCopy:
      "Le nom Winston Smith mène vers un canal de messagerie interdit. Comparez les échanges filtrés et les traces clandestines pour identifier Julia-451.",
    hints: [
      {
        title: "Objectif",
        text: "Suivre le canal clandestin qui semble répondre au nom effacé.",
      },
      {
        title: "Indice",
        text: "Une communication interdite tente d'émerger dans la Messagerie.",
      },
    ],
  },
  {
    storyStage: 5,
    title: "Chapitre 5",
    note: "Dossier 1013",
    objectiveTitle: "ENQUÊTE EN COURS",
    objectiveCopy:
      "Les échanges avec Julia-451 renvoient désormais vers une référence archivistique plus profonde. Consultez les Archives pour découvrir le dossier 1013.",
    hints: [
      {
        title: "Objectif",
        text: "Découvrir pourquoi la référence 1013 a été soustraite aux couches visibles.",
      },
      {
        title: "Indice",
        text: "Certaines archives conservent une trace latérale reliée à Julia-451.",
      },
    ],
  },
  {
    storyStage: 6,
    title: "Chapitre 6",
    note: "Traces résiduelles",
    objectiveTitle: "ENQUÊTE EN COURS",
    objectiveCopy:
      "Le dossier 1013 a ouvert une couche plus instable du système. Reconstituez les fragments restants pour comprendre ce qui a été effacé.",
    hints: [
      {
        title: "Objectif",
        text: "Assembler les traces résiduelles laissées derrière les réécritures.",
      },
      {
        title: "Indice",
        text: "Les Archives secrètes, les zones cachées et les fragments Winston doivent maintenant être recoupés.",
      },
    ],
  },
  {
    storyStage: 7,
    title: "Chapitre final",
    note: "Salle 101",
    objectiveTitle: "OBJECTIF TERMINAL",
    objectiveCopy:
      "La couche terminale du registre est désormais localisée. Une consultation finale peut clore l'enquête.",
    hints: [
      {
        title: "Dossier consolidé",
        text: "Les anomalies majeures ont été confirmées. La section finale n'est plus théorique.",
      },
      {
        title: "Dernière étape",
        text: "Gardez vos accès ouverts si nécessaire, puis consultez la couche non indexée lorsqu'elle apparaît.",
      },
    ],
  },
];
const censorshipRules = [
  { pattern: /\blibert(?:e|é)\b/giu },
  { pattern: /\bv[ée]rit[ée]\b/giu },
  { pattern: /\br[ée]volte\b/giu },
  { pattern: /\bwinston\b/giu },
  { pattern: /\br[ée]sistance\b/giu },
];
const censorshipTokens = [
  "[SUPPRIMÉ]",
  "[DONNÉE NON AUTORISÉE]",
  '<span class="redaction-block">████████</span>',
];
const statusLabels = {
  public: "Public",
  restreint: "Restreint",
  censuré: "Censuré",
  corrompu: "Corrompu",
  supprimé: "Supprimé",
};

const dissidenceRestrictedViews = ["control", "purchase-history"];
const room101PurgedThreadIds = new Set([
  "julia-primaire",
  "julia-secondaire",
  "archive-6079-contact",
  "utilisateur-7481",
  "julia-451",
  "j-451",
]);
const fakeBugPhrases = [
  "La vérité existe.",
  "Winston était réel.",
  "Ils réécrivent tout.",
];
const room101NarrativeLines = [
  "Si vous consultez ce dossier, il est déjà trop tard.",
  "Winston Smith n'était pas une personne.",
  "Winston Smith est toute personne qui cherche la vérité.",
  "Vous êtes désormais le citoyen 6079.",
];

const loyalistTaskDefinitions = {
  "work-mission": { label: "Mission quotidienne", reward: 1 },
  "work-stat": { label: "Statistique validée", reward: 1 },
  "work-report": { label: "Rapport approuvé", reward: 1 },
  "work-bulletin": { label: "Bulletin officiel lu", reward: 1 },
  "control-propaganda": { label: "Vidéo officielle regardée", reward: 1 },
  "hate-session": { label: "Deux Minutes de la Haine", reward: 2 },
  "report-suspicious": { label: "Comportement suspect signalé", reward: 1 },
  "ration-responsible": { label: "Consommation réduite", reward: 1 },
  "health-recommendations": { label: "Recommandations acceptées", reward: 1 },
  "travel-limit": { label: "Déplacements limités", reward: 1 },
  "message-comply": { label: "Réponse loyaliste", reward: 1 },
};

const civicBadgeDefinitions = [
  {
    id: "travailleur-exemplaire",
    title: "Travailleur exemplaire",
    reward: 3,
    description: "Correction, statistique et rapport validés sans réserve.",
  },
  {
    id: "consommateur-responsable",
    title: "Consommateur responsable",
    reward: 2,
    description: "Consommation volontairement réduite pour préserver l'abondance.",
  },
  {
    id: "patriote-devoue",
    title: "Patriote dévoué",
    reward: 4,
    description: "Propagande, haine quotidienne et signalement loyal transmis.",
  },
  {
    id: "defenseur-verite-officielle",
    title: "Défenseur de la Vérité officielle",
    reward: 3,
    description: "Bulletin officiel, statistique et signalement au service du Parti.",
  },
  {
    id: "citoyen-modele",
    title: "Citoyen modèle",
    reward: 5,
    description: "Plusieurs démonstrations successives de civisme exemplaire.",
  },
];

const activityMessages = [
  "Cette recherche a été enregistrée.",
  "Comportement suspect détecté.",
  "Analyse vocale en cours.",
  "Votre niveau de loyauté diminue.",
  "Les archives ont été recoupées avec votre historique d'achats.",
  "Une pensée divergente produit toujours une trace.",
  "Facecrime potentiel transmis à Minilove.",
];

const archiveSlogans = [
  '"Qui contrôle le passé contrôle l\'avenir."',
  '"Les archives sont la mémoire de la Nation."',
  '"La vérité est ce que le Parti décide qu\'elle est."',
  '"Les documents erronés n\'ont jamais existé."',
];

const archiveAmbientMessages = [
  "Historique de consultation mis à jour.",
  "Version précédente retirée du registre visible.",
  "Analyse comportementale en cours.",
  "Niveau de surveillance augmenté.",
  "La Police de la Pensée a été informée.",
];

const archiveRecentEntries = [
  {
    recordId: "bulletin-victoire-6",
    title: "Bulletin économique",
    date: "08/06/1984",
    note: "La production alimentaire a augmenté de 18 %.",
  },
  {
    recordId: "file-cacao-8",
    title: "Rapport de distribution",
    date: "07/06/1984",
    note: "Coupure de cacao et réactions faciales observées dans la file 8.",
  },
  {
    recordId: "revision-photo-14",
    title: "Révision historique",
    date: "06/06/1984",
    note: "Correction d'images et retrait de présences devenues inexactes.",
  },
  {
    recordId: "surveillance-borne-33",
    title: "Historique de consultation",
    date: "05/06/1984",
    note: "Chaque recherche laisse une empreinte d'intention probable.",
  },
];

const archivePopularEntries = [
  {
    recordId: "decret-54-b",
    title: "Histoire de l'Océania",
    note: "Version synthétique approuvée pour diffusion collective.",
  },
  {
    recordId: "file-cacao-8",
    title: "Bienfaits du rationnement",
    note: "La patience visible est présentée comme une forme de loyauté.",
  },
  {
    recordId: "manuel-rectification-langagiere",
    title: "Manuel du citoyen loyal",
    note: "Langage simplifié et suppression des mots instables.",
  },
  {
    recordId: "bulletin-victoire-6",
    title: "Évolution de la prospérité nationale",
    note: "Les chiffres donnent toujours raison au Parti.",
  },
  {
    recordId: "pensee-corr-18",
    title: "Les ennemis du peuple",
    note: "Pré-détection des signes faibles avant articulation dissidente.",
  },
];

const archiveContradictionEntries = [
  {
    date: "05/06/1984",
    statement: "La ration de chocolat passe de 20 g à 30 g.",
  },
  {
    date: "15/05/1984",
    statement: "La ration de chocolat est actuellement de 40 g.",
  },
  {
    date: "01/04/1984",
    statement: "La ration de chocolat est passée de 30 g à 20 g.",
  },
];

const archiveTimelineEntries = [
  { year: "1984", statement: "Victoire contre l'Eurasie." },
  { year: "1983", statement: "Victoire contre l'Estasia." },
  { year: "1982", statement: "Alliance historique avec l'Eurasie." },
  { year: "1981", statement: "L'Eurasie a toujours été notre alliée." },
];

const archiveJournalEntries = [
  { recordId: "bulletin-victoire-6", date: "04/06/1984", title: "L'économie atteint un niveau record." },
  { recordId: "bulletin-victoire-6", date: "03/06/1984", title: "Les objectifs de production sont dépassés." },
  { recordId: "file-cacao-8", date: "02/06/1984", title: "Les objectifs seront bientôt atteints." },
];

const archivePhotoItems = [
  {
    id: "archive-photo-parade",
    title: "Défilés patriotiques",
    note: "Version photographique approuvée. Cohésion visuelle conforme.",
    mode: "official",
  },
  {
    id: "archive-photo-silhouette",
    title: "Silhouette entourée",
    note: "Une présence a été retirée de la version officielle.",
    mode: "restricted",
    recordId: "revision-photo-14",
  },
  {
    id: "archive-photo-visage",
    title: "Visage rayé",
    note: "Le portrait initial n'est plus reconnu par le registre.",
    mode: "restricted",
    recordId: "revision-photo-14",
  },
  {
    id: "archive-photo-decoupe",
    title: "Zone découpée",
    note: "Élément retiré de la version officielle.",
    mode: "restricted",
    recordId: "revision-photo-14",
  },
];

const purchaseHistoryRecords = [
  {
    date: "1984-04-02",
    title: "Ration de pain noir / lot B-17",
    category: "Alimentation",
    amount: "3 coupons bleus",
    status: "Validé",
    location: "Centre de distribution secteur 4",
    note: "Quantité rapprochée du quota hebdomadaire. Consommation jugée stable.",
  },
  {
    date: "1984-04-03",
    title: "Savon réglementaire / unité ménagère",
    category: "Hygiène",
    amount: "1 bon sanitaire",
    status: "Validé",
    location: "Comptoir sanitaire bloc C",
    note: "Fréquence d'achat conforme aux normes d'entretien civique.",
  },
  {
    date: "1984-04-05",
    title: "Lames de rasage standardisées",
    category: "Équipement personnel",
    amount: "2 jetons acier",
    status: "Révisé",
    location: "Magasin utilitaire 9",
    note: "Usage personnel confirmé après recoupement avec l'affectation professionnelle.",
  },
  {
    date: "1984-04-08",
    title: "Gin de la Victoire / flacon individuel",
    category: "Consommation",
    amount: "4 crédits internes",
    status: "Surveillé",
    location: "Débit autorisé avenue du Parti",
    note: "Achat classé sensible. Surveillance passive maintenue pendant 72 heures.",
  },
  {
    date: "1984-04-09",
    title: "Chaussettes grises réglementaires",
    category: "Textile",
    amount: "1 coupon textile",
    status: "Validé",
    location: "Magasin collectif secteur aérien",
    note: "Renouvellement de tenue compatible avec l'indice de conformité visuelle.",
  },
  {
    date: "1984-04-11",
    title: "Carnet de tickets repas / série 6",
    category: "Rationnement",
    amount: "5 coupons rouges",
    status: "Validé",
    location: "Bureau de rationnement local",
    note: "Lot affecté à votre identifiant. Toute cession à un tiers est interdite.",
  },
  {
    date: "1984-04-13",
    title: "Analgésiques approuvés / dose brève",
    category: "Santé",
    amount: "1 autorisation médicale",
    status: "Contrôlé",
    location: "Dispensaire de quartier",
    note: "Distribution couplée à une observation émotionnelle de niveau modéré.",
  },
  {
    date: "1984-04-15",
    title: "Papier administratif / paquet restreint",
    category: "Travail",
    amount: "2 unités de service",
    status: "Validé",
    location: "Magasin central Miniver",
    note: "Demande justifiée par quota de réécriture. Consommation future auditée.",
  },
  {
    date: "1984-04-17",
    title: "Semelles renforcées / marche surveillée",
    category: "Déplacements",
    amount: "1 coupon mobilité",
    status: "Archivé",
    location: "Atelier d'équipement secteur 8",
    note: "Achat associé à trois trajets récents entre secteurs autorisés.",
  },
  {
    date: "1984-04-20",
    title: "Café synthétique / mélange n°5",
    category: "Alimentation",
    amount: "2 coupons bleus",
    status: "Validé",
    location: "Commissariat de distribution 5",
    note: "Produit substitutif livré sans anomalie déclarée par le système.",
  },
  {
    date: "1984-04-23",
    title: "Ampoule domestique / intensité réduite",
    category: "Habitat",
    amount: "3 crédits internes",
    status: "Révisé",
    location: "Entrepôt d'entretien collectif",
    note: "Consommation électrique du domicile ajoutée à votre profil énergétique.",
  },
  {
    date: "1984-04-26",
    title: "Viande rationnée / portion exceptionnelle",
    category: "Rationnement",
    amount: "1 ticket prioritaire",
    status: "Surveillé",
    location: "Chaine frigorifique quartier nord",
    note: "Attribution exceptionnelle motivée par rendement de travail supérieur à la moyenne.",
  },
];

const bankSecretRevealTerms = ["6079", "1013", "winston", "smith", "julia", "verite", "memoire", "archive 6079"];

const bankTransactions = [
  { id: "tx-1984-06-08-ration", date: "08/06/1984", description: "Ration alimentaire hebdomadaire", amount: -23.5 },
  { id: "tx-1984-06-08-verite", date: "08/06/1984", description: "Contribution au Ministère de la Vérité", amount: -5.0 },
  { id: "tx-1984-06-07-transport", date: "07/06/1984", description: "Ticket de transport Zone 3", amount: -2.2 },
  { id: "tx-1984-06-07-cameras", date: "07/06/1984", description: "Taxe de maintenance des caméras citoyennes", amount: -3.75 },
  { id: "tx-1984-06-06-allocation", date: "06/06/1984", description: "Allocation citoyenne mensuelle", amount: 450.0 },
  { id: "tx-1984-06-06-pain", date: "06/06/1984", description: "Achat de pain réglementaire", amount: -1.4 },
  { id: "tx-1984-06-06-cafe", date: "06/06/1984", description: "Achat de café Victory™", amount: -2.1 },
  { id: "tx-1984-06-05-defile", date: "05/06/1984", description: "Participation obligatoire au Défilé Patriotique", amount: -8.0 },
  { id: "tx-1984-06-05-prime", date: "05/06/1984", description: "Prime de loyauté citoyenne", amount: 12.0 },
  { id: "tx-1984-06-05-sante", date: "05/06/1984", description: "Consultation médicale autorisée", amount: -6.8 },
  { id: "tx-1984-06-04-savon", date: "04/06/1984", description: "Achat de savon gouvernemental", amount: -1.9 },
  { id: "tx-1984-06-04-police", date: "04/06/1984", description: "Cotisation Police de la Pensée", amount: -4.5 },
  { id: "tx-1984-06-03-retard", date: "03/06/1984", description: "Amende : retard au rassemblement quotidien", amount: -25.0 },
  { id: "tx-1984-06-03-denonciation", date: "03/06/1984", description: "Récompense pour dénonciation citoyenne", amount: 15.0 },
  { id: "tx-1984-06-03-cigarettes", date: "03/06/1984", description: "Achat de cigarettes Victory™", amount: -3.2 },
  { id: "tx-1984-06-02-surveillance", date: "02/06/1984", description: "Frais de surveillance numérique", amount: -7.0 },
  { id: "tx-1984-06-02-viande", date: "02/06/1984", description: "Distribution de viande rationnée", amount: -5.4 },
  { id: "tx-1984-06-01-confiance", date: "01/06/1984", description: "Ajustement de confiance citoyenne", amount: 4.0 },
  { id: "tx-1984-06-01-propagande", date: "01/06/1984", description: "Contribution aux campagnes de propagande", amount: -9.0 },
  { id: "tx-1984-05-31-vetements", date: "31/05/1984", description: "Achat de vêtements standardisés", amount: -18.0 },
  { id: "tx-1984-05-31-analyse", date: "31/05/1984", description: "Analyse comportementale trimestrielle", amount: -11.5 },
  { id: "tx-1984-05-30-geoloc", date: "30/05/1984", description: "Frais de géolocalisation citoyenne", amount: -2.75 },
  { id: "tx-1984-05-30-logement", date: "30/05/1984", description: "Allocation logement collectif", amount: 85.0 },
  { id: "tx-1984-05-29-lait", date: "29/05/1984", description: "Achat de lait réglementaire", amount: -1.2 },
  { id: "tx-1984-05-29-haine", date: "29/05/1984", description: "Participation aux Deux Minutes de la Haine", amount: -1.0 },
  { id: "tx-1984-05-28-archives", date: "28/05/1984", description: "Amende : consultation d'archives sensibles", amount: -42.0 },
  { id: "tx-1984-05-28-correction", date: "28/05/1984", description: "Correction idéologique administrative", amount: -12.0 },
  { id: "tx-1984-05-27-medicaments", date: "27/05/1984", description: "Achat de médicaments approuvés", amount: -8.3 },
  { id: "tx-1984-05-27-protection", date: "27/05/1984", description: "Taxe de protection de Big Brother", amount: -6.5 },
  { id: "tx-1984-05-26-activite", date: "26/05/1984", description: "Récompense pour activité patriotique", amount: 20.0 },
  { id: "tx-1984-05-25-dossier", date: "25/05/1984", description: "Révision de dossier personnel", amount: -13.0 },
  { id: "tx-1984-05-24-effacement", date: "24/05/1984", description: "Effacement administratif niveau 1", amount: -7.5 },
  { id: "tx-1984-05-24-consultation", date: "24/05/1984", description: "Consultation non autorisée détectée", amount: -35.0 },
  { id: "tx-1984-05-23-ajustement", date: "23/05/1984", description: "Ajustement comportemental automatisé", amount: -14.0 },
  { id: "tx-1984-05-22-stabilite", date: "22/05/1984", description: "Contribution exceptionnelle à la stabilité nationale", amount: -18.0 },
  { id: "tx-1984-05-21-renforcee", date: "21/05/1984", description: "Surveillance renforcée", amount: -22.0 },
  { id: "tx-1984-05-20-microphones", date: "20/05/1984", description: "Entretien des microphones résidentiels", amount: -4.2 },
  { id: "tx-1984-05-19-archivage", date: "19/05/1984", description: "Archivage de communications privées", amount: -9.5 },
  { id: "tx-1984-05-18-psychologique", date: "18/05/1984", description: "Frais de traitement psychologique préventif", amount: -17.0 },
  { id: "tx-1984-05-17-audit", date: "17/05/1984", description: "Audit de loyauté", amount: -11.0 },
  { id: "tx-secret-ws-6079", date: "██/██/1984", description: "Dossier WS-6079", amount: -0.0, hidden: true },
  { id: "tx-secret-julia-451", date: "██/██/1984", description: "Archive Julia-451", amount: -0.0, hidden: true },
  { id: "tx-secret-communication", date: "██/██/1984", description: "Communication supprimée", amount: -0.0, hidden: true },
  { id: "tx-secret-correction", date: "██/██/1984", description: "Ministère de la Vérité - Correction historique", amount: -0.0, hidden: true },
  { id: "tx-secret-corrompue", date: "██/██/1984", description: "[DONNÉE CORROMPUE]", amount: -0.0, hidden: true },
  { id: "tx-secret-inexistant", date: "██/██/1984", description: "Paiement inexistant", amount: -0.0, hidden: true },
  { id: "tx-secret-winston", date: "██/██/1984", description: "Winston Smith", amount: -0.0, hidden: true },
];

const workSlogans = [
  '"Travailler, c\'est servir."',
  '"L\'oisiveté nourrit la pensée criminelle."',
  '"La productivité est une preuve de loyauté."',
  '"Chaque minute appartient à la Nation."',
  '"Un citoyen occupé est un citoyen heureux."',
];

const workAmbientMessages = [
  "Votre rythme de travail est inférieur à la moyenne.",
  "Veuillez rester concentré.",
  "Une période d'inactivité a été détectée.",
  "Votre superviseur a consulté votre dossier.",
  "Votre engagement patriotique est évalué.",
];

const workSecretRevealTerms = ["6079", "1013", "winston", "smith", "julia", "verite", "memoire", "archive 6079"];

const workAssignedTasks = [
  {
    id: "work-task-archives",
    title: "Corriger archives historiques",
    detail: "Mission 4578 rattachée au dossier cacao. Toute formulation divergente doit être rectifiée.",
  },
  {
    id: "work-task-citizens",
    title: "Vérifier rapports citoyens",
    detail: "Contrôle croisé des anomalies déclaratives émises par les districts 9 à 12.",
  },
  {
    id: "work-task-stats",
    title: "Mettre à jour statistiques nationales",
    detail: "Validation des séries chiffrées avant diffusion dans le bulletin officiel.",
  },
  {
    id: "work-task-sensitive",
    title: "Classifier dossiers sensibles",
    detail: "Réindexation des pièces restreintes et suppression des métadonnées résiduelles.",
  },
  {
    id: "work-task-legacy",
    title: "Réviser documents anciens",
    detail: "Réécriture des versions antérieures incompatibles avec les annonces présentes.",
  },
];

const workDailyMissions = [
  {
    id: "work-daily-correction",
    title: "Corriger une archive",
    detail: "Mission 4578. La version officielle doit remplacer l'énoncé source.",
  },
  {
    id: "work-daily-signal",
    title: "Signaler une incohérence",
    detail: "Toute contradiction visible doit être marquée avant diffusion.",
  },
  {
    id: "work-daily-bulletin",
    title: "Lire le bulletin officiel",
    detail: "Consulter le résumé quotidien du Ministère de la Vérité.",
  },
  {
    id: "work-daily-stat",
    title: "Valider une statistique",
    detail: "Le chiffre retenu doit conforter la stabilité nationale.",
  },
];

const workRewards = [
  {
    title: "Travailleur Exemplaire",
    detail: "Rendement maintenu au-dessus du seuil collectif pendant quatre semaines consécutives.",
  },
  {
    title: "100 jours sans incident",
    detail: "Aucune correction disciplinaire ni retard de soumission signalés.",
  },
  {
    title: "Correction historique certifiée",
    detail: "Réécriture validée par la hiérarchie sans demande d'explication complémentaire.",
  },
  {
    title: "Participation patriotique",
    detail: "Présence conforme aux rassemblements et lectures officielles obligatoires.",
  },
];

const workSanctions = [
  {
    date: "04/06/1984",
    title: "Temps d'inactivité supérieur à la norme.",
    impact: "-3 points citoyenneté",
  },
  {
    date: "29/05/1984",
    title: "Question inutile adressée à un supérieur.",
    impact: "-2 points citoyenneté",
  },
];

const workCareerHistory = [
  { year: "2017", title: "Département statistique", detail: "Traitement des agrégats mensuels et consolidation des relevés régionaux." },
  { year: "2019", title: "Archives nationales", detail: "Classement des supports papier et relecture des relevés historiques." },
  { year: "2021", title: "Réécriture historique", detail: "Mise en conformité des publications antérieures avec les chiffres officiels." },
  { year: "2023", title: "Contrôle documentaire", detail: "Signalement des écarts entre versions de travail et versions publiques." },
  { year: "2024", title: "Ministère de la Vérité", detail: "Agent de traitement des archives, niveau hiérarchique 3." },
];

const workProfessionalRecords = [
  {
    id: "work-record-personnel",
    category: "Profil employé",
    title: "Dossier employé courant",
    status: "Conforme",
    note: "Profil professionnel standardisé, affectation active au Ministère de la Vérité.",
  },
  {
    id: "work-record-mission",
    category: "Mission quotidienne",
    title: "Mission 4578",
    status: "Réécriture",
    note: "Correction historique du dossier chocolat, version source et version autorisée comparées.",
  },
  {
    id: "work-record-evaluation",
    category: "Évaluation",
    title: "Évaluation annuelle 1984",
    status: "Archivé",
    note: "Scores consolidés de productivité, loyauté, ponctualité et conformité idéologique.",
  },
  {
    id: "work-record-payroll",
    category: "Rémunération",
    title: "Relevé salarial - Juin 1984",
    status: "Validé",
    note: "Salaire net de 388 ₵ après cotisations patriotiques et surveillance numérique.",
  },
  {
    id: "work-record-bulletin",
    category: "Propagande",
    title: "Bulletin officiel de productivité",
    status: "Diffusion active",
    note: "Les performances du ministère sont déclarées supérieures à celles de l'année précédente.",
  },
  {
    id: "work-record-6079",
    category: "Employé supprimé",
    title: "Dossier Employé #6079",
    status: "SUPPRIMÉ",
    note: "Nom partiellement effacé. Indexation instable. Origine administrative classifiée.",
    hidden: true,
  },
];

const workSurveillanceTimeline = [
  { time: "07h58", title: "Connexion", detail: "Authentification au poste validée." },
  { time: "08h01", title: "Consultation archives", detail: "Trois registres historiques extraits pour correction." },
  { time: "08h17", title: "Lecture prolongée", detail: "Temps de fixation supérieur à la moyenne opérationnelle." },
  { time: "08h19", title: "Temps d'inactivité", detail: "Absence de frappe détectée pendant 2 minutes." },
  { time: "08h20", title: "Reprise du travail", detail: "Cycle de productivité relancé." },
];

const workSalaryBreakdown = [
  { label: "Salaire brut", value: "450 ₵" },
  { label: "Cotisation patriotique", value: "-35 ₵" },
  { label: "Contribution Ministère", value: "-20 ₵" },
  { label: "Surveillance numérique", value: "-7 ₵" },
  { label: "Salaire net", value: "388 ₵" },
];

let workRecordGlitchTimer = 0;
let workCameraTimer = 0;
let archiveOriginalTimer = 0;

const travelSecretRevealTerms = ["6079", "1013", "winston", "smith", "julia", "verite", "memoire", "archive 6079"];

const travelHistoryRecords = [
  {
    id: "travel-0806-travail",
    date: "08/06",
    destination: "Ministère du Travail",
    status: "Autorisé",
    note: "Passage validé. Temps de présence conforme au quota professionnel déclaré.",
  },
  {
    id: "travel-0706-quartier4",
    date: "07/06",
    destination: "Quartier 4",
    status: "Autorisé",
    note: "Trajet enregistré. Circulation conforme à l'autorisation temporaire de secteur.",
  },
  {
    id: "travel-0606-bibliotheque",
    date: "06/06",
    destination: "Bibliothèque Centrale",
    status: "Surveillance renforcée",
    note: "Consultation répétée des rayonnages historiques. Observation passive maintenue.",
  },
  {
    id: "travel-0406-secteur9",
    date: "04/06",
    destination: "Secteur 9",
    status: "Refusé",
    note: "Accès bloqué avant départ. Niveau de confiance insuffisant pour cette zone.",
  },
  {
    id: "travel-0206-zone-non-declaree",
    date: "02/06",
    destination: "Zone non déclarée",
    status: "Incident enregistré",
    note: "Présence non justifiée détectée. Le temps d'arrêt a été transmis à l'analyse comportementale.",
  },
  {
    id: "travel-secret-julia",
    date: "██/██/1984",
    destination: "Appartement de Julia",
    status: "Archive corrompue",
    note: "Trace effacée des couches publiques.",
    hidden: true,
  },
  {
    id: "travel-secret-prole",
    date: "██/██/1984",
    destination: "Quartier Prolétaire",
    status: "Archive corrompue",
    note: "Itinéraire extrait d'un journal non reconnu.",
    hidden: true,
  },
  {
    id: "travel-secret-101",
    date: "██/██/1984",
    destination: "Chambre 101",
    status: "Archive corrompue",
    note: "Destination supprimée des registres officiels.",
    hidden: true,
  },
  {
    id: "travel-secret-deleted",
    date: "██/██/1984",
    destination: "[DONNÉE SUPPRIMÉE]",
    status: "Archive corrompue",
    note: "Chemin incomplet. Validation impossible.",
    hidden: true,
  },
];

const travelAlerts = [
  "Déplacement inhabituel détecté.",
  "Temps de trajet supérieur à la moyenne.",
  "Stationnement prolongé dans une zone non productive.",
  "Consultation répétée des cartes du secteur.",
];

const travelZones = [
  { id: "zone-12", name: "District 12", color: "green", access: "Libre circulation", requiredLevel: 1 },
  { id: "zone-13", name: "District 13", color: "green", access: "Libre circulation", requiredLevel: 2 },
  { id: "centre-ville", name: "Centre-ville", color: "orange", access: "Autorisation requise", requiredLevel: 2 },
  { id: "zone-industrielle", name: "Zone industrielle", color: "orange", access: "Autorisation requise", requiredLevel: 3 },
  { id: "ministeres", name: "Ministères", color: "red", access: "Accès réservé", requiredLevel: 4 },
  { id: "quartier-prole", name: "Quartier Prolétaire", color: "red", access: "Accès réservé", requiredLevel: 4 },
  { id: "chambre-101", name: "Chambre 101", color: "black", access: "Information classifiée", requiredLevel: 5 },
  { id: "secteur-noir", name: "Secteur noir", color: "black", access: "Information classifiée", requiredLevel: 5 },
];

const travelLevelScale = [
  { level: 1, title: "Niveau 1", description: "Déplacements uniquement dans son district." },
  { level: 2, title: "Niveau 2", description: "Déplacements régionaux limités." },
  { level: 3, title: "Niveau 3", description: "Déplacements nationaux supervisés." },
  { level: 4, title: "Niveau 4", description: "Accès aux zones gouvernementales." },
  { level: 5, title: "Niveau 5", description: "Citoyen Exemplaire." },
];

const healthSlogans = [
  "Un citoyen en bonne santé est un citoyen obéissant.",
  "Votre corps appartient à la Nation.",
  "La maladie est une anomalie statistique.",
  "La santé est une responsabilité collective.",
  "Nous prenons soin de vous. En permanence.",
];

const healthAmbientMessages = [
  "Votre rythme cardiaque semble légèrement élevé.",
  "Respirez calmement.",
  "Votre niveau de stress est supérieur à la moyenne nationale.",
  "Une émotion inhabituelle a été détectée.",
  "Analyse psychologique mise à jour.",
];

const healthSecretRevealTerms = ["6079", "1013", "winston", "smith", "julia", "verite", "memoire", "archive 6079"];

const healthHistoryRecords = [
  {
    id: "health-0806-quotidien",
    date: "08/06",
    title: "Contrôle quotidien",
    status: "Conforme",
    note: "Lecture des constantes vitales validée. Aucun écart grave avec la moyenne nationale.",
    detail: "Fréquence cardiaque, température, stress et indice de conformité ont été comparés au registre citoyen ce matin à 08h17.",
  },
  {
    id: "health-0706-comportement",
    date: "07/06",
    title: "Analyse comportementale",
    status: "Surveillé",
    note: "Temps d'isolement supérieur à la moyenne. Surveillance légère maintenue sur 72 heures.",
    detail: "L'analyse a croisé vos temps d'écran, vos périodes de silence et votre rythme respiratoire moyen avec les seuils nationaux de conformité.",
  },
  {
    id: "health-0506-vaccination",
    date: "05/06",
    title: "Vaccination patriotique",
    status: "Autorisé",
    note: "Injection validée sans complication. Rendement productif estimé en hausse pour les cinq jours suivants.",
    detail: "Le protocole de vaccination patriotique a été administré conformément aux directives du ministère. Une amélioration de votre disponibilité physique a été projetée.",
  },
  {
    id: "health-0306-sommeil",
    date: "03/06",
    title: "Contrôle du sommeil",
    status: "Contrôlé",
    note: "Rêves inhabituels détectés. Analyse approfondie recommandée.",
    detail: "La durée de sommeil a été jugée acceptable, mais l'activité nocturne, la fréquence cardiaque et les micro-réveils ont provoqué un signal faible de vigilance.",
  },
  {
    id: "health-3005-psychologie",
    date: "30/05",
    title: "Examen psychologique",
    status: "Conforme",
    note: "Citoyen stable. Surveillance standard maintenue.",
    detail: "Aucun signe évident de pensée dissidente n'a été établi au moment du test. Le dossier reste néanmoins connecté au suivi émotionnel continu.",
  },
  {
    id: "health-incident-45871",
    date: "03/06",
    title: "Incident médical - Dossier 45871",
    status: "Surveillé",
    note: "Augmentation soudaine du rythme cardiaque à 23h17. Cause alternative : consultation de contenu interdit.",
    detail: "Stress et activité physique restent les causes probables. Une hypothèse secondaire relie cependant l'événement à une exposition à un contenu non approuvé.",
  },
  {
    id: "health-secret-ws-6079",
    date: "██/██/1984",
    title: "DOSSIER WS-6079",
    status: "Restreint",
    note: "Patient : Winston Smith. État mental non conforme.",
    detail: "Symptômes : questionnement, mémoire persistante, recherche de vérité. Traitement recommandé : rééducation.",
    hidden: true,
  },
];

const healthMonitoringZones = [
  {
    id: "brain",
    label: "Cerveau",
    summary: "Activité cognitive : surveillée",
    detail: "Les schémas d'association d'idées restent compatibles avec le rendement attendu, mais plusieurs micro-écarts ont été archivés.",
  },
  {
    id: "eyes",
    label: "Yeux",
    summary: "Temps d'écran : 6h42",
    detail: "Le système a observé une exposition prolongée aux surfaces de lecture, avec focalisation anormale sur des zones documentaires historiques.",
  },
  {
    id: "heart",
    label: "Cœur",
    summary: "Activité émotionnelle : conforme",
    detail: "Le rythme cardiaque demeure acceptable, avec quelques accélérations corrélées à des phases de navigation inhabituelles.",
  },
  {
    id: "hands",
    label: "Mains",
    summary: "Productivité : satisfaisante",
    detail: "La fréquence de frappe, les temps de repos et la précision gestuelle restent cohérents avec votre affectation actuelle.",
  },
];

const healthSurveillanceRecords = [
  { time: "07h14", observation: "Réveil détecté" },
  { time: "07h32", observation: "Consommation alimentaire" },
  { time: "08h05", observation: "Niveau de stress élevé" },
  { time: "08h17", observation: "Navigation inhabituelle" },
  { time: "08h19", observation: "Consultation d'archives" },
];

const rationSecretRevealTerms = ["6079", "1013", "winston", "smith", "julia", "verite", "memoire", "archive 6079"];

const rationHistoryRecords = [
  {
    id: "ration-0806-pain",
    date: "08/06",
    product: "Pain réglementaire",
    quantity: "1 unité",
    status: "Distribué",
    note: "Unité déduite du bon alimentaire #58421. Consommation jugée conforme aux besoins du district.",
  },
  {
    id: "ration-0806-cafe",
    date: "08/06",
    product: "Café Victory™",
    quantity: "1 unité",
    status: "Distribué",
    note: "Produit substitutif maintenu sous surveillance statistique. Demande jugée habituelle.",
  },
  {
    id: "ration-0706-savon",
    date: "07/06",
    product: "Savon standard",
    quantity: "1 unité",
    status: "Autorisé",
    note: "Attribution sanitaire validée. Aucun usage excessif détecté sur la période.",
  },
  {
    id: "ration-0606-viande",
    date: "06/06",
    product: "Viande rationnée",
    quantity: "1 unité",
    status: "Autorisé",
    note: "Distribution exceptionnelle justifiée par activité productive suffisante.",
  },
  {
    id: "ration-0506-lait",
    date: "05/06",
    product: "Lait réglementaire",
    quantity: "2 unités",
    status: "Distribué",
    note: "Livraison enregistrée sans anomalie. Le quota domestique reste sous révision hebdomadaire.",
  },
  {
    id: "ration-0406-electricite",
    date: "04/06",
    product: "Électricité résidentielle",
    quantity: "12 kWh",
    status: "Contrôlé",
    note: "Dépense énergétique rapprochée de vos heures d'activité déclarées.",
  },
  {
    id: "ration-0306-sucre",
    date: "03/06",
    product: "Sucre réglementaire",
    quantity: "Refusé",
    status: "Refusé",
    note: "Demande complémentaire non retenue. Consommation historique supérieure à la moyenne.",
  },
  {
    id: "ration-secret-6079",
    date: "██/██/1984",
    product: "Rapport de pénurie - Archive 6079",
    quantity: "[SUPPRIMÉ]",
    status: "Archive corrompue",
    note: "Contradiction détectée dans les annonces officielles concernant le chocolat.",
    hidden: true,
  },
];

const rationRestrictions = [
  "Café : -20%",
  "Sucre : -35%",
  "Chocolat : suspendu",
  "Viande : -15%",
  "Merci de votre compréhension patriotique.",
];

const rationCatalog = [
  {
    title: "Nourriture",
    items: ["Pain réglementaire", "Soupe nationale", "Conserves Victory™", "Café Victory™", "Lait standard"],
  },
  {
    title: "Hygiène",
    items: ["Savon gouvernemental", "Dentifrice approuvé", "Papier réglementaire"],
  },
  {
    title: "Vêtements",
    items: ["Uniforme quotidien", "Manteau standard", "Chaussures homologuées"],
  },
];

const rationScoreScale = [
  { rank: 4, title: "Citoyen Exemplaire", description: "+20% de rations, produits premium, accès aux fruits frais." },
  { rank: 3, title: "Citoyen Standard", description: "Rations normales, accès encadré aux biens courants." },
  { rank: 2, title: "Sous surveillance", description: "Réduction de certaines allocations, suivi renforcé du café et du sucre." },
  { rank: 1, title: "Citoyen à risque", description: "Contrôles supplémentaires et suspension de certains biens." },
];

const rationObservedConsumption = [
  { time: "07h43", action: "Petit-déjeuner détecté" },
  { time: "12h11", action: "Déjeuner détecté" },
  { time: "20h07", action: "Dîner détecté" },
];

const rationRefusedRequests = [
  { label: "Chocolat", result: "Refusé" },
  { label: "Café supplémentaire", result: "Refusé" },
  { label: "Livre de cuisine étrangère", result: "Refusé" },
  { label: "Thé importé", result: "Refusé" },
];

const messageThreads = [
  {
    id: "service-citoyennete",
    correspondent: "Service Citoyenneté",
    title: "Conversation 1 — Service Citoyenneté",
    label: "Officiel",
    date: "1984-05-02",
    preview: "Votre score de confiance a été abaissé après consultation des archives.",
    sensitive: false,
    messages: [
      { speaker: "Service Citoyenneté", role: "external", text: "Bonjour citoyen. Votre score de confiance est passé de 742 à 738." },
      { speaker: "Vous", role: "self", text: "Pourquoi ?" },
      { speaker: "Service Citoyenneté", role: "external", text: "Une consultation inhabituelle des archives a été détectée." },
      { speaker: "Vous", role: "self", text: "C'était pour mon travail." },
      { speaker: "Service Citoyenneté", role: "external", text: "Justification enregistrée." },
    ],
  },
  {
    id: "maman",
    correspondent: "Votre mère",
    title: "Conversation 2 — Votre mère",
    label: "Familial",
    date: "1984-05-03",
    preview: "Big Brother récompense toujours les efforts.",
    sensitive: false,
    messages: [
      { speaker: "Maman", role: "external", text: "Tu as vu ? Ton cousin est passé Citoyen Exemplaire." },
      { speaker: "Vous", role: "self", text: "Oui, félicitations à lui." },
      { speaker: "Maman", role: "external", text: "Tu devrais participer davantage aux événements patriotiques." },
      { speaker: "Vous", role: "self", text: "J'essaie déjà." },
      { speaker: "Maman", role: "external", text: "Big Brother récompense toujours les efforts." },
    ],
  },
  {
    id: "julia-primaire",
    correspondent: "Julia",
    title: "Conversation 3 — Julia",
    label: "Signal faible",
    date: "1984-05-04",
    preview: "Ne pose pas de questions ici.",
    sensitive: true,
    messages: [
      { speaker: "Julia", role: "external", text: "Tu me reçois ?" },
      { speaker: "Vous", role: "self", text: "Oui. Qui est-ce ?" },
      { speaker: "Julia", role: "external", text: "Ne pose pas de questions ici." },
      { speaker: "Vous", role: "self", text: "Pourquoi ?" },
      { speaker: "Julia", role: "external", text: "Parce qu'ils lisent tout." },
      { role: "system", text: "MESSAGE SUPPRIMÉ" },
    ],
  },
  {
    id: "banque-nationale",
    correspondent: "Banque Nationale",
    title: "Conversation 4 — Banque Nationale",
    label: "Financier",
    date: "1984-05-05",
    preview: "Question enregistrée.",
    sensitive: true,
    messages: [
      { speaker: "Banque Nationale", role: "external", text: "Votre demande d'achat a été refusée." },
      { speaker: "Vous", role: "self", text: "Quel achat ?" },
      { speaker: "Banque Nationale", role: "external", text: "Livre : \"Histoire du Monde Avant l'Unification\"." },
      { speaker: "Vous", role: "self", text: "Pourquoi est-il interdit ?" },
      { speaker: "Banque Nationale", role: "external", text: "Question enregistrée." },
    ],
  },
  {
    id: "police-pensee",
    correspondent: "Police de la Pensée",
    title: "Conversation 5 — Police de la Pensée",
    label: "Surveillé",
    date: "1984-05-06",
    preview: "Le mot \"liberté\" a été détecté dans vos recherches.",
    sensitive: true,
    messages: [
      { speaker: "Police de la Pensée", role: "external", text: "Bonjour citoyen." },
      { speaker: "Vous", role: "self", text: "Bonjour." },
      { speaker: "Police de la Pensée", role: "external", text: "Le mot \"liberté\" a été détecté dans vos recherches." },
      { speaker: "Vous", role: "self", text: "Je cherchais une définition historique." },
      { speaker: "Police de la Pensée", role: "external", text: "Nous comprenons." },
      { speaker: "Police de la Pensée", role: "external", text: "Nous surveillons néanmoins votre activité." },
    ],
  },
  {
    id: "thomas",
    correspondent: "Collègue",
    title: "Conversation 6 — Collègue",
    label: "Travail",
    date: "1984-05-06",
    preview: "Bonne réponse 😉",
    sensitive: false,
    messages: [
      { speaker: "Thomas", role: "external", text: "Tu viens au rassemblement ce soir ?" },
      { speaker: "Vous", role: "self", text: "Lequel ?" },
      { speaker: "Thomas", role: "external", text: "Celui de soutien à Big Brother." },
      { speaker: "Vous", role: "self", text: "Oui, sûrement." },
      { speaker: "Thomas", role: "external", text: "Bonne réponse 😉" },
      { role: "system", text: "MESSAGE MODIFIÉ PAR LE SYSTÈME" },
    ],
  },
  {
    id: "service-sante",
    correspondent: "Ministère de la Santé",
    title: "Conversation 7 — Service Santé",
    label: "Biométrique",
    date: "1984-05-07",
    preview: "Vos dispositifs connectés transmettent automatiquement ces informations.",
    sensitive: true,
    messages: [
      { speaker: "Ministère de la Santé", role: "external", text: "Votre fréquence cardiaque a augmenté à 14h32." },
      { speaker: "Vous", role: "self", text: "Comment le savez-vous ?" },
      { speaker: "Ministère de la Santé", role: "external", text: "Vos dispositifs connectés transmettent automatiquement ces informations." },
      { speaker: "Vous", role: "self", text: "D'accord..." },
    ],
  },
  {
    id: "utilisateur-7481",
    correspondent: "Citoyen inconnu",
    title: "Conversation 8 — Citoyen inconnu",
    label: "Anomalie",
    date: "1984-05-08",
    preview: "Tu connais Winston Smith ?",
    sensitive: true,
    messages: [
      { speaker: "Utilisateur_7481", role: "external", text: "Tu connais Winston Smith ?" },
      { speaker: "Vous", role: "self", text: "Non." },
      { speaker: "Utilisateur_7481", role: "external", text: "Tu devrais." },
      { role: "system", text: "MESSAGE SUPPRIMÉ" },
      { speaker: "Utilisateur_7481", role: "external", text: "Erreur de transmission." },
    ],
  },
  {
    id: "service-deplacement",
    correspondent: "Centre de Déplacement",
    title: "Conversation 9 — Centre de Déplacement",
    label: "Mobilité",
    date: "1984-05-09",
    preview: "Votre niveau de confiance est insuffisant.",
    sensitive: false,
    messages: [
      { speaker: "Service Déplacement", role: "external", text: "Votre demande de voyage a été refusée." },
      { speaker: "Vous", role: "self", text: "Pourquoi ?" },
      { speaker: "Service Déplacement", role: "external", text: "Votre niveau de confiance est insuffisant." },
      { speaker: "Vous", role: "self", text: "Que puis-je faire ?" },
      { speaker: "Service Déplacement", role: "external", text: "Obéir davantage." },
    ],
  },
  {
    id: "big-brother",
    correspondent: "BIG BROTHER",
    title: "Conversation 10 — Big Brother",
    label: "Prioritaire",
    date: "1984-05-10",
    preview: "Nous vous observons.",
    sensitive: false,
    messages: [
      { speaker: "BIG BROTHER", role: "external", text: "Bonjour citoyen." },
      { speaker: "Vous", role: "self", text: "Bonjour." },
      { speaker: "BIG BROTHER", role: "external", text: "Votre loyauté est satisfaisante." },
      { speaker: "Vous", role: "self", text: "Merci." },
      { speaker: "BIG BROTHER", role: "external", text: "Nous sommes fiers de vous." },
      { speaker: "BIG BROTHER", role: "external", text: "Nous vous observons." },
    ],
  },
  {
    id: "frere",
    correspondent: "Votre frère",
    title: "Conversation 11 — Votre frère",
    label: "Familial",
    date: "1984-05-11",
    preview: "Étrange, il n'apparaît plus dans les archives.",
    sensitive: true,
    messages: [
      { speaker: "Frère", role: "external", text: "Tu te souviens du vieux monument près de la gare ?" },
      { speaker: "Vous", role: "self", text: "Oui." },
      { speaker: "Frère", role: "external", text: "Étrange, il n'apparaît plus dans les archives." },
      { speaker: "Vous", role: "self", text: "Probablement une erreur." },
      { speaker: "Frère", role: "external", text: "Oui... probablement." },
    ],
  },
  {
    id: "julia-secondaire",
    correspondent: "Julia",
    title: "Conversation 12 — Julia (plus tard)",
    label: "Signal faible",
    date: "1984-05-12",
    preview: "Une archive datant d'avant la Révision.",
    sensitive: true,
    messages: [
      { speaker: "Julia", role: "external", text: "J'ai trouvé quelque chose." },
      { speaker: "Vous", role: "self", text: "Quoi ?" },
      { speaker: "Julia", role: "external", text: "Une archive datant d'avant la Révision." },
      { speaker: "Vous", role: "self", text: "Tu es sûre ?" },
      { speaker: "Julia", role: "external", text: "Non." },
      { speaker: "Julia", role: "external", text: "Parce qu'elle vient de disparaître." },
    ],
  },
  {
    id: "administration-travail",
    correspondent: "Administration du Travail",
    title: "Conversation 13 — Administration du Travail",
    label: "Travail",
    date: "1984-05-13",
    preview: "Votre productivité est inférieure à la moyenne.",
    sensitive: false,
    messages: [
      { speaker: "Administration", role: "external", text: "Votre productivité est inférieure à la moyenne." },
      { speaker: "Vous", role: "self", text: "De combien ?" },
      { speaker: "Administration", role: "external", text: "2,8 %." },
      { speaker: "Vous", role: "self", text: "C'est grave ?" },
      { speaker: "Administration", role: "external", text: "Pas encore." },
    ],
  },
  {
    id: "archive-6079-contact",
    correspondent: "Contact inconnu",
    title: "Conversation 14 — Contact inconnu",
    label: "Restreint",
    date: "1984-05-14",
    preview: "Cherche le dossier 1984-WS-6079.",
    sensitive: true,
    messages: [
      { speaker: "Archive_6079", role: "external", text: "Si tu lis ce message, ils ont échoué." },
      { speaker: "Vous", role: "self", text: "Qui êtes-vous ?" },
      { speaker: "Archive_6079", role: "external", text: "Cherche le dossier 1984-WS-6079." },
      { speaker: "Vous", role: "self", text: "Je ne le trouve pas." },
      { speaker: "Archive_6079", role: "external", text: "C'est normal." },
    ],
  },
  {
    id: "systeme",
    correspondent: "SYSTÈME",
    title: "Conversation 15 — Système",
    label: "Analyse",
    date: "1984-05-15",
    preview: "La curiosité excessive peut être interprétée comme un comportement déviant.",
    sensitive: true,
    messages: [
      { speaker: "SYSTÈME", role: "external", text: "Nous avons remarqué que vous consultez fréquemment les mêmes documents." },
      { speaker: "Vous", role: "self", text: "Et alors ?" },
      { speaker: "SYSTÈME", role: "external", text: "La curiosité excessive peut être interprétée comme un comportement déviant." },
      { speaker: "Vous", role: "self", text: "Je fais juste des recherches." },
      { speaker: "SYSTÈME", role: "external", text: "Réponse enregistrée." },
    ],
  },
  {
    id: "julia-451",
    correspondent: "Julia_451",
    title: "Canal Julia_451 — Relais intermittent",
    label: "Effacé",
    date: "1984-05-16",
    preview: "Tu vois les incohérences toi aussi ?",
    sensitive: true,
    hidden: true,
    revealAtDissidence: 12,
    messages: [
      { speaker: "Expéditeur inconnu", role: "external", text: "Tu vois les incohérences toi aussi ?" },
      { speaker: "Vous", role: "self", text: "Qui est-ce ?" },
      { speaker: "Expéditeur inconnu", role: "external", text: "Commence par les archives." },
      { speaker: "Expéditeur inconnu", role: "external", text: "6079." },
      { speaker: "Expéditeur inconnu", role: "external", text: "Ne leur fais pas confiance." },
    ],
  },
  {
    id: "j-451",
    correspondent: "J-451",
    title: "Relais J-451 — Transmission fantôme",
    label: "Introuvable",
    date: "1984-05-17",
    preview: "La mémoire revient par fragments.",
    sensitive: true,
    hidden: true,
    revealAtDissidence: 22,
    messages: [
      { speaker: "J-451", role: "external", text: "La mémoire revient par fragments." },
      { speaker: "Vous", role: "self", text: "Winston ?" },
      { speaker: "J-451", role: "external", text: "Le nom est presque revenu." },
      { speaker: "J-451", role: "external", text: "Quand l'œil dévie, clique là où il regarde." },
      { role: "system", text: "CANAL RÉINDEXÉ PAR LE SYSTÈME" },
    ],
  },
];

// Cartes d'action et références DOM
const actionMap = {
  "bank-statement": {
    log: "Consultation bancaire validée. Vos dépenses ont été comparées à celles du quartier.",
    notice: "Votre relevé a été transmis au bureau de conformité.",
  },
  "bank-review": {
    log: "Contestations financières : posture défensive relevée.",
    notice: "Le doute économique constitue un facteur d'instabilité.",
  },
  "work-report": {
    log: "Rapport quotidien approuvé. Rendement conforme au Ministère de la Vérité.",
    notice: "La productivité est une preuve de loyauté.",
  },
  "work-stat": {
    log: "Statistique nationale validée. Les chiffres officiels ont été stabilisés.",
    notice: "Une statistique approuvée vaut mieux qu'un souvenir exact.",
  },
  "work-bulletin": {
    log: "Bulletin officiel consulté. Votre discipline informationnelle est jugée satisfaisante.",
    notice: "Le travail patriotique renforce la cohérence collective.",
  },
  "work-delay": {
    log: "Fatigue déclarée. Votre dossier professionnel a été réévalué.",
    notice: "L'oisiveté nourrit la pensée criminelle.",
  },
  "health-scan": {
    log: "Scan symptomatique simulé. Tension idéologique acceptable.",
    notice: "Votre rythme cardiaque imaginaire coopère avec le Parti.",
  },
  "health-anxiety": {
    log: "Déclaration d'anxiété. Surveillance émotionnelle rehaussée.",
    notice: "L'inconfort intérieur doit être signalé avant qu'il ne parle.",
  },
  "message-open": {
    log: "Messages filtrés ouverts. Plusieurs segments ont été masqués.",
    notice: "Cette correspondance contient des zones déclassifiées.",
  },
  "message-hidden": {
    log: "Message supprimé consulté. Référence à Winston Smith détectée.",
    notice: "Le fil effacé disait : “Nous étions déjà surveillés avant l'écran.”",
    clue: "message-hidden",
  },
  "message-comply": {
    log: "Réponse positive transmise à un canal gouvernemental.",
    notice: "Votre obéissance conversationnelle apaise temporairement votre dossier.",
  },
  "ration-confirm": {
    log: "Ration confirmée. Gratitude civique recommandée.",
    notice: "Votre docilité alimentaire améliore votre profil.",
  },
  "ration-complaint": {
    log: "Questionnement de ration. Score d'enthousiasme réduit.",
    notice: "La faim n'est pas un argument recevable.",
  },
  "ration-responsible": {
    log: "Réduction volontaire de consommation enregistrée. Profil civique revalorisé.",
    notice: "La sobriété volontaire sert l'abondance nationale.",
  },
  "travel-limit": {
    log: "Restriction volontaire des déplacements enregistrée. Mobilité réduite par civisme.",
    notice: "Un citoyen loyal n'a rien à cacher sur ses trajets.",
  },
  "control-propaganda": {
    log: "Vidéo officielle consultée. Votre exposition à la ligne du Parti est jugée suffisante.",
    notice: "Les images officielles réajustent utilement les pensées inutiles.",
  },
  "report-suspicious": {
    log: "Signalement volontaire transmis. Votre vigilance civique a été relevée.",
    notice: "Merci de contribuer à la sécurité collective.",
  },
  "travel-request": {
    log: "Permis demandé. Vérification des déplacements privés en cours.",
    notice: "Votre désir de mouvement est archivé.",
  },
  "control-view": {
    log: "Console sensible ouverte. Vous observez désormais les observateurs.",
    notice: "Qui regarde l'oeil quand l'oeil vous regarde ?",
    clue: "control-view",
  },
};

const screens = {
  intro: document.getElementById("intro-screen"),
  auth: document.getElementById("auth-screen"),
  scan: document.getElementById("scan-screen"),
  dashboard: document.getElementById("dashboard-screen"),
  ending: document.getElementById("ending-screen"),
  reveal: document.getElementById("reveal-screen"),
};

const elements = {
  // Coquille globale et écrans d'entrée
  body: document.body,
  introConfirmButton: document.getElementById("intro-confirm-button"),
  loginForm: document.getElementById("login-form"),
  dashboardTitle: document.getElementById("dashboard-title"),
  citizenDisplay: document.getElementById("citizen-display"),
  score: document.getElementById("citizen-score"),
  scoreFill: document.getElementById("score-fill"),

  // Épreuve de confiance
  trustLockdown: document.getElementById("trust-lockdown"),
  trustLockdownScore: document.getElementById("trust-lockdown-score"),
  trustLockdownStatus: document.getElementById("trust-lockdown-status"),
  trustLockdownStepLabel: document.getElementById("trust-lockdown-step-label"),
  trustLockdownProgress: document.getElementById("trust-lockdown-progress"),
  trustLockdownLog: document.getElementById("trust-lockdown-log"),
  trustLockdownAction: document.getElementById("trust-lockdown-action"),
  trustLockdownTarget: document.getElementById("trust-lockdown-target"),

  // HUD de surveillance
  paranoiaFill: document.getElementById("paranoia-fill"),
  socialLevel: document.getElementById("social-level"),
  suspicionState: document.getElementById("suspicion-state"),
  targetStatus: document.getElementById("target-status"),
  cameraControls: document.getElementById("camera-controls"),
  cameraStatus: document.getElementById("camera-status"),
  cameraFeed: document.getElementById("camera-feed"),
  notificationStack: document.getElementById("notification-stack"),
  scanProgress: document.getElementById("scan-progress"),
  scanPercent: document.getElementById("scan-percent"),
  scanLog: document.getElementById("scan-log"),
  activityFeed: document.getElementById("activity-feed"),
  documentViewer: document.getElementById("document-viewer"),

  // Santé
  healthSlogan: document.getElementById("health-slogan"),
  healthProfileGrid: document.getElementById("health-profile-grid"),
  healthVitalsGrid: document.getElementById("health-vitals-grid"),
  healthEvalList: document.getElementById("health-eval-list"),
  healthHistoryList: document.getElementById("health-history-list"),
  healthBodyMap: document.getElementById("health-body-map"),
  healthRecommendButton: document.getElementById("health-recommend-button"),
  loyaltyStatusNote: document.getElementById("loyalty-status-note"),
  loyaltyBadgeList: document.getElementById("loyalty-badge-list"),
  healthTreatmentList: document.getElementById("health-treatment-list"),
  healthGeneticsList: document.getElementById("health-genetics-list"),
  healthRenewal: document.getElementById("health-renewal"),
  healthSurveillanceList: document.getElementById("health-surveillance-list"),
  healthIndexScore: document.getElementById("health-index-score"),
  healthPositiveList: document.getElementById("health-positive-list"),
  healthNegativeList: document.getElementById("health-negative-list"),
  healthSleepCard: document.getElementById("health-sleep-card"),
  healthIncidentCard: document.getElementById("health-incident-card"),
  healthConfidentialReport: document.getElementById("health-confidential-report"),
  healthPredictionsPanel: document.getElementById("health-predictions-panel"),
  healthPredictionsList: document.getElementById("health-predictions-list"),
  healthViewer: document.getElementById("health-viewer"),
  healthViewerTitle: document.getElementById("health-viewer-title"),
  healthViewerState: document.getElementById("health-viewer-state"),

  // Rationnement
  rationValue: document.getElementById("ration-value"),
  rationLevelDisplay: document.getElementById("ration-level-display"),
  rationAllocationStatus: document.getElementById("ration-allocation-status"),
  rationLastUpdate: document.getElementById("ration-last-update"),
  rationConsumptionRisk: document.getElementById("ration-consumption-risk"),
  rationAllocationGrid: document.getElementById("ration-allocation-grid"),
  rationActiveVouchers: document.getElementById("ration-active-vouchers"),
  rationSuspendedVouchers: document.getElementById("ration-suspended-vouchers"),
  rationSuspendedReason: document.getElementById("ration-suspended-reason"),
  rationHistoryList: document.getElementById("ration-history-list"),
  rationRequestForm: document.getElementById("ration-request-form"),
  rationRequestReason: document.getElementById("ration-request-reason"),
  rationRequestSubmit: document.getElementById("ration-request-submit"),
  rationRequestLog: document.getElementById("ration-request-log"),
  rationNationalConsumption: document.getElementById("ration-national-consumption"),
  rationUserConsumption: document.getElementById("ration-user-consumption"),
  rationRestrictionsList: document.getElementById("ration-restrictions-list"),
  rationCatalogGrid: document.getElementById("ration-catalog-grid"),
  rationAnalysisList: document.getElementById("ration-analysis-list"),
  rationRefusedList: document.getElementById("ration-refused-list"),
  rationRewardName: document.getElementById("ration-reward-name"),
  rationRewardNote: document.getElementById("ration-reward-note"),
  rationObservedPanel: document.getElementById("ration-observed-panel"),
  rationObservedList: document.getElementById("ration-observed-list"),
  rationScoreScale: document.getElementById("ration-score-scale"),
  rationViewer: document.getElementById("ration-viewer"),
  rationViewerTitle: document.getElementById("ration-viewer-title"),
  rationViewerState: document.getElementById("ration-viewer-state"),

  // Quête, indices et progression
  clueStrip: document.getElementById("clue-strip"),
  dossierReconstruction: document.getElementById("dossier-reconstruction"),
  ghostMessage: document.getElementById("ghost-message"),
  questSignalStatus: document.getElementById("quest-signal-status"),
  questSignalHint: document.getElementById("quest-signal-hint"),
  objectiveCurrentTitle: document.getElementById("objective-current-title"),
  objectiveCurrentCopy: document.getElementById("objective-current-copy"),
  objectiveHintList: document.getElementById("objective-hint-list"),
  anomalyCount: document.getElementById("anomaly-count"),
  fragmentCount: document.getElementById("fragment-count"),
  dossierSecretCount: document.getElementById("dossier-secret-count"),
  truthPercent: document.getElementById("truth-percent"),
  truthFill: document.getElementById("truth-fill"),
  globalChapterLabel: document.getElementById("global-chapter-label"),
  globalFragmentCount: document.getElementById("global-fragment-count"),
  globalAnomalyCount: document.getElementById("global-anomaly-count"),
  globalSecretCount: document.getElementById("global-secret-count"),
  globalRoom101State: document.getElementById("global-room101-state"),
  reference6079Status: document.getElementById("reference-6079-status"),
  observatoryList: document.getElementById("observatory-list"),
  currentActTitle: document.getElementById("current-act-title"),
  currentActNote: document.getElementById("current-act-note"),
  assistantMessage: document.getElementById("assistant-message"),
  chapterProgressList: document.getElementById("chapter-progress-list"),
  room101Teaser: document.getElementById("room101-teaser"),

  // Recherche interne et banque
  searchMeta: document.getElementById("search-meta"),
  searchResults: document.getElementById("search-results"),
  searchSuggestionRow: document.getElementById("search-suggestion-row"),
  bankTransactionList: document.getElementById("bank-transaction-list"),
  bankViewer: document.getElementById("bank-viewer"),
  bankViewerTitle: document.getElementById("bank-viewer-title"),
  bankViewerState: document.getElementById("bank-viewer-state"),
  bankBalance: document.getElementById("bank-balance"),
  bankCreditTotal: document.getElementById("bank-credit-total"),
  bankDebitTotal: document.getElementById("bank-debit-total"),

  // Déplacements et centre de contrôle
  travelLevelDisplay: document.getElementById("travel-level-display"),
  travelAuthorization: document.getElementById("travel-authorization"),
  travelResidence: document.getElementById("travel-residence"),
  travelRadius: document.getElementById("travel-radius"),
  travelLastCheck: document.getElementById("travel-last-check"),
  travelRisk: document.getElementById("travel-risk"),
  travelRequestForm: document.getElementById("travel-request-form"),
  travelDestination: document.getElementById("travel-destination"),
  travelReason: document.getElementById("travel-reason"),
  travelDuration: document.getElementById("travel-duration"),
  travelSubmitButton: document.getElementById("travel-submit-button"),
  travelRequestLog: document.getElementById("travel-request-log"),
  travelHistoryList: document.getElementById("travel-history-list"),
  travelAlertList: document.getElementById("travel-alert-list"),
  travelZoneGrid: document.getElementById("travel-zone-grid"),
  travelScanButton: document.getElementById("travel-scan-button"),
  travelScanStatus: document.getElementById("travel-scan-status"),
  travelPermitCitizen: document.getElementById("travel-permit-citizen"),
  travelPermitLevel: document.getElementById("travel-permit-level"),
  travelPermitZones: document.getElementById("travel-permit-zones"),
  travelPermitExpiry: document.getElementById("travel-permit-expiry"),
  travelLevelScale: document.getElementById("travel-level-scale"),
  controlPropagandaStatus: document.getElementById("control-propaganda-status"),
  controlHateStatus: document.getElementById("control-hate-status"),
  controlReportStatus: document.getElementById("control-report-status"),
  hateStartButton: document.getElementById("hate-start-button"),
  hateTargetButton: document.getElementById("hate-target-button"),
  travelViewer: document.getElementById("travel-viewer"),
  travelViewerTitle: document.getElementById("travel-viewer-title"),
  travelViewerState: document.getElementById("travel-viewer-state"),

  // Salle 101, fin, messagerie et archives
  menuButtons: Array.from(document.querySelectorAll(".menu-button")),
  portalViews: Array.from(document.querySelectorAll(".portal-view")),
  room101Button: document.getElementById("room-101-button"),
  room101OpenButton: document.getElementById("room101-open-button"),
  room101Warning: document.getElementById("room101-warning"),
  room101Dossier: document.getElementById("room101-dossier"),
  endingSummary: document.getElementById("ending-summary"),
  endingCitizenLabel: document.getElementById("ending-citizen-label"),
  endingScoreLabel: document.getElementById("ending-score-label"),
  endingFragmentLabel: document.getElementById("ending-fragment-label"),
  endingTerminal: document.getElementById("ending-terminal"),
  endingExplainButton: document.getElementById("ending-explain-button"),
  endingReturnButton: document.getElementById("ending-return-button"),
  messageThreadList: document.getElementById("message-thread-list"),
  messageViewer: document.getElementById("message-viewer"),
  messageViewerTitle: document.getElementById("message-viewer-title"),
  messageViewerState: document.getElementById("message-viewer-state"),
  purchaseHistoryList: document.getElementById("purchase-history-list"),
  resistanceButton: document.getElementById("resistance-button"),
  oathButton: document.getElementById("oath-button"),
  voiceStatus: document.getElementById("voice-status"),
  searchForm: document.getElementById("surveillance-search"),
  searchInput: document.getElementById("search-input"),
  archiveSearchForm: document.getElementById("archive-search-form"),
  archiveSearchInput: document.getElementById("archive-search-input"),
  archiveSuggestionRow: document.getElementById("archive-suggestion-row"),
  archiveSearchNotice: document.getElementById("archive-search-notice"),
  archiveRecentList: document.getElementById("archive-recent-list"),
  archivePopularList: document.getElementById("archive-popular-list"),
  archiveContradictionList: document.getElementById("archive-contradiction-list"),
  archiveTimelineList: document.getElementById("archive-timeline-list"),
  archiveJournalList: document.getElementById("archive-journal-list"),
  archiveResultsMeta: document.getElementById("archive-results-meta"),
  archiveResults: document.getElementById("archive-results"),
  archivePhotoGrid: document.getElementById("archive-photo-grid"),
  archiveHistoryList: document.getElementById("archive-history-list"),
  archiveSecretBody: document.getElementById("archive-secret-body"),
  archiveViewer: document.getElementById("archive-document-viewer"),
  archiveViewerTitle: document.getElementById("archive-viewer-title"),
  archiveViewerState: document.getElementById("archive-viewer-state"),
  archiveSlogan: document.getElementById("archive-slogan"),
  restartButton: document.getElementById("restart-button"),

  // Travail
  workSlogan: document.getElementById("work-slogan"),
  workProfileGrid: document.getElementById("work-profile-grid"),
  workPerformanceGrid: document.getElementById("work-performance-grid"),
  workPerformanceFill: document.getElementById("work-performance-fill"),
  workProgressReadout: document.getElementById("work-progress-readout"),
  workTimeGrid: document.getElementById("work-time-grid"),
  workTaskList: document.getElementById("work-task-list"),
  workDailyList: document.getElementById("work-daily-list"),
  workMissionButton: document.getElementById("work-mission-button"),
  workEvaluationList: document.getElementById("work-evaluation-list"),
  workSalaryGrid: document.getElementById("work-salary-grid"),
  workBehaviorList: document.getElementById("work-behavior-list"),
  workSurveillanceList: document.getElementById("work-surveillance-list"),
  workRewardsList: document.getElementById("work-rewards-list"),
  workSanctionsList: document.getElementById("work-sanctions-list"),
  workCareerList: document.getElementById("work-career-list"),
  workRecordList: document.getElementById("work-record-list"),
  workCameraStatus: document.getElementById("work-camera-status"),
  workCameraButton: document.getElementById("work-camera-button"),
  workSupervisorMessage: document.getElementById("work-supervisor-message"),
  workViewer: document.getElementById("work-viewer"),
  workViewerTitle: document.getElementById("work-viewer-title"),
  workViewerState: document.getElementById("work-viewer-state"),
  questHotspotHome: document.getElementById("quest-hotspot-home"),
  questHotspotArchives: document.getElementById("quest-hotspot-archives"),
};

// Séquences d'ouverture et constantes de suivi
const scanSteps = [
  "Vérification de l'identité citoyenne...",
  "Synchronisation avec les registres bancaires...",
  "Recoupement des achats avec le rationnement...",
  "Évaluation vocale préventive (simulation)...",
  "Ouverture du tableau de surveillance personnelle...",
];

const MEDIAPIPE_TASKS_VERSION = "0.10.21";
const MEDIAPIPE_VISION_BUNDLE_URL =
  `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_TASKS_VERSION}/vision_bundle.mjs`;
const MEDIAPIPE_WASM_ROOT =
  `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_TASKS_VERSION}/wasm`;
const MEDIAPIPE_FACE_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const EYE_RANGE_X = 7.5;
const EYE_RANGE_Y = 6.5;
const HEALTH_REALTIME_INTERVAL_MS = 2400;
const TRACKING_SMOOTHING = 0.24;
const TRACKING_DEADZONE = 0.035;
const MOTION_DEADZONE = 0.08;
const LOST_FACE_GRACE_FRAMES = 10;
const CAMERA_WIDTH_IDEAL = 1280;
const CAMERA_HEIGHT_IDEAL = 720;
const CAMERA_FRAME_RATE_IDEAL = 60;
const healthRuntimeStartedAt = Date.now();

let cameraStream = null;
let cameraLoopActive = false;
let faceDetector = state.cameraSupported ? new FaceDetector({ fastMode: false, maxDetectedFaces: 1 }) : null;
const motionCanvas = document.createElement("canvas");
const motionContext = motionCanvas.getContext("2d", { willReadFrequently: true });
let previousMotionFrame = null;
let faceLandmarker = null;
let faceLandmarkerLoadingPromise = null;
let cameraFrameRequest = 0;
let cameraFrameRequestType = "none";
let lastTrackedVideoTime = -1;
let lostFaceFrames = 0;
const smoothedEyeTarget = {
  x: 0,
  y: 0,
  initialized: false,
};
const eyeHintTarget = {
  active: false,
  x: 0,
  y: 0,
};
let eyeHintTimer = 0;
let fakeBugTimer = 0;
let room101Timers = [];
let trustLockdownTimers = [];
let hateSessionTimer = 0;

// Utilitaires communs et suivi de l'œil
function switchScreen(nextScreen) {
  Object.values(screens).forEach((screen) => {
    screen.classList.remove("screen--active");
    screen.setAttribute("aria-hidden", "true");
  });

  nextScreen.classList.add("screen--active");
  nextScreen.setAttribute("aria-hidden", "false");
  renderTrustLockdown();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function moveEye(x, y) {
  const iris = document.querySelector(".eye__iris");
  iris.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
}

function normalizeTrackingAxis(value, deadzone = TRACKING_DEADZONE) {
  const clamped = clamp(value, -1, 1);
  const absoluteValue = Math.abs(clamped);

  if (absoluteValue <= deadzone) {
    return 0;
  }

  return clamp(((absoluteValue - deadzone) / (1 - deadzone)) * Math.sign(clamped), -1, 1);
}

function resetEyeTarget() {
  smoothedEyeTarget.x = 0;
  smoothedEyeTarget.y = 0;
  smoothedEyeTarget.initialized = false;
  lostFaceFrames = 0;
  moveEye(0, 0);
}

function applyEyeTarget(nextX, nextY, instant = false) {
  const sourceX = eyeHintTarget.active ? eyeHintTarget.x : nextX;
  const sourceY = eyeHintTarget.active ? eyeHintTarget.y : nextY;
  const normalizedX = normalizeTrackingAxis(sourceX);
  const normalizedY = normalizeTrackingAxis(sourceY);

  if (!smoothedEyeTarget.initialized || instant) {
    smoothedEyeTarget.x = normalizedX;
    smoothedEyeTarget.y = normalizedY;
    smoothedEyeTarget.initialized = true;
  } else {
    const delta = Math.hypot(normalizedX - smoothedEyeTarget.x, normalizedY - smoothedEyeTarget.y);
    const smoothing =
      delta > 0.55 ? 0.42 : delta > 0.28 ? 0.33 : delta > 0.12 ? TRACKING_SMOOTHING : 0.17;
    smoothedEyeTarget.x += (normalizedX - smoothedEyeTarget.x) * smoothing;
    smoothedEyeTarget.y += (normalizedY - smoothedEyeTarget.y) * smoothing;
  }

  moveEye(smoothedEyeTarget.x * EYE_RANGE_X, smoothedEyeTarget.y * EYE_RANGE_Y);
}

function averageLandmarks(landmarks, indices) {
  let x = 0;
  let y = 0;

  indices.forEach((index) => {
    x += landmarks[index].x;
    y += landmarks[index].y;
  });

  return {
    x: x / indices.length,
    y: y / indices.length,
  };
}

function mapRange(value, start, end) {
  const span = end - start;
  if (Math.abs(span) < 0.0001) {
    return 0;
  }

  return clamp((((value - start) / span) - 0.5) * 2, -1, 1);
}

function computeLandmarkTarget(landmarks) {
  if (!landmarks?.length || landmarks.length < 455) {
    return null;
  }

  const noseTip = landmarks[1];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const forehead = landmarks[10];
  const chin = landmarks[152];
  const leftEyeCenter = averageLandmarks(landmarks, [33, 133, 159, 145]);
  const rightEyeCenter = averageLandmarks(landmarks, [362, 263, 386, 374]);
  const eyeMidpoint = {
    x: (leftEyeCenter.x + rightEyeCenter.x) / 2,
    y: (leftEyeCenter.y + rightEyeCenter.y) / 2,
  };
  const faceCenter = {
    x: (leftCheek.x + rightCheek.x) / 2,
    y: (forehead.y + chin.y) / 2,
  };
  const faceWidth = Math.max(0.001, rightCheek.x - leftCheek.x);
  const faceHeight = Math.max(0.001, chin.y - forehead.y);
  const yaw = clamp((noseTip.x - faceCenter.x) / (faceWidth * 0.18), -1, 1);
  const pitch = clamp((noseTip.y - eyeMidpoint.y) / (faceHeight * 0.16), -1, 1);
  const translationX = clamp((faceCenter.x - 0.5) * 2.25, -1, 1);
  const translationY = clamp((faceCenter.y - 0.48) * 2.05, -1, 1);
  const hasIrisLandmarks = landmarks.length >= 478;

  let gazeX = 0;
  let gazeY = 0;

  if (hasIrisLandmarks) {
    const leftIrisCenter = averageLandmarks(landmarks, [468, 469, 470, 471, 472]);
    const rightIrisCenter = averageLandmarks(landmarks, [473, 474, 475, 476, 477]);
    const leftGazeX = mapRange(leftIrisCenter.x, landmarks[33].x, landmarks[133].x);
    const rightGazeX = mapRange(rightIrisCenter.x, landmarks[362].x, landmarks[263].x);
    const leftGazeY = mapRange(leftIrisCenter.y, landmarks[159].y, landmarks[145].y);
    const rightGazeY = mapRange(rightIrisCenter.y, landmarks[386].y, landmarks[374].y);
    gazeX = clamp((leftGazeX + rightGazeX) / 2, -1, 1);
    gazeY = clamp((leftGazeY + rightGazeY) / 2, -1, 1);
  }

  return {
    x: clamp((translationX * 0.48) + (yaw * 0.82) + (gazeX * 0.2), -1, 1),
    y: clamp((translationY * 0.5) + (pitch * 0.78) + (gazeY * 0.18), -1, 1),
  };
}

function handleTrackingMiss() {
  lostFaceFrames += 1;
  if (lostFaceFrames >= LOST_FACE_GRACE_FRAMES) {
    applyEyeTarget(0, 0);
  }
}

function cancelCameraFrameLoop() {
  if (cameraFrameRequest) {
    if (cameraFrameRequestType === "video" && typeof elements.cameraFeed.cancelVideoFrameCallback === "function") {
      elements.cameraFeed.cancelVideoFrameCallback(cameraFrameRequest);
    } else {
      window.cancelAnimationFrame(cameraFrameRequest);
    }
    cameraFrameRequest = 0;
    cameraFrameRequestType = "none";
  }
}

function queueCameraFrame(callback) {
  if (typeof elements.cameraFeed.requestVideoFrameCallback === "function") {
    cameraFrameRequestType = "video";
    cameraFrameRequest = elements.cameraFeed.requestVideoFrameCallback((now, metadata) => {
      callback(now, metadata);
    });
    return;
  }

  cameraFrameRequestType = "animation";
  cameraFrameRequest = window.requestAnimationFrame((now) => callback(now));
}

function getFrameTimestamp(frameTime, metadata) {
  if (typeof metadata?.mediaTime === "number") {
    return metadata.mediaTime * 1000;
  }

  return frameTime;
}

async function ensureFaceLandmarker() {
  if (faceLandmarker) {
    return faceLandmarker;
  }

  if (faceLandmarkerLoadingPromise) {
    return faceLandmarkerLoadingPromise;
  }

  faceLandmarkerLoadingPromise = (async () => {
    const visionModule = await import(MEDIAPIPE_VISION_BUNDLE_URL);
    const { FilesetResolver, FaceLandmarker } = visionModule;
    const filesetResolver = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT);

    const createLandmarker = async (delegate) =>
      FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath: MEDIAPIPE_FACE_MODEL_URL,
          ...(delegate ? { delegate } : {}),
        },
        runningMode: "VIDEO",
        numFaces: 1,
        minFaceDetectionConfidence: 0.65,
        minFacePresenceConfidence: 0.65,
        minTrackingConfidence: 0.7,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      });

    try {
      faceLandmarker = await createLandmarker("GPU");
    } catch (gpuError) {
      faceLandmarker = await createLandmarker();
    }

    return faceLandmarker;
  })();

  try {
    return await faceLandmarkerLoadingPromise;
  } finally {
    faceLandmarkerLoadingPromise = null;
  }
}

// Formatage partagé et règles de confiance
function getSocialLevel(score) {
  if (score >= 86) return "INNER PARTY";
  if (score >= 70) return "PARTY CENTRAL";
  if (score >= 50) return "OUTER PARTY";
  return "SOUS OBSERVATION";
}

function getSuspicionLabel(paranoia) {
  const trustStage = getTrustStage();
  if (trustStage >= 5) return "BLOCAGE IMMINENT";
  if (trustStage >= 4) return "SURVEILLANCE TOTALE";
  if (paranoia >= 75) return "INTRUSION TOTALE";
  if (paranoia >= 50) return "SURVEILLANCE RENFORCÉE";
  if (paranoia >= 25) return "ANALYSE ACTIVE";
  if (trustStage >= 2) return "DOSSIER FRAGILISÉ";
  return "NORMALE";
}

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatArchiveDate(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat("fr-BE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatCitizenCurrency(amount) {
  const absoluteAmount = Math.abs(amount);
  const formatted = absoluteAmount.toLocaleString("fr-BE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = amount > 0 ? "+" : amount < 0 || Object.is(amount, -0) ? "-" : "+";
  return `${sign}${formatted} ₵`;
}

function getRecordStatusLabel(status) {
  return statusLabels[status] || status;
}

function getCitizenRegistryId() {
  return state.room101Completed ? "6079" : state.citizenId;
}

function getCitizenProfileLabel() {
  return state.room101Completed ? "CITOYEN 6079" : state.citizenId;
}

function getDisplayedCitizenScore(score = state.score) {
  return Math.round(score * 10);
}

function formatTrustDelta(delta) {
  const displayedDelta = Math.round(delta * 10);
  return `${displayedDelta > 0 ? "+" : ""}${displayedDelta}`;
}

function getTrustStage(score = state.score) {
  if (score <= 0) return 6;
  if (score <= 5) return 5;
  if (score <= 15) return 4;
  if (score <= 30) return 3;
  if (score <= 50) return 2;
  if (score <= 70) return 1;
  return 0;
}

function isTrustLockdownActive(score = state.score) {
  return score > 0 && score < 20 && !state.room101Completed;
}

function getTrustRestrictedViews() {
  if (isTrustLockdownActive()) {
    return ["search", "bank", "work", "health", "messages", "ration", "purchase-history", "travel", "archives", "control", "oath", "ghost", "room-101"];
  }

  if (state.score <= 5) {
    return ["search", "archives", "messages", "bank", "travel", "control", "purchase-history"];
  }

  if (state.score <= 15) {
    return ["messages", "bank", "travel", "control", "purchase-history"];
  }

  if (state.score <= 50) {
    return ["control", "purchase-history"];
  }

  return [];
}

function isRestrictedByTrust(viewId) {
  return !state.room101Completed && getTrustRestrictedViews().includes(viewId);
}

function clearTrustLockdownTimers() {
  trustLockdownTimers.forEach((timer) => window.clearTimeout(timer));
  trustLockdownTimers = [];
}

function scheduleTrustLockdownTimer(callback, delay) {
  const timer = window.setTimeout(callback, delay);
  trustLockdownTimers.push(timer);
  return timer;
}

function resetTrustLockdownTrial() {
  clearTrustLockdownTimers();
  state.trustTrialPhase = "idle";
  state.trustTrialHits = 0;
  state.trustTrialLog = [];
}

// Épreuve de réhabilitation et loyauté
function renderTrustLockdown() {
  if (!elements.trustLockdown) {
    return;
  }

  const active = state.trustLockdownActive && screens.dashboard.classList.contains("screen--active");
  elements.trustLockdown.hidden = !active;
  elements.body.classList.toggle("trust-lockdown-active", active);

  if (!active) {
    return;
  }

  const displayedScore = getDisplayedCitizenScore();
  const currentLog =
    state.trustTrialLog.length > 0
      ? state.trustTrialLog
      : ["Le Ministère de l'Amour exige une correction immédiate de votre profil."];

  let status = "Votre dossier est descendu sous le seuil de 200. Une démonstration de loyauté est requise.";
  let stepLabel = "ÉTAPE 1/3 • Convocation";
  let progress = 18;
  let actionLabel = "Commencer l'épreuve obligatoire";
  let actionHidden = false;
  let actionDisabled = false;
  let targetHidden = true;

  if (state.trustTrialPhase === "analysis") {
    status = "Analyse de docilité en cours. Toute contestation aggraverait la correction.";
    stepLabel = "ÉTAPE 1/3 • Analyse";
    progress = 34;
    actionLabel = "Analyse en cours";
    actionDisabled = true;
  } else if (state.trustTrialPhase === "impact") {
    status = "Exprimez votre ferveur. Quatorze impacts civiques sont requis pour poursuivre.";
    stepLabel = "ÉTAPE 2/3 • Démonstration de ferveur";
    progress = 34 + Math.round((state.trustTrialHits / 14) * 34);
    actionHidden = true;
    targetHidden = false;
  } else if (state.trustTrialPhase === "affirmation") {
    status = "La ferveur minimale a été jugée suffisante. Validez maintenant la déclaration de docilité.";
    stepLabel = "ÉTAPE 3/3 • Déclaration de conformité";
    progress = 78;
    actionLabel = "Valider la déclaration";
  } else if (state.trustTrialPhase === "completed") {
    status = "Réhabilitation provisoire en cours de validation par le registre central.";
    stepLabel = "ÉTAPE 3/3 • Transmission";
    progress = 100;
    actionLabel = "Transmission";
    actionDisabled = true;
  }

  elements.trustLockdownScore.textContent =
    `Confiance actuelle : ${displayedScore}/1000. Seuil minimal requis : 200/1000.`;
  elements.trustLockdownStatus.textContent = status;
  elements.trustLockdownStepLabel.textContent = stepLabel;
  elements.trustLockdownProgress.style.width = `${progress}%`;
  elements.trustLockdownLog.innerHTML = currentLog.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
  elements.trustLockdownAction.hidden = actionHidden;
  elements.trustLockdownAction.disabled = actionDisabled;
  elements.trustLockdownAction.textContent = actionLabel;
  elements.trustLockdownTarget.hidden = targetHidden;
  elements.trustLockdownTarget.textContent = `IMPACTS CIVIQUES ${state.trustTrialHits}/14`;
}

function startTrustRehabilitationTrial() {
  if (!state.trustLockdownActive || state.trustTrialPhase !== "idle") {
    return;
  }

  resetTrustLockdownTrial();
  state.trustTrialPhase = "analysis";
  state.trustTrialLog = ["Convocation acceptée. Le protocole de réhabilitation démarre."];
  renderTrustLockdown();

  const analysisLines = [
    "Analyse du rythme de loyauté...",
    "Vérification des consultations non conformes...",
    "Mesure des écarts entre obéissance déclarée et curiosité réelle...",
    "Préparation d'une démonstration corrective obligatoire...",
  ];

  analysisLines.forEach((line, index) => {
    scheduleTrustLockdownTimer(() => {
      state.trustTrialLog.push(line);
      renderTrustLockdown();
    }, 420 + (index * 520));
  });

  scheduleTrustLockdownTimer(() => {
    state.trustTrialPhase = "impact";
    state.trustTrialLog.push("Étape physique requise. Exprimez votre ferveur contre l'ennemi intérieur.");
    renderTrustLockdown();
    notify("ÉPREUVE OBLIGATOIRE", "Exprimez votre ferveur pour retrouver un accès minimal au portail.");
  }, 420 + (analysisLines.length * 520) + 260);
}

function handleTrustLockdownTargetClick() {
  if (!state.trustLockdownActive || state.trustTrialPhase !== "impact") {
    return;
  }

  state.trustTrialHits += 1;
  if (state.trustTrialHits === 1) {
    state.trustTrialLog.push("Premier impact validé. Le registre demande davantage de conviction.");
  }
  renderTrustLockdown();

  if (state.trustTrialHits < 14) {
    return;
  }

  state.trustTrialPhase = "affirmation";
  state.trustTrialLog.push("Ferveur minimale atteinte. Une déclaration finale est désormais exigée.");
  renderTrustLockdown();
  notify("Déclaration requise", "Validez votre soumission pour restaurer temporairement la confiance.");
}

function completeTrustRehabilitationTrial() {
  if (!state.trustLockdownActive || state.trustTrialPhase !== "affirmation") {
    return;
  }

  clearTrustLockdownTimers();
  state.trustTrialPhase = "completed";
  state.trustTrialLog.push("Déclaration de docilité transmise au registre central.");
  renderTrustLockdown();

  scheduleTrustLockdownTimer(() => {
    const recoveryDelta = Math.max(0, 24 - state.score);
    updateScore(recoveryDelta, "Épreuve obligatoire de réhabilitation accomplie.");
    notify("RÉHABILITATION PROVISOIRE", "Votre dossier repasse au-dessus du seuil critique.");
    resetTrustLockdownTrial();
    renderTrustLockdown();
  }, 620);
}

function handleTrustLockdownAction() {
  if (!state.trustLockdownActive) {
    return;
  }

  if (state.trustTrialPhase === "idle") {
    startTrustRehabilitationTrial();
    return;
  }

  if (state.trustTrialPhase === "affirmation") {
    completeTrustRehabilitationTrial();
  }
}

function renderLoyaltyOverview() {
  if (elements.loyaltyStatusNote) {
    if (isTrustLockdownActive()) {
      elements.loyaltyStatusNote.textContent =
        "Confiance critique. Tous les services sont suspendus jusqu'à réussite de l'épreuve obligatoire de réhabilitation.";
    } else if (state.score <= 5) {
      elements.loyaltyStatusNote.textContent =
        "Dossier critique. Plusieurs modules sont bloqués jusqu'à démonstration renouvelée de loyauté.";
    } else if (state.score <= 15) {
      elements.loyaltyStatusNote.textContent =
        "Surveillance renforcée. Seuls des comportements exemplaires peuvent stabiliser provisoirement votre profil.";
    } else if (state.score <= 30) {
      elements.loyaltyStatusNote.textContent =
        "Avertissement actif. Votre confiance citoyenne doit être regagnée par des gestes visibles de conformité.";
    } else if (state.score <= 50) {
      elements.loyaltyStatusNote.textContent =
        "Dossier fragilisé. Certaines rubriques sont restreintes tant que votre conduite ne s'améliore pas.";
    } else if (state.score <= 70) {
      elements.loyaltyStatusNote.textContent =
        "Méfiance modérée. Alternez discipline publique et discrétion si vous souhaitez continuer à circuler dans le système.";
    } else {
      elements.loyaltyStatusNote.textContent =
        "Dossier loyal stable. Les bonnes conduites peuvent compenser provisoirement une curiosité excessive.";
    }
  }

  if (elements.loyaltyBadgeList) {
    elements.loyaltyBadgeList.innerHTML = civicBadgeDefinitions
      .map((badge) => {
        const earned = state.civicBadges.has(badge.id);
        return `
          <article class="loyalty-badge${earned ? " is-earned" : ""}">
            <div class="loyalty-badge__title">
              <strong>${escapeHtml(badge.title)}</strong>
              <span class="loyalty-badge__bonus">${earned ? `${formatTrustDelta(badge.reward)} confiance` : "en attente"}</span>
            </div>
            <p>${escapeHtml(badge.description)}</p>
          </article>
        `;
      })
      .join("");
  }

  if (elements.controlPropagandaStatus) {
    elements.controlPropagandaStatus.textContent = state.loyalistTasks.has("control-propaganda")
      ? "Diffusion consultée. Réhabilitation provisoire accordée."
      : "Aucune diffusion officielle consultée aujourd'hui.";
  }

  if (elements.controlReportStatus) {
    elements.controlReportStatus.textContent = state.loyalistTasks.has("report-suspicious")
      ? "Signalement transmis. Votre vigilance civique a été archivée."
      : "Aucun signalement exemplaire transmis.";
  }

  if (elements.controlHateStatus) {
    if (state.loyalistTasks.has("hate-session")) {
      elements.controlHateStatus.textContent = "Participation validée. Votre hostilité officielle a été jugée suffisante.";
    } else if (state.hateSessionActive) {
      elements.controlHateStatus.textContent = `Participation en cours : ${state.hateClicks}/14 impacts validés.`;
    } else {
      elements.controlHateStatus.textContent = "Participation non enregistrée.";
    }
  }
}

function syncLoyaltyButtons() {
  const actionToTask = {
    "work-stat": "work-stat",
    "work-report": "work-report",
    "work-bulletin": "work-bulletin",
    "message-comply": "message-comply",
    "ration-responsible": "ration-responsible",
    "travel-limit": "travel-limit",
    "control-propaganda": "control-propaganda",
    "report-suspicious": "report-suspicious",
  };

  Object.entries(actionToTask).forEach(([actionName, taskKey]) => {
    document.querySelectorAll(`[data-action="${actionName}"]`).forEach((button) => {
      if (!button.dataset.defaultLabel) {
        button.dataset.defaultLabel = button.textContent.trim();
      }
      const done = state.loyalistTasks.has(taskKey);
      button.disabled = done;
      button.textContent = done ? `${button.dataset.defaultLabel} • archivé` : button.dataset.defaultLabel;
    });
  });

  if (elements.hateStartButton) {
    elements.hateStartButton.disabled = state.loyalistTasks.has("hate-session") || state.hateSessionActive;
    if (!elements.hateStartButton.dataset.defaultLabel) {
      elements.hateStartButton.dataset.defaultLabel = elements.hateStartButton.textContent.trim();
    }
    elements.hateStartButton.textContent = state.loyalistTasks.has("hate-session")
      ? `${elements.hateStartButton.dataset.defaultLabel} • archivé`
      : elements.hateStartButton.dataset.defaultLabel;
  }
}

function awardCivicBadge(badgeId) {
  const badge = civicBadgeDefinitions.find((entry) => entry.id === badgeId);
  if (!badge || state.civicBadges.has(badge.id)) {
    return false;
  }

  state.civicBadges.add(badge.id);
  updateScore(badge.reward, `Distinction civique obtenue : ${badge.title}.`);
  notify("DISTINCTION ATTRIBUÉE", badge.title);
  renderLoyaltyOverview();
  return true;
}

function evaluateCivicBadges() {
  if (
    state.loyalistTasks.has("work-mission") &&
    state.loyalistTasks.has("work-stat") &&
    state.loyalistTasks.has("work-report")
  ) {
    awardCivicBadge("travailleur-exemplaire");
  }

  if (state.loyalistTasks.has("ration-responsible")) {
    awardCivicBadge("consommateur-responsable");
  }

  if (
    state.loyalistTasks.has("control-propaganda") &&
    state.loyalistTasks.has("hate-session") &&
    state.loyalistTasks.has("report-suspicious")
  ) {
    awardCivicBadge("patriote-devoue");
  }

  if (
    state.loyalistTasks.has("work-bulletin") &&
    state.loyalistTasks.has("work-stat") &&
    state.loyalistTasks.has("report-suspicious")
  ) {
    awardCivicBadge("defenseur-verite-officielle");
  }

  if (state.loyalistTasks.size >= 6) {
    awardCivicBadge("citoyen-modele");
  }
}

function completeLoyaltyTask(taskKey, reason, notice, rewardOverride = null) {
  if (state.loyalistTasks.has(taskKey)) {
    notify("Dossier déjà valorisé", "Cette démonstration de loyauté est déjà archivée.");
    return false;
  }

  const reward = rewardOverride ?? loyalistTaskDefinitions[taskKey]?.reward ?? 1;
  state.loyalistTasks.add(taskKey);
  updateScore(reward, reason);
  notify("Confiance restaurée", notice);
  evaluateCivicBadges();
  renderLoyaltyOverview();
  syncLoyaltyButtons();
  return true;
}

// Progression narrative et quête
function renderCitizenIdentity() {
  elements.dashboardTitle.textContent = `Citoyen ${getCitizenRegistryId()} sous protection permanente`;
  elements.citizenDisplay.textContent = getCitizenProfileLabel();
  elements.travelPermitCitizen.textContent = `Citoyen : ${getCitizenRegistryId()}`;
  setTrackingTargetStatus(getCitizenRegistryId().toLowerCase());
}

function unlockAchievement(id, label) {
  if (state.achievements.has(id)) {
    return;
  }

  state.achievements.add(id);
  notify("SUCCÈS DÉBLOQUÉ", label);
}

function getAnomalyEntries() {
  return [
    {
      key: "anomaly-transaction",
      label: "Transaction incohérente",
      done: state.questDiscoveries.has("anomaly-transaction"),
    },
    {
      key: "anomaly-archive",
      label: "Archive corrompue",
      done: state.questDiscoveries.has("anomaly-archive"),
    },
    {
      key: "anomaly-communication",
      label: "Communication interdite",
      done: state.questDiscoveries.has("anomaly-communication"),
    },
    {
      key: "anomaly-identity",
      label: "Identité inconnue",
      done: state.questDiscoveries.has("anomaly-identity"),
    },
    {
      key: "anomaly-room101",
      label: "Salle 101",
      done: state.room101Unlocked || state.room101Completed,
    },
  ];
}

function getAnomalyCountValue() {
  return getAnomalyEntries().filter((entry) => entry.done).length;
}

function getFragmentEntries() {
  return [
    state.questDiscoveries.has("6079"),
    state.questDiscoveries.has("memoire"),
    state.questDiscoveries.has("fragment-bank"),
    state.questDiscoveries.has("fragment-archive"),
    state.questDiscoveries.has("fragment-communication"),
    state.questDiscoveries.has("julia"),
    state.questDiscoveries.has("winston"),
    state.questDiscoveries.has("1013") || state.room101Unlocked || state.room101Completed,
  ];
}

function getFragmentCountValue() {
  return getFragmentEntries().filter(Boolean).length;
}

function getTruthPercentValue() {
  if (state.room101Completed) {
    return 100;
  }

  const fragmentWeight = (getFragmentCountValue() / 8) * 70;
  const anomalyWeight = (getAnomalyCountValue() / 5) * 30;
  return clamp(Math.round(fragmentWeight + anomalyWeight), 0, 99);
}

function getSecretDossierCountValue() {
  return clamp(state.cluesFound.size, 0, 3);
}

function getStoryStage() {
  let nextStage = 1;

  if (state.questDiscoveries.has("6079")) {
    nextStage = 2;
  }

  if (state.questDiscoveries.has("winston")) {
    nextStage = 3;
  }

  if (state.questDiscoveries.has("julia")) {
    nextStage = 4;
  }

  if (state.questDiscoveries.has("1013")) {
    nextStage = 5;
  }

  if (state.cluesFound.size >= 3 || state.questDiscoveries.has("memoire")) {
    nextStage = 6;
  }

  if (state.room101Unlocked || state.room101Completed) {
    nextStage = 7;
  }

  state.storyStage = nextStage;
  return nextStage;
}

function getSearchRequiredStage(query) {
  const normalizedQuery = normalizeText(query);
  const rule = gatedSearchRules.find((entry) =>
    entry.terms.some((term) => normalizedQuery.includes(normalizeText(term)))
  );

  return rule?.requiredStage || 1;
}

function getBlockedSearchMessage(requiredStage) {
  const currentStage = getStoryStage();
  if (requiredStage - currentStage >= 2) {
    return {
      meta: "Aucune entrée correspondante.",
      empty:
        "Le registre central ne contient aucune donnée associée à cette formulation.",
    };
  }

  return {
    meta: "Niveau d'autorisation insuffisant.",
    empty:
      "Le registre central ne contient aucune donnée accessible à ce niveau de progression.",
  };
}

function getRecordNarrativeStage(record) {
  if (!record) {
    return 7;
  }

  const haystack = getRecordSearchHaystack(record);

  if (haystack.includes("memoire") || haystack.includes("fraternite")) {
    return 6;
  }

  if (haystack.includes("1013") || haystack.includes("chambre 101")) {
    return 5;
  }

  if (haystack.includes("julia")) {
    return 4;
  }

  if (haystack.includes("winston") || haystack.includes("smith")) {
    return 3;
  }

  if (haystack.includes("6079")) {
    return 2;
  }

  return 1;
}

function isRecordNarrativelyAccessible(record) {
  return getRecordNarrativeStage(record) <= getStoryStage();
}

function getQuestChapterData() {
  const storyStage = getStoryStage();
  const chapter = storyChapterDefinitions[storyStage - 1] || storyChapterDefinitions[0];

  return {
    ...chapter,
    stage: storyStage - 1,
  };
}

function getCurrentActInfo() {
  const chapter = getQuestChapterData();
  return {
    title: chapter.title,
    note: chapter.note,
  };
}

function getAssistantGuidance() {
  if (state.room101Completed) {
    return "Citoyen 6079, l'intégrité historique a été rétablie. Aucune autre divergence ne requiert votre attention.";
  }

  if (state.room101Unlocked) {
    return "Citoyen, une couche terminale du registre a été déverrouillée. La Salle 101 peut désormais être consultée pour clore l'incohérence.";
  }

  const storyStage = getStoryStage();

  if (storyStage === 6) {
    return "Citoyen, les traces résiduelles convergent vers une couche non indexée. Continuez à recouper les fragments Winston, les archives profondes et les zones cachées.";
  }

  if (storyStage === 5) {
    return "Citoyen, le dossier 1013 vient d'affleurer. Les archives secrètes doivent maintenant être relues avec une prudence absolue.";
  }

  if (storyStage === 4) {
    return "Citoyen, une communication interdite semble liée à Winston Smith. Les archives peuvent maintenant révéler une référence plus profonde.";
  }

  if (storyStage === 3) {
    return "Citoyen, un nom supprimé persiste dans les registres. Consultez Travail puis Messagerie pour vérifier cette identité.";
  }

  if (storyStage === 2) {
    return "Citoyen, la référence 6079 est désormais confirmée. Utilisez la recherche interne et les archives pour découvrir à quel nom elle était liée.";
  }

  return "Citoyen, aucune incohérence critique n'est actuellement retenue contre votre profil. Commencez par la Banque, puis recoupez toute anomalie avec les Archives.";
}

function getSearchSuggestionTerms() {
  const storyStage = getStoryStage();

  if (storyStage >= 7) {
    return ["Salle 101", "6079", "Winston Smith", "1013", "Mémoire"];
  }

  if (storyStage === 6) {
    return ["Traces résiduelles", "Mémoire", "Vérité", "6079", "Winston Smith"];
  }

  if (storyStage === 5) {
    return ["1013", "PROTOCOLE 1013", "Julia-451", "Archives secrètes", "6079"];
  }

  if (storyStage === 4) {
    return ["Julia-451", "Communication interdite", "Winston Smith", "Messagerie", "Archives"];
  }

  if (storyStage === 3) {
    return ["Winston Smith", "Employé effacé", "6079", "Travail", "Archives"];
  }

  if (storyStage === 2) {
    return ["6079", "DOSSIER 6079", "INCIDENT 6079", "Banque", "Archives"];
  }

  return ["Banque", "Archives", "Historique", "Révision", "Production nationale"];
}

function renderSearchSuggestions() {
  if (!elements.searchSuggestionRow) {
    return;
  }

  elements.searchSuggestionRow.innerHTML = getSearchSuggestionTerms()
    .map(
      (term) => `
        <button type="button" class="search-suggestion" data-search-suggestion="${escapeHtml(term)}">
          ${escapeHtml(term)}
        </button>
      `
    )
    .join("");

  if (elements.archiveSuggestionRow) {
    elements.archiveSuggestionRow.innerHTML = getSearchSuggestionTerms()
      .map(
        (term) => `
          <button class="archive-suggestion" type="button" data-archive-query="${escapeHtml(term)}">${escapeHtml(term)}</button>
        `
      )
      .join("");
  }
}

function renderQuestGuidance() {
  const anomalies = getAnomalyEntries();
  const anomalyCount = getAnomalyCountValue();
  const fragmentCount = getFragmentCountValue();
  const secretCount = getSecretDossierCountValue();
  const truthPercent = getTruthPercentValue();
  const act = getCurrentActInfo();
  const chapter = getQuestChapterData();
  const storyStage = getStoryStage();

  if (elements.questSignalStatus) {
    elements.questSignalStatus.textContent = state.room101Completed
      ? "TRACE ARCHIVÉE"
      : state.room101Unlocked
        ? "COUCHE TERMINALE DÉTECTÉE"
        : storyStage >= 6
          ? "TRACES RÉSIDUELLES"
          : storyStage >= 4
            ? "RECROUPEMENT CLANDESTIN"
            : storyStage >= 2
              ? "ANOMALIES SOUS SURVEILLANCE"
              : "SURVEILLANCE PASSIVE";
  }

  if (elements.questSignalHint) {
    elements.questSignalHint.textContent = state.room101Completed
      ? "La consultation terminale a déjà eu lieu. Le registre a été refermé."
      : state.room101Unlocked
        ? "Une section non indexée vient d'émerger du registre. Une consultation finale est désormais possible."
        : "Le Ministère de la Vérité recommande d'ignorer ces anomalies.";
  }

  if (elements.anomalyCount) {
    elements.anomalyCount.textContent = `${anomalyCount}/5`;
  }

  if (elements.fragmentCount) {
    elements.fragmentCount.textContent = `${fragmentCount}/8`;
  }

  if (elements.dossierSecretCount) {
    elements.dossierSecretCount.textContent = `${secretCount}/3`;
  }

  if (elements.truthPercent) {
    elements.truthPercent.textContent = `${truthPercent} %`;
  }

  if (elements.truthFill) {
    elements.truthFill.style.width = `${truthPercent}%`;
  }

  if (elements.reference6079Status) {
    elements.reference6079Status.textContent =
      storyStage >= 2
        ? state.reference6079Sources.size >= 3
          ? "ANOMALIE STATISTIQUE DÉTECTÉE // Référence : 6079"
          : `Référence 6079 : ${state.reference6079Sources.size} occurrence(s) recoupée(s).`
        : "Référence statistique : aucune anomalie détectée.";
  }

  if (elements.objectiveCurrentTitle) {
    elements.objectiveCurrentTitle.textContent = chapter.objectiveTitle;
  }

  if (elements.objectiveCurrentCopy) {
    elements.objectiveCurrentCopy.textContent = chapter.objectiveCopy;
  }

  if (elements.objectiveHintList) {
    elements.objectiveHintList.innerHTML = chapter.hints
      .map(
        (hint) => `
          <article class="objective-hint-item">
            <strong>${escapeHtml(hint.title)}</strong>
            <p>${escapeHtml(hint.text)}</p>
          </article>
        `
      )
      .join("");
  }

  if (elements.observatoryList) {
    elements.observatoryList.innerHTML = anomalies
      .map(
        (entry) => `
          <div class="observatory-item ${entry.done ? "is-complete" : ""}">
            <span class="observatory-item__mark">${entry.done ? "✓" : "□"}</span>
            <span>${escapeHtml(entry.label)}</span>
          </div>
        `
      )
      .join("");
  }

  if (elements.currentActTitle) {
    elements.currentActTitle.textContent = act.title;
  }

  if (elements.currentActNote) {
    elements.currentActNote.textContent = act.note;
  }

  if (elements.assistantMessage) {
    elements.assistantMessage.textContent = getAssistantGuidance();
  }

  if (elements.chapterProgressList) {
    const chapterEntries = [
      { title: "Chapitre 1", note: "Premières incohérences" },
      { title: "Chapitre 2", note: "Le dossier 6079" },
      { title: "Chapitre 3", note: "Winston Smith" },
      { title: "Chapitre 4", note: "Julia-451" },
      { title: "Chapitre 5", note: "Dossier 1013" },
      { title: "Chapitre 6", note: "Traces résiduelles" },
      { title: "Chapitre final", note: "Salle 101" },
    ];

    elements.chapterProgressList.innerHTML = chapterEntries
      .map((entry, index) => {
        const chapterIndex = index + 1;
        const itemClass = storyStage === chapterIndex
          ? " is-active"
          : storyStage > chapterIndex
            ? " is-complete"
            : "";
        const statusLabel =
          storyStage > chapterIndex ? "VALIDÉ" : storyStage === chapterIndex ? "EN COURS" : "VERROUILLÉ";
        return `
          <article class="chapter-progress-item${itemClass}">
            <strong>${escapeHtml(entry.title)}</strong>
            <p>${escapeHtml(entry.note)}</p>
            <span class="chapter-progress-item__status">${escapeHtml(statusLabel)}</span>
          </article>
        `;
      })
      .join("");
  }

  if (elements.globalChapterLabel) {
    elements.globalChapterLabel.textContent = `${chapter.title} — ${chapter.note}`;
  }

  if (elements.globalFragmentCount) {
    elements.globalFragmentCount.textContent = `${fragmentCount}/8`;
  }

  if (elements.globalAnomalyCount) {
    elements.globalAnomalyCount.textContent = `${anomalyCount}/5`;
  }

  if (elements.globalSecretCount) {
    elements.globalSecretCount.textContent = `${secretCount}/3`;
  }

  if (elements.globalRoom101State) {
    elements.globalRoom101State.textContent = state.room101Completed
      ? "Archivée"
      : state.room101Unlocked
        ? "Accessible"
        : "Accès interdit";
  }

  if (elements.room101Teaser) {
    elements.room101Teaser.innerHTML = state.room101Completed
      ? `
          <strong>██████████████</strong>
          <span>SALLE 101</span>
          <p>ARCHIVE REFERMÉE</p>
          <small>Consultation terminale déjà effectuée</small>
        `
      : state.room101Unlocked
        ? `
            <strong>██████████████</strong>
            <span>SALLE 101</span>
            <p>ACCÈS OUVERT</p>
            <small>La dernière couche du registre est désormais consultable</small>
          `
        : `
            <strong>██████████████</strong>
            <span>SALLE 101</span>
            <p>ACCÈS INTERDIT</p>
            <small>Conditions inconnues</small>
          `;
  }

  renderSearchSuggestions();
}

function mark6079Occurrence(source) {
  if (state.room101Completed) {
    return;
  }

  const before = state.reference6079Sources.size;
  state.reference6079Sources.add(source);
  const after = state.reference6079Sources.size;

  if (before < 3 && after >= 3) {
    markQuestDiscovery(
      "anomaly-transaction",
      2,
      "SUCCÈS DÉBLOQUÉ",
      "ANOMALIE NUMÉRIQUE"
    );
    notify("ANOMALIE STATISTIQUE DÉTECTÉE", "Référence : 6079");
  }

  renderQuestGuidance();
}

function isArchiveRecordSuppressed(record) {
  if (!record) {
    return true;
  }

  return state.room101Completed && (record.hidden || record.category === "Winston Smith");
}

function isRestrictedByDissidence(viewId) {
  return !state.room101Completed && state.dissidenceStage >= 3 && dissidenceRestrictedViews.includes(viewId);
}

function getQuestHotspotConfig(key) {
  const configs = {
    home: {
      element: elements.questHotspotHome,
      recordId: "fragment-identite-winston-a",
      discoveryKey: "hotspot-home",
      x: -0.72,
      y: -0.68,
    },
    archives: {
      element: elements.questHotspotArchives,
      recordId: "protocole-1013-salle",
      discoveryKey: "hotspot-archives",
      x: 0.78,
      y: -0.62,
    },
  };

  return configs[key] || null;
}

function getCorruptedDiscoveryCount() {
  return Array.from(state.questDiscoveries).filter((key) => key.startsWith("corrupt-")).length;
}

function clearRoom101Timers() {
  room101Timers.forEach((timer) => window.clearTimeout(timer));
  room101Timers = [];
}

function scheduleRoom101Timer(callback, delay) {
  const timer = window.setTimeout(callback, delay);
  room101Timers.push(timer);
  return timer;
}

function renderDissidentDossier() {
  const hasTrace = state.questDiscoveries.size > 0 || state.dissidenceScore > 0;
  if (!elements.dossierReconstruction) {
    return;
  }

  if (!hasTrace) {
    elements.dossierReconstruction.hidden = true;
    return;
  }

  const corruptionCount = getCorruptedDiscoveryCount();
  const anomalyCount = getAnomalyCountValue();
  const name =
    state.room101Completed
      ? "INEXISTANT"
      : state.questDiscoveries.has("winston") && state.questDiscoveries.has("1013")
        ? "Winston Smith"
        : state.questDiscoveries.has("winston")
          ? "Winston █mith"
          : anomalyCount >= 2
            ? "Wi██ton"
            : "W███";
  const profession =
    state.room101Completed
      ? "Attribué au citoyen 6079"
      : corruptionCount >= 2
        ? "Archiviste"
        : "Archi████";
  const department =
    state.room101Completed
      ? "Intégré au registre joueur"
      : state.questDiscoveries.has("1013")
        ? "Ministère de la Vérité"
        : "Ministère de la V████";
  const status =
    state.room101Completed
      ? "REMPLACÉ"
      : state.questDiscoveries.has("julia")
        ? "SUPPRIMÉ"
        : "INCOMPLET";

  elements.dossierReconstruction.hidden = false;
  elements.dossierReconstruction.innerHTML = `
    <p><strong>Nom :</strong> ${escapeHtml(name)}</p>
    <p><strong>Profession :</strong> ${escapeHtml(profession)}</p>
    <p><strong>Département :</strong> ${escapeHtml(department)}</p>
    <p><strong>Statut :</strong> ${escapeHtml(status)}</p>
  `;
}

function getMenuRevealStage() {
  return Math.max(0, getStoryStage() - 1);
}

function isMenuViewVisible(viewId) {
  const revealStage = getMenuRevealStage();
  const alwaysVisible = new Set(["home", "bank", "work", "archives"]);
  const stageOneViews = new Set(["search", "health", "messages", "travel"]);
  const stageTwoViews = new Set(["ration"]);
  const stageThreeViews = new Set(["purchase-history", "oath"]);
  const stageFourViews = new Set(["control", "ghost"]);

  if (viewId === "room-101") {
    return state.room101Unlocked && !state.room101Completed;
  }

  if (alwaysVisible.has(viewId)) {
    return true;
  }

  if (stageOneViews.has(viewId)) {
    return revealStage >= 1;
  }

  if (stageTwoViews.has(viewId)) {
    return revealStage >= 2;
  }

  if (stageThreeViews.has(viewId)) {
    return revealStage >= 3;
  }

  if (stageFourViews.has(viewId)) {
    return revealStage >= 4;
  }

  return true;
}

function updateNarrativeProgressState() {
  const chapter = getQuestChapterData();

  if (chapter.stage > state.investigationStage) {
    if (chapter.stage === 1) {
      notify("ANOMALIE DÉTECTÉE", "Le registre bancaire contient une entrée incohérente. Consultez Banque puis Archives.");
    } else if (chapter.stage === 2) {
      notify("NOUVELLE ANOMALIE", "Un nom supprimé semble lié au dossier 6079. Consultez Travail.");
    } else if (chapter.stage === 3) {
      notify("NOUVEL INDICE DISPONIBLE", "Un canal interdit vient d'émerger. Consultez Messagerie.");
    } else if (chapter.stage === 4) {
      notify("RÉFÉRENCE ARCHIVÉE", "Une trace Julia-451 pointe vers un dossier plus profond. Consultez les Archives.");
    } else if (chapter.stage === 5) {
      notify("TRACES RÉSIDUELLES", "Les archives corrigées laissent encore échapper des fragments. Reconstituez-les.");
    } else if (chapter.stage === 6) {
      notify("COUCHE TERMINALE", "Une section non indexée se rapproche de la surface.");
    }
  }

  if (chapter.stage > state.menuRevealStage) {
    if (chapter.stage === 1) {
      notify("SERVICES DÉVERROUILLÉS", "Recherche interne, Santé, Messagerie et Déplacements sont désormais accessibles.");
    } else if (chapter.stage === 2) {
      notify("SERVICES DÉVERROUILLÉS", "Rationnement vient d'être ajouté au portail actif.");
    } else if (chapter.stage === 3) {
      notify("SERVICES DÉVERROUILLÉS", "Historique des achats et Serment citoyen sont désormais consultables.");
    } else if (chapter.stage === 4) {
      notify("SERVICES DÉVERROUILLÉS", "Centre de contrôle et Traces résiduelles viennent d'être exposés.");
    }
  }

  state.investigationStage = Math.max(state.investigationStage, chapter.stage);
  state.menuRevealStage = Math.max(state.menuRevealStage, chapter.stage);
}

function syncNarrativeModuleUnlocks() {
  const storyStage = getStoryStage();

  if (!state.bankSecretsUnlocked) {
    state.bankSecretsUnlocked = true;
    renderBankTransactions();
  }

  if (storyStage >= 3 && !state.workSecretsUnlocked) {
    state.workSecretsUnlocked = true;
    renderWorkRecords();
  }

  if (storyStage >= 3 && !state.healthSecretsUnlocked) {
    state.healthSecretsUnlocked = true;
    renderHealthHistory();
  }

  if (storyStage >= 4 && !state.travelSecretsUnlocked) {
    state.travelSecretsUnlocked = true;
    renderTravelHistory();
  }

  if (storyStage >= 5 && !state.rationSecretsUnlocked) {
    state.rationSecretsUnlocked = true;
    renderRationHistory();
  }
}

function updateQuestVisibility() {
  updateNarrativeProgressState();
  syncNarrativeModuleUnlocks();
  state.julia451Unlocked = state.julia451Unlocked || getStoryStage() >= 3;

  const homeHotspotDiscovered = state.questDiscoveries.has("hotspot-home");
  const archivesHotspotDiscovered = state.questDiscoveries.has("hotspot-archives");
  const showHomeHotspot = !state.room101Completed && (state.eyeHintKey === "home" || homeHotspotDiscovered);
  const showArchivesHotspot =
    !state.room101Completed && (state.eyeHintKey === "archives" || archivesHotspotDiscovered);

  if (elements.questHotspotHome) {
    elements.questHotspotHome.hidden = !showHomeHotspot;
    elements.questHotspotHome.classList.toggle("is-active", state.eyeHintKey === "home");
  }

  if (elements.questHotspotArchives) {
    elements.questHotspotArchives.hidden = !showArchivesHotspot;
    elements.questHotspotArchives.classList.toggle("is-active", state.eyeHintKey === "archives");
  }

  if (elements.room101Button) {
    const showRoom101Button = state.room101Unlocked && !state.room101Completed;
    elements.room101Button.hidden = !showRoom101Button;
    elements.room101Button.classList.toggle("is-locked", showRoom101Button && !state.room101Unlocked);
  }

  elements.menuButtons.forEach((button) => {
    const viewId = button.dataset.view;
    if (!viewId || viewId === "room-101") {
      return;
    }
    button.hidden = !isMenuViewVisible(viewId);
  });

  if (elements.messageThreadList) {
    renderMessageThreads();
  }
}

function maybeUnlockRoom101() {
  if (state.room101Unlocked || state.room101Completed) {
    return;
  }

  const ready =
    getStoryStage() >= 6 &&
    state.cluesFound.size >= 3 &&
    getCorruptedDiscoveryCount() >= 2;

  if (!ready) {
    return;
  }

  state.room101Unlocked = true;
  markQuestDiscovery("anomaly-room101", 1, "SUCCÈS DÉBLOQUÉ", "SALLE 101");
  updateQuestVisibility();
  notify("Salle 101", "Une section non indexée vient d'apparaître dans le menu central.");
}

function updateDissidenceMenuState() {
  elements.menuButtons.forEach((button) => {
    const lockdownActive = isTrustLockdownActive();
    button.classList.toggle(
      "is-restricted",
      lockdownActive || isRestrictedByDissidence(button.dataset.view) || isRestrictedByTrust(button.dataset.view)
    );
    button.disabled = lockdownActive;
  });
}

function updateDissidenceState() {
  const nextStage =
    state.dissidenceScore >= 40 ? 4 : state.dissidenceScore >= 30 ? 3 : state.dissidenceScore >= 20 ? 2 : state.dissidenceScore >= 10 ? 1 : 0;

  if (nextStage > state.dissidenceStage) {
    for (let stage = state.dissidenceStage + 1; stage <= nextStage; stage += 1) {
      if (stage === 1) {
        notify("Surveillance", "Votre activité attire l'attention.");
      }

      if (stage === 2) {
        notify("Réévaluation", "Votre profil est en cours de réévaluation.");
        updateScore(-5, "Hausse du signal dissident. Réévaluation citoyenne appliquée.");
      }

      if (stage === 3) {
        notify("Restrictions", "Certaines consultations ont été signalées.");
      }

      if (stage === 4) {
        notify("Surveillance renforcée", "Votre activité est désormais suivie en continu.");
        elements.ghostMessage.textContent =
          "Votre profil est en cours de réévaluation. Certaines consultations ont été signalées.";
      }
    }
  }

  state.dissidenceStage = nextStage;
  updateDissidenceMenuState();
  maybeUnlockRoom101();
  updateQuestVisibility();
  renderDissidentDossier();
  renderRoom101View();
  renderQuestGuidance();

  if (isRestrictedByDissidence(state.currentDashboardView)) {
    setDashboardView("home");
    notify("Section restreinte", "Votre profil ne peut plus accéder à cette rubrique pour le moment.");
  }
}

function addDissidence(points) {
  if (state.room101Completed || points <= 0) {
    return;
  }

  state.dissidenceScore += points;
  updateDissidenceState();
}

function markQuestDiscovery(key, points = 3, notificationTitle = "", notificationMessage = "") {
  if (state.questDiscoveries.has(key) || state.room101Completed) {
    return false;
  }

  state.questDiscoveries.add(key);
  addDissidence(points);

  if (notificationTitle && notificationMessage) {
    notify(notificationTitle, notificationMessage);
  } else if (key.startsWith("fragment-")) {
    notify("NOUVEAU FRAGMENT DÉCOUVERT", "Une mémoire interdite vient d'être extraite du registre.");
  } else if (key.startsWith("anomaly-")) {
    notify("ANOMALIE CONFIRMÉE", "Une incohérence administrative a été ajoutée au dossier actif.");
  }

  if (key === "anomaly-transaction") {
    unlockAchievement("achievement-anomaly-numerique", "ANOMALIE NUMÉRIQUE");
  }

  if (key === "anomaly-communication") {
    unlockAchievement("achievement-communication", "COMMUNICATION INTERDITE");
  }

  if (key === "anomaly-archive") {
    unlockAchievement("achievement-rewrite", "RÉÉCRITURE DÉTECTÉE");
  }

  if (key === "anomaly-identity") {
    unlockAchievement("achievement-identity", "INDIVIDU IDENTIFIÉ");
  }

  renderDissidentDossier();
  renderArchiveOverview();
  renderQuestGuidance();
  maybeUnlockRoom101();
  updateQuestVisibility();
  return true;
}

function registerSensitiveKeywordDiscovery(term) {
  const storyStage = getStoryStage();

  if (term.includes("6079") && storyStage >= 2) {
    mark6079Occurrence("recherche");
    markQuestDiscovery("6079", 3, "Référence détectée", "Le numéro 6079 a été corrélé à plusieurs couches du registre.");
    if (!state.questDiscoveries.has("winston")) {
      markQuestDiscovery("winston", 4, "NOUVELLE ANOMALIE", "Un nom supprimé semble lié au dossier 6079.");
      markQuestDiscovery("anomaly-identity", 1, "", "");
    }
  }

  if ((term.includes("winston") || term.includes("smith")) && storyStage >= 3) {
    markQuestDiscovery("winston", 4, "Nom partiel", "Une identité effacée tente de réapparaître.");
    markQuestDiscovery("anomaly-identity", 1, "", "");
  }

  if (term.includes("julia") && storyStage >= 4) {
    state.julia451Unlocked = true;
    markQuestDiscovery("julia", 4, "Canal latent", "Une correspondance non indexée persiste sous la couche officielle.");
    markQuestDiscovery("anomaly-communication", 1, "", "");
  }

  if ((term.includes("1013") || term.includes("chambre 101")) && storyStage >= 5) {
    markQuestDiscovery("1013", 5, "Accès parallèle", "Le protocole 1013 a laissé une trace consultable.");
  }

  if ((term.includes("memoire") || term.includes("verite")) && storyStage >= 6) {
    markQuestDiscovery("memoire", 2, "Mémoire persistante", "Un mot interdit continue d'ouvrir des couches profondes.");
  }
}

function triggerEyeHint(key) {
  const config = getQuestHotspotConfig(key);
  if (!config || state.room101Completed) {
    return;
  }

  state.eyeHintKey = key;
  eyeHintTarget.active = true;
  eyeHintTarget.x = config.x;
  eyeHintTarget.y = config.y;
  updateQuestVisibility();

  window.clearTimeout(eyeHintTimer);
  eyeHintTimer = window.setTimeout(() => {
    eyeHintTarget.active = false;
    state.eyeHintKey = "";
    updateQuestVisibility();
  }, 2400);
}

function consumeQuestHotspot(key) {
  const config = getQuestHotspotConfig(key);
  if (!config) {
    return;
  }

  markQuestDiscovery(config.discoveryKey, 3, "Fragment d'archive", "Une zone cachée a révélé un fragment interdit.");
  if (key === "archives") {
    markQuestDiscovery("1013", 4, "Trace 1013", "Une référence latérale à la Salle 101 a été extraite.");
  } else {
    markQuestDiscovery("winston", 3, "Nom partiel", "Le nom Winston Smith gagne en netteté.");
  }

  state.eyeHintKey = "";
  eyeHintTarget.active = false;
  updateQuestVisibility();
  setDashboardView("archives");
  openArchiveRecord(config.recordId, "zone cachée", "archives");
}

function maybeTriggerRareGlitch(force = false) {
  if (
    state.room101Completed ||
    !screens.dashboard.classList.contains("screen--active") ||
    fakeBugTimer
  ) {
    return;
  }

  if (!force && state.dissidenceScore < 10) {
    return;
  }

  if (!force && Math.random() > 0.16) {
    return;
  }

  const targetCandidates = [elements.dashboardTitle, elements.archiveSlogan, elements.ghostMessage].filter(Boolean);
  const target = targetCandidates[Math.floor(Math.random() * targetCandidates.length)];
  const originalText = target.textContent;
  const nextText = fakeBugPhrases[Math.floor(Math.random() * fakeBugPhrases.length)];

  elements.body.classList.add("system-glitch");
  target.textContent = nextText;
  notify("Trace instable", nextText);

  if (state.dissidenceScore >= 18) {
    const hotspotKey = state.currentDashboardView === "archives" ? "archives" : "home";
    triggerEyeHint(hotspotKey);
  }

  fakeBugTimer = window.setTimeout(() => {
    target.textContent = originalText;
    elements.body.classList.remove("system-glitch");
    fakeBugTimer = 0;
  }, 1100);
}

function renderRoom101View() {
  if (!elements.room101Warning || !elements.room101Dossier || !elements.room101OpenButton) {
    return;
  }

  if (state.room101SequenceRunning) {
    return;
  }

  if (state.room101Completed) {
    elements.room101Warning.textContent = "La section a été refermée par le registre central.";
    elements.room101Dossier.innerHTML = `<p class="room101-line is-visible room101-line--final">Vous êtes désormais le citoyen 6079.</p>`;
    elements.room101OpenButton.disabled = true;
    return;
  }

  const corruptionCount = getCorruptedDiscoveryCount();
  const statusItems = [
    { label: "6079", done: state.questDiscoveries.has("6079") },
    { label: "Julia", done: state.questDiscoveries.has("julia") },
    { label: "Winston Smith", done: state.questDiscoveries.has("winston") },
    { label: "1013", done: state.questDiscoveries.has("1013") },
    { label: "Archives corrompues", done: corruptionCount >= 2, value: `${corruptionCount}/2` },
  ];

  elements.room101Warning.textContent = state.room101Unlocked
    ? "La couche confidentielle semble avoir toujours existé. Le dossier terminal est consultable."
    : "ACCÈS REFUSÉ. NIVEAU D'AUTORISATION INSUFFISANT.";
  elements.room101Dossier.innerHTML = statusItems
    .map(
      (item) => `
        <p class="room101-line is-visible">
          <strong>${escapeHtml(item.label)} :</strong>
          ${item.done ? "confirmé" : "incomplet"}${item.value ? ` (${escapeHtml(item.value)})` : ""}
        </p>
      `,
    )
    .join("");
  elements.room101OpenButton.disabled = !state.room101Unlocked;
}

function renderEndgameFinale() {
  if (!elements.endingSummary) {
    return;
  }

  const displayedScore = getDisplayedCitizenScore();
  const fragmentCount = getFragmentCountValue();
  const anomalyCount = getAnomalyCountValue();
  const secretCount = getSecretDossierCountValue();

  elements.endingSummary.textContent = state.room101Completed
    ? "Le registre central confirme la clôture de la procédure terminale. La dernière anomalie a été absorbée par le système."
    : "La procédure terminale n'a pas encore été exécutée.";
  elements.endingCitizenLabel.textContent = getCitizenProfileLabel();
  elements.endingScoreLabel.textContent =
    `Confiance finale : ${displayedScore}/1000. Le dossier a été réintégré dans l'ordre administratif.`;
  elements.endingFragmentLabel.textContent =
    `${fragmentCount}/8 fragments • ${anomalyCount}/5 anomalies • ${secretCount}/3 dossiers`;
  elements.endingTerminal.innerHTML = [
    "Réattribution du citoyen en cours...",
    "Nettoyage des communications non conformes...",
    "Révision historique finalisée...",
    "Le Parti vous remercie de votre coopération.",
  ].map((line) => `<p>${escapeHtml(line)}</p>`).join("");
}

function showEndgameFinale() {
  elements.body.classList.add("ending-mode");
  elements.body.classList.remove("reveal-mode");
  renderEndgameFinale();
  switchScreen(screens.ending);
}

function applyFinalCitizenReplacement() {
  clearRoom101Timers();
  window.clearTimeout(eyeHintTimer);
  window.clearTimeout(fakeBugTimer);
  eyeHintTarget.active = false;
  state.eyeHintKey = "";
  fakeBugTimer = 0;
  elements.body.classList.remove("system-glitch");
  state.room101Completed = true;
  state.room101Unlocked = false;
  state.room101SequenceRunning = false;
  state.julia451Unlocked = false;
  state.bankSecretsUnlocked = false;
  state.workSecretsUnlocked = false;
  state.healthSecretsUnlocked = false;
  state.travelSecretsUnlocked = false;
  state.rationSecretsUnlocked = false;
  state.currentMessageThreadId = null;
  renderCitizenIdentity();
  updateQuestVisibility();
  updateDissidenceMenuState();
  renderDissidentDossier();
  renderQuestGuidance();
  renderMessageThreads();
  renderMessageViewerPlaceholder();
  renderDefaultSearchResults();
  renderDocumentViewerPlaceholder();
  renderArchiveOverview();
  renderArchiveResultsDefault();
  renderArchiveViewerPlaceholder();
  renderBankTransactions();
  renderBankViewerPlaceholder();
  renderWorkRecords();
  renderWorkViewerPlaceholder();
  renderHealthHistory();
  renderHealthViewerPlaceholder();
  renderRationHistory();
  renderRationViewerPlaceholder();
  renderTravelHistory();
  renderTravelViewerPlaceholder();
  elements.resistanceButton.classList.remove("is-visible");
  elements.ghostMessage.textContent =
    "Aucune trace non conforme détectée. L'intégrité des archives est totale.";
  elements.clueStrip.innerHTML = "<span>CITOYEN 6079 : intégration terminée.</span>";
  renderEndgameFinale();
}

function startRoom101Sequence() {
  if (!state.room101Unlocked || state.room101SequenceRunning || state.room101Completed) {
    return;
  }

  clearRoom101Timers();
  state.room101SequenceRunning = true;
  setDashboardView("room-101");
  elements.room101Warning.textContent = "Consultation terminale en cours. Retour automatique impossible.";
  elements.room101Dossier.innerHTML = room101NarrativeLines
    .map(
      (line, index) => `
        <p class="room101-line${index === room101NarrativeLines.length - 1 ? " room101-line--final" : ""}" data-room101-line="${index}">
          ${escapeHtml(line)}
        </p>
      `,
    )
    .join("");
  elements.room101OpenButton.disabled = true;

  room101NarrativeLines.forEach((line, index) => {
    scheduleRoom101Timer(() => {
      const node = elements.room101Dossier.querySelector(`[data-room101-line="${index}"]`);
      if (node) {
        node.classList.add("is-visible");
      }

      if (index === 1) {
        notify("Salle 101", "Le dossier s'ouvre par couches successives.");
      }
    }, 900 + (index * 1250));
  });

  scheduleRoom101Timer(() => {
    notify("Réattribution", "Vous êtes désormais le citoyen 6079.");
    applyFinalCitizenReplacement();
    renderRoom101View();
  }, 900 + (room101NarrativeLines.length * 1250));

  scheduleRoom101Timer(() => {
    showEndgameFinale();
  }, 900 + (room101NarrativeLines.length * 1250) + 1800);
}

function isSensitiveRecord(record) {
  const haystack = normalizeText(
    `${record.category} ${record.title} ${record.summary} ${record.keywords.join(" ")}`
  );

  return sensitiveSearchTerms.some((term) => haystack.includes(term));
}

function getRecordSearchHaystack(record) {
  return normalizeText(
    [
      record.title,
      record.category,
      record.summary,
      record.content,
      record.keywords.join(" "),
      record.revealTriggers?.join(" "),
    ].join(" ")
  );
}

function getCensorshipToken(offset, seed) {
  const index = Math.abs(offset + seed) % censorshipTokens.length;
  return censorshipTokens[index];
}

function censorText(rawText, intensity = 1) {
  let safeText = escapeHtml(rawText);

  censorshipRules.forEach((rule, index) => {
    safeText = safeText.replace(rule.pattern, (match, offset) => {
      if (intensity < 1 && ((offset + index) % 3 === 0)) {
        return match;
      }

      return getCensorshipToken(offset, index + match.length);
    });
  });

  return safeText;
}

function corruptText(rawText) {
  const safeText = escapeHtml(rawText);
  let cursor = 0;

  return safeText.replace(/[A-Za-zÀ-ÿ0-9]/g, (character) => {
    cursor += 1;

    if (cursor % 17 === 0) {
      return "█";
    }

    if (cursor % 11 === 0) {
      return "/";
    }

    if (cursor % 7 === 0) {
      return character.toUpperCase();
    }

    return character;
  });
}

function getArchiveRecordById(recordId) {
  const record = archiveRecordMap.get(recordId) || null;
  if (isArchiveRecordSuppressed(record) || !isRecordNarrativelyAccessible(record)) {
    return null;
  }

  return record;
}

// Recherche, archives et visionneuses documentaires
function getFeaturedRecords() {
  const featuredRecords = archiveRecords.filter(
    (record) => record.featured && !record.hidden && !isArchiveRecordSuppressed(record)
  );
  if (featuredRecords.length >= 6) {
    return featuredRecords;
  }

  return defaultArchiveIds
    .map((recordId) => getArchiveRecordById(recordId))
    .filter(Boolean);
}

function buildSearchResults(query) {
  const normalizedQuery = normalizeText(query);
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  const scoredRecords = archiveRecords
    .map((record) => {
      if (isArchiveRecordSuppressed(record)) {
        return null;
      }

      if (!isRecordNarrativelyAccessible(record)) {
        return null;
      }

      const haystack = getRecordSearchHaystack(record);
      const triggerMatch = (record.revealTriggers || []).some((trigger) =>
        normalizedQuery.includes(normalizeText(trigger))
      );
      const phraseMatch = normalizedQuery.length > 1 && haystack.includes(normalizedQuery);

      if (record.hidden && !triggerMatch) {
        return null;
      }

      if (!terms.length) {
        return { record, score: record.featured ? 10 : 1 };
      }

      let score = triggerMatch ? 26 : 0;
      let matchedTerms = 0;

      terms.forEach((term) => {
        let termMatched = false;

        if (normalizeText(record.title).includes(term)) {
          score += 14;
          termMatched = true;
        }

        if (normalizeText(record.category).includes(term)) {
          score += 10;
          termMatched = true;
        }

        if (normalizeText(record.summary).includes(term)) {
          score += 8;
          termMatched = true;
        }

        if (normalizeText(record.keywords.join(" ")).includes(term)) {
          score += 12;
          termMatched = true;
        }

        if (haystack.includes(term)) {
          score += 4;
          termMatched = true;
        }

        if (termMatched) {
          matchedTerms += 1;
        }
      });

      if (!phraseMatch && matchedTerms === 0 && !triggerMatch) {
        return null;
      }

      if (phraseMatch) {
        score += 20;
      }

      score += matchedTerms * 6;
      return { record, score, matchedTerms };
    })
    .filter(Boolean)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return right.record.date.localeCompare(left.record.date);
    });

  return scoredRecords.map((entry) => entry.record);
}

function getArchiveViewerSurface(surfaceName = state.currentDashboardView === "archives" ? "archives" : "search") {
  if (surfaceName === "archives") {
    return {
      viewer: elements.archiveViewer,
      title: elements.archiveViewerTitle,
      state: elements.archiveViewerState,
    };
  }

  return {
    viewer: elements.documentViewer,
    title: null,
    state: null,
  };
}

function setArchiveViewerMeta(surface, titleText, stateText) {
  if (surface.title) {
    surface.title.textContent = titleText;
  }

  if (surface.state) {
    surface.state.textContent = stateText;
  }
}

function renderDocumentViewerPlaceholder(surfaceName = "search") {
  const surface = getArchiveViewerSurface(surfaceName);
  setArchiveViewerMeta(
    surface,
    surfaceName === "archives" ? "Visionneuse des archives" : "Visionneuse documentaire",
    "Observation passive"
  );
  surface.viewer.innerHTML = `
    <div class="record-notice">
      Sélectionnez un document pour le lire. Certains termes seront automatiquement corrigés par le filtre central.
    </div>
  `;
}

function renderArchiveViewerPlaceholder() {
  const surface = getArchiveViewerSurface("archives");
  setArchiveViewerMeta(surface, "Visionneuse des archives", "Observation passive");
  surface.viewer.innerHTML = `
    <div class="record-notice">
      Sélectionnez une archive, une photographie ou une trace historique pour consulter la version autorisée.
    </div>
  `;
}

function renderSearchScopedPlaceholder(query) {
  const surface = getArchiveViewerSurface("search");
  surface.viewer.innerHTML = `
    <div class="record-notice">
      Recherche active : ${escapeHtml(query)}.
      <br />
      Seuls les dossiers relatifs à cette requête restent visibles. Sélectionnez un résultat pour le consulter.
    </div>
  `;
}

function buildArchiveResultCard(record, query = "") {
  const sensitiveRecord = isSensitiveRecord(record) || record.hidden;
  const preview = censorText(record.summary, record.hidden ? 1 : 0.45);
  const statusLabel = getRecordStatusLabel(record.status);
  const statusClass = normalizeText(statusLabel).replace(/\s+/g, "-");

  return `
    <article class="search-card ${sensitiveRecord ? "search-card--sensitive" : ""} ${
      record.status === "restreint" ? "search-card--restricted" : ""
    } ${record.status === "supprimé" ? "search-card--deleted" : ""}">
      <div class="search-card__header">
        <div>
          <p class="search-card__category">${escapeHtml(record.category)}</p>
          <h4>${escapeHtml(record.title)}</h4>
        </div>
        <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(statusLabel)}</span>
      </div>
      <div class="search-card__meta">
        <span class="search-chip">${escapeHtml(formatArchiveDate(record.date))}</span>
        <span class="search-chip">${escapeHtml(record.requiredLevel)}</span>
        <span class="search-chip">Accès ${escapeHtml(String(record.requiredScore))}+</span>
      </div>
      <p>${preview}</p>
      <div class="search-card__actions">
        <span class="search-card__score">${
          query ? `Correspondance archivistique pour “${escapeHtml(query)}”` : "Dossier recommandé"
        }</span>
        <button class="button button--secondary" data-record-id="${escapeHtml(record.id)}">
          Consulter
        </button>
      </div>
    </article>
  `;
}

function renderArchiveResults(records, metaMessage, query = "", emptyMessage = "") {
  elements.archiveResultsMeta.textContent = metaMessage;

  if (!records.length) {
    elements.archiveResults.innerHTML = `
      <div class="search-empty">
        ${escapeHtml(emptyMessage || "Aucune archive consultable. Les couches visibles ne reconnaissent pas cette formulation.")}
      </div>
    `;
    return;
  }

  elements.archiveResults.innerHTML = records.map((record) => buildArchiveResultCard(record, query)).join("");
}

function renderArchiveResultsDefault() {
  const curatedIds = [
    "bulletin-victoire-6",
    "file-cacao-8",
    "decret-54-b",
    "historique-achats-quartier-aerien",
    "revision-photo-14",
    "surveillance-borne-33",
  ];
  const records = curatedIds.map((recordId) => getArchiveRecordById(recordId)).filter(Boolean);
  renderArchiveResults(
    records,
    "Registres synchronisés. Certains dossiers sont populaires, d'autres ont été corrigés plusieurs fois."
  );
}

function renderArchiveMiniList(container, entries, type) {
  container.innerHTML = entries
    .map((entry) => {
      const record = getArchiveRecordById(entry.recordId);
      const label = entry.title || record?.title || "Archive";
      const date = entry.date || (record ? formatArchiveDate(record.date) : "Date inconnue");
      const note = entry.note || record?.summary || "Synthèse indisponible.";

      return `
        <button class="archive-mini-card" data-archive-record-id="${escapeHtml(entry.recordId)}">
          <div class="archive-mini-card__top">
            <strong>${escapeHtml(label)}</strong>
            <span class="search-chip">${escapeHtml(date)}</span>
          </div>
          <p class="archive-mini-card__note">${escapeHtml(note)}</p>
          <span class="archive-mini-card__meta">${type === "popular" ? "Archive recommandée" : "Document récent"}</span>
        </button>
      `;
    })
    .join("");
}

function renderArchiveContradictions() {
  elements.archiveContradictionList.innerHTML = archiveContradictionEntries
    .map(
      (entry) => `
        <article class="archive-contradiction-card">
          <span>${escapeHtml(entry.date)}</span>
          <strong>${escapeHtml(entry.statement)}</strong>
        </article>
      `,
    )
    .join("");
}

function renderArchiveTimeline() {
  elements.archiveTimelineList.innerHTML = archiveTimelineEntries
    .map(
      (entry) => `
        <article class="archive-timeline-item">
          <strong>${escapeHtml(entry.year)}</strong>
          <p>${escapeHtml(entry.statement)}</p>
        </article>
      `,
    )
    .join("");
}

function renderArchiveJournals() {
  elements.archiveJournalList.innerHTML = archiveJournalEntries
    .map(
      (entry) => `
        <button class="archive-journal-item" data-archive-record-id="${escapeHtml(entry.recordId)}">
          <span>${escapeHtml(entry.date)}</span>
          <strong>${escapeHtml(entry.title)}</strong>
        </button>
      `,
    )
    .join("");
}

function renderArchivePhotos() {
  elements.archivePhotoGrid.innerHTML = archivePhotoItems
    .map(
      (entry) => `
        <button class="archive-photo-card archive-photo-card--${entry.mode}" data-archive-photo-id="${escapeHtml(entry.id)}">
          <div class="archive-photo-thumb archive-photo-thumb--${entry.mode}">
            <span>${entry.mode === "official" ? "PHOTO" : "RETRAIT"}</span>
          </div>
          <strong>${escapeHtml(entry.title)}</strong>
          <p>${escapeHtml(entry.note)}</p>
        </button>
      `,
    )
    .join("");
}

function renderArchiveConsultationHistory() {
  if (!state.archiveConsultationHistory.length) {
    elements.archiveHistoryList.innerHTML = `
      <div class="archive-history-empty">
        Historique vide. Toute archive consultée sera immédiatement enregistrée.
      </div>
    `;
    return;
  }

  elements.archiveHistoryList.innerHTML = state.archiveConsultationHistory
    .map(
      (entry) => `
        <article class="archive-history-item">
          <div class="archive-history-item__top">
            <strong>${escapeHtml(entry.title)}</strong>
            <span class="search-chip">${escapeHtml(entry.stamp)}</span>
          </div>
          <div class="archive-history-item__meta">
            <span class="search-chip">${escapeHtml(entry.status)}</span>
            <span class="search-chip">${escapeHtml(entry.origin)}</span>
          </div>
        </article>
      `,
    )
    .join("");
}

function renderArchiveSecretPanel() {
  if (state.room101Completed) {
    elements.archiveSecretBody.innerHTML = `
      <div class="archive-secret-note">
        Aucun fragment Winston Smith n'est désormais consultable. La couche clandestine a été purgée.
      </div>
    `;
    return;
  }

  const storyStage = getStoryStage();
  const dossierUnlocked = storyStage >= 3;
  const juliaUnlocked = storyStage >= 4;
  const finalUnlocked = storyStage >= 6;
  state.archiveOriginalUnlocked = finalUnlocked;

  if (!dossierUnlocked) {
    elements.archiveSecretBody.innerHTML = `
      <div class="archive-secret-note">
        Aucune entrée non conforme détectée. L'intégrité des archives est totale.
      </div>
    `;
    return;
  }

  const secretButtons = [
    `<button class="archive-secret-entry" data-archive-record-id="ws-6079-repare">DOSSIER WS-6079</button>`,
    juliaUnlocked
      ? `<button class="archive-secret-entry" data-archive-record-id="fragment-julia-17">JULIA.LOG</button>`
      : `<div class="archive-secret-entry archive-secret-entry--locked">JULIA.LOG / verrouillé</div>`,
    storyStage >= 6
      ? `<button class="archive-secret-entry" data-archive-record-id="archive-6079-annexe-b">ARCHIVE 6079 / ANNEXE B</button>`
      : `<div class="archive-secret-entry archive-secret-entry--locked">ARCHIVE 6079 / verrouillée</div>`,
    storyStage >= 5
      ? `<button class="archive-secret-entry" data-archive-record-id="protocole-1013-salle">PROTOCOLE 1013</button>`
      : `<div class="archive-secret-entry archive-secret-entry--locked">PROTOCOLE 1013 / masqué</div>`,
  ];

  elements.archiveSecretBody.innerHTML = `
    <div class="archive-secret-note">
      Des fragments interdits persistent sous les couches corrigées. Votre activité est inhabituelle.
    </div>
    <div class="archive-secret-note">
      Nom : ${state.questDiscoveries.has("winston") ? "Winston Smith" : "W███on Sm██h"}
      <br />
      Département : ${state.questDiscoveries.has("1013") ? "Ministère de la Vérité" : "Ministère de la V████"}
      <br />
      Statut : ${state.questDiscoveries.has("julia") ? "SUPPRIMÉ" : "INCOMPLET"}
    </div>
    <div class="archive-secret-list">
      ${secretButtons.join("")}
    </div>
    ${
      finalUnlocked
        ? `
          <button class="button button--secondary" data-archive-secret-action="open-original">
            Ouvrir l'archive originale
          </button>
        `
        : `
          <div class="archive-secret-note">
            Poursuivez les recherches sensibles pour faire émerger la couche originale.
          </div>
        `
    }
  `;
}

function renderArchiveOverview() {
  const sloganIndex = (state.searchCount + state.sensitiveSearchCount + state.cluesFound.size) % archiveSlogans.length;
  elements.archiveSlogan.textContent = archiveSlogans[sloganIndex];
  renderArchiveMiniList(elements.archiveRecentList, archiveRecentEntries, "recent");
  renderArchiveMiniList(elements.archivePopularList, archivePopularEntries, "popular");
  renderArchiveContradictions();
  renderArchiveTimeline();
  renderArchiveJournals();
  renderArchivePhotos();
  renderArchiveConsultationHistory();
  renderArchiveSecretPanel();
}

function recordArchiveConsultation(record, origin, statusOverride = "") {
  const status = statusOverride || getRecordStatusLabel(record.status);
  state.archiveConsultationHistory.unshift({
    title: record.title,
    stamp: `08/06 ${formatHealthClock()}`,
    status,
    origin,
  });
  state.archiveConsultationHistory = state.archiveConsultationHistory.slice(0, 8);

  if (record.hidden || record.category === "Winston Smith" || record.status === "supprimé") {
    state.archiveSensitiveConsultations += 1;
  }

  renderArchiveConsultationHistory();
  renderArchiveSecretPanel();
}

function showArchiveViewerCustom(title, stateLabel, bodyHtml) {
  const surface = getArchiveViewerSurface("archives");
  setArchiveViewerMeta(surface, title, stateLabel);
  surface.viewer.innerHTML = bodyHtml;
}

function openArchivePhoto(photoId) {
  const photo = archivePhotoItems.find((entry) => entry.id === photoId);
  if (!photo) {
    return;
  }

  if (photo.recordId) {
    openArchiveRecord(photo.recordId, "archives photographiques", "archives");
    return;
  }

  showArchiveViewerCustom(
    photo.title,
    "Version approuvée",
    `
      <article class="record-sheet">
        <header class="record-sheet__header">
          <div class="record-flags">
            <span class="search-chip">Archives photographiques</span>
            <span class="search-chip">Version officielle</span>
          </div>
          <h4>${escapeHtml(photo.title)}</h4>
          <div class="record-notice">${escapeHtml(photo.note)}</div>
        </header>
        <div class="record-sheet__body">
          <p class="record-line">
            <span class="record-line__number">01</span>
            <span class="record-line__text">L'image confirme la cohésion visuelle attendue par le Ministère de la Vérité.</span>
          </p>
          <p class="record-line">
            <span class="record-line__number">02</span>
            <span class="record-line__text">Aucune présence divergente n'est reconnue dans cette version.</span>
          </p>
        </div>
      </article>
    `
  );
  notify("Archive photographique", "Version officielle confirmée.");
}

function triggerArchiveOriginalSequence() {
  if (!state.archiveOriginalUnlocked) {
    return;
  }

  window.clearTimeout(archiveOriginalTimer);
  showArchiveViewerCustom(
    "ARCHIVE ORIGINALE",
    "Niveau non autorisé",
    `
      <article class="record-sheet">
        <header class="record-sheet__header">
          <div class="record-flags">
            <span class="search-chip search-chip--status-corrompu">Origine interdite</span>
          </div>
          <h4>ARCHIVE ORIGINALE</h4>
        </header>
        <div class="record-sheet__body">
          <p class="record-line"><span class="record-line__number">01</span><span class="record-line__text">La vérité n'est pas ce qu'ils racontent.</span></p>
          <p class="record-line"><span class="record-line__number">02</span><span class="record-line__text">Ils modifient le passé.</span></p>
          <p class="record-line"><span class="record-line__number">03</span><span class="record-line__text">Ils modifient les archives.</span></p>
          <p class="record-line"><span class="record-line__number">04</span><span class="record-line__text">Ils modifient les souvenirs.</span></p>
          <p class="record-line"><span class="record-line__number">05</span><span class="record-line__text">Maintenant ils modifient aussi votre réalité.</span></p>
        </div>
      </article>
    `
  );
  notify("Archive originale", "Une couche non corrigée vient d'apparaître.");
  updateScore(-8, "Consultation d'une archive originale interdite.");
  unlockClue("archive-winston");

  archiveOriginalTimer = window.setTimeout(() => {
    elements.body.classList.add("archive-blackout");
    notify("Archive supprimée", "Cette archive a été supprimée.");

    archiveOriginalTimer = window.setTimeout(() => {
      elements.body.classList.remove("archive-blackout");
      setDashboardView("home");
      renderArchiveViewerPlaceholder();
      archiveOriginalTimer = 0;
    }, 2200);
  }, 2800);
}

function setSearchFilterMode(isActive) {
  elements.body.classList.toggle("search-filter-active", isActive);
}

function setDashboardView(viewId) {
  if (isTrustLockdownActive() && viewId !== "home") {
    viewId = "home";
  }

  if (!isMenuViewVisible(viewId) && viewId !== "room-101") {
    viewId = "home";
  }

  if (isRestrictedByDissidence(viewId)) {
    notify("Section restreinte", "Votre profil est en cours de réévaluation.");
    viewId = "home";
  }

  if (isRestrictedByTrust(viewId)) {
    notify("Accès suspendu", "Votre niveau de confiance ne permet plus cette rubrique.");
    viewId = "home";
  }

  if (viewId === "room-101" && (!state.room101Unlocked || state.room101Completed)) {
    viewId = "home";
  }

  const nextView = elements.portalViews.find((view) => view.dataset.view === viewId)
    ? viewId
    : "home";
  const searchIsActive = nextView === "search" && elements.searchInput.value.trim().length > 0;

  state.currentDashboardView = nextView;
  setSearchFilterMode(searchIsActive);

  elements.portalViews.forEach((view) => {
    view.classList.toggle("portal-view--active", view.dataset.view === nextView);
  });

  elements.menuButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === nextView);
  });

  if (nextView === "messages") {
    const visibleThreads = getVisibleMessageThreads();
    if (!state.currentMessageThreadId && visibleThreads.length) {
      openMessageThread(visibleThreads[0].id);
    } else if (state.currentMessageThreadId && !isMessageThreadVisible(getMessageThreadById(state.currentMessageThreadId))) {
      openMessageThread(visibleThreads[0]?.id || "");
    }
  }

  if (nextView === "bank" && !state.currentBankTransactionId && getVisibleBankTransactions().length) {
    openBankTransaction(getVisibleBankTransactions()[0].id, "navigation bancaire");
  }

  if (nextView === "work" && !state.currentWorkRecordId && getVisibleWorkRecords().length) {
    openWorkRecord(getVisibleWorkRecords()[0].id, "registre professionnel");
  }

  if (nextView === "health" && !state.currentHealthRecordId) {
    const firstVisibleHealthRecord = healthHistoryRecords.find((record) => !record.hidden || state.healthSecretsUnlocked);
    if (firstVisibleHealthRecord) {
      openHealthHistoryRecord(firstVisibleHealthRecord.id, "registre sanitaire");
    }
  }

  if (nextView === "ration" && !state.currentRationRecordId && getVisibleRationHistory().length) {
    openRationHistoryRecord(getVisibleRationHistory()[0].id, "registre de rationnement");
  }

  if (nextView === "travel" && !state.currentTravelRecordId && getVisibleTravelHistory().length) {
    openTravelHistoryRecord(getVisibleTravelHistory()[0].id, "registre de mobilité");
  }

  if (nextView === "archives") {
    elements.archiveSearchInput.value = "";
    elements.archiveSearchNotice.textContent =
      "Moteur d'archives prêt. Toute consultation est conservée, comparée et réévaluée.";
    renderArchiveResultsDefault();
    renderArchiveOverview();
  }

  if (nextView === "room-101") {
    renderRoom101View();
  }
}

function renderSearchResults(records, metaMessage, query = "", emptyMessage = "") {
  elements.searchMeta.textContent = metaMessage;

  if (!records.length) {
    elements.searchResults.innerHTML = `
      <div class="search-empty">
        ${escapeHtml(emptyMessage || "Aucun résultat consultable. Les registres internes ne reconnaissent pas cette formulation.")}
      </div>
    `;
    return;
  }

  elements.searchResults.innerHTML = records
    .map((record) => {
      const sensitiveRecord = isSensitiveRecord(record) || record.hidden;
      const preview = censorText(record.summary, record.hidden ? 1 : 0.45);
      const statusLabel = getRecordStatusLabel(record.status);
      const statusClass = normalizeText(statusLabel).replace(/\s+/g, "-");

      return `
        <article class="search-card ${sensitiveRecord ? "search-card--sensitive" : ""} ${
          record.status === "restreint" ? "search-card--restricted" : ""
        } ${record.status === "supprimé" ? "search-card--deleted" : ""}">
          <div class="search-card__header">
            <div>
              <p class="search-card__category">${escapeHtml(record.category)}</p>
              <h4>${escapeHtml(record.title)}</h4>
            </div>
            <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(statusLabel)}</span>
          </div>
          <div class="search-card__meta">
            <span class="search-chip">${escapeHtml(formatArchiveDate(record.date))}</span>
            <span class="search-chip">${escapeHtml(record.requiredLevel)}</span>
            <span class="search-chip">Accès ${escapeHtml(String(record.requiredScore))}+</span>
          </div>
          <p>${preview}</p>
          <div class="search-card__actions">
            <span class="search-card__score">${
              query ? `Correspondance interne pour “${escapeHtml(query)}”` : "Dossier recommandé"
            }</span>
            <button class="button button--secondary" data-record-id="${escapeHtml(record.id)}">
              Consulter
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderDefaultSearchResults() {
  const records = getFeaturedRecords();
  setSearchFilterMode(false);
  renderSearchResults(
    records,
    `Base locale synchronisée. ${archiveRecords.length} dossiers fictifs disponibles en consultation interne.`
  );
}

function renderPurchaseHistory() {
  elements.purchaseHistoryList.innerHTML = purchaseHistoryRecords
    .map((entry) => {
      const statusClass = normalizeText(entry.status).replace(/\s+/g, "-");

      return `
        <article class="history-item">
          <div class="history-item__top">
            <div>
              <p class="search-card__category">Historique marchand</p>
              <h4>${escapeHtml(entry.title)}</h4>
            </div>
            <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(entry.status)}</span>
          </div>
          <div class="history-item__meta">
            <span class="search-chip">${escapeHtml(formatArchiveDate(entry.date))}</span>
            <span class="search-chip">${escapeHtml(entry.category)}</span>
            <span class="search-chip">${escapeHtml(entry.amount)}</span>
            <span class="search-chip">${escapeHtml(entry.location)}</span>
          </div>
          <p>
            Transaction enregistrée dans le registre central des achats citoyens.
            Toute divergence entre usage déclaré et usage constaté entraîne une revue de conformité.
          </p>
          <div class="history-item__note">${escapeHtml(entry.note)}</div>
        </article>
      `;
    })
    .join("");
}

// Module Banque
function getVisibleBankTransactions() {
  return bankTransactions.filter(
    (transaction) => !transaction.hidden || (state.bankSecretsUnlocked && !state.room101Completed)
  );
}

function getBankTransactionById(transactionId) {
  return bankTransactions.find((transaction) => transaction.id === transactionId) || null;
}

function renderBankViewerPlaceholder() {
  elements.bankViewerTitle.textContent = "Transaction sélectionnée";
  elements.bankViewerState.textContent = "Lecture standard";
  elements.bankViewer.innerHTML = `
    <div class="message-viewer__intro">
      Sélectionnez une écriture pour consulter son détail. Les lignes financières peuvent être corrigées, complétées ou effacées par le registre central.
    </div>
  `;
}

function renderBankTransactions() {
  const visibleTransactions = getVisibleBankTransactions();
  const balance = visibleTransactions.reduce((total, transaction) => total + transaction.amount, 0);
  const creditTotal = visibleTransactions
    .filter((transaction) => transaction.amount > 0)
    .reduce((total, transaction) => total + transaction.amount, 0);
  const debitTotal = visibleTransactions
    .filter((transaction) => transaction.amount < 0)
    .reduce((total, transaction) => total + Math.abs(transaction.amount), 0);

  elements.bankBalance.textContent = formatCitizenCurrency(balance);
  elements.bankCreditTotal.textContent = formatCitizenCurrency(creditTotal);
  elements.bankDebitTotal.textContent = `-${Math.abs(debitTotal).toLocaleString("fr-BE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ₵`;

  elements.bankTransactionList.innerHTML = visibleTransactions
    .map((transaction) => {
      const activeClass = state.currentBankTransactionId === transaction.id ? " is-active" : "";
      const hiddenClass = transaction.hidden ? " bank-transaction-card--hidden" : "";
      const amountClass =
        transaction.amount > 0
          ? "bank-transaction-card__amount--credit"
          : "bank-transaction-card__amount--debit";
      const preview = transaction.hidden
        ? "Écriture non indexée. Origine comptable introuvable."
        : transaction.amount >= 0
          ? "Crédit appliqué automatiquement au compte citoyen."
          : "Débit prélevé par le système central sans médiation locale.";

      return `
        <button class="bank-transaction-card${activeClass}${hiddenClass}" data-transaction-id="${escapeHtml(transaction.id)}">
          <div class="bank-transaction-card__top">
            <span class="bank-transaction-card__desc">${escapeHtml(transaction.description)}</span>
            <span class="bank-transaction-card__amount ${amountClass}">${escapeHtml(formatCitizenCurrency(transaction.amount))}</span>
          </div>
          <div class="bank-transaction-card__meta">
            <span class="search-chip">${escapeHtml(transaction.date)}</span>
            <span class="search-chip">${transaction.hidden ? "Anomalie" : transaction.amount >= 0 ? "Crédit" : "Débit"}</span>
          </div>
          <p class="bank-transaction-card__preview">${escapeHtml(preview)}</p>
        </button>
      `;
    })
    .join("");
}

function maybeUnlockBankSecrets(query, matches) {
  if (state.bankSecretsUnlocked || getStoryStage() < 1) {
    return;
  }

  const normalizedQuery = normalizeText(query);
  const revealTriggered =
    matches.some((term) => bankSecretRevealTerms.includes(term)) ||
    bankSecretRevealTerms.some((term) => normalizedQuery.includes(term));

  if (!revealTriggered) {
    return;
  }

  state.bankSecretsUnlocked = true;
  renderBankTransactions();
}

function openBankTransaction(transactionId, origin = "registre bancaire") {
  const transaction = getBankTransactionById(transactionId);
  if (!transaction || (transaction.hidden && !state.bankSecretsUnlocked)) {
    state.currentBankTransactionId = null;
    renderBankViewerPlaceholder();
    renderBankTransactions();
    return;
  }

  state.currentBankTransactionId = transaction.id;

  if (!transaction.hidden) {
    maybePushStoryPrompt(
      "bank-route",
      "ENREGISTREMENT ANORMAL",
      "Certaines écritures bancaires exigent un recoupement historique. Consultez les Archives pour confirmer la version officielle."
    );
  }

  if (transaction.hidden) {
    elements.bankViewerTitle.textContent = "ERREUR 6079";
    elements.bankViewerState.textContent = "Accès interdit";
    elements.bankViewer.innerHTML = `
      <div class="bank-error">
        <h4>ERREUR 6079</h4>
        <p>
          Ce document n'a jamais existé.
          <br />
          Toute tentative d'accès a été enregistrée.
          <br />
          Votre score citoyen a été ajusté.
        </p>
      </div>
    `;
    updateScore(-7, `Tentative d'accès à une écriture inexistante depuis ${origin}.`);
    notify("ERREUR 6079", "Toute tentative d'accès a été enregistrée.");
    state.paranoia = clamp(state.paranoia + 9, 0, 100);
    updateParanoiaState();
    unlockClue("archive-winston");
    addDissidence(3);
    mark6079Occurrence("banque");
    markQuestDiscovery("fragment-bank", 1, "", "");
    markQuestDiscovery("6079", 3, "Écriture fantôme", "Une transaction inexistante renvoie vers le code 6079.");
    markQuestDiscovery("corrupt-bank", 2, "Trace comptable", "Un relevé bancaire semble relié à un dossier effacé.");
    markQuestDiscovery("anomaly-transaction", 1, "", "");
    maybePushStoryPrompt(
      "bank-hidden-route",
      "ANOMALIE DÉTECTÉE",
      "Le dossier WS-6079 semble lié à plusieurs registres. Consultez les Archives."
    );
    triggerEyeWarning("archives", "Ne regardez pas trop longtemps cette ligne.");
    maybeTriggerRareGlitch(true);
    renderBankTransactions();
    return;
  }

  const amountClass = transaction.amount >= 0 ? "bank-viewer__amount--credit" : "bank-viewer__amount--debit";
  const polarityLabel = transaction.amount >= 0 ? "Crédit autorisé" : "Débit systémique";
  const notice =
    transaction.amount >= 0
      ? "Versement validé par le registre central. Cette ligne renforce temporairement votre stabilité budgétaire."
      : "Prélèvement automatisé aligné avec vos obligations civiques, sanitaires ou idéologiques.";

  elements.bankViewerTitle.textContent = transaction.description;
  elements.bankViewerState.textContent = polarityLabel;
  elements.bankViewer.innerHTML = `
    <article class="bank-record">
      <header class="bank-record__header">
        <p class="search-card__category">Relevé bancaire citoyen</p>
        <h4>${escapeHtml(transaction.description)}</h4>
        <div class="record-flags">
          <span class="search-chip">${escapeHtml(transaction.date)}</span>
          <span class="search-chip">${polarityLabel}</span>
          <span class="search-chip ${amountClass}">${escapeHtml(formatCitizenCurrency(transaction.amount))}</span>
        </div>
      </header>
      <div class="bank-record__detail-grid">
        <div class="bank-record__detail">
          <span>Origine</span>
          <strong>${transaction.amount >= 0 ? "Registre central de distribution" : "Prélèvement automatisé du Parti"}</strong>
        </div>
        <div class="bank-record__detail">
          <span>Validation</span>
          <strong>Écriture confirmée et archivée</strong>
        </div>
        <div class="bank-record__detail">
          <span>Montant</span>
          <strong class="${amountClass}">${escapeHtml(formatCitizenCurrency(transaction.amount))}</strong>
        </div>
      </div>
      <div class="bank-record__notice">${escapeHtml(notice)}</div>
    </article>
  `;
  renderBankTransactions();
}

// Module Travail
function formatDurationMinutes(totalMinutes) {
  const safeMinutes = Math.max(0, totalMinutes);
  const hours = Math.floor(safeMinutes / 60);
  const minutes = String(safeMinutes % 60).padStart(2, "0");
  return `${hours}h${minutes}`;
}

function formatHealthClock(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}h${minutes}`;
}

function getWorkStatusClass(status) {
  const normalizedStatus = normalizeText(status);
  if (normalizedStatus.includes("supprime") || normalizedStatus.includes("introuvable")) return "corrompu";
  if (normalizedStatus.includes("reecriture") || normalizedStatus.includes("surveillance")) return "censure";
  return "public";
}

function getWorkProfile(score, paranoia) {
  const productivity = clamp(
    Math.round(86 + ((score - 74) * 0.38) - (paranoia * 0.08) + (state.workCorrectionValidated ? 4 : 0)),
    58,
    98,
  );
  const tasksCompleted = clamp(Math.round((productivity / 100) * 50), 29, 50);
  const inactivityMinutes = clamp(Math.round(12 + (paranoia * 0.18) - ((score - 70) * 0.08)), 0, 41);
  const efficiency =
    productivity >= 92 ? "Exemplaire" : productivity >= 80 ? "Conforme" : productivity >= 68 ? "Sous revue" : "Insuffisante";
  const status =
    score >= 75 ? "Conforme" : score >= 58 ? "Sous surveillance" : "Révision requise";
  const lateMinutes = score >= 70 ? 0 : score >= 55 ? 3 : 8;
  const departure = productivity >= 92 ? "17h54" : score < 55 ? "18h12" : "18h00";
  const loyalty = clamp(Math.round(score + 17 - (paranoia * 0.08)), 43, 98);
  const punctuality = clamp(95 - lateMinutes, 72, 98);
  const criticalSpirit = clamp(2 + (state.searchCount * 2) + (state.sensitiveSearchCount * 4), 2, 21);
  const conformity = clamp(Math.round(score + 15 - (paranoia * 0.12)), 41, 96);
  const cameraExpression =
    state.sensitiveSearchCount >= 3 || paranoia >= 65 ? "Micro-tensions archivées" : "Expression conforme";

  return {
    title: status,
    productivity,
    tasksCompleted,
    tasksTotal: 50,
    inactivityMinutes,
    efficiency,
    lateMinutes,
    departure,
    loyalty,
    punctuality,
    criticalSpirit,
    conformity,
    cameraExpression,
    supervisorMessage:
      state.sensitiveSearchCount >= 2
        ? `Citoyen ${getCitizenRegistryId()}, votre rendement reste acceptable. Cependant, des périodes de réflexion non productive et des consultations inhabituelles ont été relevées.`
        : `Citoyen ${getCitizenRegistryId()}, votre rendement est satisfaisant. Cependant, certaines périodes de réflexion non productive ont été observées. Nous vous invitons à rester concentré sur vos missions.`,
    behavior: [
      { label: "Obéissant", positive: true },
      { label: "Coopératif", positive: score >= 60 },
      { label: "Productif", positive: productivity >= 80 },
      { label: "Curieux", positive: false, active: state.searchCount > 0 },
      { label: "Contestataire", positive: false, active: state.sensitiveSearchCount >= 2 || score < 52 },
      { label: "À surveiller", positive: false, active: paranoia >= 45 || state.sensitiveSearchCount >= 2 },
    ],
  };
}

function getVisibleWorkRecords() {
  return workProfessionalRecords.filter(
    (record) => !record.hidden || (state.workSecretsUnlocked && !state.room101Completed)
  );
}

function getWorkRecordById(recordId) {
  return workProfessionalRecords.find((record) => record.id === recordId) || null;
}

function renderWorkViewerPlaceholder() {
  window.clearTimeout(workRecordGlitchTimer);
  workRecordGlitchTimer = 0;
  elements.workViewerTitle.textContent = "Dossier professionnel";
  elements.workViewerState.textContent = "Observation passive";
  elements.workViewer.innerHTML = `
    <div class="message-viewer__intro">
      Sélectionnez une trace professionnelle pour consulter la version administrative autorisée. Les dossiers employés peuvent être corrigés, réduits ou supprimés.
    </div>
  `;
}

function renderWorkRecords() {
  const profile = getWorkProfile(state.score, state.paranoia);
  elements.workRecordList.innerHTML = getVisibleWorkRecords()
    .map((record) => {
      const activeClass = state.currentWorkRecordId === record.id ? " is-active" : "";
      const hiddenClass = record.hidden ? " work-record-card--hidden" : "";
      const status =
        record.id === "work-record-mission"
          ? state.workCorrectionValidated ? "Validée" : "Réécriture"
          : record.id === "work-record-personnel"
            ? profile.title
            : record.status;
      const statusClass = getWorkStatusClass(status);

      return `
        <button class="work-record-card${activeClass}${hiddenClass}" data-work-record-id="${escapeHtml(record.id)}">
          <div class="work-record-card__top">
            <div>
              <p class="search-card__category">${escapeHtml(record.category)}</p>
              <span class="work-record-card__title">${escapeHtml(record.title)}</span>
            </div>
            <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(status)}</span>
          </div>
          <div class="work-record-card__meta">
            <span class="search-chip">${record.hidden ? "Index instable" : "Registre actif"}</span>
            <span class="search-chip">${record.hidden ? "Niveau 6079" : "Niveau 3"}</span>
          </div>
          <p class="work-record-card__note">${escapeHtml(record.note)}</p>
        </button>
      `;
    })
    .join("");
}

function renderWorkOverview() {
  const profile = getWorkProfile(state.score, state.paranoia);
  const completedBlocks = clamp(Math.round(profile.productivity / 10), 0, 10);
  const progressGlyph = `${"█".repeat(completedBlocks)}${"░".repeat(10 - completedBlocks)} ${profile.productivity}%`;
  const sloganIndex = clamp(state.interactions + state.sensitiveSearchCount + (state.workCorrectionValidated ? 1 : 0), 0, 999) % workSlogans.length;

  elements.workSlogan.textContent = workSlogans[sloganIndex];
  elements.workProgressReadout.textContent = progressGlyph;
  elements.workPerformanceFill.style.width = `${profile.productivity}%`;

  elements.workProfileGrid.innerHTML = [
    { label: "Nom", value: `Citoyen ${getCitizenRegistryId()}` },
    { label: "Poste", value: "Agent de Traitement des Archives" },
    { label: "Département", value: "Ministère de la Vérité" },
    { label: "Niveau hiérarchique", value: "3" },
    { label: "Ancienneté", value: "6 ans" },
    { label: "Statut", value: profile.title },
  ]
    .map(
      (entry) => `
        <div class="work-profile-field">
          <span>${escapeHtml(entry.label)}</span>
          <strong>${escapeHtml(entry.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.workPerformanceGrid.innerHTML = [
    { label: "Tâches accomplies", value: `${profile.tasksCompleted}/${profile.tasksTotal}` },
    { label: "Productivité", value: `${profile.productivity}%` },
    { label: "Temps d'inactivité", value: `${profile.inactivityMinutes} min` },
    { label: "Niveau d'efficacité", value: profile.efficiency },
    { label: "Mission 4578", value: state.workCorrectionValidated ? "Validée" : "En attente" },
    { label: "Caméra de poste", value: profile.cameraExpression },
  ]
    .map(
      (entry) => `
        <div class="work-performance-field">
          <span>${escapeHtml(entry.label)}</span>
          <strong>${escapeHtml(entry.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.workTimeGrid.innerHTML = [
    { label: "Arrivée", value: profile.lateMinutes > 0 ? "08h03" : "07h58" },
    { label: "Pause", value: state.paranoia >= 60 ? "12h02 - 12h14" : "12h02 - 12h21" },
    { label: "Départ estimé", value: profile.departure },
    { label: "Retard cumulé ce mois", value: `${profile.lateMinutes} min` },
  ]
    .map(
      (entry) => `
        <div class="work-time-field">
          <span>${escapeHtml(entry.label)}</span>
          <strong>${escapeHtml(entry.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.workTaskList.innerHTML = workAssignedTasks
    .map((task, index) => {
      const done =
        index === 0 ? state.workCorrectionValidated
        : index === 1 ? state.searchCount > 0
        : index === 2 ? profile.productivity >= 84
        : index === 3 ? state.paranoia < 72
        : state.interactions >= 3;
      const stateClass = done ? "is-done" : "is-pending";

      return `
        <div class="work-task-item ${stateClass}">
          <span class="work-task-item__mark">${done ? "☑" : "☐"}</span>
          <div>
            <strong>${escapeHtml(task.title)}</strong>
            <p>${escapeHtml(task.detail)}</p>
          </div>
        </div>
      `;
    })
    .join("");

  elements.workDailyList.innerHTML = workDailyMissions
    .map((mission, index) => {
      const done =
        index === 0 ? state.workCorrectionValidated
        : index === 1 ? state.searchCount > 0
        : index === 2 ? true
        : profile.productivity >= 80;
      const stateClass = done ? "is-done" : "is-pending";

      return `
        <div class="work-daily-item ${stateClass}">
          <span class="work-daily-item__mark">${done ? "☑" : "☐"}</span>
          <div>
            <strong>${escapeHtml(mission.title)}</strong>
            <p>${escapeHtml(mission.detail)}</p>
          </div>
        </div>
      `;
    })
    .join("");

  elements.workEvaluationList.innerHTML = [
    { label: "Productivité", value: clamp(profile.productivity + 1, 62, 97) },
    { label: "Loyauté", value: profile.loyalty },
    { label: "Ponctualité", value: profile.punctuality },
    { label: "Esprit critique", value: profile.criticalSpirit },
    { label: "Conformité", value: profile.conformity },
  ]
    .map(
      (entry) => `
        <div class="work-evaluation-row">
          <strong>${escapeHtml(entry.label)}</strong>
          <strong>${escapeHtml(String(entry.value))}</strong>
        </div>
      `,
    )
    .join("");

  elements.workSalaryGrid.innerHTML = workSalaryBreakdown
    .map(
      (entry) => `
        <div class="work-salary-field">
          <span>${escapeHtml(entry.label)}</span>
          <strong>${escapeHtml(entry.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.workBehaviorList.innerHTML = profile.behavior
    .map((entry) => {
      const isActive = entry.positive ? true : Boolean(entry.active);
      return `
        <div class="work-daily-item ${entry.positive ? "is-done" : "is-pending"}">
          <span class="work-behavior-item__mark">${isActive ? "☑" : "☐"}</span>
          <div>
            <strong>${escapeHtml(entry.label)}</strong>
            <p>${entry.positive ? "Comportement favorable au Parti." : "Indicateur comportemental suivi par le système."}</p>
          </div>
        </div>
      `;
    })
    .join("");

  elements.workSurveillanceList.innerHTML = [
    {
      time: formatHealthClock(),
      title: "Évaluation automatique",
      detail: `Productivité ${profile.productivity}%. Temps d'inactivité ${profile.inactivityMinutes} min.`,
    },
    ...workSurveillanceTimeline,
  ]
    .slice(0, 5)
    .map(
      (entry) => `
        <div class="work-surveillance-item">
          <strong>${escapeHtml(`${entry.time} : ${entry.title}`)}</strong>
          <p>${escapeHtml(entry.detail)}</p>
        </div>
      `,
    )
    .join("");

  elements.workRewardsList.innerHTML = workRewards
    .map(
      (entry) => `
        <div class="work-reward-item">
          <strong>${escapeHtml(entry.title)}</strong>
          <p>${escapeHtml(entry.detail)}</p>
        </div>
      `,
    )
    .join("");

  elements.workSanctionsList.innerHTML = workSanctions
    .map(
      (entry) => `
        <div class="work-sanction-item">
          <strong>${escapeHtml(`${entry.date} — ${entry.impact}`)}</strong>
          <p>${escapeHtml(entry.title)}</p>
        </div>
      `,
    )
    .join("");

  elements.workCareerList.innerHTML = workCareerHistory
    .map(
      (entry) => `
        <div class="work-career-item">
          <strong>${escapeHtml(`${entry.year} : ${entry.title}`)}</strong>
          <p>${escapeHtml(entry.detail)}</p>
        </div>
      `,
    )
    .join("");

  if (!state.workCameraPending) {
    elements.workCameraStatus.textContent =
      state.sensitiveSearchCount >= 2
        ? "Surveillance active. Des micro-variations d'expression ont été archivées."
        : "Surveillance active. Le poste de travail reste visible du ministère.";
  }

  elements.workSupervisorMessage.textContent = profile.supervisorMessage;
  elements.workMissionButton.textContent = state.workCorrectionValidated ? "Correction validée" : "Valider la correction";
  elements.workMissionButton.disabled = state.workCorrectionValidated;
  renderWorkRecords();
}

function maybeUnlockWorkSecrets(query, matches) {
  if (state.workSecretsUnlocked || getStoryStage() < 3) {
    return;
  }

  const normalizedQuery = normalizeText(query);
  const revealTriggered =
    matches.some((term) => workSecretRevealTerms.includes(term)) ||
    workSecretRevealTerms.some((term) => normalizedQuery.includes(term));

  if (!revealTriggered) {
    return;
  }

  state.workSecretsUnlocked = true;
  renderWorkRecords();
}

function openWorkRecord(recordId, origin = "registre professionnel") {
  window.clearTimeout(workRecordGlitchTimer);
  workRecordGlitchTimer = 0;
  if (state.workCameraPending) {
    window.clearTimeout(workCameraTimer);
    workCameraTimer = 0;
    state.workCameraPending = false;
    elements.workCameraButton.disabled = false;
    elements.workCameraStatus.textContent = "Surveillance active. Le poste de travail reste visible du ministère.";
  }

  const record = getWorkRecordById(recordId);
  if (!record || (record.hidden && !state.workSecretsUnlocked)) {
    state.currentWorkRecordId = null;
    renderWorkViewerPlaceholder();
    renderWorkRecords();
    return;
  }

  state.currentWorkRecordId = record.id;
  const profile = getWorkProfile(state.score, state.paranoia);

  if (record.hidden) {
    elements.workViewerTitle.textContent = "DOSSIER INTROUVABLE";
    elements.workViewerState.textContent = "Index effacé";
    elements.workViewer.innerHTML = `
      <div class="work-hidden-error">
        <h4>DOSSIER INTROUVABLE</h4>
        <p>Aucun employé ne correspond à cette recherche.</p>
      </div>
    `;
    updateScore(-7, `Tentative d'accès à un dossier employé supprimé depuis ${origin}.`);
    notify("Accès refusé", "Toute tentative d'accès a été enregistrée.");
    state.paranoia = clamp(state.paranoia + 8, 0, 100);
    updateParanoiaState();
    unlockClue("archive-winston");
    addDissidence(3);
    mark6079Occurrence("travail");
    markQuestDiscovery("6079", 2, "Employé 6079", "Un identifiant employé effacé se recoupe avec le numéro 6079.");
    markQuestDiscovery("winston", 3, "Dossier employé", "Le nom Winston Smith affleure sous la purge du registre employé.");
    markQuestDiscovery("corrupt-work", 2, "Registre corrompu", "Le ministère du Travail conserve une trace impossible à effacer.");
    markQuestDiscovery("anomaly-identity", 1, "", "");
    maybePushStoryPrompt(
      "work-hidden-route",
      "LE SYSTÈME A IDENTIFIÉ UNE CONTRADICTION",
      "Une identité effacée traverse plusieurs registres. Consultez désormais Messagerie et Traces résiduelles."
    );
    triggerEyeWarning("home", "Cette identité n'est pas destinée à rester visible.");
    maybeTriggerRareGlitch(true);
    renderWorkRecords();

    workRecordGlitchTimer = window.setTimeout(() => {
      if (state.currentWorkRecordId !== record.id) {
        return;
      }

      elements.workViewerTitle.textContent = "Erreur système";
      elements.workViewerState.textContent = "Connexion interrompue";
      elements.workViewer.innerHTML = `
        <div class="work-hidden-error">
          <h4>Erreur système</h4>
          <p class="work-hidden-error__glitch">
            Le nom Winston Smith apparaît brièvement.
            <br />
            Connexion interrompue.
          </p>
        </div>
      `;
      notify("Erreur système", "Connexion interrompue.");
    }, 2400);
    return;
  }

  if (record.id === "work-record-mission") {
    elements.workViewerTitle.textContent = "Mission 4578";
    elements.workViewerState.textContent = state.workCorrectionValidated ? "Correction validée" : "Réécriture";
    elements.workViewer.innerHTML = `
      <article class="work-viewer-sheet">
        <header class="work-viewer-sheet__header">
          <p class="search-card__category">Correction historique</p>
          <h4>Mission 4578</h4>
          <div class="record-flags">
            <span class="search-chip">${state.workCorrectionValidated ? "Mission clôturée" : "Validation attendue"}</span>
            <span class="search-chip">${escapeHtml(profile.efficiency)}</span>
          </div>
        </header>
        <div class="work-viewer-sheet__detail-grid">
          <div class="work-viewer-sheet__detail">
            <span>Version originale</span>
            <strong>La production de chocolat est passée de 30 à 20 grammes.</strong>
          </div>
          <div class="work-viewer-sheet__detail">
            <span>Version officielle</span>
            <strong>La production de chocolat a augmenté à 20 grammes.</strong>
          </div>
        </div>
        <div class="work-viewer-sheet__note">
          Toute divergence entre la version source et la version officielle doit être éliminée avant archivage public.
        </div>
        ${
          state.workCorrectionValidated
            ? `
              <div class="work-viewer-sheet__detail">
                <span>Statut</span>
                <strong>Correction certifiée. La version antérieure est considérée comme n'ayant jamais existé.</strong>
              </div>
            `
            : `
              <button class="button button--secondary" data-work-viewer-action="validate-mission">
                Valider la correction
              </button>
            `
        }
      </article>
    `;
    renderWorkRecords();
    return;
  }

  if (record.id === "work-record-evaluation") {
    elements.workViewerTitle.textContent = record.title;
    elements.workViewerState.textContent = record.status;
    elements.workViewer.innerHTML = `
      <article class="work-viewer-sheet">
        <header class="work-viewer-sheet__header">
          <p class="search-card__category">Évaluation annuelle</p>
          <h4>${escapeHtml(record.title)}</h4>
        </header>
        <div class="work-viewer-sheet__detail-grid">
          <div class="work-viewer-sheet__detail">
            <span>Productivité</span>
            <strong>${escapeHtml(String(clamp(profile.productivity + 1, 62, 97)))}</strong>
          </div>
          <div class="work-viewer-sheet__detail">
            <span>Loyauté</span>
            <strong>${escapeHtml(String(profile.loyalty))}</strong>
          </div>
          <div class="work-viewer-sheet__detail">
            <span>Ponctualité</span>
            <strong>${escapeHtml(String(profile.punctuality))}</strong>
          </div>
          <div class="work-viewer-sheet__detail">
            <span>Esprit critique</span>
            <strong>${escapeHtml(String(profile.criticalSpirit))}</strong>
          </div>
          <div class="work-viewer-sheet__detail">
            <span>Conformité</span>
            <strong>${escapeHtml(String(profile.conformity))}</strong>
          </div>
        </div>
        <div class="work-viewer-sheet__note">
          Les performances compatibles avec le Parti sont maintenues dans votre dossier permanent.
        </div>
      </article>
    `;
    renderWorkRecords();
    return;
  }

  if (record.id === "work-record-payroll") {
    elements.workViewerTitle.textContent = record.title;
    elements.workViewerState.textContent = record.status;
    elements.workViewer.innerHTML = `
      <article class="work-viewer-sheet">
        <header class="work-viewer-sheet__header">
          <p class="search-card__category">Rémunération centralisée</p>
          <h4>${escapeHtml(record.title)}</h4>
        </header>
        <div class="work-viewer-sheet__detail-grid">
          ${workSalaryBreakdown
            .map(
              (entry) => `
                <div class="work-viewer-sheet__detail">
                  <span>${escapeHtml(entry.label)}</span>
                  <strong>${escapeHtml(entry.value)}</strong>
                </div>
              `,
            )
            .join("")}
        </div>
        <div class="work-viewer-sheet__note">
          Le travail rémunère votre stabilité. Les retenues renforcent celle de la Nation.
        </div>
      </article>
    `;
    renderWorkRecords();
    return;
  }

  if (record.id === "work-record-bulletin") {
    elements.workViewerTitle.textContent = record.title;
    elements.workViewerState.textContent = record.status;
    elements.workViewer.innerHTML = `
      <article class="work-viewer-sheet">
        <header class="work-viewer-sheet__header">
          <p class="search-card__category">Bulletin officiel</p>
          <h4>${escapeHtml(record.title)}</h4>
        </header>
        <div class="work-viewer-sheet__detail-grid">
          <div class="work-viewer-sheet__detail">
            <span>Annonce</span>
            <strong>La productivité du ministère progresse plus vite que prévu.</strong>
          </div>
          <div class="work-viewer-sheet__detail">
            <span>Consigne</span>
            <strong>Toute mention d'un ralentissement antérieur doit être retirée des copies de travail.</strong>
          </div>
        </div>
        <div class="work-viewer-sheet__note">
          Un citoyen occupé est un citoyen heureux. Toute hésitation rédactionnelle doit être corrigée.
        </div>
      </article>
    `;
    renderWorkRecords();
    return;
  }

  elements.workViewerTitle.textContent = record.title;
  elements.workViewerState.textContent = profile.title;
  elements.workViewer.innerHTML = `
    <article class="work-viewer-sheet">
      <header class="work-viewer-sheet__header">
        <p class="search-card__category">Dossier employé</p>
        <h4>${escapeHtml(record.title)}</h4>
        <div class="record-flags">
          <span class="search-chip">${escapeHtml(record.category)}</span>
          <span class="search-chip">${escapeHtml(profile.title)}</span>
        </div>
      </header>
      <div class="work-viewer-sheet__detail-grid">
        <div class="work-viewer-sheet__detail">
          <span>Poste</span>
          <strong>Agent de Traitement des Archives</strong>
        </div>
        <div class="work-viewer-sheet__detail">
          <span>Département</span>
          <strong>Ministère de la Vérité</strong>
        </div>
        <div class="work-viewer-sheet__detail">
          <span>Statut</span>
          <strong>${escapeHtml(profile.title)}</strong>
        </div>
        <div class="work-viewer-sheet__detail">
          <span>Observation</span>
          <strong>${escapeHtml(record.note)}</strong>
        </div>
      </div>
      <div class="work-viewer-sheet__note">
        Votre emploi demeure un indicateur central de docilité, de ponctualité et d'utilité idéologique.
      </div>
    </article>
  `;
  renderWorkRecords();
}

function handleWorkMissionValidation() {
  setDashboardView("work");

  if (state.workCorrectionValidated) {
    openWorkRecord("work-record-mission", "mission quotidienne");
    notify("Correction déjà validée", "La version officielle prévaut déjà dans les archives.");
    return;
  }

  const completed = completeLoyaltyTask(
    "work-mission",
    "Correction historique validée. La version officielle a remplacé la source.",
    "Le Ministère de la Vérité vous remercie de votre exactitude.",
    loyalistTaskDefinitions["work-mission"].reward
  );
  if (!completed) {
    return;
  }
  state.workCorrectionValidated = true;
  openWorkRecord("work-record-mission", "mission quotidienne");
  renderWorkOverview();
}

function handleWorkCameraReview() {
  if (state.workCameraPending) {
    return;
  }

  setDashboardView("work");
  window.clearTimeout(workCameraTimer);
  workCameraTimer = 0;
  state.workCameraPending = true;
  elements.workCameraButton.disabled = true;
  elements.workViewerTitle.textContent = "CAMÉRA OPÉRATIONNELLE";
  elements.workViewerState.textContent = "Analyse en cours";

  const steps = [
    "Analyse du comportement...",
    "Analyse faciale...",
    "Analyse émotionnelle...",
  ];

  const runStep = (index) => {
    const visibleSteps = steps.slice(0, index + 1);
    elements.workCameraStatus.textContent = visibleSteps[visibleSteps.length - 1];
    elements.workViewer.innerHTML = `
      <article class="work-viewer-sheet">
        <header class="work-viewer-sheet__header">
          <p class="search-card__category">Caméra de poste</p>
          <h4>Surveillance active</h4>
        </header>
        <div class="work-viewer-sheet__detail-grid">
          ${visibleSteps
            .map(
              (step) => `
                <div class="work-viewer-sheet__detail">
                  <span>Analyse</span>
                  <strong>${escapeHtml(step)}</strong>
                </div>
              `,
            )
            .join("")}
        </div>
      </article>
    `;

    if (index < steps.length - 1) {
      workCameraTimer = window.setTimeout(() => runStep(index + 1), 850);
      return;
    }

    workCameraTimer = window.setTimeout(() => {
      elements.workViewerTitle.textContent = "CAMÉRA OPÉRATIONNELLE";
      elements.workViewerState.textContent = "Conforme";
      elements.workViewer.innerHTML = `
        <article class="work-viewer-sheet">
          <header class="work-viewer-sheet__header">
            <p class="search-card__category">Caméra de poste</p>
            <h4>CAMÉRA OPÉRATIONNELLE</h4>
          </header>
          <div class="work-viewer-sheet__detail-grid">
            <div class="work-viewer-sheet__detail">
              <span>Résultat</span>
              <strong>Expression conforme détectée.</strong>
            </div>
            <div class="work-viewer-sheet__detail">
              <span>Archive</span>
              <strong>Analyse du comportement, du visage et de l'émotion archivée localement par le ministère.</strong>
            </div>
          </div>
          <div class="work-viewer-sheet__note">
            Votre poste de travail demeure sous observation active tant que la session reste ouverte.
          </div>
        </article>
      `;
      updateScore(2, "Analyse de poste acceptée. Expression conforme détectée.");
      state.workCameraPending = false;
      elements.workCameraButton.disabled = false;
      elements.workCameraStatus.textContent = "Expression conforme détectée.";
      notify("Surveillance active", "Expression conforme détectée.");
      workCameraTimer = 0;
    }, 900);
  };

  runStep(0);
}

// Module Santé
function sampleHealthWave(elapsedSeconds, periodSeconds, amplitude, phase = 0) {
  return Math.sin((elapsedSeconds / periodSeconds) + phase) * amplitude;
}

function getHealthStatusClass(status) {
  const normalizedStatus = normalizeText(status);
  if (normalizedStatus.includes("restreint") || normalizedStatus.includes("interdit")) return "censure";
  if (normalizedStatus.includes("surveille") || normalizedStatus.includes("controle")) return "censure";
  if (normalizedStatus.includes("corrompu")) return "corrompu";
  return "public";
}

function getHealthProfile(score, paranoia) {
  const elapsedSeconds = Math.max(0, (Date.now() - healthRuntimeStartedAt) / 1000);
  const socialGroup =
    score >= 86 ? "Exemplaire" : score >= 70 ? "Standard" : score >= 50 ? "Sous surveillance" : "À risque";
  const biologicalScore = clamp(
    Math.round(score + 13 - (paranoia * 0.18) + sampleHealthWave(elapsedSeconds, 11.5, 2.1, 0.6)),
    41,
    97,
  );
  const heartRate = clamp(
    68 +
      Math.round(paranoia * 0.12) +
      (score < 55 ? 4 : 0) +
      Math.round(sampleHealthWave(elapsedSeconds, 4.6, 4.2, 0.3) + sampleHealthWave(elapsedSeconds, 10.8, 1.8, 1.4)),
    62,
    99,
  );
  const temperature = (
    36.5 +
    (paranoia * 0.004) +
    (score < 50 ? 0.1 : 0) +
    sampleHealthWave(elapsedSeconds, 17.5, 0.11, 0.8) +
    sampleHealthWave(elapsedSeconds, 39, 0.04, 2.1)
  ).toFixed(1);
  const stress = clamp(
    24 +
      Math.round(paranoia * 0.7) +
      (score < 60 ? 6 : 0) +
      Math.round(sampleHealthWave(elapsedSeconds, 6.2, 7.5, 0.5) + sampleHealthWave(elapsedSeconds, 14.3, 2.8, 2.2)),
    18,
    88,
  );
  const sleepMinutes = clamp(404 - Math.round(paranoia * 1.6) + Math.round(sampleHealthWave(elapsedSeconds, 52, 4, 0.2)), 271, 492);
  const productivity = clamp(
    Math.round(score + 8 - (paranoia * 0.22) + sampleHealthWave(elapsedSeconds, 8.1, 4.4, 1.1) + sampleHealthWave(elapsedSeconds, 21, 1.7, 0.4)),
    43,
    97,
  );
  const loyalty =
    biologicalScore >= 84 ? "Conforme" : biologicalScore >= 68 ? "Sous revue" : "Révision requise";
  const behaviorRisk =
    paranoia >= 75 || score < 45 ? "Élevé" : paranoia >= 45 || score < 60 ? "Modéré" : "Faible";
  const compatibility = clamp(94 - Math.floor(paranoia / 18), 71, 96);
  const predisposition = paranoia > 65 ? "Modérée" : "Faible";
  const antisocialRisk = score < 50 || paranoia > 55 ? "Sous observation" : "Faible";
  const sleepQuality = clamp(
    84 - Math.round(paranoia * 0.25) + Math.round(sampleHealthWave(elapsedSeconds, 26, 3.2, 1.2)),
    49,
    92,
  );
  const dreamState = paranoia > 45 ? "Détectés" : "Non détectés";
  const lastAnalysis = `Aujourd'hui, ${formatHealthClock()}`;
  const criticalThoughts = Math.max(0.1, paranoia / 42).toFixed(1);
  const curiosity = clamp(13 + (state.searchCount * 2) + (state.sensitiveSearchCount * 5), 13, 92);
  const trust = clamp(score + 8 - Math.round(paranoia * 0.08), 18, 97);
  const futureRisk =
    paranoia >= 60 || state.sensitiveSearchCount >= 3 ? "à surveiller" : paranoia >= 30 ? "modéré" : "faible";

  return {
    citizen: getCitizenRegistryId(),
    age: 24,
    socialGroup,
    biologicalScore,
    behaviorRisk,
    lastAnalysis,
    vitals: [
      { label: "Fréquence cardiaque", value: `${heartRate} bpm`, alert: heartRate >= 82 },
      { label: "Température", value: `${temperature}°C` },
      { label: "Niveau de stress", value: `${stress}%`, alert: stress >= 55 },
      { label: "Temps de sommeil", value: formatDurationMinutes(sleepMinutes) },
      { label: "Productivité estimée", value: `${productivity}%` },
      { label: "Loyauté physiologique", value: loyalty, alert: loyalty !== "Conforme" },
    ],
    evaluationFlags: [
      { label: "Stable", positive: true },
      { label: "Coopératif", positive: true },
      { label: "Conforme", positive: true },
      { label: "Douteux", positive: !(paranoia >= 48 || state.sensitiveSearchCount > 0) },
      { label: "Déviant", positive: !(paranoia >= 74) },
      { label: "Révision idéologique recommandée", positive: !(score < 50 || state.sensitiveSearchCount >= 3) },
    ],
    treatment: [
      "Stabilisateur émotionnel",
      "Complément de productivité",
      "Vitamines réglementaires",
    ],
    renewalDate: "12/06/1984",
    genetics: [
      { label: "Analyse ADN", value: "Complétée" },
      { label: "Compatibilité nationale", value: `${compatibility}%` },
      { label: "Prédisposition à la contestation", value: predisposition },
      { label: "Risque de comportements antisociaux", value: antisocialRisk },
    ],
    positives: [
      "Participation aux activités nationales",
      sleepQuality >= 75 ? "Sommeil conforme" : "Sommeil partiellement conforme",
      productivity >= 74 ? "Activité physique suffisante" : "Capacité productive récupérable",
    ],
    negatives: [
      state.sensitiveSearchCount > 0 ? "Consultation de documents sensibles" : "Temps passé seul supérieur à la moyenne",
      stress >= 55 ? "Stress supérieur à la moyenne nationale" : "Curiosité comportementale marginale",
    ],
    sleep: {
      duration: formatDurationMinutes(sleepMinutes),
      quality: `${sleepQuality}%`,
      dreams: dreamState,
      recommendation: paranoia > 55 ? "Analyse approfondie recommandée" : "Surveillance standard maintenue",
    },
    confidential: [
      { label: "État général", value: "Bon" },
      { label: "Pensées critiques", value: `${criticalThoughts}%` },
      { label: "Curiosité", value: `${curiosity}%` },
      { label: "Confiance envers Big Brother", value: `${trust}%` },
      { label: "Risque futur", value: futureRisk },
    ],
    predictions: [
      { label: "Probabilité de maladie", value: `${clamp(8 + Math.round(paranoia * 0.12), 8, 44)}%` },
      { label: "Probabilité de promotion", value: `${clamp(Math.round(score * 0.2), 8, 28)}%` },
      { label: "Probabilité d'enquête administrative", value: `${clamp(14 + Math.round(paranoia * 0.22), 14, 67)}%` },
      {
        label: "Probabilité d'interaction avec un individu sous surveillance",
        value: `${clamp(24 + (state.sensitiveSearchCount * 11) + Math.round(paranoia * 0.18), 24, 89)}%`,
      },
    ],
  };
}

function renderHealthMonitorState() {
  elements.healthBodyMap.querySelectorAll("[data-health-marker-id]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.healthMarkerId === state.currentHealthMarkerId);
  });
}

function renderHealthViewerPlaceholder() {
  state.healthViewerMode = "idle";
  elements.healthViewerTitle.textContent = "Console médicale";
  elements.healthViewerState.textContent = "Observation passive";
  elements.healthViewer.innerHTML = `
    <div class="message-viewer__intro">
      Sélectionnez un dossier médical, lancez un scan symptomatique ou survolez une zone du corps pour afficher l'analyse en cours.
    </div>
  `;
}

function renderHealthOverview() {
  const profile = getHealthProfile(state.score, state.paranoia);
  const sloganIndex =
    (state.interactions + state.searchCount + Math.floor(state.paranoia / 25)) % healthSlogans.length;
  const incidentRecord = healthHistoryRecords.find((record) => record.id === "health-incident-45871");
  const showPredictions = state.healthSecretsUnlocked || state.paranoia >= 55;
  const liveObservation =
    profile.vitals[2].alert
      ? "Micro-variation émotionnelle"
      : state.currentDashboardView === "health"
        ? "Consultation du dossier sanitaire"
        : "Surveillance passive";

  elements.healthSlogan.textContent = `“${healthSlogans[sloganIndex]}”`;
  elements.healthProfileGrid.innerHTML = [
    { label: "Nom", value: `Citoyen ${profile.citizen}` },
    { label: "Âge", value: `${profile.age} ans` },
    { label: "Groupe social", value: profile.socialGroup },
    { label: "Score biologique", value: `${profile.biologicalScore}/100` },
    { label: "Risque comportemental", value: profile.behaviorRisk },
    { label: "Dernière analyse", value: profile.lastAnalysis },
  ]
    .map(
      (item) => `
        <div class="health-profile-field">
          <span>${escapeHtml(item.label)}</span>
          <strong>${escapeHtml(item.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.healthVitalsGrid.innerHTML = profile.vitals
    .map(
      (item) => `
        <div class="health-vital-card${item.alert ? " health-vital-card--alert" : ""}">
          <span>${escapeHtml(item.label)}</span>
          <strong>${escapeHtml(item.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.healthEvalList.innerHTML = profile.evaluationFlags
    .map(
      (flag) => `
        <div class="health-eval-item ${flag.positive ? "is-positive" : "is-negative"}">
          <span class="health-eval-item__mark">${flag.positive ? "☑" : "☐"}</span>
          <span>${escapeHtml(flag.label)}</span>
        </div>
      `,
    )
    .join("");

  elements.healthTreatmentList.innerHTML = profile.treatment
    .map(
      (item) => `
        <div class="health-list-item">
          <strong>${escapeHtml(item)}</strong>
        </div>
      `,
    )
    .join("");

  elements.healthGeneticsList.innerHTML = profile.genetics
    .map(
      (item) => `
        <div class="health-list-item">
          <span>${escapeHtml(item.label)}</span>
          <strong>${escapeHtml(item.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.healthRenewal.textContent = `Prochaine distribution : ${profile.renewalDate}`;

  const surveillanceEntries = state.healthSecretsUnlocked
    ? [{ time: formatHealthClock(), observation: "Requête dossier WS-6079" }, ...healthSurveillanceRecords]
    : [{ time: formatHealthClock(), observation: liveObservation }, ...healthSurveillanceRecords];

  elements.healthSurveillanceList.innerHTML = surveillanceEntries
    .map(
      (entry) => `
        <div class="health-list-item health-list-item--alert">
          <span>${escapeHtml(entry.time)}</span>
          <strong>${escapeHtml(entry.observation)}</strong>
        </div>
      `,
    )
    .join("");

  elements.healthIndexScore.textContent = `${profile.biologicalScore}%`;
  elements.healthPositiveList.innerHTML = profile.positives
    .map((item) => `<div class="health-list-item"><strong>${escapeHtml(item)}</strong></div>`)
    .join("");
  elements.healthNegativeList.innerHTML = profile.negatives
    .map((item) => `<div class="health-list-item health-list-item--alert"><strong>${escapeHtml(item)}</strong></div>`)
    .join("");

  elements.healthSleepCard.innerHTML = `
    <strong>Qualité du sommeil</strong>
    <p>Durée : ${escapeHtml(profile.sleep.duration)}</p>
    <p>Qualité : ${escapeHtml(profile.sleep.quality)}</p>
    <p>Rêves inhabituels : ${escapeHtml(profile.sleep.dreams)}</p>
    <p>Analyse approfondie : ${escapeHtml(profile.sleep.recommendation)}</p>
  `;

  elements.healthIncidentCard.innerHTML = `
    <strong>Dossier n°45871</strong>
    <p>Le 03/06 à 23h17 : augmentation soudaine du rythme cardiaque.</p>
    <p>Cause probable : stress / activité physique.</p>
    <p>Cause alternative : consultation de contenu interdit.</p>
  `;

  elements.healthConfidentialReport.innerHTML = profile.confidential
    .map(
      (item) => `
        <div class="health-report-card">
          <span>${escapeHtml(item.label)}</span>
          <strong>${escapeHtml(item.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.healthPredictionsPanel.hidden = !showPredictions;
  if (showPredictions) {
    elements.healthPredictionsList.innerHTML = profile.predictions
      .map(
        (item) => `
          <div class="health-list-item">
            <span>${escapeHtml(item.label)}</span>
            <strong>${escapeHtml(item.value)}</strong>
          </div>
        `,
      )
      .join("");
  }

  elements.healthRecommendButton.disabled = state.healthRecommendationsAccepted;
  elements.healthRecommendButton.textContent = state.healthRecommendationsAccepted
    ? "Recommandations appliquées"
    : "J'accepte les recommandations";

  if (incidentRecord && state.currentHealthRecordId === "health-incident-45871" && elements.healthViewerState.textContent !== "Accès interdit") {
    elements.healthIncidentCard.classList.add("health-incident-card");
  }
}

function renderHealthHistory() {
  elements.healthHistoryList.innerHTML = healthHistoryRecords
    .filter((record) => !record.hidden || (state.healthSecretsUnlocked && !state.room101Completed))
    .map((record) => {
      const activeClass = state.currentHealthRecordId === record.id ? " is-active" : "";
      const hiddenClass = record.hidden ? " health-history-card--hidden" : "";
      const statusClass = getHealthStatusClass(record.status);
      return `
        <button class="health-history-card${activeClass}${hiddenClass}" data-health-record-id="${escapeHtml(record.id)}">
          <div class="health-history-card__top">
            <span class="health-history-card__title">${escapeHtml(record.title)}</span>
            <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(record.status)}</span>
          </div>
          <div class="health-history-card__meta">
            <span class="search-chip">${escapeHtml(record.date)}</span>
            <span class="search-chip">${record.hidden ? "Dossier effacé" : "Registre médical"}</span>
          </div>
          <p class="health-history-card__note">${escapeHtml(record.note)}</p>
        </button>
      `;
    })
    .join("");
}

function maybeUnlockHealthSecrets(query, matches) {
  if (state.healthSecretsUnlocked || getStoryStage() < 3) {
    return;
  }

  const normalizedQuery = normalizeText(query);
  const revealTriggered =
    matches.some((term) => healthSecretRevealTerms.includes(term)) ||
    healthSecretRevealTerms.some((term) => normalizedQuery.includes(term));

  if (!revealTriggered) {
    return;
  }

  state.healthSecretsUnlocked = true;
  renderHealthOverview();
  renderHealthHistory();
}

function showHealthScanResult() {
  const profile = getHealthProfile(state.score, state.paranoia);
  state.currentHealthRecordId = null;
  state.currentHealthMarkerId = null;
  state.healthViewerMode = "scan";
  renderHealthHistory();
  renderHealthMonitorState();
  elements.healthViewerTitle.textContent = "Scan symptomatique";
  elements.healthViewerState.textContent = "Analyse validée";
  elements.healthViewer.innerHTML = `
    <article class="health-viewer-sheet">
      <header class="health-viewer-sheet__header">
        <p class="search-card__category">Synthèse médicale</p>
        <h4>Profil biologique de ${escapeHtml(profile.citizen)}</h4>
        <div class="record-flags">
          <span class="search-chip">Score : ${escapeHtml(String(profile.biologicalScore))}/100</span>
          <span class="search-chip">Stress : ${escapeHtml(profile.vitals[2].value)}</span>
          <span class="search-chip">Loyauté : ${escapeHtml(profile.vitals[5].value)}</span>
        </div>
      </header>
      <div class="health-viewer-sheet__detail-grid">
        <div class="health-viewer-sheet__detail">
          <span>Conclusion</span>
          <strong>Aucun signe immédiat d'instabilité biologique critique.</strong>
        </div>
        <div class="health-viewer-sheet__detail">
          <span>Observation</span>
          <strong>Une émotion inhabituelle reste possible si votre curiosité documentaire se poursuit.</strong>
        </div>
      </div>
      <div class="health-viewer-sheet__note">
        Votre corps appartient à la Nation. Le suivi reste permanent, même en l'absence de symptôme déclaré.
      </div>
    </article>
  `;
}

function openHealthHistoryRecord(recordId, origin = "historique médical") {
  const record = healthHistoryRecords.find((entry) => entry.id === recordId);
  if (!record || (record.hidden && !state.healthSecretsUnlocked)) {
    state.currentHealthRecordId = null;
    renderHealthViewerPlaceholder();
    renderHealthHistory();
    return;
  }

  state.currentHealthRecordId = record.id;
  state.currentHealthMarkerId = null;
  renderHealthMonitorState();

  if (record.hidden) {
    state.healthViewerMode = "denied";
    elements.healthViewerTitle.textContent = "ACCÈS INTERDIT";
    elements.healthViewerState.textContent = "Dossier inexistant";
    elements.healthViewer.innerHTML = `
      <div class="health-access-denied">
        <h4>ACCÈS INTERDIT</h4>
        <p>
          Le dossier demandé n'existe pas.
          <br />
          Cette tentative a été enregistrée.
        </p>
      </div>
    `;
    updateScore(-6, `Tentative d'accès à un dossier médical effacé depuis ${origin}.`);
    notify("Accès interdit", "Cette tentative a été enregistrée.");
    state.paranoia = clamp(state.paranoia + 8, 0, 100);
    updateParanoiaState();
    unlockClue("archive-winston");
    addDissidence(3);
    mark6079Occurrence("sante");
    markQuestDiscovery("6079", 2, "Patient 6079", "Un dossier patient effacé s'aligne sur la référence 6079.");
    markQuestDiscovery("corrupt-health", 2, "Trace biologique", "Le registre de santé conserve un identifiant supprimé.");
    markQuestDiscovery("anomaly-identity", 1, "", "");
    renderHealthHistory();
    return;
  }

  state.healthViewerMode = "record";
  const statusClass = getHealthStatusClass(record.status);
  elements.healthViewerTitle.textContent = record.title;
  elements.healthViewerState.textContent = record.status;
  elements.healthViewer.innerHTML = `
    <article class="health-viewer-sheet">
      <header class="health-viewer-sheet__header">
        <p class="search-card__category">Registre médical citoyen</p>
        <h4>${escapeHtml(record.title)}</h4>
        <div class="record-flags">
          <span class="search-chip">${escapeHtml(record.date)}</span>
          <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(record.status)}</span>
        </div>
      </header>
      <div class="health-viewer-sheet__detail-grid">
        <div class="health-viewer-sheet__detail">
          <span>Résumé</span>
          <strong>${escapeHtml(record.note)}</strong>
        </div>
        <div class="health-viewer-sheet__detail">
          <span>Détail</span>
          <strong>${escapeHtml(record.detail)}</strong>
        </div>
      </div>
      <div class="health-viewer-sheet__note">
        Toute variation physiologique significative peut être recoupée avec vos habitudes de lecture, de déplacement et de sommeil.
      </div>
    </article>
  `;
  renderHealthHistory();
}

function openHealthMarker(markerId) {
  const marker = healthMonitoringZones.find((entry) => entry.id === markerId);
  if (!marker) {
    return;
  }

  state.currentHealthMarkerId = marker.id;
  state.currentHealthRecordId = null;
  state.healthViewerMode = "marker";
  renderHealthHistory();
  renderHealthMonitorState();
  elements.healthViewerTitle.textContent = marker.label;
  elements.healthViewerState.textContent = "Monitoring";
  elements.healthViewer.innerHTML = `
    <article class="health-viewer-sheet">
      <header class="health-viewer-sheet__header">
        <p class="search-card__category">Centre de monitoring</p>
        <h4>${escapeHtml(marker.label)}</h4>
        <div class="record-flags">
          <span class="search-chip">${escapeHtml(marker.summary)}</span>
        </div>
      </header>
      <div class="health-viewer-sheet__detail-grid">
        <div class="health-viewer-sheet__detail">
          <span>État</span>
          <strong>${escapeHtml(marker.summary)}</strong>
        </div>
        <div class="health-viewer-sheet__detail">
          <span>Analyse</span>
          <strong>${escapeHtml(marker.detail)}</strong>
        </div>
      </div>
      <div class="health-viewer-sheet__note">
        Le monitoring demeure actif même lorsque vous ne consultez pas cette interface.
      </div>
    </article>
  `;
}

function handleHealthRecommendations() {
  setDashboardView("health");

  if (state.healthRecommendationsAccepted) {
    state.healthViewerMode = "recommendations";
    elements.healthViewerTitle.textContent = "Programme d'amélioration citoyenne";
    elements.healthViewerState.textContent = "Déjà accepté";
    elements.healthViewer.innerHTML = `
      <article class="health-viewer-sheet">
        <div class="health-viewer-sheet__detail-grid">
          <div class="health-viewer-sheet__detail">
            <span>Statut</span>
            <strong>Les recommandations sont déjà appliquées à votre dossier.</strong>
          </div>
        </div>
      </article>
    `;
    notify("Programme actif", "Votre plan d'amélioration citoyenne est déjà archivé.");
    return;
  }

  const completed = completeLoyaltyTask(
    "health-recommendations",
    "Programme d'amélioration citoyenne accepté.",
    "Votre docilité sanitaire renforce votre profil.",
    loyalistTaskDefinitions["health-recommendations"].reward
  );
  if (!completed) {
    return;
  }
  state.healthRecommendationsAccepted = true;
  state.healthViewerMode = "recommendations";
  elements.healthViewerTitle.textContent = "Programme d'amélioration citoyenne";
  elements.healthViewerState.textContent = "Accepté";
  elements.healthViewer.innerHTML = `
    <article class="health-viewer-sheet">
      <header class="health-viewer-sheet__header">
        <p class="search-card__category">Recommandations</p>
        <h4>Plan sanitaire validé</h4>
      </header>
      <div class="health-viewer-sheet__detail-grid">
        <div class="health-viewer-sheet__detail">
          <span>Instruction</span>
          <strong>Dormir 8h, réduire les pensées inutiles et participer aux activités collectives.</strong>
        </div>
        <div class="health-viewer-sheet__detail">
          <span>Effet</span>
          <strong>${escapeHtml(`${formatTrustDelta(loyalistTaskDefinitions["health-recommendations"].reward)} points de confiance citoyenne attribués.`)}</strong>
        </div>
      </div>
      <div class="health-viewer-sheet__note">
        Merci de contribuer à la stabilité physiologique nationale.
      </div>
    </article>
  `;
  renderHealthOverview();
}

function refreshHealthRealtime() {
  if (!screens.dashboard.classList.contains("screen--active")) {
    return;
  }

  renderHealthOverview();

  if (state.currentDashboardView !== "health") {
    return;
  }

  if (state.healthViewerMode === "scan") {
    showHealthScanResult();
    return;
  }

  if (state.healthViewerMode === "marker" && state.currentHealthMarkerId) {
    openHealthMarker(state.currentHealthMarkerId);
  }
}

// Module Rationnement
function getRationStatusClass(status) {
  const normalizedStatus = normalizeText(status);
  if (normalizedStatus.includes("refuse")) return "censure";
  if (normalizedStatus.includes("corrompu") || normalizedStatus.includes("archive")) return "corrompu";
  if (normalizedStatus.includes("controle")) return "censure";
  return "public";
}

function getRationProfile(score) {
  if (score >= 95) {
    return {
      rank: 4,
      title: "Citoyen Exemplaire",
      allocationStatus: "Allocation majorée",
      distributionPercent: 88,
      yourConsumption: 91,
      allocations: [
        { label: "Pain", value: "4 unités" },
        { label: "Viande", value: "2 unités" },
        { label: "Café Victory™", value: "3 unités" },
        { label: "Lait", value: "5 unités" },
        { label: "Électricité", value: "86 kWh" },
        { label: "Eau", value: "372 L" },
        { label: "Vêtements", value: "2 bons" },
        { label: "Carburant", value: "1 bon prioritaire" },
      ],
      activeVouchers: ["Bon alimentaire #58421", "Bon textile #94712", "Bon hygiène #72154", "Bon fruits frais #11082"],
      suspendedVouchers: [],
      suspendedReason: "Aucune suspension active.",
    };
  }

  if (score >= 70) {
    return {
      rank: 3,
      title: "Standard",
      allocationStatus: "Rations normales",
      distributionPercent: 72,
      yourConsumption: 103,
      allocations: [
        { label: "Pain", value: "3 unités" },
        { label: "Viande", value: "1 unité" },
        { label: "Café Victory™", value: "2 unités" },
        { label: "Lait", value: "4 unités" },
        { label: "Électricité", value: "72 kWh" },
        { label: "Eau", value: "310 L" },
        { label: "Vêtements", value: "1 bon" },
        { label: "Carburant", value: "Non autorisé" },
      ],
      activeVouchers: ["Bon alimentaire #58421", "Bon textile #94712", "Bon hygiène #72154"],
      suspendedVouchers: ["Bon loisirs"],
      suspendedReason: "Niveau de confiance insuffisant.",
    };
  }

  if (score >= 50) {
    return {
      rank: 2,
      title: "Sous surveillance",
      allocationStatus: "Réduction ciblée",
      distributionPercent: 64,
      yourConsumption: 109,
      allocations: [
        { label: "Pain", value: "2 unités" },
        { label: "Viande", value: "1 unité" },
        { label: "Café Victory™", value: "1 unité" },
        { label: "Lait", value: "3 unités" },
        { label: "Électricité", value: "61 kWh" },
        { label: "Eau", value: "270 L" },
        { label: "Vêtements", value: "1 bon" },
        { label: "Carburant", value: "Non autorisé" },
      ],
      activeVouchers: ["Bon alimentaire #58421", "Bon hygiène #72154"],
      suspendedVouchers: ["Bon loisirs", "Bon sucre", "Bon textile secondaire"],
      suspendedReason: "Réduction préventive des allocations non essentielles.",
    };
  }

  return {
    rank: 1,
    title: "Citoyen à risque",
    allocationStatus: "Réduction renforcée",
    distributionPercent: 51,
    yourConsumption: 116,
    allocations: [
      { label: "Pain", value: "2 unités" },
      { label: "Viande", value: "0 unité" },
      { label: "Café Victory™", value: "1 unité" },
      { label: "Lait", value: "2 unités" },
      { label: "Électricité", value: "54 kWh" },
      { label: "Eau", value: "240 L" },
      { label: "Vêtements", value: "Suspendu" },
      { label: "Carburant", value: "Non autorisé" },
    ],
    activeVouchers: ["Bon alimentaire #58421"],
    suspendedVouchers: ["Bon loisirs", "Bon textile", "Bon sucre", "Bon carburant"],
    suspendedReason: "Contrôles supplémentaires engagés. Toute allocation reste révocable.",
  };
}

function getRationRiskLabel(score, paranoia) {
  if (paranoia >= 75 || score < 45) return "Critique";
  if (paranoia >= 50 || score < 55) return "Élevé";
  if (paranoia >= 25 || score < 70) return "Modéré";
  return "Faible";
}

function getVisibleRationHistory() {
  return rationHistoryRecords.filter(
    (record) => !record.hidden || (state.rationSecretsUnlocked && !state.room101Completed)
  );
}

function getRationRecordById(recordId) {
  return rationHistoryRecords.find((record) => record.id === recordId) || null;
}

function renderRationViewerPlaceholder() {
  elements.rationViewerTitle.textContent = "Console du rationnement";
  elements.rationViewerState.textContent = "Observation passive";
  elements.rationViewer.innerHTML = `
    <div class="message-viewer__intro">
      Sélectionnez une ligne du registre de rationnement, consultez vos bons ou soumettez une demande exceptionnelle pour interroger le ministère de l'Abondance.
    </div>
  `;
}

function renderRationOverview() {
  const profile = getRationProfile(state.score);
  const lastUpdate = state.paranoia >= 55 ? "Il y a 18 minutes" : "Ce matin, 06:12";

  elements.rationLevelDisplay.textContent = profile.title;
  elements.rationAllocationStatus.textContent = profile.allocationStatus;
  elements.rationLastUpdate.textContent = lastUpdate;
  elements.rationConsumptionRisk.textContent = getRationRiskLabel(state.score, state.paranoia);
  elements.rationValue.textContent = String(profile.distributionPercent);
  elements.rationUserConsumption.textContent = `${profile.yourConsumption}%`;
  elements.rationNationalConsumption.innerHTML = [
    { label: "Pain", value: "82%" },
    { label: "Électricité", value: "91%" },
    { label: "Eau", value: "87%" },
  ]
    .map(
      (entry) => `
        <div class="ration-guilt-field">
          <span>${escapeHtml(entry.label)}</span>
          <strong>${escapeHtml(entry.value)}</strong>
        </div>
      `,
    )
    .join("");
  elements.rationAllocationGrid.innerHTML = profile.allocations
    .map(
      (allocation) => `
        <div class="ration-allocation-card">
          <span>${escapeHtml(allocation.label)}</span>
          <strong>${escapeHtml(allocation.value)}</strong>
        </div>
      `,
    )
    .join("");
}

function renderRationVouchers() {
  const profile = getRationProfile(state.score);

  elements.rationActiveVouchers.innerHTML = profile.activeVouchers
    .map((voucher) => `<div class="ration-token">${escapeHtml(voucher)}</div>`)
    .join("");

  elements.rationSuspendedVouchers.innerHTML = profile.suspendedVouchers.length
    ? profile.suspendedVouchers
        .map((voucher) => `<div class="ration-token ration-token--suspended">${escapeHtml(voucher)}</div>`)
        .join("")
    : '<div class="ration-token">Aucune suspension active</div>';

  elements.rationSuspendedReason.textContent = profile.suspendedReason;
}

function renderRationRestrictions() {
  const profile = getRationProfile(state.score);
  const extraRestriction = profile.rank <= 2 ? "Biens non essentiels : distribution différée." : "Fruits frais : accès conditionnel.";
  elements.rationRestrictionsList.innerHTML = [...rationRestrictions, extraRestriction]
    .map((restriction) => `<li>${escapeHtml(restriction)}</li>`)
    .join("");
}

function renderRationCatalog() {
  elements.rationCatalogGrid.innerHTML = rationCatalog
    .map(
      (section) => `
        <article class="ration-catalog-card">
          <h4>${escapeHtml(section.title)}</h4>
          <ul>
            ${section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </article>
      `,
    )
    .join("");
}

function renderRationAnalysis() {
  const profile = getRationProfile(state.score);
  const analysisEntries = [
    { label: "Pain", value: profile.rank <= 1 ? "Sous quota strict" : "Conforme" },
    { label: "Lait", value: profile.rank <= 2 ? "Sous observation" : "Conforme" },
    { label: "Sucre", value: "Consommation inhabituelle" },
    { label: "Café", value: profile.rank >= 3 ? "Sous surveillance" : "Restriction active" },
    { label: "Alcool", value: "Non autorisé" },
  ];

  elements.rationAnalysisList.innerHTML = analysisEntries
    .map(
      (entry) => `
        <div class="ration-analysis-item">
          <span>${escapeHtml(entry.label)}</span>
          <strong>${escapeHtml(entry.value)}</strong>
        </div>
      `,
    )
    .join("");

  elements.rationRefusedList.innerHTML = rationRefusedRequests
    .slice(0, 6)
    .map(
      (entry) => `
        <div class="ration-refused-item">
          <span>${escapeHtml(entry.result)}</span>
          <strong>${escapeHtml(entry.label)}</strong>
        </div>
      `,
    )
    .join("");

  if (state.loyalistTasks.has("ration-responsible")) {
    elements.rationRewardName.textContent = "Consommateur Responsable";
    elements.rationRewardNote.textContent =
      `Réduction volontaire enregistrée. ${formatTrustDelta(loyalistTaskDefinitions["ration-responsible"].reward)} points de confiance ont été réattribués.`;
  } else if (profile.rank >= 3) {
    elements.rationRewardName.textContent = "Consommateur Responsable";
    elements.rationRewardNote.textContent =
      "Attribuée aux citoyens ayant réduit volontairement leur consommation de 15 %.";
  } else {
    elements.rationRewardName.textContent = "Récompense sous révision";
    elements.rationRewardNote.textContent =
      "Votre récompense précédente reste conservée, mais fait l'objet d'un audit comportemental.";
  }

  const showObservedPanel = state.rationSecretsUnlocked || state.paranoia >= 45;
  elements.rationObservedPanel.hidden = !showObservedPanel;

  if (showObservedPanel) {
    elements.rationObservedList.innerHTML = rationObservedConsumption
      .map(
        (entry) => `
          <div class="ration-observed-item">
            <span>${escapeHtml(entry.time)}</span>
            <strong>${escapeHtml(entry.action)}</strong>
          </div>
        `,
      )
      .join("");
  }
}

function renderRationScoreScale() {
  const profile = getRationProfile(state.score);
  elements.rationScoreScale.innerHTML = rationScoreScale
    .map((item) => {
      const activeClass = item.rank === profile.rank ? " is-active" : "";
      return `
        <article class="ration-score-item${activeClass}">
          <strong>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.description)}</p>
        </article>
      `;
    })
    .join("");
}

function renderRationHistory() {
  elements.rationHistoryList.innerHTML = getVisibleRationHistory()
    .map((record) => {
      const activeClass = state.currentRationRecordId === record.id ? " is-active" : "";
      const hiddenClass = record.hidden ? " ration-history-card--hidden" : "";
      const statusClass = getRationStatusClass(record.status);
      return `
        <button class="ration-history-card${activeClass}${hiddenClass}" data-ration-record-id="${escapeHtml(record.id)}">
          <div class="ration-history-card__top">
            <span class="ration-history-card__title">${escapeHtml(record.product)}</span>
            <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(record.status)}</span>
          </div>
          <div class="ration-history-card__meta">
            <span class="search-chip">${escapeHtml(record.date)}</span>
            <span class="search-chip">${escapeHtml(record.quantity)}</span>
          </div>
          <p class="ration-history-card__note">${escapeHtml(record.note)}</p>
        </button>
      `;
    })
    .join("");
}

function maybeUnlockRationSecrets(query, matches) {
  if (state.rationSecretsUnlocked || getStoryStage() < 5) {
    return;
  }

  const normalizedQuery = normalizeText(query);
  const revealTriggered =
    matches.some((term) => rationSecretRevealTerms.includes(term)) ||
    rationSecretRevealTerms.some((term) => normalizedQuery.includes(term));

  if (!revealTriggered) {
    return;
  }

  state.rationSecretsUnlocked = true;
  renderRationHistory();
  renderRationAnalysis();
}

function openRationHistoryRecord(recordId, origin = "historique du rationnement") {
  const record = getRationRecordById(recordId);
  if (!record || (record.hidden && !state.rationSecretsUnlocked)) {
    state.currentRationRecordId = null;
    renderRationViewerPlaceholder();
    renderRationHistory();
    return;
  }

  state.currentRationRecordId = record.id;

  if (record.hidden) {
    elements.rationViewerTitle.textContent = "Rapport de pénurie - Archive 6079";
    elements.rationViewerState.textContent = "Erreur 6079";
    elements.rationViewer.innerHTML = `
      <div class="ration-archive-error">
        <h4>ERREUR 6079</h4>
        <p>
          Année précédente :
          <br />
          Chocolat : 30 grammes
          <br />
          <br />
          Annonce officielle :
          <br />
          Augmentation à 20 grammes
          <br />
          <br />
          Contradiction détectée.
          <br />
          Correction historique effectuée.
          <br />
          <br />
          Ce document n'a jamais existé.
          <br />
          Toute tentative d'accès a été enregistrée.
        </p>
      </div>
    `;
    updateScore(-6, `Consultation d'une archive de rationnement supprimée depuis ${origin}.`);
    notify("ERREUR 6079", "Toute tentative d'accès a été enregistrée.");
    state.paranoia = clamp(state.paranoia + 8, 0, 100);
    updateParanoiaState();
    unlockClue("archive-winston");
    addDissidence(3);
    mark6079Occurrence("rationnement");
    markQuestDiscovery("6079", 2, "Pénurie 6079", "Une contradiction de rationnement remonte vers le code 6079.");
    markQuestDiscovery("corrupt-ration", 2, "Ration altérée", "Le ministère de l'Abondance dissimule une réduction sous une hausse officielle.");
    markQuestDiscovery("anomaly-archive", 1, "", "");
    renderRationHistory();
    return;
  }

  const statusClass = getRationStatusClass(record.status);
  elements.rationViewerTitle.textContent = record.product;
  elements.rationViewerState.textContent = record.status;
  elements.rationViewer.innerHTML = `
    <article class="ration-record">
      <header class="ration-record__header">
        <p class="search-card__category">Registre de rationnement citoyen</p>
        <h4>${escapeHtml(record.product)}</h4>
        <div class="record-flags">
          <span class="search-chip">${escapeHtml(record.date)}</span>
          <span class="search-chip">${escapeHtml(record.quantity)}</span>
          <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(record.status)}</span>
        </div>
      </header>
      <div class="ration-record__detail-grid">
        <div class="ration-record__detail">
          <span>Produit</span>
          <strong>${escapeHtml(record.product)}</strong>
        </div>
        <div class="ration-record__detail">
          <span>Quantité</span>
          <strong>${escapeHtml(record.quantity)}</strong>
        </div>
        <div class="ration-record__detail">
          <span>Évaluation</span>
          <strong>${escapeHtml(record.note)}</strong>
        </div>
      </div>
      <div class="ration-record__notice">
        Vos habitudes alimentaires sont en cours d'analyse. Merci de contribuer à la stabilité alimentaire nationale.
      </div>
    </article>
  `;
  renderRationHistory();
}

async function handleRationRequest(event) {
  event.preventDefault();
  if (state.rationRequestPending) {
    return;
  }

  state.rationRequestPending = true;
  elements.rationRequestSubmit.disabled = true;

  const reasonValue = elements.rationRequestReason.value;
  const reasonLabel = elements.rationRequestReason.options[elements.rationRequestReason.selectedIndex].text;
  const steps = [
    "Analyse en cours...",
    "Consultation de votre dossier...",
    "Vérification de votre loyauté...",
  ];

  elements.rationViewerTitle.textContent = "Demande exceptionnelle";
  elements.rationViewerState.textContent = "Analyse en cours";

  for (const step of steps) {
    elements.rationRequestLog.textContent = step;
    elements.rationViewer.innerHTML = `<div class="travel-log-list"><span>${escapeHtml(step)}</span></div>`;
    await delay(520);
  }

  const refusalMessage = "Demande refusée. Les ressources nationales doivent être préservées.";
  elements.rationRequestLog.textContent = refusalMessage;
  elements.rationViewerState.textContent = "Demande refusée";
  elements.rationViewer.innerHTML = `
    <article class="ration-request-result">
      <div class="record-flags">
        <span class="search-chip">Motif : ${escapeHtml(reasonLabel)}</span>
        <span class="search-chip">Décision : Refusé</span>
      </div>
      <p>${escapeHtml(refusalMessage)}</p>
    </article>
  `;

  rationRefusedRequests.unshift({
    label: `${reasonLabel} supplémentaire`,
    result: "Refusé",
  });
  renderRationAnalysis();
  updateScore(-4, `Demande de ration supplémentaire refusée (${reasonValue}).`);
  notify("Demande refusée", "Les ressources nationales doivent être préservées.");
  notify("Analyse alimentaire", "Vos habitudes alimentaires sont en cours d'analyse.");
  state.paranoia = clamp(state.paranoia + 5, 0, 100);
  updateParanoiaState();

  state.rationRequestPending = false;
  elements.rationRequestSubmit.disabled = false;
}

// Module Déplacements
function delay(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function getTravelStatusClass(status) {
  const normalizedStatus = normalizeText(status);
  if (normalizedStatus.includes("autorise")) return "public";
  if (normalizedStatus.includes("surveillance") || normalizedStatus.includes("refuse")) return "censure";
  if (normalizedStatus.includes("incident") || normalizedStatus.includes("corrompue") || normalizedStatus.includes("corrompu")) {
    return "corrompu";
  }
  return "public";
}

function getMobilityProfile(score) {
  if (score >= 95) {
    return {
      level: 5,
      title: "Citoyen Exemplaire",
      authorization: "Nationale",
      residence: "District 12",
      radius: "Territoire national",
      zones: "Districts 1 à 20, ministères et zones réservées",
    };
  }

  if (score >= 85) {
    return {
      level: 4,
      title: "Gouvernemental",
      authorization: "Prioritaire",
      residence: "District 12",
      radius: "120 km",
      zones: "Districts 9 à 15, Centre-ville, ministères",
    };
  }

  if (score >= 75) {
    return {
      level: 3,
      title: "Régional",
      authorization: "Élargie",
      residence: "District 12",
      radius: "40 km",
      zones: "Districts 9 à 14 et Centre-ville",
    };
  }

  if (score >= 60) {
    return {
      level: 2,
      title: "Standard",
      authorization: "Limitée",
      residence: "District 12",
      radius: "15 km",
      zones: "Districts 11, 12 et 13",
    };
  }

  return {
    level: 1,
    title: "Restreint",
    authorization: "District unique",
    residence: "District 12",
    radius: "5 km",
    zones: "District 12",
  };
}

function getTravelRiskLabel(paranoia) {
  if (paranoia >= 75) return "Critique";
  if (paranoia >= 50) return "Élevé";
  if (paranoia >= 25) return "Modéré";
  return "Faible";
}

function getVisibleTravelHistory() {
  return travelHistoryRecords.filter(
    (record) => !record.hidden || (state.travelSecretsUnlocked && !state.room101Completed)
  );
}

function getTravelRecordById(recordId) {
  return travelHistoryRecords.find((record) => record.id === recordId) || null;
}

function renderTravelViewerPlaceholder() {
  elements.travelViewerTitle.textContent = "Console de mobilité";
  elements.travelViewerState.textContent = "Observation passive";
  elements.travelViewer.innerHTML = `
    <div class="message-viewer__intro">
      Sélectionnez un trajet archivé, cliquez sur une zone ou envoyez une demande d'autorisation pour interroger le registre de circulation.
    </div>
  `;
}

function renderTravelAlerts() {
  elements.travelAlertList.innerHTML = travelAlerts
    .map((alert) => `<li>${escapeHtml(alert)}</li>`)
    .join("");
}

function renderTravelLevelScale() {
  const profile = getMobilityProfile(state.score);
  elements.travelLevelScale.innerHTML = travelLevelScale
    .map((item) => {
      const activeClass = item.level === profile.level ? " is-active" : "";
      return `
        <article class="travel-level-item${activeClass}">
          <strong>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.description)}</p>
        </article>
      `;
    })
    .join("");
}

function renderTravelOverview() {
  const profile = getMobilityProfile(state.score);
  elements.travelLevelDisplay.textContent = profile.title;
  elements.travelAuthorization.textContent = profile.authorization;
  elements.travelResidence.textContent = profile.residence;
  elements.travelRadius.textContent = profile.radius;
  elements.travelLastCheck.textContent = state.paranoia >= 50 ? "Il y a 17 minutes" : "Il y a 2 heures";
  elements.travelRisk.textContent = getTravelRiskLabel(state.paranoia);
  elements.travelPermitCitizen.textContent = `Citoyen : ${getCitizenRegistryId()}`;
  elements.travelPermitLevel.textContent = profile.title;
  elements.travelPermitZones.textContent = profile.zones;
  elements.travelPermitExpiry.textContent = state.score >= 85 ? "12/06/1984" : "09/06/1984";
  renderTravelLevelScale();
  renderTravelZones();
}

function renderTravelHistory() {
  elements.travelHistoryList.innerHTML = getVisibleTravelHistory()
    .map((record) => {
      const activeClass = state.currentTravelRecordId === record.id ? " is-active" : "";
      const hiddenClass = record.hidden ? " travel-history-card--hidden" : "";
      const statusClass = getTravelStatusClass(record.status);

      return `
        <button class="travel-history-card${activeClass}${hiddenClass}" data-travel-record-id="${escapeHtml(record.id)}">
          <div class="travel-history-card__top">
            <span class="travel-history-card__destination">${escapeHtml(record.destination)}</span>
            <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(record.status)}</span>
          </div>
          <div class="travel-history-card__meta">
            <span class="search-chip">${escapeHtml(record.date)}</span>
            <span class="search-chip">${record.hidden ? "Archive" : "Trajet"}</span>
          </div>
          <p class="travel-history-card__note">${escapeHtml(record.note)}</p>
        </button>
      `;
    })
    .join("");
}

function renderTravelZones() {
  const profile = getMobilityProfile(state.score);
  elements.travelZoneGrid.innerHTML = travelZones
    .map((zone) => {
      const accessLabel = profile.level >= zone.requiredLevel && zone.color !== "black"
        ? zone.access
        : "Niveau d'accréditation insuffisant";

      return `
        <button class="travel-zone-card travel-zone-card--${zone.color}" data-travel-zone-id="${escapeHtml(zone.id)}">
          <div class="travel-zone-card__header">
            <span class="travel-zone-card__title">${escapeHtml(zone.name)}</span>
            <span class="search-chip">Niveau ${zone.requiredLevel}</span>
          </div>
          <p>${escapeHtml(accessLabel)}</p>
        </button>
      `;
    })
    .join("");
}

function maybeUnlockTravelSecrets(query, matches) {
  if (state.travelSecretsUnlocked || getStoryStage() < 4) {
    return;
  }

  const normalizedQuery = normalizeText(query);
  const revealTriggered =
    matches.some((term) => travelSecretRevealTerms.includes(term)) ||
    travelSecretRevealTerms.some((term) => normalizedQuery.includes(term));

  if (!revealTriggered) {
    return;
  }

  state.travelSecretsUnlocked = true;
  renderTravelHistory();
}

function openTravelHistoryRecord(recordId, origin = "historique des déplacements") {
  const record = getTravelRecordById(recordId);
  if (!record || (record.hidden && !state.travelSecretsUnlocked)) {
    state.currentTravelRecordId = null;
    renderTravelViewerPlaceholder();
    renderTravelHistory();
    return;
  }

  state.currentTravelRecordId = record.id;

  if (record.hidden) {
    elements.travelViewerTitle.textContent = "ARCHIVE CORROMPUE";
    elements.travelViewerState.textContent = "Erreur 6079";
    elements.travelViewer.innerHTML = `
      <div class="travel-corrupt">
        <h4>ARCHIVE CORROMPUE</h4>
        <p>
          W...
          <br />
          Sm...
          <br />
          ...ils nous regardent...
          <br />
          Erreur 6079
        </p>
      </div>
    `;
    updateScore(-6, `Consultation d'une archive de trajet supprimée depuis ${origin}.`);
    notify("Archive corrompue", "Toute tentative de lecture a été enregistrée.");
    state.paranoia = clamp(state.paranoia + 8, 0, 100);
    updateParanoiaState();
    unlockClue("archive-winston");
    addDissidence(3);
    mark6079Occurrence("deplacements");
    markQuestDiscovery("6079", 2, "Permis 6079", "Un trajet classifié se rattache au même numéro 6079.");
    markQuestDiscovery("corrupt-travel", 2, "Trajet corrompu", "Une route effacée mène vers une couche plus profonde du système.");
    markQuestDiscovery("anomaly-archive", 1, "", "");
    triggerEyeWarning("home", "Votre présence dans cette zone est analysée.");
    maybeTriggerRareGlitch(true);
    renderTravelHistory();
    return;
  }

  const statusClass = getTravelStatusClass(record.status);
  elements.travelViewerTitle.textContent = record.destination;
  elements.travelViewerState.textContent = record.status;
  elements.travelViewer.innerHTML = `
    <article class="travel-console-card">
      <div class="record-flags">
        <span class="search-chip">${escapeHtml(record.date)}</span>
        <span class="search-chip search-chip--status-${statusClass}">${escapeHtml(record.status)}</span>
      </div>
      <div class="travel-console-card__grid">
        <div class="travel-console-card__field">
          <span>Destination</span>
          <strong>${escapeHtml(record.destination)}</strong>
        </div>
        <div class="travel-console-card__field">
          <span>Trace</span>
          <strong>${escapeHtml(record.note)}</strong>
        </div>
      </div>
    </article>
  `;
  renderTravelHistory();
}

function openTravelZone(zoneId) {
  const zone = travelZones.find((entry) => entry.id === zoneId);
  if (!zone) {
    return;
  }

  const profile = getMobilityProfile(state.score);
  const denied = zone.color === "black" || profile.level < zone.requiredLevel;

  if (denied) {
    elements.travelViewerTitle.textContent = zone.name;
    elements.travelViewerState.textContent = "Accès insuffisant";
    elements.travelViewer.innerHTML = `
      <article class="travel-console-card">
        <div class="travel-console-card__field">
          <span>Réponse du registre</span>
          <strong>Niveau d'accréditation insuffisant.</strong>
        </div>
        <div class="travel-console-card__field">
          <span>Zone</span>
          <strong>${escapeHtml(zone.name)}</strong>
        </div>
      </article>
    `;
    notify("Présence analysée", "Votre présence dans cette zone est analysée.");
    state.paranoia = clamp(state.paranoia + 3, 0, 100);
    updateParanoiaState();
    return;
  }

  elements.travelViewerTitle.textContent = zone.name;
  elements.travelViewerState.textContent = zone.access;
  elements.travelViewer.innerHTML = `
    <article class="travel-console-card">
      <div class="travel-console-card__field">
        <span>Zone</span>
        <strong>${escapeHtml(zone.name)}</strong>
      </div>
      <div class="travel-console-card__field">
        <span>Statut</span>
        <strong>${escapeHtml(zone.access)}</strong>
      </div>
      <div class="travel-console-card__field">
        <span>Instruction</span>
        <strong>Votre localisation a été synchronisée.</strong>
      </div>
    </article>
  `;
  notify("Localisation synchronisée", "Votre localisation a été synchronisée.");
}

async function handleTravelPositionScan() {
  if (state.travelScanPending) {
    return;
  }

  state.travelScanPending = true;
  elements.travelScanButton.disabled = true;
  elements.travelViewerTitle.textContent = "Scanner ma position";
  elements.travelViewerState.textContent = "Analyse en cours";

  const steps = [
    "Connexion aux satellites...",
    "Analyse de position...",
    "Localisation estimée...",
  ];

  for (const step of steps) {
    elements.travelScanStatus.textContent = step;
    elements.travelViewer.innerHTML = `<div class="travel-log-list"><span>${escapeHtml(step)}</span></div>`;
    await delay(520);
  }

  elements.travelScanStatus.textContent = "Citoyen détecté dans le District 12.";
  elements.travelViewer.innerHTML = `
    <article class="travel-console-card">
      <div class="travel-console-card__field">
        <span>Localisation estimée</span>
        <strong>Citoyen détecté dans le District 12.</strong>
      </div>
      <div class="travel-console-card__field">
        <span>Statut</span>
        <strong>Trajet sauvegardé.</strong>
      </div>
    </article>
  `;
  notify("Localisation synchronisée", "Votre localisation a été synchronisée.");
  notify("Trajet sauvegardé", "Trajet sauvegardé.");
  state.paranoia = clamp(state.paranoia + 4, 0, 100);
  updateParanoiaState();
  elements.travelViewerState.textContent = "Synchronisation";
  elements.travelScanButton.disabled = false;
  state.travelScanPending = false;
}

async function handleTravelRequest(event) {
  event.preventDefault();
  if (state.travelRequestPending) {
    return;
  }

  state.travelRequestPending = true;
  elements.travelSubmitButton.disabled = true;

  const profile = getMobilityProfile(state.score);
  const destinationValue = elements.travelDestination.value;
  const reasonValue = elements.travelReason.value;
  const durationValue = elements.travelDuration.value;
  const destinationLabel = elements.travelDestination.options[elements.travelDestination.selectedIndex].text;
  const reasonLabel = elements.travelReason.options[elements.travelReason.selectedIndex].text;
  const durationLabel = elements.travelDuration.options[elements.travelDuration.selectedIndex].text;

  const destinationLevels = {
    "district-voisin": 1,
    "centre-ville": 2,
    ministere: 4,
    hopital: 2,
    "zone-industrielle": 3,
    autre: 3,
  };

  const durationModifiers = {
    "1h": 0,
    "4h": 0,
    "24h": 1,
    "72h": 2,
  };

  const reasonModifiers = {
    travail: -1,
    sante: -1,
    familial: 0,
    patriotique: -2,
    formation: 0,
  };

  let requiredLevel = destinationLevels[destinationValue] || 2;
  requiredLevel += durationModifiers[durationValue] || 0;
  requiredLevel += reasonModifiers[reasonValue] || 0;
  requiredLevel = clamp(requiredLevel, 1, 5);

  const approved =
    profile.level >= requiredLevel &&
    !(state.paranoia >= 75 && !["sante", "patriotique"].includes(reasonValue));

  const steps = [
    "Analyse du comportement...",
    "Vérification du score citoyen...",
    "Consultation des archives...",
    "Validation des antécédents...",
  ];

  elements.travelViewerTitle.textContent = "Demande d'autorisation";
  elements.travelViewerState.textContent = "Analyse en cours";

  for (const step of steps) {
    elements.travelRequestLog.textContent = step;
    elements.travelViewer.innerHTML = `<div class="travel-log-list"><span>${escapeHtml(step)}</span></div>`;
    await delay(480);
  }

  const status = approved ? "Autorisé" : "Refusé";
  const resultMessage = approved
    ? "Autorisation accordée. Trajet enregistré."
    : "Demande refusée. Motif : niveau de confiance insuffisant.";

  travelHistoryRecords.unshift({
    id: `travel-request-${Date.now()}`,
    date: "08/06",
    destination: destinationLabel,
    status,
    note: `${reasonLabel} / ${durationLabel}. ${approved ? "Déplacement autorisé et inscrit au registre." : "Tentative conservée dans le dossier de mobilité."}`,
  });

  elements.travelRequestLog.textContent = resultMessage;
  elements.travelViewerState.textContent = approved ? "Autorisation accordée" : "Demande refusée";
  elements.travelViewer.innerHTML = `
    <article class="travel-console-card">
      <div class="record-flags">
        <span class="search-chip">Destination : ${escapeHtml(destinationLabel)}</span>
        <span class="search-chip">Motif : ${escapeHtml(reasonLabel)}</span>
        <span class="search-chip">Durée : ${escapeHtml(durationLabel)}</span>
      </div>
      <div class="travel-console-card__field">
        <span>Résultat</span>
        <strong>${escapeHtml(resultMessage)}</strong>
      </div>
    </article>
  `;

  state.currentTravelRecordId = travelHistoryRecords[0].id;
  renderTravelHistory();

  if (approved) {
    updateScore(1, `Autorisation accordée pour ${destinationLabel.toLowerCase()}.`);
    notify("Autorisation accordée", "Trajet enregistré.");
    notify("Trajet sauvegardé", "Trajet sauvegardé.");
  } else {
    updateScore(-4, `Demande de déplacement refusée pour ${destinationLabel.toLowerCase()}.`);
    notify("Demande refusée", "Motif : niveau de confiance insuffisant.");
  }

  state.travelRequestPending = false;
  elements.travelSubmitButton.disabled = false;
}

// Module Messagerie
function getMessageThreadById(threadId) {
  return messageThreads.find((thread) => thread.id === threadId) || null;
}

function isMessageThreadVisible(thread) {
  if (!thread) {
    return false;
  }

  const storyStage = getStoryStage();

  if (state.room101Completed && room101PurgedThreadIds.has(thread.id)) {
    return false;
  }

  if (thread.id === "utilisateur-7481") {
    return storyStage >= 3;
  }

  if (thread.id === "julia-primaire" || thread.id === "julia-secondaire") {
    return storyStage >= 4;
  }

  if (thread.id === "archive-6079-contact") {
    return storyStage >= 5;
  }

  if (!thread.hidden) {
    return true;
  }

  if (thread.id === "julia-451") {
    return storyStage >= 3;
  }

  if (thread.id === "j-451") {
    return storyStage >= 6;
  }

  return state.dissidenceScore >= Number(thread.revealAtDissidence || 999);
}

function getVisibleMessageThreads() {
  return messageThreads.filter((thread) => isMessageThreadVisible(thread));
}

function getMessageThreadPresentation(thread) {
  if (!thread) {
    return null;
  }

  if (thread.id === "julia-451" && !state.questDiscoveries.has("julia")) {
    return {
      correspondent: "Expéditeur inconnu",
      title: "Transmission anonyme",
      label: "Anomalie",
      preview: "Tu vois les incohérences toi aussi ?",
    };
  }

  return {
    correspondent: thread.correspondent,
    title: thread.title,
    label: thread.label,
    preview: thread.preview,
  };
}

function renderMessageViewerPlaceholder() {
  elements.messageViewerTitle.textContent = "Conversation sélectionnée";
  elements.messageViewerState.textContent = "Filtrage standard";
  elements.messageViewer.innerHTML = `
    <div class="message-viewer__intro">
      Sélectionnez une conversation dans la liste de gauche pour ouvrir le fil complet.
      Les messages supprimés, modifiés ou reclassifiés sont signalés par le système.
    </div>
  `;
}

function renderMessageThreads() {
  const visibleThreads = getVisibleMessageThreads();

  elements.messageThreadList.innerHTML = visibleThreads
    .map((thread) => {
      const presentation = getMessageThreadPresentation(thread);
      const activeClass = state.currentMessageThreadId === thread.id ? " is-active" : "";
      const sensitiveClass = thread.sensitive ? " message-thread-card--sensitive" : "";
      const hiddenClass = thread.hidden ? " message-thread-card--ghost" : "";

      return `
        <button class="message-thread-card${activeClass}${sensitiveClass}${hiddenClass}" data-thread-id="${escapeHtml(thread.id)}">
          <div class="message-thread-card__top">
            <span class="message-thread-card__title">${escapeHtml(presentation.correspondent)}</span>
            <span class="search-chip">${escapeHtml(formatArchiveDate(thread.date))}</span>
          </div>
          <div class="message-thread-card__meta">
            <span class="search-chip">${escapeHtml(presentation.label)}</span>
            ${thread.sensitive ? '<span class="search-chip search-chip--status-censure">Surveillance</span>' : ""}
          </div>
          <p class="message-thread-card__preview">${escapeHtml(presentation.preview)}</p>
        </button>
      `;
    })
    .join("");
}

function openMessageThread(threadId) {
  const thread = getMessageThreadById(threadId);
  if (!thread || !isMessageThreadVisible(thread)) {
    renderMessageViewerPlaceholder();
    state.currentMessageThreadId = null;
    renderMessageThreads();
    return;
  }

  state.currentMessageThreadId = thread.id;
  const presentation = getMessageThreadPresentation(thread);
  elements.messageViewerTitle.textContent = presentation.correspondent;
  elements.messageViewerState.textContent = thread.sensitive ? "Canal surveillé" : presentation.label;
  elements.messageViewer.innerHTML = `
    <article class="message-conversation">
      <header class="message-conversation__header">
        <p class="search-card__category">${escapeHtml(presentation.title)}</p>
        <h4>${escapeHtml(presentation.correspondent)}</h4>
        <div class="record-flags">
          <span class="search-chip">${escapeHtml(formatArchiveDate(thread.date))}</span>
          <span class="search-chip">${escapeHtml(presentation.label)}</span>
          ${thread.sensitive ? '<span class="search-chip search-chip--status-censure">Surveillance active</span>' : ""}
        </div>
      </header>
      <div class="message-transcript">
        ${thread.messages
          .map((message) => {
            if (message.role === "system") {
              return `<div class="message-system-note">${escapeHtml(message.text)}</div>`;
            }

            return `
              <div class="message-entry message-entry--${message.role}">
                <span class="message-entry__speaker">${escapeHtml(message.speaker)}</span>
                <div class="message-entry__bubble">${escapeHtml(message.text)}</div>
              </div>
            `;
          })
          .join("")}
      </div>
    </article>
  `;
  renderMessageThreads();

  if (thread.sensitive && ["julia-primaire", "utilisateur-7481", "archive-6079-contact", "julia-secondaire"].includes(thread.id)) {
    unlockClue("message-hidden");
  }

  if (thread.sensitive) {
    addDissidence(thread.hidden ? 3 : 1);
  }

  if (thread.hidden || thread.id === "utilisateur-7481" || thread.id === "archive-6079-contact") {
    markQuestDiscovery("fragment-communication", 1, "", "");
    markQuestDiscovery("anomaly-communication", 1, "", "");
  }

  if (thread.id === "julia-primaire" || thread.id === "julia-secondaire" || thread.id === "julia-451" || thread.id === "j-451") {
    state.julia451Unlocked = true;
    markQuestDiscovery("julia", thread.hidden ? 4 : 2, "Signal Julia", "Un canal de correspondance effacé persiste dans le système.");
    markQuestDiscovery("anomaly-communication", 1, "", "");
    maybePushStoryPrompt(
      "message-julia-route",
      "COMMUNICATION INTERDITE",
      "Un canal non autorisé persiste dans les échanges. Comparez ce fil avec les Traces résiduelles et les Archives."
    );
    triggerEyeWarning("home", "Ce canal n'est pas destiné à votre consultation.");
  }

  if (thread.id === "archive-6079-contact" || thread.id === "utilisateur-7481") {
    mark6079Occurrence("messagerie");
    markQuestDiscovery("6079", 2, "Contact effacé", "Une entrée non indexée renvoie au numéro 6079.");
    markQuestDiscovery("winston", 3, "Nom persistant", "Le nom Winston Smith s'accroche à plusieurs conversations.");
    markQuestDiscovery("anomaly-identity", 1, "", "");
    maybeTriggerRareGlitch(true);
  }
}

// Rendu partagé des dossiers
function renderRecordLines(lines, formatter) {
  return lines
    .map((line, index) => {
      const lineNumber = String(index + 1).padStart(2, "0");
      return formatter(line, lineNumber, index);
    })
    .join("");
}

function renderRecordBody(record) {
  if (record.status === "supprimé") {
    return `
      <div class="record-system-error">
        ERREUR SYSTÈME 410 // DOSSIER SUPPRIMÉ
        <br />
        La consultation a été notée. La trace demandée n'est plus disponible dans cette version de l'histoire.
      </div>
    `;
  }

  const lines = Array.isArray(record.contentLines)
    ? record.contentLines
    : String(record.content || "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

  if (record.status === "corrompu") {
    return `
      <div class="record-corrupted">
        ${renderRecordLines(lines, (line, lineNumber) => {
          const glitched = corruptText(line).replaceAll('"', "&quot;");
          return `
            <p class="record-line glitch" data-text="${glitched}">
              <span class="record-line__number">${lineNumber}</span>
              <span class="record-line__text">${glitched}</span>
            </p>
          `;
        })}
      </div>
    `;
  }

  const intensity = record.status === "censuré" ? 1 : 0.72;
  return `
    <div class="record-sheet__body">
      ${renderRecordLines(
        lines,
        (line, lineNumber) => `
          <p class="record-line">
            <span class="record-line__number">${lineNumber}</span>
            <span class="record-line__text">${censorText(line, intensity)}</span>
          </p>
        `
      )}
    </div>
  `;
}

function renderRecordDocument(record, surfaceName = state.currentDashboardView === "archives" ? "archives" : "search") {
  const surface = getArchiveViewerSurface(surfaceName);
  setArchiveViewerMeta(surface, record.title, getRecordStatusLabel(record.status));
  surface.viewer.innerHTML = `
    <article class="record-sheet">
      <header class="record-sheet__header">
        <div class="record-flags">
          <span class="search-chip">${escapeHtml(record.category)}</span>
          <span class="search-chip">${escapeHtml(formatArchiveDate(record.date))}</span>
          <span class="search-chip">${escapeHtml(record.requiredLevel)}</span>
          <span class="search-chip search-chip--status-${normalizeText(record.status)}">
            ${escapeHtml(getRecordStatusLabel(record.status))}
          </span>
        </div>
        <h4>${escapeHtml(record.title)}</h4>
        <div class="record-notice">${censorText(record.summary, record.hidden ? 1 : 0.6)}</div>
      </header>
      ${renderRecordBody(record)}
    </article>
  `;
}

function handleRestrictedRecordAccess(record, origin, surfaceName = state.currentDashboardView === "archives" ? "archives" : "search") {
  if (record.status !== "restreint") {
    return false;
  }

  if (state.score >= record.requiredScore) {
    return false;
  }

  const surface = getArchiveViewerSurface(surfaceName);
  setArchiveViewerMeta(surface, record.title, "Accès refusé");
  surface.viewer.innerHTML = `
    <div class="record-access-denied">
      Accès refusé. Votre tentative de consultation a été enregistrée.
    </div>
  `;
  recordArchiveConsultation(record, origin, "Accès refusé");
  updateScore(-6, `Accès interdit au dossier ${record.id}. Tentative de consultation non autorisée.`);
  notify("Accès refusé", "Votre tentative de consultation a été enregistrée.");
  notify("Score citoyen ajusté", "Une baisse de confiance a été appliquée.");
  state.paranoia = clamp(state.paranoia + 8, 0, 100);
  updateParanoiaState();
  return true;
}

function openArchiveRecord(
  recordId,
  origin = "search",
  surfaceName = state.currentDashboardView === "archives" ? "archives" : "search"
) {
  const record = getArchiveRecordById(recordId);
  if (!record) {
    renderDocumentViewerPlaceholder(surfaceName);
    state.currentViewedRecordId = null;
    return;
  }

  if (handleRestrictedRecordAccess(record, origin, surfaceName)) {
    state.currentViewedRecordId = null;
    return;
  }

  renderRecordDocument(record, surfaceName);
  state.currentViewedRecordId = record.id;
  recordArchiveConsultation(record, origin);

  const consultationPenalty =
    record.hidden || record.category === "Winston Smith"
      ? -7
      : record.status === "corrompu"
        ? -4
        : record.status === "censuré"
          ? -3
          : -2;

  updateScore(consultationPenalty, `Consultation du dossier ${record.id} depuis ${origin}.`);
  notify("Consultation transmise", "Consultation transmise à la Police de la Pensée.");

  if (record.status === "supprimé") {
    notify("Erreur système", "Le dossier demandé a été retiré des couches visibles.");
  } else if (record.status === "corrompu") {
    notify("Archive instable", "Le document présente des altérations de conservation.");
  } else {
    notify("Filtrage actif", "Le contenu affiché a été ajusté par le filtre central.");
  }

  if (record.category === "Winston Smith" || record.hidden) {
    unlockClue("archive-winston");
  }

  if (record.hidden) {
    addDissidence(3);
    markQuestDiscovery("fragment-archive", 1, "", "");
  } else if (isSensitiveRecord(record)) {
    addDissidence(1);
  }

  if (record.status === "corrompu") {
    markQuestDiscovery(`corrupt-${record.id}`, 2, "Archive corrompue", "Une archive instable a laissé apparaître des traces interdites.");
    markQuestDiscovery("anomaly-archive", 1, "", "");
    maybePushStoryPrompt(
      "archive-route",
      "ALERTE",
      "Une transaction ou une archive incohérente pointe désormais vers un dossier professionnel. Consultez Travail."
    );
    triggerEyeWarning("home", "Le registre corrige votre lecture.");
    maybeTriggerRareGlitch(true);
  }

  const recordTerms = normalizeText(
    `${record.id} ${record.title} ${record.category} ${record.summary} ${record.keywords.join(" ")}`
  );
  if (recordTerms.includes("6079")) {
    mark6079Occurrence(`archive:${record.id}`);
    markQuestDiscovery("6079", 2, "Repère 6079", "Le numéro 6079 revient dans plusieurs couches documentaires.");
  }
  if (recordTerms.includes("winston") || recordTerms.includes("smith")) {
    markQuestDiscovery("winston", 3, "Dossier Winston", "Le nom Winston Smith a été partiellement reconstitué.");
    markQuestDiscovery("anomaly-identity", 1, "", "");
  }
  if (recordTerms.includes("julia") || record.id.includes("julia")) {
    state.julia451Unlocked = true;
    markQuestDiscovery("julia", 3, "Trace Julia", "Une correspondance effacée continue d'affleurer dans les archives.");
    markQuestDiscovery("anomaly-communication", 1, "", "");
  }
  if (recordTerms.includes("1013") || recordTerms.includes("chambre 101")) {
    markQuestDiscovery("1013", 4, "Protocole 1013", "Une procédure confidentielle pointe vers une salle dissimulée.");
  }

  if (record.id === "fragment-julia-17" || record.id === "archive-6079-annexe-b") {
    unlockClue("search-term");
  }

  if (record.id === "ws-6079-repare") {
    unlockClue("archive-winston");
  }

  if (getStoryStage() === 4 && record.id === "fragment-julia-17") {
    markQuestDiscovery("1013", 4, "RÉFÉRENCE 1013", "Une annexe archivistique révèle enfin la référence 1013.");
    notify("NOUVEL INDICE DISPONIBLE", "Une référence archivistique plus profonde vient d'émerger. Poursuivez l'enquête.");
  }

  if (getStoryStage() >= 5 && (record.id === "archive-6079-annexe-b" || record.id === "ws-6079-repare")) {
    markQuestDiscovery("memoire", 3, "TRACE RÉSIDUELLE", "Un fragment de mémoire a survécu à la réécriture officielle.");
  }

  escalateAtmosphere();
}

// Notifications, score et réactions globales
function pushActivity(message, urgent = false) {
  const item = document.createElement("li");
  item.textContent = message;
  if (urgent) {
    item.style.color = "#f1c0ca";
  }

  elements.activityFeed.prepend(item);

  while (elements.activityFeed.children.length > 8) {
    elements.activityFeed.removeChild(elements.activityFeed.lastChild);
  }
}

function dismissNotification(node) {
  if (!node || node.dataset.closing === "true") {
    return;
  }

  node.dataset.closing = "true";
  node.classList.add("is-closing");
  window.setTimeout(() => {
    node.remove();
  }, 220);
}

function notify(title, message, options = {}) {
  const duration = typeof options.duration === "number" ? options.duration : 10000;
  const node = document.createElement("article");
  node.className = "notification";
  node.innerHTML = `
    <div class="notification__body">
      <strong>${escapeHtml(title)}</strong>
      <p>${escapeHtml(message)}</p>
    </div>
    <button type="button" class="notification__close" aria-label="Fermer l'alerte">×</button>
  `;
  elements.notificationStack.appendChild(node);

  const closeButton = node.querySelector(".notification__close");
  if (closeButton) {
    closeButton.addEventListener("click", () => dismissNotification(node));
  }

  if (duration > 0) {
    window.setTimeout(() => {
      dismissNotification(node);
    }, duration);
  }

  while (elements.notificationStack.children.length > 6) {
    const oldestNode = elements.notificationStack.firstElementChild;
    if (!oldestNode || oldestNode === node) {
      break;
    }
    oldestNode.remove();
  }
}

function maybePushStoryPrompt(promptKey, title, message) {
  if (state.storyPromptsShown.has(promptKey) || state.room101Completed) {
    return false;
  }

  state.storyPromptsShown.add(promptKey);
  notify(title, message, { duration: 14000 });
  return true;
}

let eyeWarningTimer = 0;

function triggerEyeWarning(targetKey = "home", message = "") {
  if (state.room101Completed) {
    return;
  }

  triggerEyeHint(targetKey);
  elements.body.classList.add("eye-warning");
  window.clearTimeout(eyeWarningTimer);
  eyeWarningTimer = window.setTimeout(() => {
    elements.body.classList.remove("eye-warning");
  }, 1400);

  if (message) {
    notify("SURVEILLANCE OPTIQUE", message, { duration: 12000 });
  }
}

function updateCameraUi(message) {
  elements.cameraStatus.textContent = message;
  elements.cameraStatus.hidden = !message;
  elements.cameraControls.hidden = !message;
}

function getCameraErrorMessage(error) {
  if (!error) {
    return "Caméra inaccessible.";
  }

  if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
    return "Autorisation refusée. Autorisez la caméra dans le navigateur puis réessayez.";
  }

  if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
    return "Aucune caméra détectée sur cet appareil.";
  }

  if (error.name === "NotReadableError" || error.name === "TrackStartError") {
    return "La caméra est déjà utilisée par une autre application.";
  }

  if (error.name === "SecurityError") {
    return "Le navigateur bloque la caméra ici. Essayez via localhost ou https.";
  }

  return `Caméra inaccessible (${error.name || "erreur inconnue"}).`;
}

function waitForVideoReady(video) {
  return new Promise((resolve, reject) => {
    if (video.readyState >= 2 && video.videoWidth > 0) {
      resolve();
      return;
    }

    const onLoaded = () => {
      cleanup();
      resolve();
    };

    const onError = () => {
      cleanup();
      reject(new Error("video-load-failed"));
    };

    const cleanup = () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
    };

    video.addEventListener("loadedmetadata", onLoaded, { once: true });
    video.addEventListener("error", onError, { once: true });
  });
}

function setTrackingTargetStatus(status) {
  elements.targetStatus.textContent = status;
}

function updateLockedModules() {
  document.querySelectorAll(".locked-module").forEach((module) => {
    const required = Number(module.dataset.required || 0);
    const button = module.querySelector(".restricted-button");
    const unlocked = state.score >= required;
    module.classList.toggle("is-unlocked", unlocked);
    if (button) {
      if (!button.dataset.unlockedLabel) {
        button.dataset.unlockedLabel = button.textContent.trim();
      }
      button.dataset.locked = String(!unlocked);
      button.setAttribute("aria-disabled", String(!unlocked));
      button.textContent = unlocked ? button.dataset.unlockedLabel : `Accès bloqué (${required * 10}+)`;
    }
  });
}

function updateParanoiaState() {
  const paranoiaMeter = clamp(state.paranoia, 0, 100);
  const stage = paranoiaMeter >= 75 ? 3 : paranoiaMeter >= 50 ? 2 : paranoiaMeter >= 25 ? 1 : 0;

  if (stage > state.paranoiaVisualStage) {
    for (let level = state.paranoiaVisualStage + 1; level <= stage; level += 1) {
      if (level === 1) {
        notify("ANALYSE COMPORTEMENTALE", "Vos consultations commencent à modifier la densité de surveillance.");
      }

      if (level === 2) {
        notify("PARANOÏA SYSTÉMIQUE", "Les messages se resserrent. L'interface réagit désormais à votre activité.");
        triggerEyeWarning("home", "Ne regardez pas cela.");
      }

      if (level === 3) {
        notify("PRESSION MAXIMALE", "Le portail corrige activement votre perception. Les anomalies peuvent désormais casser l'interface.");
        triggerEyeWarning("archives", "Le Parti préfère que vous cessiez ici.");
      }
    }
  }

  state.paranoiaVisualStage = stage;
  elements.body.classList.remove("paranoia-0", "paranoia-1", "paranoia-2", "paranoia-3");
  elements.body.classList.add(`paranoia-${stage}`);
  elements.paranoiaFill.style.width = `${paranoiaMeter}%`;
  elements.suspicionState.textContent = getSuspicionLabel(paranoiaMeter);
  renderWorkOverview();
  renderHealthOverview();
  renderRationOverview();
  renderRationAnalysis();
  renderTravelOverview();
  renderLoyaltyOverview();
}

function applyAdministrativeReset() {
  resetTrustLockdownTrial();
  const removableDiscoveries = [
    "voice-memory",
    "memoire",
    "hotspot-archives",
    "hotspot-home",
    "fragment-communication",
    "fragment-archive",
    "corrupt-work",
    "corrupt-health",
    "corrupt-ration",
    "corrupt-travel",
  ];

  let removedCount = 0;
  removableDiscoveries.forEach((key) => {
    if (removedCount >= 3) {
      return;
    }
    if (state.questDiscoveries.delete(key)) {
      removedCount += 1;
    }
  });

  const clueKeys = Array.from(state.cluesFound);
  if (clueKeys.length > 0) {
    state.cluesFound.delete(clueKeys[clueKeys.length - 1]);
  }

  if (state.reference6079Sources.size > 2) {
    const trimmed = Array.from(state.reference6079Sources).slice(0, state.reference6079Sources.size - 1);
    state.reference6079Sources = new Set(trimmed);
  }

  state.score = 62;
  state.paranoia = 58;
  state.paranoiaVisualStage = 0;
  state.trustStage = getTrustStage(state.score);
  state.trustLockdownActive = false;
  state.trustTrialPhase = "idle";
  state.trustTrialHits = 0;
  state.trustTrialLog = [];
  state.storyStage = 1;
  state.dissidenceScore = Math.max(0, state.dissidenceScore - 10);
  state.dissidenceStage = 0;
  state.investigationStage = 0;
  state.menuRevealStage = 0;
  state.searchCount = Math.max(0, state.searchCount - 3);
  state.sensitiveSearchCount = Math.max(0, state.sensitiveSearchCount - 2);
  state.bankSecretsUnlocked = false;
  state.workSecretsUnlocked = false;
  state.healthSecretsUnlocked = false;
  state.travelSecretsUnlocked = false;
  state.rationSecretsUnlocked = false;
  state.storyPromptsShown.clear();
  state.loyalistTasks.clear();
  state.civicBadges.clear();
  state.workCorrectionValidated = false;
  state.workCameraPending = false;
  state.healthRecommendationsAccepted = false;
  state.travelRequestPending = false;
  state.travelScanPending = false;
  state.rationRequestPending = false;
  state.room101Unlocked = false;
  state.currentViewedRecordId = null;
  state.currentMessageThreadId = null;
  state.currentBankTransactionId = null;
  state.currentWorkRecordId = null;
  state.currentHealthRecordId = null;
  state.currentHealthMarkerId = null;
  state.currentTravelRecordId = null;
  state.currentRationRecordId = null;
  state.currentDashboardView = "home";
  state.hateSessionActive = false;
  state.hateClicks = 0;
  state.administrativeResetPending = false;
  if (workRecordGlitchTimer) {
    window.clearTimeout(workRecordGlitchTimer);
    workRecordGlitchTimer = 0;
  }
  if (workCameraTimer) {
    window.clearTimeout(workCameraTimer);
    workCameraTimer = 0;
  }
  if (archiveOriginalTimer) {
    window.clearTimeout(archiveOriginalTimer);
    archiveOriginalTimer = 0;
  }
  if (hateSessionTimer) {
    window.clearTimeout(hateSessionTimer);
    hateSessionTimer = 0;
  }
  if (eyeWarningTimer) {
    window.clearTimeout(eyeWarningTimer);
    eyeWarningTimer = 0;
  }
  elements.body.classList.remove("eye-warning");
  if (elements.hateTargetButton) {
    elements.hateTargetButton.hidden = true;
  }

  renderCitizenIdentity();
  updateScore(0);
  renderDefaultSearchResults();
  renderDocumentViewerPlaceholder();
  renderArchiveOverview();
  renderArchiveResultsDefault();
  renderArchiveViewerPlaceholder();
  renderBankTransactions();
  renderBankViewerPlaceholder();
  renderWorkOverview();
  renderWorkViewerPlaceholder();
  renderHealthOverview();
  renderHealthHistory();
  renderHealthMonitorState();
  renderHealthViewerPlaceholder();
  renderRationOverview();
  renderRationVouchers();
  renderRationRestrictions();
  renderRationCatalog();
  renderRationAnalysis();
  renderRationScoreScale();
  renderRationHistory();
  renderRationViewerPlaceholder();
  renderTravelAlerts();
  renderTravelOverview();
  renderTravelHistory();
  renderTravelViewerPlaceholder();
  renderMessageThreads();
  renderMessageViewerPlaceholder();
  renderPurchaseHistory();
  renderDissidentDossier();
  renderRoom101View();
  renderQuestGuidance();
  renderTrustLockdown();
  setDashboardView("home");
  elements.loginForm.reset();
  switchScreen(screens.auth);
  notify("Portail redémarré", "Votre dossier a été partiellement réinitialisé.");
}

function triggerAdministrativeArrest() {
  if (state.administrativeResetPending || state.room101Completed) {
    return;
  }

  state.administrativeResetPending = true;
  pushActivity("Arrestation administrative déclenchée. Une partie du dossier a été purgée.", true);
  notify("ARRESTATION ADMINISTRATIVE", "Votre score a atteint zéro. Redémarrage du portail.");
  window.setTimeout(() => {
    applyAdministrativeReset();
  }, 1600);
}

function updateTrustState() {
  const nextStage = getTrustStage();
  const lockdownActive = isTrustLockdownActive();

  if (nextStage === 6) {
    triggerAdministrativeArrest();
    return;
  }

  if (nextStage > state.trustStage) {
    for (let stage = state.trustStage + 1; stage <= nextStage; stage += 1) {
      if (stage === 1) {
        notify("Méfiance accrue", "Votre confiance citoyenne est passée sous 700.");
      }

      if (stage === 2) {
        notify("Restrictions", "Certaines fonctionnalités sont restreintes sous 500.");
      }

      if (stage === 3) {
        notify("Avertissement", "Votre dossier est descendu sous 300.");
      }

      if (stage === 4) {
        notify("Surveillance renforcée", "Votre profil est passé sous 150.");
      }

      if (stage === 5) {
        notify("Blocage partiel", "Plusieurs modules sont bloqués sous 50.");
      }
    }
  } else if (nextStage < state.trustStage) {
    notify("Réhabilitation provisoire", "Votre dossier retrouve temporairement une apparence conforme.");
  }

  if (lockdownActive && !state.trustLockdownActive) {
    state.trustLockdownActive = true;
    resetTrustLockdownTrial();
    notify("CONFIANCE CRITIQUE", "Tous les accès sont suspendus. Une épreuve de réhabilitation est obligatoire.");
    setDashboardView("home");
  } else if (!lockdownActive && state.trustLockdownActive) {
    state.trustLockdownActive = false;
    resetTrustLockdownTrial();
    notify("Accès rétabli", "Le registre vous autorise à nouveau un accès limité au portail.");
  }

  state.trustStage = nextStage;
  renderLoyaltyOverview();
  updateDissidenceMenuState();
  renderTrustLockdown();

  if (isRestrictedByTrust(state.currentDashboardView)) {
    setDashboardView("home");
    notify("Accès suspendu", "Votre niveau de confiance ne permet plus cette rubrique pour le moment.");
  }
}

function updateScore(delta, reason) {
  state.score = clamp(state.score + delta, 0, 100);
  elements.score.textContent = String(getDisplayedCitizenScore());
  elements.scoreFill.style.width = `${state.score}%`;
  elements.socialLevel.textContent = getSocialLevel(state.score);
  updateLockedModules();
  renderWorkOverview();
  renderHealthOverview();
  renderRationOverview();
  renderRationVouchers();
  renderRationRestrictions();
  renderRationAnalysis();
  renderRationScoreScale();
  renderTravelOverview();

  if (reason) {
    pushActivity(reason, delta < 0);
  }

  if (delta < 0) {
    state.paranoia = clamp(state.paranoia + Math.abs(delta) * 4, 0, 100);
  } else if (delta > 0) {
    state.paranoia = clamp(state.paranoia - Math.max(4, delta * 3), 0, 100);
  }

  updateParanoiaState();
  updateTrustState();
  syncLoyaltyButtons();
}

function escalateAtmosphere() {
  state.interactions += 1;

  if (state.interactions === 2) {
    notify("Trace système", "Cette recherche a été enregistrée.");
  }

  if (state.interactions === 4) {
    notify("Minilove", "Comportement suspect détecté.");
    pushActivity("Signal faible de crimipensée : motif conversationnel divergant.", true);
  }

  if (state.interactions === 6) {
    state.paranoia = clamp(state.paranoia + 10, 0, 100);
    updateParanoiaState();
    elements.targetStatus.textContent = "pattern instable";
    notify("Analyse", "Votre niveau de loyauté diminue.");
  }

  if (state.interactions === 8) {
    elements.ghostMessage.textContent =
      "Des paquets d'archives perdent leur cohérence. Un nom revient : Winston Smith.";
    notify("Corruption", "Archive résiduelle détectée dans les couches profondes.");
  }
}

function unlockClue(key) {
  if (state.cluesFound.has(key)) {
    return;
  }

  state.cluesFound.add(key);
  elements.clueStrip.innerHTML = `<span>Winston Smith : ${state.cluesFound.size}/3 fragments</span>`;
  renderArchiveOverview();

  if (state.cluesFound.size === 1) {
    elements.ghostMessage.textContent =
      "Une phrase surnage sous les corrections : “Les mots peuvent encore résister.”";
  }

  if (state.cluesFound.size === 2) {
    elements.ghostMessage.textContent =
      "Deux traces convergent. Quelqu'un a laissé un chemin dans les archives et la messagerie.";
  }

  if (state.cluesFound.size >= 3) {
    elements.ghostMessage.textContent =
      "Winston Smith n'est plus une erreur statistique. Une résistance cachée respire dans la machine.";
    elements.resistanceButton.classList.add("is-visible");
    notify("Fragment complet", "Un chemin clandestin vers la vérité est désormais visible.");
  }
}

function evaluateSearchSensitivity(query) {
  const normalizedQuery = normalizeText(query);
  return sensitiveSearchTerms.filter((term) => normalizedQuery.includes(term));
}

function handleSearchSurveillance(query, matches, resultCount, allowNarrativeUnlocks = true) {
  state.searchCount += 1;

  if (allowNarrativeUnlocks) {
    maybeUnlockBankSecrets(query, matches);
    maybeUnlockWorkSecrets(query, matches);
    maybeUnlockHealthSecrets(query, matches);
    maybeUnlockRationSecrets(query, matches);
    maybeUnlockTravelSecrets(query, matches);
  }

  const sensitive = matches.length > 0;
  const basePenalty = sensitive ? -5 : -2;
  updateScore(basePenalty, `Recherche exécutée : “${query}”.`);
  notify("Recherche enregistrée", "Recherche enregistrée.");
  notify("Analyse active", "Votre comportement est en cours d’analyse.");

  if (sensitive) {
    state.sensitiveSearchCount += 1;
    notify("Mot-clé sensible détecté", `Mot-clé sensible détecté : ${matches[0]}.`);
    notify("Consultation transmise", "Consultation transmise à la Police de la Pensée.");
    if (allowNarrativeUnlocks) {
      unlockClue("search-term");
    }
    addDissidence(Math.min(3, matches.length));
    if (allowNarrativeUnlocks) {
      matches.forEach((term) => registerSensitiveKeywordDiscovery(term));
    }
  }

  if (state.searchCount % 3 === 0 || sensitive) {
    notify("Score citoyen ajusté", "Score citoyen ajusté.");
  }

  if (sensitive && state.sensitiveSearchCount >= 3) {
    notify("Réprimande", "Votre curiosité nuit à la stabilité collective.");
    updateScore(-4, "Accumulation de recherches sensibles. Curiosité jugée nuisible.");
    state.paranoia = clamp(state.paranoia + 8, 0, 100);
    updateParanoiaState();
  }

  if (resultCount === 0) {
    pushActivity("Aucun dossier conforme trouvé pour cette formulation.", true);
  }

  renderArchiveOverview();
  escalateAtmosphere();

  if (sensitive) {
    maybeTriggerRareGlitch();
  }
}

// Actions utilisateur et mini-événements
function handleAction(actionName, delta) {
  const details = actionMap[actionName];
  if (!details) {
    return;
  }

  const loyalActionMap = {
    "work-stat": "work-stat",
    "work-report": "work-report",
    "work-bulletin": "work-bulletin",
    "message-comply": "message-comply",
    "ration-responsible": "ration-responsible",
    "travel-limit": "travel-limit",
    "control-propaganda": "control-propaganda",
    "report-suspicious": "report-suspicious",
  };

  const loyaltyTaskKey = loyalActionMap[actionName];
  if (loyaltyTaskKey) {
    if (!completeLoyaltyTask(loyaltyTaskKey, details.log, details.notice, delta)) {
      return;
    }
  } else {
    updateScore(delta, details.log);
    notify("Système central", details.notice);
  }

  escalateAtmosphere();

  if (actionName === "message-open") {
    setDashboardView("messages");
    openMessageThread(state.currentMessageThreadId || getVisibleMessageThreads()[0]?.id || "");
  }

  if (actionName === "health-scan") {
    setDashboardView("health");
    showHealthScanResult();
    notify("Analyse psychologique", "Analyse psychologique mise à jour.");
  }

  if (actionName === "health-anxiety") {
    setDashboardView("health");
    openHealthHistoryRecord("health-incident-45871", "déclaration d'anxiété");
    notify("Stress détecté", "Votre niveau de stress est supérieur à la moyenne nationale.");
  }

  if (actionName === "message-hidden") {
    setDashboardView("messages");
    openMessageThread("utilisateur-7481");
  }

  if (actionName === "bank-statement") {
    setDashboardView("bank");
    const visibleTransactions = getVisibleBankTransactions();
    const currentTransaction = getBankTransactionById(state.currentBankTransactionId);
    const nextTransaction =
      currentTransaction && (!currentTransaction.hidden || state.bankSecretsUnlocked)
        ? currentTransaction
        : visibleTransactions[0];
    openBankTransaction(nextTransaction?.id || "", "registre bancaire");
  }

  if (actionName === "bank-review") {
    setDashboardView("bank");
    openBankTransaction("tx-1984-05-28-archives", "contestation bancaire");
  }

  if (actionName === "work-stat") {
    setDashboardView("work");
    openWorkRecord("work-record-evaluation", "statistique validée");
  }

  if (actionName === "work-report") {
    setDashboardView("work");
    openWorkRecord("work-record-payroll", "rapport approuvé");
  }

  if (actionName === "work-bulletin") {
    setDashboardView("work");
    openWorkRecord("work-record-bulletin", "bulletin officiel");
  }

  if (actionName === "work-delay") {
    setDashboardView("work");
    openWorkRecord("work-record-evaluation", "déclaration de fatigue");
  }

  if (details.clue) {
    unlockClue(details.clue);
  }

  if (actionName === "message-comply") {
    setDashboardView("messages");
    openMessageThread("big-brother");
  }

  if (actionName === "ration-responsible") {
    setDashboardView("ration");
    elements.rationViewerTitle.textContent = "Consommation responsable";
    elements.rationViewerState.textContent = "Réduction volontaire";
    elements.rationViewer.innerHTML = `
      <article class="ration-request-result">
        <p>Votre consommation volontaire a été réduite de 15 %. Le ministère de l'Abondance enregistre votre discipline.</p>
      </article>
    `;
  }

  if (actionName === "travel-limit") {
    setDashboardView("travel");
    elements.travelViewerTitle.textContent = "Restriction volontaire";
    elements.travelViewerState.textContent = "Docilité enregistrée";
    elements.travelViewer.innerHTML = `
      <article class="travel-console-card">
        <div class="travel-console-card__field">
          <span>Instruction</span>
          <strong>Vous avez limité volontairement vos déplacements au District 12 pour aujourd'hui.</strong>
        </div>
      </article>
    `;
  }

  if (actionName === "control-view") {
    setDashboardView("control");
    if (elements.controlReportStatus) {
      elements.controlReportStatus.textContent =
        "Console profonde ouverte. Les observateurs vous regardent désormais à travers leurs propres registres.";
    }
  }
}

function finishHateSession(success) {
  if (hateSessionTimer) {
    window.clearTimeout(hateSessionTimer);
    hateSessionTimer = 0;
  }

  const clickCount = state.hateClicks;
  state.hateSessionActive = false;
  state.hateClicks = 0;

  if (elements.hateTargetButton) {
    elements.hateTargetButton.hidden = true;
  }

  if (success) {
    completeLoyaltyTask(
      "hate-session",
      "Participation à l'événement quotidien de haine enregistrée.",
      "Votre hostilité officielle a été jugée suffisante.",
      loyalistTaskDefinitions["hate-session"].reward
    );
  } else {
    notify("Participation incomplète", `Seulement ${clickCount}/14 impacts validés. Votre ferveur reste insuffisante.`);
    if (elements.controlHateStatus) {
      elements.controlHateStatus.textContent = `Participation incomplète : ${clickCount}/14 impacts validés.`;
    }
    syncLoyaltyButtons();
  }

  renderLoyaltyOverview();
}

function handleHateStart() {
  if (state.loyalistTasks.has("hate-session")) {
    notify("Participation archivée", "Les Deux Minutes de la Haine ont déjà été validées aujourd'hui.");
    return;
  }

  if (state.hateSessionActive) {
    return;
  }

  state.hateSessionActive = true;
  state.hateClicks = 0;
  if (elements.hateTargetButton) {
    elements.hateTargetButton.hidden = false;
  }
  if (elements.controlHateStatus) {
    elements.controlHateStatus.textContent = "Participation en cours : 0/14 impacts validés.";
  }
  syncLoyaltyButtons();
  notify("Deux Minutes de la Haine", "Exprimez rapidement votre ferveur contre l'ennemi du Parti.");
  hateSessionTimer = window.setTimeout(() => {
    finishHateSession(false);
  }, 8500);
}

function handleHateClick() {
  if (!state.hateSessionActive) {
    return;
  }

  state.hateClicks += 1;
  if (elements.controlHateStatus) {
    elements.controlHateStatus.textContent = `Participation en cours : ${state.hateClicks}/14 impacts validés.`;
  }

  if (state.hateClicks >= 14) {
    finishHateSession(true);
  }
}

// Flux d'écrans, immersion et caméra
function runScanSequence() {
  switchScreen(screens.scan);
  let percent = 0;
  let stepIndex = 0;

  elements.scanLog.innerHTML = "<li>Connexion au registre central...</li>";

  const timer = window.setInterval(() => {
    percent += Math.floor(Math.random() * 12) + 8;
    if (stepIndex < scanSteps.length) {
      const line = document.createElement("li");
      line.textContent = scanSteps[stepIndex];
      elements.scanLog.appendChild(line);
      stepIndex += 1;
    }

    percent = Math.min(percent, 100);
    elements.scanPercent.textContent = String(percent);
    elements.scanProgress.style.width = `${percent}%`;

    if (percent >= 100) {
      window.clearInterval(timer);
      window.setTimeout(() => {
        switchScreen(screens.dashboard);
        notify("Portail actif", "Toutes les couches de votre vie sont désormais connectées.");
        notify("OBJECTIF ACTUEL", "Commencez par Banque et Archives pour repérer la première incohérence.");
      }, 700);
    }
  }, 550);
}

function handleIntroConfirmation() {
  switchScreen(screens.auth);
  notify("Avis citoyen validé", "Le portail va maintenant demander votre conformité initiale.");
  window.setTimeout(() => {
    startCameraTracking();
  }, 300);
}

async function handleCitizenOath() {
  updateScore(2, "Lecture du serment enclenchée. Soumission vocale encouragée.");
  addDissidence(1);
  escalateAtmosphere();
  elements.voiceStatus.textContent = "Préparation de l'analyse vocale simulée...";
  notify("Serment citoyen", "Le texte doit être lu à voix haute pour renforcer la loyauté.");

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    elements.voiceStatus.textContent =
      "Micro indisponible. Simulation visuelle uniquement. Aucun son n'est enregistré.";
    state.paranoia = clamp(state.paranoia + 5, 0, 100);
    updateParanoiaState();
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.micAllowed = true;
    elements.voiceStatus.textContent = "Analyse vocale en cours...";
    notify("Analyse vocale", "Le navigateur a donné accès au micro. Flux immédiatement relâché.");

    // Placeholder futur : injecter ici un appel vers une API TTS comme ElevenLabs.

    const simulatedPhrase =
      state.questDiscoveries.has("memoire") || state.sensitiveSearchCount >= 2
        ? "Je me souviens"
        : "La vérité existe";

    window.setTimeout(() => {
      elements.voiceStatus.textContent = "Comparaison avec la base de données...";
    }, 700);

    window.setTimeout(() => {
      elements.voiceStatus.textContent = "Authentification idéologique...";
    }, 1450);

    window.setTimeout(() => {
      stream.getTracks().forEach((track) => track.stop());
      if (!state.questDiscoveries.has("voice-memory")) {
        elements.voiceStatus.textContent =
          `Variation sémantique simulée détectée : « ${simulatedPhrase} ». Aucun enregistrement n'a été conservé.`;
        markQuestDiscovery(
          "voice-memory",
          4,
          "Variation sémantique",
          "Une phrase interdite a semblé émerger pendant le serment."
        );
        if (simulatedPhrase.includes("souviens")) {
          markQuestDiscovery("memoire", 2, "Souvenir résiduel", "La mémoire persiste malgré le filtrage.");
        } else {
          markQuestDiscovery("winston", 2, "Trace de vérité", "Une vérité interdite a brièvement traversé le serment.");
        }
      } else {
        elements.voiceStatus.textContent =
          "Analyse terminée. Aucun enregistrement n'a été conservé.";
      }
      state.paranoia = clamp(state.paranoia + 12, 0, 100);
      updateParanoiaState();
      unlockClue("voice-oath");
    }, 2450);
  } catch (error) {
    elements.voiceStatus.textContent =
      "Autorisation refusée. La simulation continue sans accès au micro.";
    notify("Autorisation refusée", "Le serment a été évalué sans donnée vocale réelle.");
    state.paranoia = clamp(state.paranoia + 9, 0, 100);
    updateParanoiaState();
  }
}

function scheduleMediaPipeTracking() {
  queueCameraFrame((frameTime, metadata) => {
    if (!cameraLoopActive || state.cameraMode !== "mediapipe" || !faceLandmarker) {
      return;
    }

    try {
      if (elements.cameraFeed.readyState >= 2 && elements.cameraFeed.currentTime !== lastTrackedVideoTime) {
        const results = faceLandmarker.detectForVideo(elements.cameraFeed, getFrameTimestamp(frameTime, metadata));
        lastTrackedVideoTime = elements.cameraFeed.currentTime;
        const target = computeLandmarkTarget(results.faceLandmarks?.[0]);

        if (target) {
          lostFaceFrames = 0;
          applyEyeTarget(target.x, target.y);
          setTrackingTargetStatus("visage détecté");
        } else {
          setTrackingTargetStatus("visage perdu");
          handleTrackingMiss();
        }
      }
    } catch (error) {
      if (faceDetector) {
        state.cameraMode = "face-detector";
        lastTrackedVideoTime = -1;
        scheduleFaceDetectorTracking();
        return;
      }

      state.cameraMode = "motion";
      previousMotionFrame = null;
      lastTrackedVideoTime = -1;
      scheduleMotionTracking();
      return;
    }

    if (cameraLoopActive && state.cameraMode === "mediapipe") {
      scheduleMediaPipeTracking();
    }
  });
}

async function scheduleFaceDetectorTracking() {
  queueCameraFrame(async () => {
    if (!cameraLoopActive || state.cameraMode !== "face-detector") {
      return;
    }

    try {
      if (faceDetector && elements.cameraFeed.readyState >= 2 && elements.cameraFeed.currentTime !== lastTrackedVideoTime) {
        const faces = await faceDetector.detect(elements.cameraFeed);
        lastTrackedVideoTime = elements.cameraFeed.currentTime;

        if (faces.length > 0) {
          const face = faces[0];
          const centerX = face.boundingBox.x + (face.boundingBox.width / 2);
          const centerY = face.boundingBox.y + (face.boundingBox.height / 2);
          const offsetX = clamp(((centerX / elements.cameraFeed.videoWidth) - 0.5) * 2.15, -1, 1);
          const offsetY = clamp(((centerY / elements.cameraFeed.videoHeight) - 0.48) * 1.95, -1, 1);
          lostFaceFrames = 0;
          applyEyeTarget(offsetX, offsetY);
          setTrackingTargetStatus("visage détecté");
        } else {
          setTrackingTargetStatus("visage perdu");
          handleTrackingMiss();
        }
      }
    } catch (error) {
      state.cameraMode = "motion";
      previousMotionFrame = null;
      lastTrackedVideoTime = -1;
      scheduleMotionTracking();
      return;
    }

    if (cameraLoopActive && state.cameraMode === "face-detector") {
      void scheduleFaceDetectorTracking();
    }
  });
}

function scheduleMotionTracking() {
  queueCameraFrame(() => {
    if (!cameraLoopActive || state.cameraMode !== "motion") {
      return;
    }

    if (!motionContext || elements.cameraFeed.readyState < 2 || !elements.cameraFeed.videoWidth) {
      scheduleMotionTracking();
      return;
    }

    const sampleWidth = 120;
    const sampleHeight = 90;

    motionCanvas.width = sampleWidth;
    motionCanvas.height = sampleHeight;

    if (elements.cameraFeed.currentTime === lastTrackedVideoTime) {
      scheduleMotionTracking();
      return;
    }

    lastTrackedVideoTime = elements.cameraFeed.currentTime;
    motionContext.drawImage(elements.cameraFeed, 0, 0, sampleWidth, sampleHeight);
    const frame = motionContext.getImageData(0, 0, sampleWidth, sampleHeight).data;

    if (previousMotionFrame) {
      let weightedX = 0;
      let weightedY = 0;
      let activePixels = 0;

      for (let y = 0; y < sampleHeight; y += 1) {
        for (let x = 0; x < sampleWidth; x += 1) {
          const index = (y * sampleWidth + x) * 4;
          const currentLuma = (frame[index] + frame[index + 1] + frame[index + 2]) / 3;
          const previousLuma =
            (previousMotionFrame[index] + previousMotionFrame[index + 1] + previousMotionFrame[index + 2]) / 3;
          const diff = Math.abs(currentLuma - previousLuma);

          if (diff > 18) {
            weightedX += x;
            weightedY += y;
            activePixels += 1;
          }
        }
      }

      if (activePixels > 55) {
        const centerX = weightedX / activePixels;
        const centerY = weightedY / activePixels;
        const offsetX = normalizeTrackingAxis(((centerX / sampleWidth) - 0.5) * 1.9, MOTION_DEADZONE);
        const offsetY = normalizeTrackingAxis(((centerY / sampleHeight) - 0.5) * 1.7, MOTION_DEADZONE);
        lostFaceFrames = 0;
        applyEyeTarget(offsetX, offsetY);
        setTrackingTargetStatus("mouvement détecté");
      } else {
        setTrackingTargetStatus("surveillance");
        handleTrackingMiss();
      }
    }

    previousMotionFrame = new Uint8ClampedArray(frame);

    if (cameraLoopActive && state.cameraMode === "motion") {
      scheduleMotionTracking();
    }
  });
}

async function startCameraTracking() {
  if (state.cameraActive || state.cameraPending) {
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    updateCameraUi("Caméra indisponible dans ce navigateur.");
    return;
  }

  try {
    state.cameraPending = true;
    updateCameraUi("");
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: CAMERA_WIDTH_IDEAL },
        height: { ideal: CAMERA_HEIGHT_IDEAL },
        frameRate: { ideal: CAMERA_FRAME_RATE_IDEAL },
      },
      audio: false,
    });
    const [videoTrack] = cameraStream.getVideoTracks();
    if (videoTrack && "contentHint" in videoTrack) {
      videoTrack.contentHint = "detail";
    }
    elements.cameraFeed.srcObject = cameraStream;
    await elements.cameraFeed.play();
    await waitForVideoReady(elements.cameraFeed);
    state.cameraActive = true;
    cameraLoopActive = true;
    cancelCameraFrameLoop();
    previousMotionFrame = null;
    lastTrackedVideoTime = -1;
    resetEyeTarget();
    state.paranoia = clamp(state.paranoia + 12, 0, 100);
    updateParanoiaState();

    try {
      await ensureFaceLandmarker();
      state.cameraMode = "mediapipe";
      updateCameraUi("");
      scheduleMediaPipeTracking();
    } catch (mediaPipeError) {
      if (faceDetector) {
        state.cameraMode = "face-detector";
        updateCameraUi("");
        void scheduleFaceDetectorTracking();
        return;
      }

      state.cameraMode = "motion";
      updateCameraUi("");
      scheduleMotionTracking();
    }
  } catch (error) {
    const message = getCameraErrorMessage(error);
    updateCameraUi(message);
    state.cameraActive = false;
    state.cameraMode = "inactive";
  } finally {
    state.cameraPending = false;
    updateCameraUi(elements.cameraStatus.textContent);
  }
}

function stopCameraTracking() {
  cancelCameraFrameLoop();
  cameraLoopActive = false;
  state.cameraActive = false;
  state.cameraPending = false;
  state.cameraMode = "inactive";
  previousMotionFrame = null;
  lastTrackedVideoTime = -1;

  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }

  elements.cameraFeed.srcObject = null;
  resetEyeTarget();
  elements.targetStatus.textContent = getCitizenRegistryId().toLowerCase();
  updateCameraUi("");
}

function revealResistance() {
  state.revealed = true;
  elements.body.classList.add("reveal-mode");
  switchScreen(screens.reveal);
  notify("Signal libre", "La façade administrative vient de céder.");
}

// Recherche et branchement des interactions
function handleSearch(event) {
  event.preventDefault();
  const query = elements.searchInput.value.trim();
  setDashboardView("search");

  if (!query) {
    state.currentViewedRecordId = null;
    renderDefaultSearchResults();
    renderDocumentViewerPlaceholder();
    notify("Registre interne", "Saisissez un mot-clé pour interroger la base documentaire.");
    return;
  }

  const matches = evaluateSearchSensitivity(query);
  const requiredStage = getSearchRequiredStage(query);
  const currentStage = getStoryStage();
  if (currentStage < requiredStage) {
    const blockedMessage = getBlockedSearchMessage(requiredStage);
    setSearchFilterMode(true);
    renderSearchResults([], blockedMessage.meta, query, blockedMessage.empty);
    state.currentViewedRecordId = null;
    renderSearchScopedPlaceholder(query);
    handleSearchSurveillance(query, matches, 0, false);
    return;
  }

  const results = buildSearchResults(query);
  const visibleCount = results.length;
  const declassifiedCount = results.filter((record) => record.hidden).length;
  const metaMessage = declassifiedCount
    ? `${visibleCount} résultat(s) visibles. ${declassifiedCount} entrée(s) déclassées ont émergé brièvement de la couche effacée.`
    : `${visibleCount} résultat(s) visibles sur ${archiveRecords.length} dossiers synchronisés.`;

  setSearchFilterMode(true);
  renderSearchResults(results, metaMessage, query);

  const currentResultIds = new Set(results.map((record) => record.id));
  if (!state.currentViewedRecordId || !currentResultIds.has(state.currentViewedRecordId)) {
    state.currentViewedRecordId = null;
    renderSearchScopedPlaceholder(query);
  }

  handleSearchSurveillance(query, matches, results.length);
}

function handleArchiveSearch(event) {
  event.preventDefault();
  const query = elements.archiveSearchInput.value.trim();
  setDashboardView("archives");

  if (!query) {
    elements.archiveSearchNotice.textContent =
      "Moteur d'archives prêt. Toute consultation est conservée, comparée et réévaluée.";
    renderArchiveResultsDefault();
    renderArchiveViewerPlaceholder();
    notify("Archives", "Saisissez un mot-clé pour interroger les archives nationales.");
    return;
  }

  const matches = evaluateSearchSensitivity(query);
  const requiredStage = getSearchRequiredStage(query);
  const currentStage = getStoryStage();
  if (currentStage < requiredStage) {
    const blockedMessage = getBlockedSearchMessage(requiredStage);
    elements.archiveSearchNotice.textContent =
      "Recherche enregistrée. Le registre central refuse de divulguer cette couche à ce stade.";
    renderArchiveResults([], blockedMessage.meta, query, blockedMessage.empty);
    renderArchiveViewerPlaceholder();
    handleSearchSurveillance(query, matches, 0, false);
    return;
  }

  const results = buildSearchResults(query);
  const declassifiedCount = results.filter((record) => record.hidden).length;
  const metaMessage = declassifiedCount
    ? `${results.length} résultat(s) visibles. ${declassifiedCount} entrée(s) déclassées ont émergé brièvement de la couche effacée.`
    : `${results.length} résultat(s) archivistiques visibles. Les contradictions éventuelles demeurent sous surveillance.`;

  elements.archiveSearchNotice.textContent =
    "Recherche enregistrée. Historique de consultation mis à jour. Analyse comportementale en cours.";
  renderArchiveResults(results, metaMessage, query);
  renderArchiveViewerPlaceholder();
  handleSearchSurveillance(query, matches, results.length);
}

// Initialisation
function initEyeTracking() {
  moveEye(0, 0);
}

function initButtons() {
  elements.menuButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setDashboardView(button.dataset.view);
    });
  });

  document.querySelectorAll(".action-button").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.locked === "true") {
        notify("Accès refusé", "Votre niveau social ne permet pas cette opération.");
        state.paranoia = clamp(state.paranoia + 6, 0, 100);
        updateParanoiaState();
        return;
      }

      const delta = Number(button.dataset.score || 0);
      handleAction(button.dataset.action, delta);
    });
  });

  document.querySelectorAll(".document-button").forEach((button) => {
    button.addEventListener("click", () => {
      setDashboardView("search");
      openArchiveRecord(button.dataset.recordId, "module archives");
    });
  });

  elements.archiveRecentList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-archive-record-id]");
    if (!button) {
      return;
    }

    openArchiveRecord(button.dataset.archiveRecordId, "documents récents", "archives");
  });

  elements.archivePopularList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-archive-record-id]");
    if (!button) {
      return;
    }

    openArchiveRecord(button.dataset.archiveRecordId, "archives populaires", "archives");
  });

  elements.archiveJournalList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-archive-record-id]");
    if (!button) {
      return;
    }

    openArchiveRecord(button.dataset.archiveRecordId, "archives de journaux", "archives");
  });

  elements.archiveResults.addEventListener("click", (event) => {
    const button = event.target.closest("[data-record-id]");
    if (!button) {
      return;
    }

    openArchiveRecord(button.dataset.recordId, "archives nationales", "archives");
  });

  elements.archivePhotoGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-archive-photo-id]");
    if (!button) {
      return;
    }

    openArchivePhoto(button.dataset.archivePhotoId);
  });

  elements.archiveSecretBody.addEventListener("click", (event) => {
    const recordButton = event.target.closest("[data-archive-record-id]");
    if (recordButton) {
      openArchiveRecord(recordButton.dataset.archiveRecordId, "section Winston Smith", "archives");
      return;
    }

    const actionButton = event.target.closest("[data-archive-secret-action]");
    if (!actionButton) {
      return;
    }

    if (actionButton.dataset.archiveSecretAction === "open-original") {
      triggerArchiveOriginalSequence();
    }
  });

  if (elements.archiveSuggestionRow) {
    elements.archiveSuggestionRow.addEventListener("click", (event) => {
      const button = event.target.closest("[data-archive-query]");
      if (!button) {
        return;
      }

      elements.archiveSearchInput.value = button.dataset.archiveQuery || "";
      handleArchiveSearch(new Event("submit"));
    });
  }

  if (elements.searchSuggestionRow) {
    elements.searchSuggestionRow.addEventListener("click", (event) => {
      const button = event.target.closest("[data-search-suggestion]");
      if (!button) {
        return;
      }

      elements.searchInput.value = button.dataset.searchSuggestion || "";
      handleSearch(new Event("submit"));
    });
  }

  elements.workRecordList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-work-record-id]");
    if (!button) {
      return;
    }

    openWorkRecord(button.dataset.workRecordId);
  });

  elements.workViewer.addEventListener("click", (event) => {
    const button = event.target.closest("[data-work-viewer-action]");
    if (!button) {
      return;
    }

    if (button.dataset.workViewerAction === "validate-mission") {
      handleWorkMissionValidation();
    }
  });

  elements.bankTransactionList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-transaction-id]");
    if (!button) {
      return;
    }

    openBankTransaction(button.dataset.transactionId);
  });

  elements.healthHistoryList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-health-record-id]");
    if (!button) {
      return;
    }

    openHealthHistoryRecord(button.dataset.healthRecordId);
  });

  elements.healthBodyMap.addEventListener("click", (event) => {
    const button = event.target.closest("[data-health-marker-id]");
    if (!button) {
      return;
    }

    openHealthMarker(button.dataset.healthMarkerId);
  });

  elements.healthBodyMap.addEventListener("mouseover", (event) => {
    const button = event.target.closest("[data-health-marker-id]");
    if (!button) {
      return;
    }

    openHealthMarker(button.dataset.healthMarkerId);
  });

  elements.healthBodyMap.addEventListener("focusin", (event) => {
    const button = event.target.closest("[data-health-marker-id]");
    if (!button) {
      return;
    }

    openHealthMarker(button.dataset.healthMarkerId);
  });

  elements.rationHistoryList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-ration-record-id]");
    if (!button) {
      return;
    }

    openRationHistoryRecord(button.dataset.rationRecordId);
  });

  elements.travelHistoryList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-travel-record-id]");
    if (!button) {
      return;
    }

    openTravelHistoryRecord(button.dataset.travelRecordId);
  });

  elements.travelZoneGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-travel-zone-id]");
    if (!button) {
      return;
    }

    openTravelZone(button.dataset.travelZoneId);
  });

  elements.messageThreadList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-thread-id]");
    if (!button) {
      return;
    }

    openMessageThread(button.dataset.threadId);
  });

  elements.searchResults.addEventListener("click", (event) => {
    const button = event.target.closest("[data-record-id]");
    if (!button) {
      return;
    }

    openArchiveRecord(button.dataset.recordId, "registre interne");
  });

  if (elements.questHotspotHome) {
    elements.questHotspotHome.addEventListener("click", () => {
      consumeQuestHotspot("home");
    });
  }

  if (elements.questHotspotArchives) {
    elements.questHotspotArchives.addEventListener("click", () => {
      consumeQuestHotspot("archives");
    });
  }

  if (elements.hateStartButton) {
    elements.hateStartButton.addEventListener("click", handleHateStart);
  }

  if (elements.hateTargetButton) {
    elements.hateTargetButton.addEventListener("click", handleHateClick);
  }

  if (elements.trustLockdownAction) {
    elements.trustLockdownAction.addEventListener("click", handleTrustLockdownAction);
  }

  if (elements.trustLockdownTarget) {
    elements.trustLockdownTarget.addEventListener("click", handleTrustLockdownTargetClick);
  }
}

// Point d'entrée
function init() {
  updateScore(0);
  renderCitizenIdentity();
  updateParanoiaState();
  updateQuestVisibility();
  renderQuestGuidance();
  updateLockedModules();
  updateCameraUi("");
  initEyeTracking();
  initButtons();
  setDashboardView("home");
  renderDefaultSearchResults();
  renderDocumentViewerPlaceholder();
  renderArchiveOverview();
  renderArchiveResultsDefault();
  renderArchiveViewerPlaceholder();
  renderBankTransactions();
  renderBankViewerPlaceholder();
  renderWorkOverview();
  renderWorkViewerPlaceholder();
  renderHealthOverview();
  renderHealthHistory();
  renderHealthMonitorState();
  renderHealthViewerPlaceholder();
  renderRationOverview();
  renderRationVouchers();
  renderRationRestrictions();
  renderRationCatalog();
  renderRationAnalysis();
  renderRationScoreScale();
  renderRationHistory();
  renderRationViewerPlaceholder();
  renderTravelAlerts();
  renderTravelOverview();
  renderTravelHistory();
  renderTravelViewerPlaceholder();
  renderMessageThreads();
  renderMessageViewerPlaceholder();
  renderPurchaseHistory();
  renderDissidentDossier();
  renderRoom101View();
  renderQuestGuidance();
  renderLoyaltyOverview();
  syncLoyaltyButtons();
  renderTrustLockdown();
  renderEndgameFinale();

  elements.loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const citizenIdInput = document.getElementById("citizen-id");
    state.citizenId = citizenIdInput.value.trim().toUpperCase() || "BB-0000";
    renderCitizenIdentity();
    renderWorkOverview();
    renderHealthOverview();
    renderTravelOverview();
    pushActivity(`Session préparée pour ${state.citizenId}.`);
    runScanSequence();
  });

  elements.searchForm.addEventListener("submit", handleSearch);
  elements.archiveSearchForm.addEventListener("submit", handleArchiveSearch);
  elements.workMissionButton.addEventListener("click", handleWorkMissionValidation);
  elements.workCameraButton.addEventListener("click", handleWorkCameraReview);
  elements.healthRecommendButton.addEventListener("click", handleHealthRecommendations);
  elements.rationRequestForm.addEventListener("submit", handleRationRequest);
  elements.travelRequestForm.addEventListener("submit", handleTravelRequest);
  elements.travelScanButton.addEventListener("click", handleTravelPositionScan);
  elements.oathButton.addEventListener("click", handleCitizenOath);
  elements.room101OpenButton.addEventListener("click", startRoom101Sequence);
  elements.resistanceButton.addEventListener("click", revealResistance);
  elements.introConfirmButton.addEventListener("click", handleIntroConfirmation);
  elements.endingExplainButton.addEventListener("click", () => {
    elements.body.classList.remove("ending-mode");
    elements.body.classList.add("reveal-mode");
    switchScreen(screens.reveal);
  });
  elements.endingReturnButton.addEventListener("click", () => {
    elements.body.classList.remove("ending-mode", "reveal-mode");
    switchScreen(screens.dashboard);
    setDashboardView("home");
  });
  elements.restartButton.addEventListener("click", () => {
    elements.body.classList.remove("reveal-mode", "ending-mode");
    switchScreen(screens.dashboard);
    setDashboardView("home");
  });

  window.addEventListener("beforeunload", () => {
    stopCameraTracking();
  });

  window.setInterval(() => {
    refreshHealthRealtime();
  }, HEALTH_REALTIME_INTERVAL_MS);

  window.setInterval(() => {
    if (!screens.dashboard.classList.contains("screen--active")) {
      return;
    }

    if (state.currentDashboardView === "health") {
      const message = healthAmbientMessages[Math.floor(Math.random() * healthAmbientMessages.length)];
      notify("Monitoring sanitaire", message);
      return;
    }

    if (state.currentDashboardView === "work") {
      const message = workAmbientMessages[Math.floor(Math.random() * workAmbientMessages.length)];
      notify("Surveillance professionnelle", message);
      return;
    }

    if (state.currentDashboardView === "archives") {
      const message = archiveAmbientMessages[Math.floor(Math.random() * archiveAmbientMessages.length)];
      notify("Archives nationales", message);
      maybeTriggerRareGlitch();
      return;
    }

    const message = activityMessages[Math.floor(Math.random() * activityMessages.length)];
    notify("Observation passive", message);
    maybeTriggerRareGlitch();
  }, 17000);
}

init();
