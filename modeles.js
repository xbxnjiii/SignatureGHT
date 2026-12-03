/* ==========================================================================
   Générateur de signatures – GHT Vosges
   --------------------------------------------------------------------------
   C'est le fichier à modifier (Bloc-notes ou Notepad++, enregistrer en UTF-8).
   Il décrit les réglages généraux et chaque maquette de signature.

   Une maquette = une image de fond (logos, établissements, pictogrammes),
   issue du PowerPoint officiel, sur laquelle l'outil écrit les coordonnées.
   Les images de fond sont dans le dossier « modeles/ » et font 2000 × 750 px.

   Positions (en pixels, sur l'image de fond de 2000 × 750) :
     nom, fonction, telephone, telephone2, mail : [x, y] du coin haut gauche
       de la zone de texte, comme dans le PowerPoint.
     limiteFonction : la fonction ne doit pas descendre plus bas que ce y
       (le petit trait gris sous la fonction).
     picto2 : [x1, y1, x2, y2] le pictogramme du 2e téléphone, effacé
       automatiquement quand le 2e téléphone n'est pas renseigné.
   ========================================================================== */

window.SIGNATURES = {

  /* ------------------------------------------------------------------------
     Réglages généraux
     ------------------------------------------------------------------------ */
  reglages: {
    // Domaine proposé automatiquement pour l'adresse e-mail (prenom.nom@…)
    domaine: "ght-vosges.fr",

    // Lien vers la procédure « Créer votre signature » du site Outlook.
    // Laisser "" pour ne pas afficher le lien.
    // Exemple : "https://outlook.ch-epinal.fr/#/procedures/signature"
    lienProcedureOutlook: "",

    // Polices de la signature. Le PowerPoint d'origine mélange Calibri (nom)
    // et Aptos (fonction, téléphones, e-mail selon les diapositives).
    // Calibri partout garantit un rendu identique sur tous les postes :
    // si elle manque, l'outil utilise Carlito (fournie, mêmes dimensions).
    // Pour reprendre Aptos : texte: "Aptos" (uniquement si elle est installée sur les postes).
    polices: { nom: "Calibri", texte: "Calibri" },

    miseAJour: "3 décembre 2026"
  },

  /* ------------------------------------------------------------------------
     Contacts du support (bloc « Besoin d'aide ? » en bas de page)
     ------------------------------------------------------------------------ */
  contacts: {
    titre: "Une question sur votre signature ?",
    etablissements: [
      { nom: "CHED", lieu: "Épinal – Golbey", mail: "service.informatique@ch-ed.fr", poste: "26299" },
      { nom: "CHRT", lieu: "Remiremont", mail: "informatique@ch-remiremont.fr", poste: "44080" }
    ],
    autres: "Pour tout autre établissement, rapprochez-vous de votre support informatique habituel."
  },

  /* ------------------------------------------------------------------------
     Situations proposées à l'étape 1 (dans cet ordre).
     Chaque maquette est rangée dans une situation (champ « groupe »).
     icone : reseau, sites ou batiment
     ------------------------------------------------------------------------ */
  groupes: [
    { id: "ght", icone: "reseau", titre: "Tous les établissements",
      texte: "Votre fonction concerne l'ensemble du GHT Vosges ou du GHT 8." },
    { id: "multi", icone: "sites", titre: "Plusieurs sites",
      texte: "Direction commune, ou poste partagé entre deux établissements." },
    { id: "mono", icone: "batiment", titre: "Un seul établissement",
      texte: "Vous travaillez dans un établissement : CHED, CHRT, CHOV, C2HVM, Val du Madon, Trois-Rivières." }
  ],

  /* ------------------------------------------------------------------------
     Maquettes
       id        : identifiant (sert aussi dans l'adresse : index.html#ched)
       titre     : nom affiché
       detail    : précision affichée sous le titre (facultatif)
       groupe    : id d'un groupe ci-dessus
       fond      : image de fond
       fondSansTelephone2 : (facultatif) autre fond, utilisé quand le
                   2e téléphone est vide
       libelleTelephone2  : libellé du 2e téléphone dans le formulaire
     ------------------------------------------------------------------------ */
  modeles: [
    {
      id: "ght-vosges",
      titre: "GHT Vosges",
      detail: "Personnes concernées par tous les établissements",
      groupe: "ght",
      fond: "modeles/ght-vosges.png",
      fondSansTelephone2: "modeles/ght-vosges-sans-portable.png",
      libelleTelephone2: "Portable",
      nom: [664, 29], fonction: [666, 125], limiteFonction: 252,
      telephone: [740, 576], telephone2: [1166, 576], mail: [740, 658],
      picto2: [1108, 573, 1162, 655]
    },
    {
      id: "ght8",
      titre: "GHT 8",
      detail: "Fonction au niveau du GHT 8",
      groupe: "ght",
      fond: "modeles/ght8.jpg",
      libelleTelephone2: "Portable",
      nom: [664, 29], fonction: [666, 125], limiteFonction: 300,
      telephone: [740, 465], telephone2: [1166, 465], mail: [740, 546],
      picto2: [1107, 460, 1162, 541]
    },
    {
      id: "direction-commune",
      titre: "Direction commune",
      groupe: "multi",
      fond: "modeles/direction-commune.png",
      libelleTelephone2: "Portable",
      nom: [666, 29], fonction: [668, 125], limiteFonction: 257,
      telephone: [742, 531], telephone2: [1165, 531], mail: [742, 614],
      picto2: [1099, 530, 1154, 611]
    },
    {
      id: "ched-chrt",
      titre: "Bi-site CHED – CHRT",
      detail: "Épinal et Remiremont",
      groupe: "multi",
      fond: "modeles/bi-site-ched-chrt.png",
      libelleTelephone2: "Portable",
      nom: [666, 29], fonction: [668, 125], limiteFonction: 264,
      telephone: [742, 499], telephone2: [1165, 499], mail: [742, 582],
      picto2: [1099, 496, 1154, 577]
    },
    {
      id: "ched-chov",
      titre: "Bi-site CHED – CHOV",
      detail: "Épinal et Ouest Vosgien",
      groupe: "multi",
      fond: "modeles/bi-site-ched-chov.jpg",
      libelleTelephone2: "Téléphone du 2e site ou portable",
      nom: [664, 29], fonction: [666, 125], limiteFonction: 264,
      telephone: [740, 498], telephone2: [1163, 498], mail: [740, 581],
      picto2: [1099, 496, 1153, 576]
    },
    {
      id: "ched",
      titre: "CHED",
      detail: "Centre hospitalier d'Épinal",
      groupe: "mono",
      fond: "modeles/ched.png",
      libelleTelephone2: "Portable ou DECT",
      nom: [663, 28], fonction: [665, 124], limiteFonction: 264,
      telephone: [740, 463], telephone2: [1163, 463], mail: [740, 546],
      picto2: [1099, 460, 1154, 541]
    },
    {
      id: "chrt",
      titre: "CHRT",
      detail: "Centre hospitalier de Remiremont",
      groupe: "mono",
      fond: "modeles/chrt.png",
      libelleTelephone2: "Portable ou DECT",
      nom: [663, 28], fonction: [665, 124], limiteFonction: 264,
      telephone: [740, 463], telephone2: [1163, 463], mail: [740, 546],
      picto2: [1099, 460, 1154, 541]
    },
    {
      id: "chov",
      titre: "CHOV",
      detail: "Centre hospitalier de l'Ouest Vosgien",
      groupe: "mono",
      fond: "modeles/chov.png",
      libelleTelephone2: "Portable ou DECT",
      nom: [663, 28], fonction: [665, 124], limiteFonction: 264,
      telephone: [740, 463], telephone2: [1163, 463], mail: [740, 546],
      picto2: [1099, 460, 1154, 541]
    },
    {
      id: "c2hvm",
      titre: "C2HVM",
      detail: "Centre hospitalier de la Haute Vallée de la Moselle",
      groupe: "mono",
      fond: "modeles/c2hvm.png",
      libelleTelephone2: "Portable ou DECT",
      nom: [666, 29], fonction: [668, 125], limiteFonction: 264,
      telephone: [742, 463], telephone2: [1165, 463], mail: [742, 547],
      picto2: [1099, 460, 1154, 541]
    },
    {
      id: "val-du-madon",
      titre: "Val du Madon",
      detail: "Centre hospitalier du Val du Madon",
      groupe: "mono",
      fond: "modeles/val-du-madon.png",
      libelleTelephone2: "Portable ou DECT",
      nom: [663, 28], fonction: [665, 124], limiteFonction: 264,
      telephone: [740, 463], telephone2: [1163, 463], mail: [740, 546],
      picto2: [1099, 460, 1154, 541]
    },
    {
      id: "trois-rivieres",
      titre: "Trois-Rivières",
      detail: "Centre hospitalier local Les 3 Rivières",
      groupe: "mono",
      fond: "modeles/trois-rivieres.png",
      libelleTelephone2: "Portable ou DECT",
      nom: [663, 29], fonction: [665, 125], limiteFonction: 264,
      telephone: [740, 463], telephone2: [1163, 463], mail: [740, 547],
      picto2: [1099, 460, 1154, 541]
    }
  ]
};
