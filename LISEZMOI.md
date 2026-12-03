# Générateur de signatures e-mail – GHT Vosges

Outil web qui remplace le PowerPoint « Signatures directions » et son tutoriel.
L'agent est guidé écran par écran, et l'outil s'adresse à lui par son prénom :

1. **Accueil** : le but de l'outil et ce qu'il faut avoir sous la main ;
2. **Vous** : prénom et nom ;
3. **Situation** : tous les établissements, plusieurs sites ou un seul établissement ;
4. **Modèle** : les modèles de la situation choisie, 2 par ligne, avec le nom de l'agent déjà écrit ;
5. **Coordonnées** : fonction, téléphones et e-mail, avec l'aperçu en direct ;
6. **Signature** : l'image JPG à télécharger et la marche à suivre dans Outlook.

Logos, couleurs et mise en page viennent des maquettes officielles et ne sont pas modifiables par l'agent.

Charte graphique reprise du site « Nouvelle messagerie Outlook » (Lexend, couleurs CHED, motif de points).

## Mettre en ligne

Copier tout le dossier sur le serveur web (par exemple dans `C:\wamp64\www\signature\`), puis ouvrir
`http://serveur/signature/`. C'est tout.

- Pas de PHP, pas de base de données, pas de bibliothèque externe : l'outil fonctionne **sans accès à Internet**.
  L'image est fabriquée dans le navigateur de l'agent : aucune donnée n'est envoyée au serveur.
- Le dossier doit être ouvert **depuis le serveur** (adresse en `http://…`). Ouvert en double-cliquant sur
  `index.html`, l'aperçu s'affiche mais le navigateur bloque le téléchargement de l'image.
- Navigateurs : Edge, Chrome, Firefox récents.
- Les saisies sont gardées dans le navigateur de l'agent (pour revenir corriger sa signature) ;
  le lien « Effacer le formulaire » les supprime.

## Modifier les maquettes

**Tout se modifie dans `modeles.js`**, avec le Bloc-notes ou Notepad++ (enregistrer en UTF-8). Le fichier est commenté.

| Je veux… | Où |
|---|---|
| Changer le domaine proposé pour l'e-mail | `reglages.domaine` |
| Afficher un lien vers la procédure vidéo du site Outlook | `reglages.lienProcedureOutlook` |
| Changer les polices de la signature | `reglages.polices` (voir ci-dessous) |
| Changer les contacts du bloc d'aide | `contacts` |
| Renommer une maquette, changer son libellé de 2e téléphone | le bloc de la maquette dans `modeles` |
| Remplacer les logos d'une maquette | remplacer son image dans `modeles/` (2000 × 750 px, mêmes emplacements) |
| Ajouter une maquette | copier un bloc dans `modeles`, déposer l'image de fond dans `modeles/` |

Les situations de l'étape 1 sont dans `groupes` ; chaque maquette y est rangée par son champ `groupe`.

### Adresses des écrans

Chaque écran a sa propre adresse, ce qui permet d'envoyer un lien direct à un agent :

- `#/vous` : prénom et nom
- `#/situation` : choix de la situation
- `#/modeles/mono` (ou `ght`, `multi`) : les modèles d'une situation
- `#/coordonnees/ched` (ou `chrt`, `ght-vosges`…) : les coordonnées, avec ce modèle déjà choisi

- les anciens liens `index.html#ched` et `#/informations/ched` mènent aux coordonnées du modèle

Si l'agent n'a pas encore donné son nom, l'outil le lui demande d'abord, puis reprend à l'écran demandé.

### Images de fond

Ce sont les images des diapositives du PowerPoint d'origine (2000 × 750 px) : logos, nom des établissements,
traits et pictogrammes. L'outil écrit par-dessus le nom, la fonction, les téléphones et l'e-mail,
aux mêmes positions que dans le PowerPoint. Les positions sont en pixels sur l'image, dans `modeles.js`.

Quand le 2e téléphone est vide, son pictogramme est effacé (zone `picto2`). Pour « GHT Vosges »,
l'outil utilise directement la maquette « sans portable » du PowerPoint.

### Polices

Le PowerPoint mélangeait Calibri (nom) et Aptos (fonction, téléphones, e-mail selon les diapositives).
L'outil utilise **Calibri partout** pour un rendu identique sur tous les postes. Si Calibri n'est pas installée,
il utilise **Carlito**, fournie dans `assets/fonts/` (mêmes dimensions que Calibri).

## Contenu du dossier

```
index.html              la page
modeles.js              les maquettes et réglages : c'est le fichier à modifier
modeles/                images de fond des maquettes (issues du PowerPoint)
assets/css/site.css     charte graphique (copie de celle du site Outlook)
assets/css/signature.css  styles propres à l'outil
assets/js/signature.js  fonctionnement de l'outil
assets/fonts/           Lexend et Carlito (licence SIL OFL)
assets/logos/           logos GHT Vosges et CHED de l'en-tête
```

## Licences

- Lexend et Carlito : SIL Open Font License 1.1 (`assets/fonts/`).
- Logos des établissements : propriété des établissements, usage interne.
