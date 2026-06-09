(() => {
  // Notes de génération du corpus
  const categoryNotes = {
    Citoyens: "Classement civique destine au suivi de voisinage, de foyer et de presence ordinaire.",
    "Police de la Pensée": "Classement reserve aux indices de dissidence, de doute et de deviation narrative.",
    Banque: "Classement destine aux flux de credits, de retenues et de conformite financiere.",
    Travail: "Classement dedie au rendement, aux quotas et aux redistributions de poste.",
    Santé: "Classement medical visant l'ajustement des corps a l'ordre collectif.",
    Rationnement: "Classement logistique relie aux tickets, files et distributions regulees.",
    Déplacements: "Classement territorial utilise pour les parcours, permis et couvres-feux.",
    Archives: "Classement documentaire applique aux versions revisees et aux couches corrigees.",
    "Winston Smith": "Classement instable contenant des traces humaines anormalement persistantes.",
    Propagande: "Classement public destine a la cohesion, a l'enthousiasme et a l'acceptation.",
    Surveillance: "Classement d'observation continue recoupant gestes, voix et consultations.",
    Novlangue: "Classement lexical voue a la reduction du doute par la simplification verbale.",
  };

  const statusNotes = {
    public: "Diffusion autorisee sur terminaux citoyens standards.",
    restreint: "Consultation soumise a verification de niveau et d'utilite.",
    censuré: "Passages sensibles corriges avant restitution visuelle.",
    corrompu: "Integrite partielle. Segments deteriorees ou contradictoires.",
    supprimé: "Reference conservee. Corps documentaire retire de la couche officielle.",
  };

  function splitContentIntoLines(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .split(/(?<=[.!?])\s+/)
      .flatMap((chunk) => chunk.split(/\s*;\s*/))
      .map((chunk) => chunk.trim())
      .filter(Boolean);
  }

  function splitWords(text) {
    return String(text || "").trim().split(/\s+/).filter(Boolean);
  }

  function buildExpansionClauses(entry) {
    const keywordA = entry.keywords[0] || entry.category;
    const keywordB = entry.keywords[1] || entry.requiredLevel;
    const keywordC = entry.keywords[2] || entry.status;

    return [
      `Le bureau central associe ${keywordA} a une surveillance documentaire continue et a une verification retroactive des consultations terminales.`,
      `Chaque mention de ${keywordB} doit etre rapprochee des historiques bancaires, des horaires civiques et des variations d'attitude relevees localement.`,
      `Le redacteur de service precise que ${entry.category} demeure un champ sensible lorsqu'il croise ${keywordC} dans un contexte personnel.`,
      `Les agents habilites sont invites a maintenir un ton administratif stable afin d'eviter toute interpretation subjective du dossier presente.`,
      `Une copie partielle peut etre autorisee seulement si la transmission reste interne, motivee, numerotee et recoupee avec le registre quotidien.`,
      `Le systeme note qu'un usage trop curieux du document augmente le besoin de controle, meme en l'absence de faute explicite.`,
      `La chaine de validation confirme que la date ${entry.date} a ete conservee comme point d'ancrage pour les revisions ulterieures.`,
      `Tout rapprochement entre ce fichier et un souvenir prive doit etre immediatement corrige par une formulation orientee vers l'utilite collective.`,
      `Le statut ${entry.status} implique une lecture ralentie, des passages ajustes et une attention soutenue aux anomalies de coherence.`,
      `La section ${entry.requiredLevel} conserve le droit de suspendre l'acces si l'intention de lecture ne correspond plus a l'ordre attendu.`,
      `Le niveau ${entry.requiredScore} constitue un seuil de confiance minimale et non une garantie durable de comprehension autonome.`,
      `Les mots ${entry.keywords.join(", ")} servent de balises internes pour reconnecter ce dossier a d'autres couches administratives compatibles.`,
    ];
  }

  function expandLinesToWordTarget(lines, entry, targetWordCount) {
    const buckets = lines.map((line) => splitWords(line));
    const clauses = buildExpansionClauses(entry).map((clause) => splitWords(clause));
    let totalWords = buckets.reduce((sum, words) => sum + words.length, 0);
    let bucketIndex = 0;
    let clauseIndex = 0;

    while (totalWords < targetWordCount && clauses.length > 0) {
      const clauseWords = clauses[clauseIndex % clauses.length];
      const nextWord = clauseWords.shift();

      if (nextWord) {
        buckets[bucketIndex % buckets.length].push(nextWord);
        totalWords += 1;
        bucketIndex += 1;
      } else {
        clauseIndex += 1;
      }

      if (clauses.every((words) => words.length === 0)) {
        break;
      }
    }

    while (totalWords < targetWordCount) {
      const fallbackWord = entry.keywords[totalWords % entry.keywords.length] || "controle";
      buckets[bucketIndex % buckets.length].push(fallbackWord);
      totalWords += 1;
      bucketIndex += 1;
    }

    while (totalWords > targetWordCount) {
      const targetBucket = buckets[(bucketIndex - 1 + buckets.length) % buckets.length];
      if (targetBucket.length > 1) {
        targetBucket.pop();
        totalWords -= 1;
      }
      bucketIndex -= 1;
    }

    return buckets.map((words) => words.join(" "));
  }

  function buildTwentyLineContent(entry) {
    const baseLines = [
      `Reference dossier : ${entry.id.toUpperCase()}.`,
      `Intitule officiel : ${entry.title}.`,
      `Categorie de classement : ${entry.category}.`,
      `Date de consolidation : ${entry.date}.`,
      `Niveau d'acces requis : ${entry.requiredLevel}.`,
      `Seuil de confiance necessaire : ${entry.requiredScore}.`,
      `Statut documentaire : ${entry.status}.`,
      `Resume prioritaire : ${entry.summary}.`,
      ...splitContentIntoLines(entry.content),
      `Orientation ministerielle : ${categoryNotes[entry.category] || "Classement affecte a la stabilite collective."}`,
      `Directive de statut : ${statusNotes[entry.status] || "Statut non catalogue dans cette version."}`,
      `Mots-cles de rapprochement : ${entry.keywords.join(", ")}.`,
      `Canal de diffusion : ${entry.hidden ? "registre profond a indexation intermittente" : "registre standard a consultation journalisee"}.`,
      `Historique de consultation : ${entry.hidden ? "trace effacee puis reconstituee partiellement" : "trace archivee au registre central de terminal"}.`,
      `Observation de coherence : ${entry.hidden ? "anomalie residuelle persistante dans la couche de memoire" : "coherence globale maintenue sous supervision active"}.`,
      `Signal de vigilance : ${entry.keywords[0]} recoupe avec ${entry.keywords[1] || entry.category}.`,
      `Usage recommande : lecture administrative, verification retroactive, transmission controlee.`,
      `Note de cloture : toute copie ou recitation non mandatee modifie le profil citoyen.`,
    ];

    while (baseLines.length < 20) {
      const keyword = entry.keywords[baseLines.length % entry.keywords.length] || entry.category;
      baseLines.push(
        `Annexe automatique ${String(baseLines.length + 1).padStart(2, "0")} : le terme ${keyword} demeure lie au dossier ${entry.id}.`
      );
    }

    const twentyLines = baseLines.slice(0, 20);
    return expandLinesToWordTarget(twentyLines, entry, 300);
  }

  const record = ({
    id,
    title,
    category,
    date,
    requiredLevel,
    requiredScore,
    summary,
    content,
    status,
    keywords,
    hidden = false,
    revealTriggers = [],
    featured = false,
  }) => {
    const contentLines = buildTwentyLineContent({
      id,
      title,
      category,
      date,
      requiredLevel,
      requiredScore,
      summary,
      content,
      status,
      keywords,
      hidden,
    });

    return {
      id,
      title,
      category,
      date,
      requiredLevel,
      requiredScore,
      summary,
      contentLines,
      content: contentLines.join("\n"),
      status,
      keywords,
      hidden,
      revealTriggers,
      featured,
    };
  };

  // Catalogue principal des dossiers
  const records = [
    // Archives publiques
    record({
      id: "decret-54-b",
      title: "Decret 54-B / Stabilité comportementale",
      category: "Archives",
      date: "1984-01-05",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Texte cadre définissant la suppression administrative des notions jugées instables.",
      content: `Le confort collectif exige l'effacement progressif des formulations qui produisent une mémoire privée trop active.

Les notions de liberté, d'initiative personnelle et de vérité individuelle sont reclassées comme erreurs historiques susceptibles de troubler la cohésion civique.

Tout citoyen décrivant l'étouffement administratif comme une souffrance devra être réorienté vers une pédagogie de gratitude obligatoire.`,
      status: "censuré",
      keywords: ["decret", "stabilite", "comportement", "archives", "correction"],
      featured: true,
    }),

    // Dossiers citoyens
    record({
      id: "registre-citoyen-4402",
      title: "Registre citoyen 4402 / Cohabitation de palier",
      category: "Citoyens",
      date: "1984-01-12",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Synthèse des voisinages, horaires de présence et observations de couloir.",
      content: `Le palier 4402 signale un taux de retour au domicile satisfaisant entre 19 h 10 et 19 h 35.

Une variation de lumière a été relevée dans l'appartement 4402-C après extinction réglementaire. Le voisinage a été invité à décrire l'incident sans employer de termes émotionnels.

La cohabitation est jugée stable sous réserve d'une écoute renforcée lors des repas du soir.`,
      status: "public",
      keywords: ["citoyens", "palier", "cohabitation", "voisinage", "presence"],
      featured: true,
    }),
    record({
      id: "registre-famille-113",
      title: "Fiche foyer 113 / Discipline intrafamiliale",
      category: "Citoyens",
      date: "1984-01-21",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Contrôle du zèle idéologique des cellules familiales et de la parole des enfants.",
      content: `Le foyer 113 présente un enthousiasme scolaire supérieur à la moyenne du secteur.

Les enfants y dénoncent efficacement les hésitations lexicales des adultes. La mère a été félicitée pour avoir corrigé le mot mémoire en souvenir utile.

Le père demeure silencieux durant les bulletins de victoire. Une surveillance discrète est recommandée.`,
      status: "public",
      keywords: ["foyer", "famille", "discipline", "enfants", "zele"],
    }),
    record({
      id: "certificat-conformite-enfant",
      title: "Certificat de conformité juvénile / Classe 7",
      category: "Citoyens",
      date: "1984-02-02",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Rapport scolaire sur l'aptitude des mineurs à détecter les déviances domestiques.",
      content: `La classe 7 atteint 92 % de remontées spontanées concernant les formulations ambiguës entendues au domicile.

Les élèves les plus performants sont affectés à des jeux d'interrogation croisée où l'hésitation adulte est récompensée par un signalement immédiat.

Les familles insuffisamment coopératives seront réévaluées avant le prochain Mois de la Haine.`,
      status: "public",
      keywords: ["ecole", "enfant", "conformite", "signalement", "domicile"],
    }),

    // Police de la Pensée
    record({
      id: "pensee-corr-18",
      title: "Directive P-18 / Pré-détection de crimipensée",
      category: "Police de la Pensée",
      date: "1984-02-06",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Signes faibles recensés avant qu'une pensée dissidente ne s'articule.",
      content: `Les signes précoces incluent l'usage d'un silence prolongé avant d'approuver, une fatigue déclarée au moment des slogans et une curiosité administrative injustifiée.

La Police de la Pensée rappelle qu'une révolte n'apparaît jamais complète. Elle commence sous forme de comparaison intérieure ou de souvenir non validé.

Toute personne consultant ce dossier devra justifier sa curiosité par une fonction officielle.`,
      status: "restreint",
      keywords: ["police", "pensee", "crimipensee", "signes", "dissidence"],
    }),
    record({
      id: "protocole-interrogatoire-2",
      title: "Protocole d'entretien coercitif / Salle 2",
      category: "Police de la Pensée",
      date: "1984-02-11",
      requiredLevel: "INNER PARTY",
      requiredScore: 86,
      summary: "Cadre de questionnement progressif destiné à dissoudre la contradiction intime.",
      content: `L'entretien commence toujours par des détails neutres afin de reconstituer le mensonge à partir du calme.

Le sujet doit être amené à douter de sa propre chronologie avant toute confrontation documentaire. Une vérité personnelle affaiblie se remplace plus facilement par une version administrativement stable.

L'aveu final n'est complet que lorsque le sujet remercie l'institution de l'avoir corrigé.`,
      status: "restreint",
      keywords: ["interrogatoire", "salle 2", "coercitif", "aveu", "chronologie"],
    }),
    record({
      id: "liste-observation-9",
      title: "Liste d'observation 9 / Quartier Nord",
      category: "Police de la Pensée",
      date: "1984-02-18",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Noms, étages et routines des citoyens considérés comme trop introspectifs.",
      content: `Le quartier Nord concentre plusieurs profils à faible vocalisation patriotique.

Les sujets observés ferment leurs rideaux avant les bulletins du soir ou restent immobiles pendant les séquences de liesse collective. Ces comportements ne constituent pas encore une faute, mais un pré-incident.

Le registre devra être croisé avec les recherches documentaires et les demandes de déplacement.`,
      status: "censuré",
      keywords: ["observation", "quartier", "nord", "rideaux", "routine"],
    }),

    // Banque
    record({
      id: "banque-ledger-12",
      title: "Grand livre bancaire 12 / Flux de loyauté",
      category: "Banque",
      date: "1984-02-22",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Répartition des prélèvements civiques, bonus d'obéissance et retenues punitives.",
      content: `Les comptes centraux sont débités chaque semaine pour l'entretien des dispositifs de protection visuelle.

Les citoyens notés au-dessus de 80 bénéficient d'une réduction sur les retards de rationnement. Les profils instables voient leur solde figé sans notification préalable.

Toute contestation bancaire est analysée comme un refus de confiance dans la mécanique commune.`,
      status: "public",
      keywords: ["banque", "grand livre", "prelevement", "solde", "loyaute"],
    }),
    record({
      id: "compensation-loyale-3",
      title: "Circulaire financière 3 / Compensation loyale",
      category: "Banque",
      date: "1984-03-01",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Notice expliquant pourquoi les retenues sont un privilège de participation.",
      content: `Le Parti rappelle que la perte d'un avantage individuel constitue souvent le gain d'une stabilité collective.

Les citoyens invités à contribuer davantage au fonds de vigilance devront manifester une gratitude visible au guichet ou via le terminal officiel.

Le mot dette devra être remplacé dans la correspondance interne par contribution heureuse.`,
      status: "public",
      keywords: ["circulaire", "compensation", "dette", "contribution", "banque"],
    }),
    record({
      id: "dette-comportementale-77",
      title: "Compte 77 / Dette comportementale cumulative",
      category: "Banque",
      date: "1984-03-06",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Modèle liant achats, humeur déclarée et accès aux crédits quotidiens.",
      content: `Les achats inhabituels, comme le papier vierge ou les rasoirs non distribués, génèrent une dette de confiance temporaire.

Cette dette peut être compensée par des manifestations publiques d'adhésion, des dénonciations utiles ou une hausse volontaire des heures de travail.

Les profils corrélés au doute ne doivent pas être informés de la formule exacte de calcul.`,
      status: "restreint",
      keywords: ["dette", "comportementale", "achats", "credit", "calcul"],
    }),

    // Travail
    record({
      id: "quota-revision-88",
      title: "Quota Miniver 88 / Réécriture hebdomadaire",
      category: "Travail",
      date: "1984-03-10",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Objectifs de correction des archives et suppression des contradictions de presse.",
      content: `Chaque agent du Ministère de la Vérité doit corriger un volume minimal de références devenues obsolètes.

Les versions antérieures ne sont pas fausses. Elles sont inadaptées au présent et doivent être remplacées par des formulations plus calmes, plus utiles, plus exactes administrativement.

Le retard chronique dans les quotas signale une mémoire trop personnelle du texte original.`,
      status: "public",
      keywords: ["travail", "miniver", "quota", "reecriture", "archives"],
    }),
    record({
      id: "planning-reaffectation-24",
      title: "Planning 24 / Réaffectation des agents lents",
      category: "Travail",
      date: "1984-03-17",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Tableau de redistribution des employés exprimant une fatigue récurrente.",
      content: `Les agents dont le rendement descend sous 72 % sont déplacés vers des cellules moins bavardes et plus surveillées.

La fatigue verbalisée n'est pas un symptôme médical, mais un indicateur de résistance passive au rythme de l'Etat.

Les cas persistants peuvent être transférés vers des sessions de gratitude corrective.`,
      status: "restreint",
      keywords: ["planning", "reaffectation", "agents", "fatigue", "rendement"],
    }),
    record({
      id: "bulletin-rendement-19",
      title: "Bulletin de rendement 19 / Poste d'archives",
      category: "Travail",
      date: "1984-03-21",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Mesure du débit de correction, des pauses visuelles et des hésitations au clavier.",
      content: `Le rendement ne s'évalue plus au nombre d'heures, mais à la régularité de l'obéissance gestuelle.

Les pauses au-dessus de trois secondes devant un paragraphe supprimé sont comptabilisées comme ralentissement affectif.

Les opérateurs sont priés de ne jamais relire une version détruite sans motif de service certifié.`,
      status: "censuré",
      keywords: ["rendement", "archives", "clavier", "hesitation", "travail"],
    }),

    // Santé
    record({
      id: "sante-sommeil-4",
      title: "Bilan sanitaire 4 / Sommeil réglementaire",
      category: "Santé",
      date: "1984-03-25",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Recommandations sur la durée du repos et la réduction des rêves non productifs.",
      content: `Le sommeil utile doit rester court, profond et pauvre en images.

Les citoyens décrivant des souvenirs trop nets au réveil seront orientés vers un protocole de respiration dirigée et d'épuisement méthodique.

Le repos n'est pas un droit. C'est une maintenance au service du jour suivant.`,
      status: "public",
      keywords: ["sante", "sommeil", "reves", "repos", "maintenance"],
    }),
    record({
      id: "dossier-sedation-11",
      title: "Dossier sedation 11 / Agitation idéologique",
      category: "Santé",
      date: "1984-04-01",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Usage pharmacologique léger face aux pics de nervosité doctrinale.",
      content: `Les sujets présentant une fréquence cardiaque instable durant la Deux Minutes de la Haine peuvent recevoir une sédation préventive.

L'objectif n'est pas de soigner, mais d'abaisser la friction entre émotion individuelle et besoin collectif.

Toute demande autonome de traitement doit être lue comme un désir de conserver une vérité privée du corps.`,
      status: "restreint",
      keywords: ["sedation", "agitation", "ideologique", "sante", "traitement"],
    }),
    record({
      id: "fiche-thermoregulation-5",
      title: "Fiche médicale 5 / Thermorégulation hivernale",
      category: "Santé",
      date: "1984-04-03",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Notice officielle justifiant le froid intérieur comme facteur de discipline.",
      content: `Une température basse améliore la vigilance, réduit les conversations inutiles et favorise la gratitude envers chaque ration de chaleur.

Les plaintes récurrentes à propos du froid devront être rapprochées des demandes de couverture et des achats textiles non prévus.

Le confort durable diminue la disponibilité à l'effort.`,
      status: "public",
      keywords: ["thermoregulation", "froid", "discipline", "plaintes", "sante"],
    }),

    // Rationnement
    record({
      id: "ration-viande-31",
      title: "Rationnement 31 / Réduction protéique transitoire",
      category: "Rationnement",
      date: "1984-04-08",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Ajustement présenté comme une victoire logistique et morale.",
      content: `La réduction de viande de la semaine doit être annoncée comme un succès de prévoyance.

Les citoyens les plus loyaux comprendront qu'un manque partagé vaut mieux qu'une abondance mal distribuée.

Les files d'attente devront rester silencieuses. Les conversations sur l'avant sont découragées.`,
      status: "public",
      keywords: ["rationnement", "viande", "reduction", "files", "logistique"],
    }),
    record({
      id: "ticket-gin-22",
      title: "Ticket rouge 22 / Distribution de gin",
      category: "Rationnement",
      date: "1984-04-10",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Procédure de remise des doses exceptionnelles après mobilisation émotionnelle.",
      content: `Le gin de victoire n'est remis qu'après validation de présence aux séquences d'enthousiasme collectif.

Les bénéficiaires doivent montrer un visage dégagé et une parole ferme lors du retrait.

Les quantités manquantes ne doivent pas être comptées publiquement.`,
      status: "public",
      keywords: ["gin", "ticket rouge", "distribution", "ration", "victoire"],
    }),
    record({
      id: "file-cacao-8",
      title: "Rapport de file 8 / Cacao interrompu",
      category: "Rationnement",
      date: "1984-04-13",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Compte rendu d'un arrêt de distribution et des réactions faciales observées.",
      content: `La coupure de cacao du secteur 8 a provoqué plusieurs micro-expressions de déception non verbalisée.

Les profils ayant quitté la file avant l'annonce officielle ont été recoupés avec les historiques de plaintes domestiques.

La patience visible est désormais un critère d'attribution secondaire.`,
      status: "censuré",
      keywords: ["cacao", "file", "distribution", "reaction", "rationnement"],
    }),

    // Déplacements
    record({
      id: "permis-zone-4",
      title: "Permis Zone 4 / Traversée conditionnelle",
      category: "Déplacements",
      date: "1984-04-15",
      requiredLevel: "OUTER PARTY",
      requiredScore: 55,
      summary: "Demandes de circulation inter-zones avec motif professionnel uniquement.",
      content: `La Zone 4 n'est accessible que pour les réaffectations de travail et les convocations médicales validées.

Les trajets à motif personnel augmentent mécaniquement le coefficient de curiosité et doivent être rares, clairs, justifiés.

Les agents de contrôle conservent le droit d'écourter une autorisation sans explication.`,
      status: "restreint",
      keywords: ["deplacements", "zone 4", "permis", "circulation", "motif"],
    }),
    record({
      id: "couvre-feu-17",
      title: "Directive couvre-feu 17 / Fenêtres allumées",
      category: "Déplacements",
      date: "1984-04-18",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Rappel des heures de visibilité acceptable dans les logements urbains.",
      content: `Après 21 h 30, toute fenêtre éclairée est présumée occupée par une activité pouvant être observée.

Les déplacements tardifs entre pièces doivent rester limités et sans attroupement domestique.

Un appartement calme aide le quartier entier à dormir dans l'ordre.`,
      status: "public",
      keywords: ["couvre-feu", "fenetres", "deplacements", "visibilite", "domicile"],
    }),
    record({
      id: "trajet-ouvrier-62",
      title: "Trajet ouvrier 62 / Itinéraire optimisé",
      category: "Déplacements",
      date: "1984-04-21",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Carte imposée pour réduire les croisements sociaux improductifs.",
      content: `Le trajet 62 répartit les flux de travailleurs afin d'éviter les regroupements, les détours et les conversations latérales.

Les arrêts non prévus le long du parcours sont enregistrés comme volonté d'espace non supervisé.

L'itinéraire le plus court n'est pas toujours le plus sain pour la collectivité.`,
      status: "public",
      keywords: ["trajet", "ouvrier", "itineraire", "croisements", "deplacements"],
    }),

    // Traces Winston / archives sensibles
    record({
      id: "ws-6079-repare",
      title: "Dossier WS-6079 / Entrée réparée",
      category: "Winston Smith",
      date: "1984-04-24",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Fiche partiellement restaurée d'un employé d'archives présentant une mémoire persistante.",
      content: `Sujet: Winston Smith. Affectation: archives. Symptôme principal: persistance d'une mémoire non alignée.

Plusieurs corrections manuelles ont été détectées autour des références 2 + 2 et du terme vérité. Les versions antérieures ont été replacées, puis effacées de nouveau.

Note de service: si le sujet compare deux journaux datés du même jour, interrompre la conversation avant qu'elle ne prenne forme.`,
      status: "corrompu",
      keywords: ["winston", "smith", "archives", "6079", "memoire"],
      revealTriggers: ["winston", "smith", "archive 6079", "memoire", "verite"],
      featured: true,
    }),
    record({
      id: "historique-achats-quartier-aerien",
      title: "Historique achats / Quartier aérien",
      category: "Archives",
      date: "1984-04-26",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Inventaire des achats validés, ajustés ou effacés dans le registre de secteur.",
      content: `Ration de gin de victoire: validée. Tabac: réduit pour optimisation civique.

Une demande de papier vierge a été effacée après rapprochement avec un poste d'archives. L'effacement a été approuvé comme correction de confort collectif.

La chambre au-dessus du magasin n'existe pas dans ce registre.`,
      status: "censuré",
      keywords: ["achats", "quartier", "papier vierge", "registre", "archives"],
      featured: true,
    }),
    record({
      id: "revision-photo-14",
      title: "Révision iconographique 14 / Personnes retirées",
      category: "Archives",
      date: "1984-04-29",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Consignes pour corriger des photographies contenant des présences devenues inexactes.",
      content: `Une image n'est pas falsifiée lorsqu'elle est corrigée. Elle est ramenée à son état loyal.

Les visages retirés devront laisser derrière eux une composition visuelle naturelle. Aucun contour, aucune ombre, aucune mémoire de contact.

Tout opérateur troublé par une disparition nette doit être réaffecté temporairement.`,
      status: "restreint",
      keywords: ["photo", "revision", "personnes retirees", "archives", "image"],
    }),

    // Propagande
    record({
      id: "registre-minute-haine-12",
      title: "Procès-verbal 12 / Deux Minutes de la Haine",
      category: "Propagande",
      date: "1984-05-01",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Compte rendu d'intensité, de volume vocal et de cohésion des participants.",
      content: `La séance du 1er mai a atteint un niveau de projection vocale satisfaisant dans sept blocs sur neuf.

Les participants silencieux ont été notés sans interruption de la cérémonie afin de préserver l'unité visuelle de la salle.

La haine correctement dirigée allège les pensées non utiles.`,
      status: "public",
      keywords: ["haine", "propagande", "volume vocal", "ceremonie", "cohesion"],
    }),
    record({
      id: "affiche-protection-9",
      title: "Affiche 9 / Big Brother vous protège",
      category: "Propagande",
      date: "1984-05-03",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Argumentaire d'affichage sur la sécurité offerte par l'observation continue.",
      content: `Le regard permanent réduit la solitude décisionnelle du citoyen.

L'affiche doit associer protection, chaleur institutionnelle et disparition sereine du doute.

La liberté visuelle du passant n'est pas un objectif de campagne.`,
      status: "censuré",
      keywords: ["affiche", "protection", "big brother", "propagande", "surveillance"],
    }),
    record({
      id: "guide-enthousiasme-2",
      title: "Guide d'enthousiasme 2 / Réponses faciales",
      category: "Propagande",
      date: "1984-05-06",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Postures recommandées lors des annonces de victoires et de réductions volontaires.",
      content: `Sourire bref à l'annonce des gains, gravité honorée à l'annonce des sacrifices.

Le visage doit confirmer que le citoyen comprend avant même d'avoir reçu toutes les données.

L'hésitation oculaire prolongée reste interprétable comme résistance intérieure.`,
      status: "public",
      keywords: ["enthousiasme", "visage", "victoire", "sacrifices", "propagande"],
    }),
    record({
      id: "bulletin-victoire-6",
      title: "Bulletin de victoire 6 / Production excédentaire",
      category: "Propagande",
      date: "1984-05-09",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Annonce révisée d'une hausse de production malgré des chiffres antérieurs différents.",
      content: `Les chiffres de victoire doivent rester simples, élevés et immédiatement mémorisables.

Si un citoyen évoque une donnée antérieure incompatible, il convient de corriger d'abord son ton, puis sa source.

Une vérité trop détaillée fatigue l'adhésion.`,
      status: "censuré",
      keywords: ["victoire", "production", "chiffres", "propagande", "source"],
    }),

    // Surveillance
    record({
      id: "capteurs-palier-11",
      title: "Capteurs palier 11 / Fluctuations nocturnes",
      category: "Surveillance",
      date: "1984-05-12",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Mesures des bruits de portes, temps d'ouverture et regroupements d'étage.",
      content: `Les capteurs du palier 11 signalent trois ouvertures prolongées après extinction réglementaire.

Les données acoustiques indiquent une baisse du volume de voix au moment où le mot camarade est prononcé.

Un silence soudain vaut souvent plus qu'une phrase complète.`,
      status: "public",
      keywords: ["surveillance", "capteurs", "palier", "bruits", "nocturnes"],
    }),
    record({
      id: "ecoute-domestique-5",
      title: "Ecoute domestique 5 / Salon principal",
      category: "Surveillance",
      date: "1984-05-14",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Fragments vocaux captés autour des repas et des bulletins de guerre.",
      content: `La pièce principale reste l'espace de vérité involontaire le plus productif.

Les conversations basses après les slogans sont prioritaires dans le tri. Les soupirs, les silences et les reprises de souffle reçoivent un coefficient supérieur aux mots explicites.

Le système recommande d'archiver sans écouter deux fois.`,
      status: "restreint",
      keywords: ["ecoute", "domestique", "salon", "repas", "fragments"],
    }),
    record({
      id: "audit-geste-42",
      title: "Audit gestuel 42 / Main dominante",
      category: "Surveillance",
      date: "1984-05-17",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Observation des micro-gestes devant les terminaux et au retrait des rations.",
      content: `Les citoyens les plus stables déplacent la main dominante avec une économie régulière.

Un ralentissement au moment de signer, une crispation avant de valider ou un regard hors champ sont désormais intégrés aux profils de loyauté.

Le corps anticipe souvent ce que la bouche n'avoue pas encore.`,
      status: "public",
      keywords: ["audit", "geste", "main", "terminal", "loyaute"],
    }),

    // Novlangue
    record({
      id: "lexique-bonparler",
      title: "Lexique Novlangue / Bonparler usuel",
      category: "Novlangue",
      date: "1984-05-19",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Répertoire des termes simplifiés pour réduire les nuances inutiles.",
      content: `Doubplusbon remplace toute gradation affective complexe jugée superflue.

Ownlife désigne la tentation de se réserver un espace mental sans fonction collective.

Chaque mot retiré raccourcit le chemin qui mène à la révolte.`,
      status: "censuré",
      keywords: ["novlangue", "bonparler", "doubplusbon", "ownlife", "lexique"],
    }),
    record({
      id: "note-doubleplusbon-3",
      title: "Note pédagogique 3 / Doubplusbon",
      category: "Novlangue",
      date: "1984-05-21",
      requiredLevel: "PUBLIC",
      requiredScore: 0,
      summary: "Usage recommandé des intensifs uniques dans les rapports de satisfaction.",
      content: `L'adjectif doubplusbon permet de supprimer les nuances, les hésitations et les comparaisons.

Plus la langue se contracte, moins l'esprit dispose de surfaces pour douter.

L'ancienne richesse verbale favorise la vérité intime, donc la dispersion.`,
      status: "public",
      keywords: ["doubplusbon", "pedagogie", "intensif", "novlangue", "rapports"],
    }),
    record({
      id: "manuel-rectification-langagiere",
      title: "Manuel de rectification langagière / Edition 7",
      category: "Novlangue",
      date: "1984-05-24",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Instructions pour neutraliser un vocabulaire trop personnel dans les rapports.",
      content: `Les mots souvenir, vérité, choix et secret devront être remplacés par des formulations orientées vers l'utilité.

Toute phrase contenant deux causes humaines distinctes devra être simplifiée jusqu'à ne porter qu'un seul centre de responsabilité.

L'écriture disciplinée est une surveillance intérieure rendue élégante.`,
      status: "censuré",
      keywords: ["manuel", "rectification", "langage", "novlangue", "rapport"],
    }),

    // Dossiers cachés Winston Smith
    record({
      id: "index-winston-omega",
      title: "Index OMEGA / Winston Smith",
      category: "Winston Smith",
      date: "1984-05-26",
      requiredLevel: "INNER PARTY",
      requiredScore: 86,
      summary: "Index fragmentaire d'un sujet dont le nom persiste malgré plusieurs purges.",
      content: `Le nom Winston Smith réapparaît dans des marges détruites, des tickets bancaires annulés et des résumés d'archives manuellement corrigés.

Quelqu'un a tenté de laisser une suite: chambre, papier, mémoire, Julia.

La ligne finale ne contient plus qu'une forme presque lisible: si vous lisez ceci, la vérité n'a pas totalement disparu.`,
      status: "corrompu",
      keywords: ["winston", "smith", "omega", "purge", "memoire"],
      hidden: true,
      revealTriggers: ["winston", "smith", "memoire", "archive 6079", "verite"],
    }),
    record({
      id: "fragment-julia-17",
      title: "Fragment 17 / Julia / Message déclassé",
      category: "Winston Smith",
      date: "1984-05-27",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Message incomplet attribué à une correspondance retirée du circuit normal.",
      content: `Je n'écris pas ton nom ici. Les murs recopient. Le magasin a encore une pièce au-dessus si l'on oublie de regarder l'escalier.

Ils peuvent corriger les dates, pas la sensation de les avoir déjà vues autrement.

Si tu demandes Julia à voix haute, le système te répondra qu'elle n'a jamais existé.`,
      status: "corrompu",
      keywords: ["julia", "message", "magasin", "escalier", "winston"],
      hidden: true,
      revealTriggers: ["julia", "winston", "smith", "memoire"],
    }),

    // Archives cachées liées au dossier 6079
    record({
      id: "entree-6079-palier",
      title: "Entrée 6079 / Index de palier corrigé",
      category: "Archives",
      date: "1984-05-27",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Référence anodine 6079 réinjectée dans un registre de circulation interne.",
      content: `L'entrée 6079 semble d'abord administrative, presque vide, comme si elle avait été placée pour ne rien dire.

Sous la couche visible, trois graphies apparaissent puis se brisent: W███on Sm██h, Wi██ton █mith, Winst██ S████.

Le numéro demeure banal sur la première ligne, mais les marges suggèrent qu'il servait à raccrocher un nom que le système refuse encore d'afficher entièrement.`,
      status: "corrompu",
      keywords: ["6079", "index", "palier", "winston", "smith"],
      hidden: true,
      revealTriggers: ["6079", "archive 6079", "smith"],
    }),
    record({
      id: "fragment-identite-winston-a",
      title: "Fragment d'identité A / W███on Sm██h",
      category: "Winston Smith",
      date: "1984-05-28",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Fragment de dossier laissant apparaître une identité presque reconstituée.",
      content: `Le sujet y est nommé de trois manières incompatibles: W███on Sm██h, Wi██ton █mith et Winst██ S████.

Le service de correction a tenté d'effacer la profession, mais le mot archiviste réapparaît dans les couches basses chaque fois qu'un opérateur cherche Winston ou Smith.

Une note de marge indique que la suppression complète reste impossible tant qu'une mémoire extérieure au système continue de recoller les fragments.`,
      status: "corrompu",
      keywords: ["winston", "smith", "identite", "archiviste", "memoire"],
      hidden: true,
      revealTriggers: ["winston", "smith", "6079", "memoire"],
    }),
    record({
      id: "canal-julia-451",
      title: "Canal Julia_451 / Relais effacé",
      category: "Archives",
      date: "1984-05-28",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Trace archivistique d'un canal de messagerie retiré de la couche citoyenne visible.",
      content: `Le compte Julia_451 a été purgé du registre principal, mais des fragments subsistent dans les sauvegardes grises du ministère.

Plusieurs lignes sont encore lisibles: Ils ont essayé de l'effacer. Il existe encore. Cherche dans les archives. Ne fais confiance à personne.

Le canal J-451 ne contient aucun destinataire stable, comme si chaque message avait été envoyé vers quelqu'un qui n'aurait jamais dû pouvoir le recevoir.`,
      status: "censuré",
      keywords: ["julia", "451", "messagerie", "trace", "archives"],
      hidden: true,
      revealTriggers: ["julia", "451", "smith", "memoire"],
    }),
    record({
      id: "memoire-6079-annexe",
      title: "Annexe 6079 / Mémoire non alignée",
      category: "Winston Smith",
      date: "1984-05-28",
      requiredLevel: "INNER PARTY",
      requiredScore: 86,
      summary: "Addendum clinique sur la persistance de souvenirs incompatibles avec les éditions officielles.",
      content: `Le sujet affirme se rappeler des faits antérieurs dont aucun support loyal ne confirme désormais l'existence.

Au lieu d'oublier, il compare. Au lieu de corriger sa pensée, il cherche des archives, des photos, des mots entiers.

La mémoire devient dangereuse lorsqu'elle exige une vérité extérieure au Parti.`,
      status: "restreint",
      keywords: ["memoire", "6079", "souvenirs", "verite", "archives"],
      hidden: true,
      revealTriggers: ["memoire", "archive 6079", "verite", "smith"],
    }),

    // Surveillance terminale
    record({
      id: "protocole-1013-salle",
      title: "Protocole 1013 / Préaccès Salle 101",
      category: "Surveillance",
      date: "1984-05-29",
      requiredLevel: "INNER PARTY",
      requiredScore: 86,
      summary: "Document confidentiel décrivant une procédure d'isolement narrative réservée aux sujets persistants.",
      content: `Le protocole 1013 n'est jamais cité dans les documents publics, mais il apparaît à proximité des sujets que la correction simple ne suffit plus à stabiliser.

Une ligne évoque une salle où l'on ne détruit pas les personnes: on les remplace, puis on réutilise leur absence comme preuve administrative.

Le dernier alinéa associe Winston, Julia et le numéro 6079 à une séquence terminale dont la destination exacte demeure volontairement incomplète.`,
      status: "restreint",
      keywords: ["1013", "salle 101", "protocole", "winston", "6079"],
      hidden: true,
      revealTriggers: ["1013", "chambre 101", "winston", "6079"],
    }),
    record({
      id: "verite-sous-sol",
      title: "Sous-sol A / Chambre de vérité",
      category: "Winston Smith",
      date: "1984-05-29",
      requiredLevel: "INNER PARTY",
      requiredScore: 86,
      summary: "Référence non indexée à un espace de conservation des contradictions non détruites.",
      content: `Si une contradiction doit être montrée, elle doit l'être sous contrôle, sans témoin libre, sans possibilité de fuite.

Plusieurs opérateurs ont mentionné un sous-sol où certaines versions seraient conservées avant destruction définitive.

Le dernier paragraphe est absent. Le système indique qu'il n'a jamais été rédigé.`,
      status: "supprimé",
      keywords: ["verite", "sous-sol", "contradictions", "conservation", "winston"],
      hidden: true,
      revealTriggers: ["verite", "memoire", "winston", "archive 6079"],
    }),
    record({
      id: "chambre-au-dessus-magasin",
      title: "Pièce au-dessus du magasin / Référence interdite",
      category: "Winston Smith",
      date: "1984-05-30",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Emplacement évoqué dans plusieurs fragments pourtant absents des cartes de quartier.",
      content: `Le registre topographique nie l'existence de cette chambre.

Pourtant trois documents effacés mentionnent une table, un lit, une fenêtre et l'illusion fragile d'un lieu sans écran.

Le nom du magasin a été retiré, mais la poussière de la phrase demeure.`,
      status: "censuré",
      keywords: ["magasin", "chambre", "piece", "sans ecran", "winston"],
      hidden: true,
      revealTriggers: ["winston", "julia", "smith", "memoire"],
    }),
    record({
      id: "journal-trace-2plus2",
      title: "Trace manuscrite / 2 + 2",
      category: "Winston Smith",
      date: "1984-05-31",
      requiredLevel: "INNER PARTY",
      requiredScore: 86,
      summary: "Notation résiduelle d'une équation utilisée comme test de soumission cognitive.",
      content: `La formule la plus simple devient la plus dangereuse lorsqu'elle cesse d'obéir.

Le document original semble avoir contenu une phrase complète sur les nombres, puis un mot sur la liberté, puis un aveu.

Il ne reste qu'un sillon noir à l'endroit où l'écriture insistait.`,
      status: "corrompu",
      keywords: ["2+2", "journal", "trace", "liberte", "winston"],
      hidden: true,
      revealTriggers: ["winston", "verite", "memoire", "archive 6079"],
    }),

    // Synthèse policière profonde
    record({
      id: "synthese-police-smith",
      title: "Synthèse Minilove / Sujet Smith",
      category: "Police de la Pensée",
      date: "1984-06-01",
      requiredLevel: "INNER PARTY",
      requiredScore: 86,
      summary: "Résumé expurgé d'une surveillance convergeant vers un agent des archives.",
      content: `Le sujet Smith présente une surface docile et une profondeur récalcitrante.

Ses gestes restent modestes, son visage prudent, mais ses recherches documentaires forment une ligne qui revient sans cesse vers la mémoire, la vérité et les personnes effacées.

La consultation de cette synthèse doit être signalée avant fermeture du terminal.`,
      status: "restreint",
      keywords: ["smith", "minilove", "surveillance", "memoire", "verite"],
      hidden: true,
      revealTriggers: ["smith", "winston", "verite", "memoire"],
    }),

    // Annexes finales
    record({
      id: "archive-6079-annexe-b",
      title: "Archive 6079 / Annexe B / Correction secondaire",
      category: "Archives",
      date: "1984-06-02",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Correction d'une correction précédente, laissant apparaître des traces en marge.",
      content: `L'annexe B remplace une note déjà corrigée le mois précédent.

Une écriture oblique apparaît sous la couche principale et répète que la mémoire n'est pas un défaut mais une preuve.

Le mot résistance a été recouvert plusieurs fois avant de réapparaître en transparence.`,
      status: "corrompu",
      keywords: ["archive 6079", "annexe", "marge", "memoire", "resistance"],
      hidden: true,
      revealTriggers: ["archive 6079", "memoire", "resistance", "winston"],
    }),
    record({
      id: "note-suppression-journal",
      title: "Note de suppression / Journal personnel",
      category: "Archives",
      date: "1984-06-03",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Directive visant à empêcher la tenue de récits non collectifs.",
      content: `Un journal privé est une archive qui échappe à l'Etat.

Les supports vierges, carnets cousus et papiers non numérotés devront être associés à un risque de révolte lente.

Le citoyen surpris en train d'écrire pour lui-même sera réorienté avant que la phrase devienne un refuge.`,
      status: "censuré",
      keywords: ["journal", "personnel", "papiers", "revolte", "archives"],
      hidden: true,
      revealTriggers: ["memoire", "verite", "winston", "archive 6079"],
    }),

    // Corrélations bancaires et surveillance finale
    record({
      id: "registre-loyaute-banque-91",
      title: "Registre 91 / Corrélation loyauté-solde",
      category: "Banque",
      date: "1984-06-04",
      requiredLevel: "PARTY CENTRAL",
      requiredScore: 70,
      summary: "Table de correspondance entre discipline idéologique et accessibilité monétaire.",
      content: `Les comptes des citoyens à faible enthousiasme sont ralentis de manière préventive.

La rareté d'accès aux biens utiles favorise l'alignement des priorités et réduit l'illusion d'une autonomie financière.

Le crédit est un privilège de confiance, jamais un espace de choix.`,
      status: "restreint",
      keywords: ["registre", "loyaute", "solde", "banque", "credit"],
    }),
    record({
      id: "surveillance-borne-33",
      title: "Borne 33 / Historique de consultation",
      category: "Surveillance",
      date: "1984-06-05",
      requiredLevel: "OUTER PARTY",
      requiredScore: 50,
      summary: "Journal des recherches effectuées sur terminaux publics et privés.",
      content: `Chaque recherche laisse une empreinte de forme, de timing et d'intention probable.

Les mots-clés mémoire, Winston, Julia, vérité et archive 6079 doivent déclencher un marquage automatique de vigilance.

La curiosité prolongée nuit à la stabilité collective.`,
      status: "public",
      keywords: ["historique", "consultation", "recherche", "vigilance", "surveillance"],
    }),
  ];

  window.bigBrotherRecords = records;
})();
