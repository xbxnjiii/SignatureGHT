/* ==========================================================================
   Générateur de signatures – GHT Vosges
   Fonctionnement de l'outil : inutile d'y toucher pour une mise à jour.
   Les maquettes et réglages sont dans « modeles.js ».

   Parcours, un écran à la fois :
     #/                       accueil
     #/situation              1. votre situation
     #/modeles/<groupe>       2. votre modèle
     #/informations/<modèle>  3. vos informations
     #/telecharger/<modèle>   4. téléchargement
   ========================================================================== */
(function () {
  "use strict";

  var S = window.SIGNATURES;
  var main = document.getElementById("contenu");
  if (!S || !S.modeles || !S.modeles.length) {
    main.innerHTML = '<p class="page">Les maquettes n\'ont pas pu être chargées. Vérifiez le fichier <strong>modeles.js</strong> (virgule, guillemet ou accolade manquant) : la console du navigateur (F12) indique la ligne.</p>';
    return;
  }
  var R = S.reglages || {};
  var DOMAINE = R.domaine || "ght-vosges.fr";
  var CLE = "signature-ght-vosges";
  var GROUPES = (S.groupes && S.groupes.length) ? S.groupes : [{ id: "tous", titre: "Tous les modèles" }];

  /* ---------- Rendu du texte, calqué sur le PowerPoint ----------
     L'image de fond fait 2000 px pour 10 080 000 EMU : 1 pt = 2,52 px.
     Zone de texte PowerPoint : marge intérieure 0,25 cm à gauche, 0,127 cm en haut. */
  var PT = 2.52;
  var MARGE_G = 18, MARGE_H = 9;
  var POLICES = R.polices || {};
  function pile(nom) { return '"' + String(nom || "Calibri").replace(/"/g, "") + '", "Carlito", "Segoe UI", Arial, sans-serif'; }
  var POLICE_NOM = pile(POLICES.nom), POLICE_TEXTE = pile(POLICES.texte);
  var TAILLE = { nom: 28 * PT, fonction: 20 * PT, coord: 18 * PT };
  var ASCENDANTE = 1.0;     // ligne de base sous le haut de la zone (calé sur le PowerPoint)
  var INTERLIGNE = 1.2207;  // Calibri, interligne simple
  var LARGEUR_IMAGE = 2000, HAUTEUR_IMAGE = 750;
  var ENCRE = "#000000", ENCRE_EXEMPLE = "#B9AFBB";

  var ICONES = {
    coche: '<path d="M20 6 9 17l-5-5"/>',
    alerte: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>',
    mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
    telephone: '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>',
    video: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    suite: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    // Situations
    reseau: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M12 7.5v4"/><path d="m6.8 16.2 4.2-4.2"/><path d="m17.2 16.2-4.2-4.2"/>',
    sites: '<path d="M3 21h18"/><path d="M4 21V9l5-3v15"/><path d="M15 21V9l5-3v15"/><path d="M9 12h6"/>',
    batiment: '<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16"/><path d="M2 21h20"/><path d="M10 21v-4h4v4"/><path d="M12 7v4"/><path d="M10 9h4"/>'
  };

  function icone(nom) {
    return '<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONES[nom] || "") + "</svg>";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function sansAccents(s) {
    return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function mouvementReduit() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- Mémoire du navigateur (facultative) ---------- */
  function lire() {
    try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; }
  }
  function ecrire(v) {
    try { localStorage.setItem(CLE, JSON.stringify(v)); } catch (e) { /* navigation privée : sans importance */ }
  }

  /* ---------- État ---------- */
  var champs = ["prenom", "nom", "fonction", "telephone", "telephone2", "mail"];
  var el = {};
  champs.forEach(function (c) { el[c] = document.getElementById(c); });
  var canvas = document.getElementById("signature");
  var ctx = canvas.getContext("2d");
  var canvasFinal = document.getElementById("signature-finale");
  var boutonContinuer = document.getElementById("continuer");
  var zoneErreur = document.getElementById("erreur");
  var memoire = lire();
  var mailModifie = !!memoire.mailModifie;
  var modele = null;
  var images = {};

  function trouverModele(id) {
    return S.modeles.filter(function (m) { return m.id === id; })[0];
  }
  function trouverGroupe(id) {
    return GROUPES.filter(function (g) { return g.id === id; })[0];
  }
  function modelesDuGroupe(g) {
    return S.modeles.filter(function (m) { return GROUPES.length === 1 || m.groupe === g.id; });
  }

  /* ---------- Écran 1 : situations ---------- */
  function afficherSituations() {
    var couleurs = ["", "pastille--orange", "pastille--rouge", "pastille--abricot"];
    document.getElementById("situations").innerHTML = GROUPES.map(function (g, i) {
      var n = modelesDuGroupe(g).length;
      return '<a class="situation" href="#/modeles/' + encodeURIComponent(g.id) + '" data-groupe="' + esc(g.id) + '">' +
        '<span class="pastille situation__icone ' + couleurs[i % couleurs.length] + '">' + icone(g.icone || "batiment") + "</span>" +
        '<span class="situation__texte"><span class="situation__titre">' + esc(g.titre) + "</span>" +
        (g.texte ? '<span class="situation__detail">' + esc(g.texte) + "</span>" : "") +
        '<span class="situation__nombre">' + n + " modèle" + (n > 1 ? "s" : "") + "</span></span>" +
        '<span class="situation__fleche">' + icone("suite") + "</span></a>";
    }).join("");
  }

  /* ---------- Écran 2 : modèles d'une situation ---------- */
  function afficherModeles(g) {
    document.getElementById("chapo-modele").innerHTML = "Situation : <strong>" + esc(g.titre) + "</strong>. Choisissez le modèle de votre établissement ou de votre direction.";
    document.getElementById("maquettes").innerHTML = modelesDuGroupe(g).map(function (m) {
      var choisi = modele && modele.id === m.id;
      return '<li><a class="maquette' + (choisi ? " maquette--choisie" : "") + '" href="#/informations/' + encodeURIComponent(m.id) + '">' +
        '<span class="maquette__visuel"><img src="' + esc(m.fond) + '" alt="" width="2000" height="750"></span>' +
        '<span class="maquette__texte"><span class="maquette__titre">' + esc(m.titre) + "</span>" +
        (m.detail ? '<span class="maquette__detail">' + esc(m.detail) + "</span>" : "") + "</span>" +
        (choisi ? '<span class="maquette__coche" title="Votre dernier choix">' + icone("coche") + "</span>" : "") +
        "</a></li>";
    }).join("");
  }

  function choisirModele(m) {
    modele = m;
    document.getElementById("nom-modele").textContent = m.titre + (m.detail ? " – " + m.detail : "");
    document.getElementById("libelle-telephone2").textContent = m.libelleTelephone2 || "2e téléphone";
    var lienGroupe = "#/modeles/" + encodeURIComponent(m.groupe || GROUPES[0].id);
    document.getElementById("changer-modele").href = lienGroupe;
    document.getElementById("retour-modele").href = lienGroupe;
    document.getElementById("modifier").href = "#/informations/" + encodeURIComponent(m.id);
    memoire.modele = m.id;
    ecrire(memoire);
  }

  /* ---------- Mise en forme des saisies ---------- */
  function majusculeInitiale(s) {
    s = s.replace(/\s+/g, " ").trim();
    // Uniquement si tout est en minuscules ou tout en majuscules : on respecte « McDonald »
    if (s !== s.toLowerCase() && s !== s.toUpperCase()) return s;
    return s.toLowerCase().replace(/(^|[\s\-'’])(\p{L})/gu, function (m, sep, l) { return sep + l.toUpperCase(); });
  }

  function formaterTelephone(s) {
    var brut = String(s || "").trim();
    var chiffres = brut.replace(/\D/g, "");
    if (/^\+33/.test(brut.replace(/\s/g, "")) && chiffres.length === 11) chiffres = "0" + chiffres.slice(2);
    if (chiffres.length === 10) return chiffres.replace(/(\d{2})(?=\d)/g, "$1 ");
    if (chiffres.length === 5) return chiffres.replace(/^(\d)(\d{2})(\d{2})$/, "$1 $2 $3");
    if (chiffres.length === 4) return chiffres.replace(/^(\d{2})(\d{2})$/, "$1 $2");
    return brut.replace(/\s+/g, " ");
  }

  function partieMail(s) {
    return sansAccents(s).toLowerCase().replace(/['’]/g, "").trim().replace(/\s+/g, "-").replace(/[^a-z0-9.\-]/g, "");
  }

  function mailPropose() {
    var p = partieMail(el.prenom.value), n = partieMail(el.nom.value);
    return p && n ? p + "." + n + "@" + DOMAINE : "";
  }

  function valeurs() {
    return {
      prenom: majusculeInitiale(el.prenom.value),
      nom: el.nom.value.replace(/\s+/g, " ").trim().toUpperCase(),
      fonction: el.fonction.value.replace(/[ \t]+/g, " ").split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).join("\n"),
      telephone: formaterTelephone(el.telephone.value),
      telephone2: formaterTelephone(el.telephone2.value),
      mail: el.mail.value.trim()
    };
  }

  function manquants(v) {
    var manque = [];
    if (!v.prenom) manque.push("le prénom");
    if (!v.nom) manque.push("le nom");
    if (!v.fonction) manque.push("la fonction");
    if (!v.telephone) manque.push("le téléphone fixe");
    if (!v.mail) manque.push("l'adresse e-mail");
    return manque;
  }

  /* ---------- Dessin ---------- */
  function chargerImage(src) {
    if (images[src]) return images[src];
    images[src] = new Promise(function (ok, ko) {
      var img = new Image();
      img.onload = function () { ok(img); };
      img.onerror = function () { ko(new Error("Image introuvable : " + src)); };
      img.src = src;
    });
    return images[src];
  }

  var policeCourante = POLICE_TEXTE;
  function police(taille) { return taille.toFixed(2) + "px " + policeCourante; }

  // Écrit une ligne en réduisant la taille si elle dépasse la largeur disponible
  function ligne(texte, x, y, taille, largeurMax, couleur) {
    var t = taille;
    ctx.font = police(t);
    var l = ctx.measureText(texte).width;
    if (l > largeurMax) { t = t * largeurMax / l; ctx.font = police(t); }
    ctx.fillStyle = couleur;
    ctx.fillText(texte, x + MARGE_G, y + MARGE_H + ASCENDANTE * taille);
  }

  // Coupe un texte en lignes qui tiennent dans la largeur
  function couper(texte, largeurMax) {
    var lignes = [];
    texte.split("\n").forEach(function (para) {
      var mots = para.split(" "), courante = "";
      mots.forEach(function (mot) {
        var essai = courante ? courante + " " + mot : mot;
        if (courante && ctx.measureText(essai).width > largeurMax) { lignes.push(courante); courante = mot; }
        else courante = essai;
      });
      lignes.push(courante);
    });
    return lignes;
  }

  // Fonction : 2 lignes au plus, au-dessus du trait gris ; la taille baisse si besoin
  function blocFonction(texte, x, y, limite, couleur) {
    var largeurMax = LARGEUR_IMAGE - x - MARGE_G - 20;
    var taille = TAILLE.fonction, lignes;
    for (var i = 0; i < 30; i++) {
      ctx.font = police(taille);
      lignes = couper(texte, largeurMax);
      var bas = y + MARGE_H + ASCENDANTE * taille + (lignes.length - 1) * INTERLIGNE * taille;
      var largeurOk = lignes.every(function (l) { return ctx.measureText(l).width <= largeurMax; });
      if (lignes.length <= 2 && bas <= limite - 8 && largeurOk) break;
      taille *= 0.96;
    }
    ctx.fillStyle = couleur;
    lignes.slice(0, 2).forEach(function (l, i) {
      ctx.fillText(l, x + MARGE_G, y + MARGE_H + ASCENDANTE * taille + i * INTERLIGNE * taille);
    });
    return { lignes: lignes.length, reduite: taille < TAILLE.fonction * 0.995 };
  }

  var dessinEnCours = 0;
  var infosDessin = {};

  function dessiner() {
    if (!modele) return Promise.resolve();
    var m = modele, v = valeurs(), numero = ++dessinEnCours;
    var sansTel2 = !v.telephone2;
    var fond = sansTel2 && m.fondSansTelephone2 ? m.fondSansTelephone2 : m.fond;

    return Promise.all([chargerImage(fond), policesPretes]).then(function (r) {
      if (numero !== dessinEnCours) return;
      var img = r[0];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, LARGEUR_IMAGE, HAUTEUR_IMAGE);
      ctx.drawImage(img, 0, 0, LARGEUR_IMAGE, HAUTEUR_IMAGE);
      ctx.textBaseline = "alphabetic";

      // 2e téléphone vide : on efface son pictogramme
      if (sansTel2 && !m.fondSansTelephone2 && m.picto2) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(m.picto2[0], m.picto2[1], m.picto2[2] - m.picto2[0], m.picto2[3] - m.picto2[1]);
      }

      var nomComplet = [v.prenom, v.nom].filter(Boolean).join(" ");
      policeCourante = POLICE_NOM;
      ligne(nomComplet || "Prénom NOM", m.nom[0], m.nom[1], TAILLE.nom, LARGEUR_IMAGE - m.nom[0] - MARGE_G - 20, nomComplet ? ENCRE : ENCRE_EXEMPLE);

      policeCourante = POLICE_TEXTE;
      infosDessin = blocFonction(v.fonction || "Fonction / poste", m.fonction[0], m.fonction[1], m.limiteFonction || 260, v.fonction ? ENCRE : ENCRE_EXEMPLE);

      var finTel = m.picto2 ? m.picto2[0] - 8 : LARGEUR_IMAGE - 20;
      ligne(v.telephone || "03 29 xx xx xx", m.telephone[0], m.telephone[1], TAILLE.coord, finTel - m.telephone[0] - MARGE_G, v.telephone ? ENCRE : ENCRE_EXEMPLE);
      if (!sansTel2 && m.telephone2) {
        ligne(v.telephone2, m.telephone2[0], m.telephone2[1], TAILLE.coord, LARGEUR_IMAGE - m.telephone2[0] - MARGE_G - 20, ENCRE);
      }
      ligne(v.mail || "prenom.nom@" + DOMAINE, m.mail[0], m.mail[1], TAILLE.coord, LARGEUR_IMAGE - m.mail[0] - MARGE_G - 20, v.mail ? ENCRE : ENCRE_EXEMPLE);

      var description = "Signature : " + [nomComplet, v.fonction.replace(/\n/g, " "), v.telephone, v.telephone2, v.mail].filter(Boolean).join(", ");
      canvas.setAttribute("aria-label", "Aperçu. " + description);
      canvasFinal.setAttribute("aria-label", description);
      canvasFinal.getContext("2d").drawImage(canvas, 0, 0);
      verifier(v);
    }).catch(function (e) { montrerErreur(e.message); });
  }

  /* ---------- Vérifications ---------- */
  function verifier(v) {
    var manque = manquants(v);
    var points = [];
    if (manque.length) points.push(["alerte", "À compléter : " + manque.join(", ") + "."]);
    if (v.mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.mail)) points.push(["alerte", "L'adresse e-mail ne semble pas valide."]);
    else if (v.mail && v.mail.toLowerCase().slice(-DOMAINE.length - 1) !== "@" + DOMAINE) points.push(["alerte", "L'adresse ne se termine pas par @" + DOMAINE + " : est-ce bien voulu ?"]);
    [["téléphone fixe", v.telephone], [(modele.libelleTelephone2 || "2e téléphone").toLowerCase(), v.telephone2]].forEach(function (t) {
      var n = t[1].replace(/\D/g, "").length;
      if (t[1] && [4, 5, 10].indexOf(n) < 0) points.push(["alerte", "Vérifiez le " + t[0] + " (" + n + " chiffres)."]);
    });
    if (infosDessin.lignes > 2) points.push(["alerte", "La fonction est trop longue : seules les 2 premières lignes apparaissent. Raccourcissez-la."]);
    else if (infosDessin.reduite && v.fonction) points.push(["alerte", "La fonction a été écrite un peu plus petit pour tenir sur 2 lignes."]);
    if (!manque.length && !points.length) points.push(["coche", "Tout est bon : vérifiez l'aperçu puis cliquez sur « Terminer »."]);

    document.getElementById("verifications").innerHTML = points.map(function (p) {
      return '<li class="' + (p[0] === "coche" ? "ok" : "") + '">' + icone(p[0]) + "<span>" + esc(p[1]) + "</span></li>";
    }).join("");
    boutonContinuer.setAttribute("aria-disabled", manque.length ? "true" : "false");
  }

  function montrerErreur(texte) {
    zoneErreur.textContent = texte;
    zoneErreur.hidden = !texte;
  }

  /* ---------- Téléchargement ---------- */
  function nomFichier() {
    var v = valeurs();
    var base = partieMail([v.prenom, v.nom].join(" ")) || "ma";
    return "signature-" + base + ".jpg";
  }

  function telecharger() {
    montrerErreur("");
    try {
      canvas.toBlob(function (blob) {
        if (!blob) { montrerErreur("L'image n'a pas pu être créée. Réessayez avec un autre navigateur (Edge, Chrome ou Firefox)."); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = nomFichier();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        var ok = document.getElementById("telecharge");
        ok.innerHTML = icone("coche") + "<span>C'est téléchargé : <strong>" + esc(a.download) + "</strong>, dans votre dossier Téléchargements.</span>";
        ok.hidden = false;
      }, "image/jpeg", 0.95);
    } catch (e) {
      // Page ouverte en double-cliquant sur le fichier : le navigateur bloque l'export de l'image
      montrerErreur(location.protocol === "file:"
        ? "Le téléchargement ne fonctionne pas quand la page est ouverte depuis un dossier. Ouvrez-la depuis le serveur (adresse en http://…)."
        : "L'image n'a pas pu être créée (" + e.message + ").");
    }
  }

  /* ---------- Navigation entre les écrans ---------- */
  var ORDRE = ["situation", "modele", "informations", "telecharger"];
  var ecrans = document.querySelectorAll(".ecran");
  var progression = document.getElementById("progression");
  var premierAffichage = true;

  function montrer(nom) {
    ecrans.forEach(function (e) { e.hidden = e.getAttribute("data-ecran") !== nom; });
    var rang = ORDRE.indexOf(nom);
    progression.hidden = rang < 0;
    progression.querySelectorAll("li").forEach(function (li, i) {
      li.className = i < rang ? "fait" : (i === rang ? "actuel" : "");
      if (i === rang) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    document.getElementById("recommencer").hidden = rang < 1;
    document.body.setAttribute("data-ecran", nom);

    if (!premierAffichage) {
      window.scrollTo({ top: 0, behavior: "auto" });
      var titre = document.querySelector('.ecran[data-ecran="' + nom + '"] [tabindex="-1"]');
      if (titre) titre.focus({ preventScroll: true });
    }
    premierAffichage = false;
  }

  function aller(adresse) { location.hash = adresse; }

  function router() {
    var parties = location.hash.replace(/^#\/?/, "").split("/").map(function (p) {
      try { return decodeURIComponent(p); } catch (e) { return p; }
    });
    var page = parties[0] || "", id = parties[1] || "";

    // Anciennes adresses : index.html#ched
    if (page && !id && trouverModele(page)) return aller("#/informations/" + page);

    if (page === "situation") {
      afficherSituations();
      document.title = "Votre situation – Signature e-mail GHT Vosges";
      return montrer("situation");
    }
    if (page === "modeles") {
      var g = trouverGroupe(id);
      if (!g) return aller("#/situation");
      afficherModeles(g);
      document.title = "Votre modèle – Signature e-mail GHT Vosges";
      return montrer("modele");
    }
    if (page === "informations" || page === "telecharger") {
      var m = trouverModele(id);
      if (!m) return aller("#/situation");
      choisirModele(m);
      if (page === "telecharger") {
        if (manquants(valeurs()).length) return aller("#/informations/" + encodeURIComponent(m.id));
        dessiner();
        document.getElementById("telecharge").hidden = true;
        montrerErreur("");
        document.title = "Votre signature est prête – GHT Vosges";
        return montrer("telecharger");
      }
      dessiner();
      document.title = "Vos informations – Signature e-mail GHT Vosges";
      return montrer("informations");
    }
    document.title = "Créer ma signature e-mail – GHT Vosges";
    montrer("accueil");
  }

  /* ---------- Bloc d'aide et pied de page (comme sur le site Outlook) ---------- */
  var FORTES = ["#E5287F", "#E5287F", "#F06424", "#E4262F", "#F29C3E", "#E5287F", "#F06424"];
  var TEINTES = ["#FBE2EE", "#FEE9DB"];
  function hasard(graine) {
    return function () { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; };
  }
  function bulle() {
    var COLS = 13, LIGNES = 8, PAS = 10, h = hasard(11), points = "";
    for (var r = 0; r < LIGNES; r++) {
      for (var c = 0; c < COLS; c++) {
        var bord = r === 0 || r === LIGNES - 1 || c === 0 || c === COLS - 1;
        var couleur = bord ? FORTES[Math.floor(h() * FORTES.length)] : TEINTES[Math.floor(h() * TEINTES.length)];
        points += '<circle cx="' + (c * PAS + 5) + '" cy="' + (r * PAS + 5) + '" r="' + (bord ? 3.4 : 2.1) + '" fill="' + couleur + '"/>';
      }
    }
    [[3, "#F06424"], [6, "#E5287F"], [9, "#E4262F"]].forEach(function (d) {
      points += '<circle cx="' + (d[0] * PAS + 5) + '" cy="' + (3.5 * PAS + 5) + '" r="6" fill="' + d[1] + '"/>';
    });
    [[1, 8, 3.4], [1, 9, 3], [0, 10, 2.6]].forEach(function (d) {
      points += '<circle cx="' + (d[0] * PAS + 5) + '" cy="' + (d[1] * PAS + 5) + '" r="' + d[2] + '" fill="#E5287F"/>';
    });
    return '<svg class="bulle" viewBox="0 0 130 110" aria-hidden="true" focusable="false">' + points + "</svg>";
  }
  function adresse(s) {
    var i = String(s).indexOf("@");
    return i < 0 ? esc(s) : esc(s.slice(0, i + 1)) + '<wbr><span class="insecable">' + esc(s.slice(i + 1)) + "</span>";
  }

  function remplirCommuns() {
    var C = S.contacts || {};
    var couleurs = [["orange", ""], ["rouge", "abricot"]];
    var etabs = (C.etablissements || []).map(function (e, i) {
      var c = couleurs[i % couleurs.length];
      return '<div class="etablissement">' +
        (e.nom ? '<h3 class="etablissement__nom">' + esc(e.nom) + (e.lieu ? ' <span class="discret">' + esc(e.lieu) + "</span>" : "") + "</h3>" : "") +
        '<ul class="contacts">' +
          (e.mail ? '<li><span class="pastille' + (c[0] ? " pastille--" + c[0] : "") + '">' + icone("mail") + '</span><span><span class="contacts__libelle">Pour toute demande, écrivez-nous</span>' +
            '<a class="contacts__valeur" href="mailto:' + esc(e.mail) + '">' + adresse(e.mail) + "</a></span></li>" : "") +
          (e.poste ? '<li><span class="pastille' + (c[1] ? " pastille--" + c[1] : "") + '">' + icone("telephone") + '</span><span><span class="contacts__libelle">Ou appelez-nous au poste</span>' +
            '<span class="contacts__valeur">' + esc(e.poste) + "</span></span></li>" : "") +
        "</ul></div>";
    }).join("");

    document.getElementById("aide").innerHTML =
      '<div class="aide__interieur">' +
        '<h2 id="aide-titre">' + esc(C.titre || "Besoin d'aide ?") + "</h2>" +
        bulle() +
        '<div class="etablissements">' + etabs + "</div>" +
        (C.autres ? '<p class="aide__autres">' + esc(C.autres) + "</p>" : "") +
      "</div>";

    document.getElementById("pied").innerHTML =
      '<div class="pied__interieur"><p>Outil du service informatique du Centre Hospitalier Émile Durkheim pour les signatures e-mail du GHT Vosges.</p>' +
      "<p>" + (R.miseAJour ? "Mise à jour : " + esc(R.miseAJour) : "") + "</p></div>";

    var lien = document.getElementById("lien-procedure");
    if (R.lienProcedureOutlook && /^(https?:\/\/|#|\.?\/)/.test(R.lienProcedureOutlook)) {
      lien.innerHTML = '<a class="lien-fiche" href="' + esc(R.lienProcedureOutlook) + '" target="_blank" rel="noopener">' +
        icone("video") + "Voir la procédure en vidéo</a>";
      lien.hidden = false;
    }
  }

  /* ---------- Polices : Calibri (poste Windows) ou Carlito (fournie) ---------- */
  var policesPretes = (document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load("50px Carlito"), document.fonts.load("50px " + POLICE_NOM), document.fonts.load("50px " + POLICE_TEXTE)]).catch(function () {})
    : Promise.resolve());

  /* ---------- Démarrage ---------- */
  remplirCommuns();

  champs.forEach(function (c) {
    if (memoire[c] != null) el[c].value = memoire[c];
    el[c].addEventListener("input", function () {
      if (c === "mail") mailModifie = el.mail.value.trim() !== "" && el.mail.value.trim() !== mailPropose();
      if ((c === "prenom" || c === "nom") && !mailModifie) el.mail.value = mailPropose();
      champs.forEach(function (k) { memoire[k] = el[k].value; });
      memoire.mailModifie = mailModifie;
      ecrire(memoire);
      dessiner();
    });
  });
  // Mise en forme à la sortie du champ
  el.telephone.addEventListener("blur", function () { el.telephone.value = formaterTelephone(el.telephone.value); });
  el.telephone2.addEventListener("blur", function () { el.telephone2.value = formaterTelephone(el.telephone2.value); });
  el.prenom.addEventListener("blur", function () { el.prenom.value = majusculeInitiale(el.prenom.value); });
  el.nom.addEventListener("blur", function () { el.nom.value = el.nom.value.replace(/\s+/g, " ").trim().toUpperCase(); });
  el.mail.addEventListener("blur", function () { el.mail.value = el.mail.value.trim(); });
  // La fonction ne doit pas dépasser 2 lignes saisies
  el.fonction.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && el.fonction.value.split("\n").length >= 2) e.preventDefault();
  });

  document.getElementById("formulaire").addEventListener("submit", function (e) { e.preventDefault(); });

  // « Terminer » : vers le téléchargement, ou on montre ce qui manque
  boutonContinuer.addEventListener("click", function () {
    var manque = manquants(valeurs());
    if (!manque.length) return aller("#/telecharger/" + encodeURIComponent(modele.id));
    var ordre = { "le prénom": "prenom", "le nom": "nom", "la fonction": "fonction", "le téléphone fixe": "telephone", "l'adresse e-mail": "mail" };
    champs.forEach(function (c) { el[c].removeAttribute("aria-invalid"); });
    manque.forEach(function (x) { el[ordre[x]].setAttribute("aria-invalid", "true"); });
    el[ordre[manque[0]]].focus();
  });
  champs.forEach(function (c) {
    el[c].addEventListener("input", function () { el[c].removeAttribute("aria-invalid"); });
  });

  document.getElementById("telecharger").addEventListener("click", telecharger);
  document.getElementById("effacer").addEventListener("click", function () {
    champs.forEach(function (c) { el[c].value = ""; el[c].removeAttribute("aria-invalid"); });
    mailModifie = false;
    memoire = { modele: modele && modele.id };
    ecrire(memoire);
    dessiner();
    el.prenom.focus();
  });

  window.addEventListener("hashchange", router);
  router();
})();
