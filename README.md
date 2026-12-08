# Remise à niveau — Terminale STI2D → Prépa

Cours interactif en français (maths + physique-chimie) pour consolider tout le programme de
**Première et Terminale STI2D** (tronc commun de maths, spécialité « physique-chimie et
mathématiques ») et arriver en **classe préparatoire** (TSI, PTSI…) sans lacune.

| Niveau | Matière | Dossier | Chapitres |
|---|---|---|---|
| Première | Mathématiques | `maths-1re/` | 14 |
| Première | Physique-chimie | `physique-1re/` | 14 |
| Terminale | Mathématiques | `maths/` | 11 |
| Terminale | Physique-chimie | `physique/` | 7 |
| Vers la prépa | Méthodes | `prepa/` | 4 |

Chaque chapitre contient : cours, exemples rédigés, animations manipulables, exercices
auto-générés, quiz corrigé et liens vers des vidéos en français.

## Refonte en cours : feuille de route et règles

Cette section fait foi pour la refonte. Toute nouvelle version de chapitre la respecte.

### Feuille de route multi-matières

Les pages déjà présentes dans `maths-1re/`, `maths/`, `physique/` et `prepa/` sont les versions
d'avant la refonte. Un chapitre n'est coché qu'une fois réécrit **et validé** sur le site affiché.

#### Physique-chimie 1re STI2D (15 chapitres)

Chaque chapitre est réécrit et amélioré à partir des PDF de cours et d'exercices fournis.

- [x] 1. L'énergie et ses enjeux
- [x] 2. Énergie interne
- [x] 3. Énergie chimique
- [x] 4. Équation de réaction et molécules
- [x] 5. Électricité régime continu
- [x] 6. Électricité régime variable
- [x] 7. Puissance électrique
- [x] 8. Solution aqueuse
- [x] 9. Oxydoréduction et piles
- [x] 10. Notion d'onde
- [x] 11. Ondes sonores
- [x] 12. Ondes électromagnétiques
- [ ] 13. Cinématique
- [ ] 14. Forces
- [ ] 15. Travaux des forces et énergie mécanique

#### Physique-chimie Terminale STI2D (`physique/`)

- [ ] *Liste des chapitres à remplir d'après la progression du professeur.*

#### Mathématiques 1re STI2D (`maths-1re/`)

- [ ] *Liste des chapitres à remplir d'après la progression du professeur.*

#### Mathématiques Terminale STI2D (`maths/`)

- [ ] *Liste des chapitres à remplir d'après la progression du professeur.*

#### Matières à venir

- [ ] Ingénierie / I2D (scientifique : structure en 6 étapes).
- [ ] Philosophie (dissertation : structure propre, à proposer et à faire valider).
- [ ] *Autres matières à ajouter.*

### Méthode de travail

- Les chapitres se valident **un par un**.
- **Un chapitre = une page HTML à lui** (et sa banque `<slug>.js`), même quand deux chapitres sont
  demandés en même temps.
- Une case de la feuille de route est cochée seulement après la validation sur le site affiché.
- Chaque chapitre passe par une pull request, relue sur le site affiché, avant toute fusion.
- Un nouveau chapitre se lance avec la commande locale `/new-chapter`
  (`.claude/skills/new-chapter/SKILL.md`) :
  `/new-chapter physique-1re 10 "Notion d'onde" ./sources/physique-1re/` (un dossier) ou avec la liste
  des fichiers.

### Économie de tokens et périmètre

- Pour un nouveau chapitre, lire **seulement** ce `README.md`, le modèle concerné (page, banque,
  test), la page du chapitre visé si elle existe et les fichiers sources fournis. **Ne pas parcourir
  les autres pages de chapitres**, sauf demande explicite.
- Les fichiers partagés à raccorder (`assets/chapters.js`, `assets/app.js`, `assets/style.css`,
  `tests/`) ne se lisent pas en entier : on cherche (`grep`) et on ouvre seulement les lignes à modifier.
- Sources : `python3 scripts/pdf2txt.py sources/physique-1re --chapter 10` renomme les fichiers du
  chapitre selon la convention `ch10-cours.pdf`, `ch10-exos.pdf` (ou `ch10-exos-1`, `ch10-exos-2`…), le
  `.txt` gardant le nom de son `.pdf`, puis les convertit en texte (PyMuPDF ou `pdftotext`). Avec un
  dossier, tous les fichiers `ch<n>-*` sont chargés et leurs notions fusionnées, sans exercice en double.
- Lecture hybride : le `.txt` d'abord ; les pages du `.pdf` dès qu'il contient des schémas, graphiques
  ou tableaux (signalés dans le `.txt`), pour les redessiner fidèlement en SVG ou sur un graphique
  interactif. Un PDF scanné n'a pas de `.txt` : on lit ses pages. `sources/` n'est pas versionné.
- Tests navigateur **ciblés** sur le chapitre en cours :
  `npx playwright test -g "<matière>/<slug>(\.html| )"`, pas la suite complète (la CI la lance sur la
  pull request).
- Pas de passe `/impeccable` sur un chapitre standard, sauf demande explicite d'une retouche visuelle.

### Direction visuelle, mise en page et interactivité

- **Esthétique générale (style Linear / Raycast)** : refonte complète vers un mode sombre
  d'outil d'ingénieur, sobre et soigné. Fond anthracite profond `#0B0D12` (pas un noir plat),
  bordures nettes de `1px` semi-transparentes, halos radiaux discrets, typographie géométrique
  et nette, beaucoup d'espace. Les styles partagés restent dans `assets/style.css` et
  `assets/core.js`.
- **Grille « bento » aérée à 2 colonnes** (pas une longue pile verticale monotone) :
  - Conteneur principal élargi sur ordinateur (`max-width` de `1200px` à `1280px`). Les cartes
    de cours et d'exemples sont rangées dans une **grille CSS responsive à 2 colonnes**
    (`1 | 2` sur la première ligne, `3 | 4` sur la deuxième…) avec des espacements généreux
    (`24px`). La page reste aérée, facile à parcourir, et on ne s'y perd pas.
  - L'ordre de lecture reste clair (en-têtes ou pastilles numérotés sur les cartes). Seuls les
    éléments larges prennent toute la largeur (`grid-column: 1 / -1`) : grands tableaux de
    données, graphiques de *Manipuler*, écrans partagés d'*Entraînement* et d'*Évaluation*.
  - Passage propre à 1 colonne sur mobile et petits écrans.
- **Codes couleur et cartes** : on garde le code couleur sémantique existant (cyan pour les
  actions principales et notions clés, violet pour les définitions et formules, ambre/orange
  pour les exemples, vert pour les méthodes et protocoles). Bordure gauche colorée + fond
  légèrement teinté (3 à 5 % d'opacité), en-têtes en pastille, boutons `Solution` cliquables
  sur toute la largeur. Les couleurs citées dans le texte et les légendes sont **exactement**
  celles des graphiques.
- **Interactivité et ludification (style Duolingo)** : l'entraînement et la progression doivent
  être tactiles, gratifiants et motivants : boutons qui s'enfoncent avec un léger relief,
  compteur de série visible, barres de progression claires, micro-animations et retours fluides
  sur les bonnes et les mauvaises réponses.

### Design system et page d'accueil

- **Jetons** dans `assets/tokens.css` (préfixe `--ds-`) : couleurs (noir mat `#0a0a0a`, surfaces,
  bordures, textes, une teinte par matière, thème clair), typographie, espacements (base 4 px),
  rayons, ombres et mouvement (durées `--ds-dur-*`, courbes `--ds-ease-*` dont un ressort amorti).
  Avec `prefers-reduced-motion`, toutes les durées tombent à 0. Un composant n'utilise que des
  `var(--ds-…)`, jamais une valeur brute.
- **Accueil** (style Mobbin, en sombre) : `index.html` + `assets/home.css` + `assets/home.js`. Une carte
  par matière ; un clic la déplie et affiche les niveaux en onglets (Première / Terminale / Prépa),
  le tronc commun et la spécialité séparés quand un niveau a les deux. Matières sans chapitre publié :
  cartes « Bientôt disponible », non cliquables.
- **Pages de chapitre** : toutes, actuelles et futures, passent par la couche `assets/chapter-ds.css`. Elle redirige les
  variables historiques de `style.css` vers les jetons `--ds-*` et restyle les composants (barre du haut,
  fil des étapes en pilule flottante, titres, cartes, boutons et préréglages en pilule, apparition douce
  des cartes au défilement). Le code couleur sémantique, les couleurs des grandeurs `--q-*` et la grille
  bento à 2 colonnes ne changent pas. Chaque page ajoute, juste après `style.css` :
  `<link rel="stylesheet" href="../assets/tokens.css">` puis `<link rel="stylesheet" href="../assets/chapter-ds.css">`.
  La page charge aussi, en dernier, `../assets/home.js` puis `../assets/nav.js` : la barre du haut remplace
  sa rangée de liens par un bouton « matière › niveau › parcours » qui ouvre un panneau à étages
  (matière, niveau, tronc commun / spécialité, chapitres), classé comme l'accueil.
  Le modèle `templates/chapitre-sciences-modele.html` les charge déjà ; les tests refusent une page sans eux.

### Publication sur l'accueil (`assets/chapters.js`)

L'accueil est entièrement généré depuis le manifeste : ajouter une matière, un niveau ou un chapitre,
c'est ajouter une entrée. Les dossiers et les URL ne changent jamais.

- `matieres` : les cartes (`id`, `title`, `desc`, `icon`, `color`, `levels` facultatif pour limiter les niveaux).
- `levels` : les onglets (`short` est le libellé de l'onglet). `tracks` : `tc` (tronc commun), `spe` (spécialité).
- Chaque dossier (`subjects`) porte sa `matiere`, son `level`, éventuellement un `track` par défaut, et
  `complete` : la liste des parcours terminés (`["tc"]`, `["spe"]`, ou `true`).
- Chaque chapitre porte `"published"` : `true` **seulement** une fois réécrit selon la nouvelle méthode
  **et validé** ; sinon il est caché de l'accueil. Les chapitres de maths portent leur `track`.
- Tant qu'une section (dossier + parcours) n'est pas marquée `complete`, une ligne « Bientôt disponible »
  s'affiche sous ses chapitres. À la fin de chaque chapitre, on demande si c'était le dernier de sa
  section ; seulement si oui, on l'ajoute à `complete`.

### Structure par matière

| Matières | Structure | Modèle |
|---|---|---|
| Mathématiques, physique-chimie, ingénierie (scientifiques) | les **6 étapes** ci-dessous, strictement | `templates/chapitre-sciences-modele.html` (+ `.js`) |
| Philosophie et matières rédactionnelles | **pas** de modèle scientifique : une structure propre est proposée puis validée avant d'écrire | à créer avec le premier chapitre |

### Structure obligatoire en 6 étapes (matières scientifiques)

Elle s'applique à **tous** les chapitres scientifiques, tous niveaux (1re et Terminale), dans cet
ordre exact :

1. **Cours** : explication complète et bien structurée de chaque notion, avec toutes les
   formules associées (dans la grille bento à 2 colonnes quand c'est pertinent). Même
   vocabulaire technique, mêmes définitions et mêmes notations que les PDF de cours fournis.
   Formules, variables, exposants et unités rendus proprement avec KaTeX.
2. **Exemples concrets** : exemples résolus pas à pas pour comprendre comment les notions et les
   formules s'utilisent en pratique. La qualité des exercices est la priorité, dans **tous** les
   chapitres :
   - **tous** les exercices des PDF fournis (fiche, livre, « pour s'entraîner », types DS) sont
     repris et corrigés pas à pas ; une erreur du corrigé fourni est corrigée et signalée ;
   - s'y ajoutent de **nouveaux exercices dans le même esprit** que ceux du professeur : même
     structure (court contexte, questions numérotées, mêmes verbes « Calculer », « Écrire »,
     « Justifier »), avec de nouveaux contextes, pas seulement de nouvelles valeurs ;
   - chaque exercice s'appuie sur le cours (mêmes notions, mêmes méthodes, mêmes notations).
3. **Manipuler** : graphiques interactifs dont les variables sont **toujours** liées
   directement aux formules du cours (par exemple l'énergie en fonction du temps, dont la pente
   est la puissance).
   - Axes nommés avec unités et mini-légende claire.
   - Cartes d'indicateurs (KPI) réactives plutôt que des blocs de texte en police
     monospace (avec pastilles de statut colorées quand c'est utile).
   - 2 ou 3 boutons de préréglages pédagogiques sous les curseurs.
   - Même code couleur entre formules, curseurs et graphiques.
4. **Entraînement** : exercices paramétrés inspirés du cours et des PDF d'exercices, sur chaque
   notion du cours (valeurs aléatoires propres et réalistes, contextes de la vie courante, consigne
   adaptée au type exact de question, retour pédagogique sur les erreurs fréquentes avant
   d'afficher la solution complète). Les tests unitaires refont chaque calcul de chaque question.
   - **Espace de travail partagé (`Brouillon / Calc`)** : la feuille noire de brouillon et une
     calculatrice compacte côte à côte, en écran partagé.
   - **Aiguillage des symboles** : un petit sélecteur choisit où s'insèrent les symboles
     mathématiques : `{ Utiliser les symboles sur la feuille / calculatrice }`.
   - **Calculatrice d'entraînement** : les symboles avancés (intégrales définies $\int_a^b$,
     dérivées, primitives) peuvent être calculés directement par la calculatrice (si l'élève
     le choisit). Sur la feuille noire, ils restent une simple écriture, jamais évaluée.
5. **Évaluation (sur 20 points)** :
   - **Déblocage** : verrouillée tant que l'élève n'a pas obtenu une **série d'au moins 5 bonnes
     réponses consécutives** en *Entraînement* (progression enregistrée dans `localStorage`).
   - **Espace de travail en mode examen** : écran partagé brouillon + calculatrice, mais la
     calculatrice est en **mode examen** : seules les fonctions d'une calculatrice standard
     marchent (pas de calcul automatique de dérivées, primitives ou intégrales : l'élève les
     calcule à la main, contrairement à l'*Entraînement*).
6. **Validation et progression** :
   - **Note ≥ 15/20** : le chapitre est validé, l'élève peut passer au chapitre suivant.
   - **Note < 15/20** : le chapitre n'est pas validé. L'évaluation se reverrouille, et l'élève
     doit revenir à l'*Entraînement* et refaire une **nouvelle série de 5** pour retenter.

### Contrôle qualité en fin de chapitre

- Tests unitaires de la banque de questions (chaque calcul refait) et tests de cohérence
  (`python3 -m unittest discover -s tests`).
- Tests Playwright ciblés sur le chapitre : zéro erreur dans la console, affichage propre sur
  ordinateur et mobile.
- `/impeccable` seulement si une retouche visuelle est demandée.

## Utilisation

Ouvrir `index.html` dans un navigateur (double-clic suffit), ou servir le dossier :

```bash
python3 -m http.server 8000   # puis http://localhost:8000
```

Les formules sont rendues avec [KaTeX](https://katex.org) (chargé depuis un CDN : il faut une
connexion internet pour un affichage propre des formules). La progression est enregistrée dans le
navigateur (localStorage).

## Architecture

Site **100 % statique** (HTML + CSS + JavaScript sans framework ni étape de build) : il s'ouvre
directement depuis le disque et se publie tel quel sur GitHub Pages.

```mermaid
flowchart TB
    subgraph Pages["Pages HTML"]
        IDX["index.html<br/>accueil (home.js, home.css, tokens.css)"]
        M["maths-1re/, maths/*.html<br/>chapitres de maths (1re, Tle)"]
        PH["physique-1re/, physique/*.html<br/>chapitres de physique-chimie (1re, Tle)"]
        PR["prepa/*.html<br/>pont vers la prépa"]
    end

    subgraph Assets["assets/ (partagés)"]
        MAN["chapters.js<br/>manifeste JSON :<br/>matières → chapitres"]
        APP["app.js<br/>moteur commun<br/>window.Course"]
        CSS["style.css<br/>thème clair / sombre"]
    end

    subgraph Ext["Externe (CDN)"]
        KTX["KaTeX<br/>rendu des formules"]
    end

    subgraph Nav["Navigateur"]
        LS[("localStorage<br/>progression, thème")]
    end

    IDX & M & PH & PR -->|chargent| MAN & APP & CSS & KTX
    MAN -->|liste des chapitres| APP
    APP -->|génère barre de navigation,<br/>sommaire, préc./suiv.| Pages
    MAN -->|catalogue des matières| IDX
    APP <-->|lit / écrit| LS
    M & PH & PR -->|script de page :<br/>Course.plot / onInput / drill| APP
```

### Cycle de vie d'une page de chapitre

```mermaid
sequenceDiagram
    participant HTML as Page chapitre
    participant KaTeX
    participant MAN as chapters.js
    participant APP as app.js
    participant PAGE as Script de la page

    HTML->>KaTeX: chargement (defer)
    HTML->>MAN: chargement (defer) → window.COURSE
    HTML->>APP: chargement (defer)
    APP->>APP: barre du haut, sommaire,<br/>pied préc./suiv., quiz
    APP->>KaTeX: renderMathInElement(body)
    APP-->>PAGE: expose window.Course
    Note over PAGE: DOMContentLoaded
    PAGE->>APP: Course.plot(canvas, vue, dessin)
    PAGE->>APP: Course.onInput(widget, maj)
    PAGE->>APP: Course.drill(zone, générateur)
```

### Anatomie d'un chapitre

> Les chapitres refondus suivent la structure en 6 étapes décrite plus haut (`main.chapter.v2`,
> sections `#cours`, `#exemples`, `#manipuler`, `#entrainement`, `#evaluation`, `#validation`).
> Le schéma ci-dessous décrit les chapitres pas encore refondus.

```mermaid
flowchart LR
    H["En-tête<br/>kicker · h1 · objectifs · prérequis"] --> C["Cours<br/>encadrés définition,<br/>propriété, méthode"]
    C --> E["Exemples rédigés<br/>solution dépliable"]
    E --> W["Widgets interactifs<br/>canvas + curseurs"]
    W --> D["Exercices auto-générés<br/>Course.drill"]
    D --> P["En prépa<br/>ce qui t'attend en CPGE"]
    P --> Q["Quiz corrigé<br/>score + explications"]
    Q --> V["Vidéos<br/>recherches YouTube"]
```

### API `Course` (assets/app.js)

| Fonction | Rôle |
|---|---|
| `Course.plot(canvas, vue, dessin)` | repère (grille, axes, graduations, π) + primitives `fn`, `param`, `point`, `seg`, `arrow`, `area`, `poly`, `circle`, `text` ; redessin automatique (redimensionnement, thème) |
| `Course.onInput(racine, maj)` | lit tous les champs `[data-k]` d'un widget, met à jour les `<output data-show>` et appelle `maj(valeurs)` |
| `Course.drill(racine, générateur)` | exercice infini : le générateur renvoie `{q ou html, answer, tol, explain}` ; saisie tolérante (`3/4`, `2,5`, `ln(2)`, `pi`) |
| `Course.trainer(racine, générateur, { workspace })` | entraînement des chapitres en 6 étapes : série de bonnes réponses du premier coup, jauge « série de 5 », QCM, saisie avec unité ou équation à compléter (`equation`, une case par nombre stœchiométrique, case vide = 1, `diagnose` explique l'erreur : électrons, atomes, charge, plus petits entiers), erreurs fréquentes (`traps`) expliquées avant la solution |
| `Course.exam(racine, { build, workspace, trainWorkspace })` | évaluation sur 20, verrouillée jusqu'à la série de 5, calculatrice en mode examen, correction détaillée ; < 15/20 la reverrouille |
| `Course.validation(racine)` | état du chapitre (validé ou non) et passage au chapitre suivant |
| `Course.presets(hôte, liste)`, `Course.kpis(hôte, définitions)` | préréglages des curseurs et cartes d'indicateurs réactives des widgets « Manipuler » |
| `Course.progress()`, `setProgress`, `onProgress` | progression du chapitre (`localStorage`, clé `progress:<chapitre>`) |
| `Course.fmt`, `parseNum`, `tex`, `renderMath`, `rand`, `pick`, `el`, `color`, `icon`, `esc` | utilitaires |

Formules en couleur : les macros KaTeX `\QE`, `\QEr`, `\QEu`, `\QEp`, `\QP`, `\Qt`, `\Qeta` (chapitre 1),
`\QU`, `\QQ`, `\QT`, `\QdT`, `\QTi`, `\QTf`, `\QTeq`, `\Qm`, `\Qc`, `\QL` (chapitre 2), `\QPC`, `\Qdm`, `\Qrho`, `\Qd`,
`\QV` (chapitre 3), `\Qn`, `\QM`, `\QVm` (chapitre 4), `\Qu`, `\QEg`, `\QI`, `\QR` (chapitre 5), `\QTp`, `\Qf`, `\QUmax`, `\Qmoy`, `\QUeff`, `\QUalt`, `\Qut` (chapitre 6),
`\Qit`, `\Qpt`, `\Qpm`, `\QUe`, `\QIe`, `\Qk` (chapitre 7), `\QC`, `\QCm`, `\QCmere`, `\QCfille`, `\QVp`, `\QVf` (chapitre 8) et `\q{classe}{…}`
donnent à chaque grandeur la couleur `--q-*` utilisée par ses curseurs, ses cartes et ses courbes. Deux grandeurs
qui partagent un graphique ont toujours des teintes validées ensemble (daltonisme et vision normale) ; la masse
`--q-m` ne sert qu'aux formules et aux curseurs, jamais à une courbe.
Au chapitre 4, les espèces chimiques ont aussi leur couleur (`--q-fuel`, `--q-O2`, `--q-CO2`, `--q-H2O`, via
`\q{fuel}{…}`…) : un graphique n'en montre jamais plus de trois à la fois, seul maximum qui passe le validateur
sur toutes les paires.
Au chapitre 5, la tension d'un récepteur est orange (`\Qu`, ou `\q{u}{U_{AB}}`), celle du générateur bleue (`\QEg`,
`\q{gen}{U_{ED}}`), l'intensité verte (`\QI`) et la résistance violette (`\QR`) ; les deux branches du montage en
dérivation ont leur couleur (`--q-I1` ambre, `--q-I2` violet). Les schémas électriques sont dessinés en SVG par
`FIG` dans `physique-1re/electricite-continu.js` (les mêmes pour le cours, les exemples, les graphiques et les questions).
Au chapitre 6, la courbe d'une tension reste orange (`\Qut`, `\QUmax`) et celle d'une intensité verte ; la valeur moyenne
est bleue (`\Qmoy`, comme la tension continue du générateur), la valeur efficace verte (`\QUeff`, `\QUalt`), la période
ambre (`\QTp`) et la fréquence rose (`\Qf`). Seul le trio orange + bleu + vert passe le validateur avec l'orange de la
tension : un graphique ne montre que la tension, sa valeur moyenne et sa valeur efficace ; période et fréquence restent dans
les formules, les curseurs et les indicateurs. Les chronogrammes et les écrans d'oscilloscope sont dessinés en SVG par
`chrono` et `oscillo` dans `physique-1re/electricite-variable.js` ; les tests relisent les graduations et la courbe de chaque
dessin pour recalculer la période et les valeurs maximale, moyenne et efficace.
Au chapitre 7, une tension reste orange et une intensité verte, même efficaces (`\QUe`, `\QIe`) ; la puissance est rose
(`\QP`, `\Qpt`), l'énergie bleue (`\QE`), la durée ambre (`\Qt`) et le facteur de puissance `\Qk` violet, comme le
rendement. Le rose ne passe le validateur ni avec l'orange ni avec le vert : la puissance instantanée p(t) a son propre
graphique, sous le chronogramme SVG de u(t) et i(t). Sur les schémas, toutes les flèches de tension sont orange : la
convention se lit sur le sens des flèches, jamais sur leur couleur. Les schémas (`dipole`, exercices 3 à 5) et les
chronogrammes sont dessinés en SVG dans `physique-1re/energie-electrique.js` ; les tests relisent le sens des flèches et les
valeurs de chaque énoncé pour refaire les calculs (lois des nœuds, des mailles, d'Ohm, P = U × I, bilans de puissance).

Au chapitre 8, la quantité de matière reste violette (`\Qn`), la masse rose (`\Qm`), la masse molaire ambre (`\QM`) et
les volumes verts (`\QV`, `\QVp`, `\QVf`) ; la concentration molaire est bleue (`\QC`, `\QCmere`, `\QCfille`) et la
concentration massique orange (`\QCm`). Chaque graphique ne trace qu'une courbe (la masse à peser en rose, ou la
concentration de la solution fille en bleu). La verrerie (fiole jaugée, pipette jaugée, bécher, éprouvette, balance) est
dessinée en SVG par `FIG` dans `physique-1re/solutions-aqueuses.js` (classe `.fig.verre`, distincte de la mise en page
`.lab` des widgets) : une solution est teintée du bleu de la concentration mélangé à l'eau (`--water`), d'autant plus
claire qu'elle est diluée, dans les deux thèmes. Les tests relisent chaque énoncé (formule, masses molaires données,
volumes, concentrations) et refont le calcul ; les volumes tirés sont ceux des pipettes et des fioles jaugées du
laboratoire.

Au chapitre 9, les espèces sont colorées selon leur rôle : l'oxydant violet (`\q{ox}{…}`), le réducteur rose
(`\q{red}{…}`), les électrons ambre (`\q{e}{…}`) et, dans la méthode en 4 étapes, le terme ajouté à l'étape en cours cyan
(`\q{new}{…}`). Dans la pile Daniell, les ions cuivre sont bleus (`--q-Cu`) et les ions zinc orange (`--q-Zn`). Les deux
paires qui partagent un graphique (violet + rose, bleu + orange) passent le validateur dans les deux thèmes. La chimie
est calculée, pas recopiée : `physique-1re/oxydoreduction.js` écrit chaque demi-équation par la méthode du cours
(éléments autres que O et H, O par H₂O, H par H⁺, charge par e⁻) et chaque équation de réaction (multiplication,
somme, simplification de H⁺ et H₂O). Les tests vérifient la conservation des atomes et des charges de toutes les
équations de la banque et de toutes celles écrites dans la page. Les questions « équation à compléter » (`fillQ`)
diagnostiquent la réponse de l'élève dans l'ordre de la méthode. Les piles (deux compartiments, pile à combustible) sont
dessinées en SVG par `FIG.pile` et `FIG.pac`.

Au chapitre 10, la perturbation (une courbe) est bleue (`--q-onde`), les durées ambre (période `\QTp`, retard `\Qt`), la
fréquence rose (`\Qf`), les distances vertes (longueur d'onde `\Qlambda`, distance parcourue `\Qdist`) et la célérité violette
(`\Qcel`, jamais une courbe). Le graphique du retard montre le signal de la source en bleu, celui du point M en rose et les
durées en ambre : trio validé dans les deux thèmes. Les ressorts (ondes longitudinale et transversale) et les graphiques
(amplitude en fonction de la distance ou du temps, signaux de deux capteurs) sont dessinés en SVG par `FIG` dans
`physique-1re/ondes.js` ; les tests relisent la longueur d'onde, la période et le retard sur chaque dessin.

Au chapitre 12, la longueur d'onde reste verte (`\Qlambda`, et `\Qlmax` pour la loi de Wien), la fréquence rose (`\Qnu`, comme
`\Qf`), la célérité violette (`\Qcel`), la température en kelvins orange (`\QT`), l'irradiance bleue (`\QIr`, comme l'intensité
sonore) et, pour un panneau photovoltaïque, la puissance électrique verte (`\QPel`) et la puissance lumineuse reçue bleue
(`\QPlum`). Le graphique de Wien ne montre que la courbe orange et le pointillé vert de λmax (paire validée) sur la bande du
visible. Le spectre électromagnétique, les courbes de Wien (loi de Planck), les spectres continus et de raies et l'étiquette
laser sont dessinés en SVG par `FIG` dans `physique-1re/ondes-electromagnetiques.js` ; les tests relisent la position des
domaines, de chaque raie et du maximum de chaque courbe (λmax = B / T).

Automatique, sans rien écrire dans les pages :

- **Plein écran** : chaque `.widget` qui contient un `<canvas>` reçoit un bouton plein écran
  (graphique + réglages ; côte à côte en paysage, empilés en portrait ; Échap pour sortir).
- **Se déplacer dans le repère** : tout graphique avec axes se fait glisser (souris, doigt), se zoome
  (pincer, Ctrl + molette, molette seule en plein écran, boutons + −) et se recentre ; flèches du clavier.
  Si la page déplace déjà un point au glisser, le déplacement du repère passe par le bouton « main ».
- **Brouillon + calculatrice** (`assets/brouillon.js`) : chaque exercice `Course.drill` reçoit, à
  côté de « Vérifier », un bouton calculatrice qui ouvre une feuille noire plein écran avec un
  interrupteur **Feuille / Calculatrice**. Les maths s'écrivent comme au stylo grâce à
  [MathLive](https://cortexjs.io/mathlive/) (chargé à la demande depuis le CDN) : fraction avec
  barre et deux cases, intégrale avec bornes a et b, racines, puissances, Σ, lim… Clavier intégré
  (onglets Symboles / 123 / abc), mode stylo, contenu conservé par chapitre. La calculatrice
  évalue ces écritures (y compris ∫ₐᵇ par la méthode de Simpson et Σ) ; son résultat peut être
  envoyé dans la feuille ou utilisé comme réponse. Sans réseau : repli sur une saisie simple.
- **Mobile** : menu des matières repliable, sommaire repliable, formules larges découpées ou
  défilantes, tableaux défilants, cibles tactiles de 44 px, zones sûres de l'encoche.

`assets/core.js` contient aussi le calcul formel de la calculatrice d'entraînement (`calcLatex` :
dérivées `d/dx`, primitives `∫ … dx` avec `+ C`, valeur en un point `|_{x=a}`), refusé en mode
examen (`{ exam: true }`), et les règles de progression (`GATE`, `progressAnswer`, `progressExam`).
Il regroupe les fonctions pures (sans DOM), testées unitairement : évaluateur
d'expressions sûr (`evaluate`, sans `eval`), évaluateur LaTeX (`compileLatex`, `evaluateLatex`,
`simpson`), `parseNum`, `fmt`, `fmtCalc`, graduations (`tickStep`, `decimalsFor`),
`insertSnippet`, `splitTopLevel`.

## Structure

```
index.html            accueil : cartes par matière, générées depuis le manifeste
assets/chapters.js    manifeste : matières et chapitres (JSON entre marqueurs)
assets/core.js        fonctions pures testées : évaluateur, formatage, graduations
assets/app.js         moteur commun : navigation, quiz, traceur de courbes, exercices, plein écran
assets/brouillon.js   brouillon plein écran + palette de symboles + calculatrice
assets/style.css      styles communs (thème clair/sombre)
assets/tokens.css     design system : jetons --ds-* (couleurs, typo, espacements, mouvement)
assets/home.js        accueil : catalogue matière → niveau → tronc commun / spécialité, interactions
assets/home.css       accueil : composants (cartes, onglets, listes), uniquement en jetons --ds-*
assets/chapter-ds.css chapitres : couche design system (variables historiques → jetons --ds-*)
assets/nav.js         barre du haut à étages des chapitres au design system
maths-1re/ physique-1re/  Première : un fichier HTML par chapitre
maths/ physique/ prepa/   Terminale et pont vers la prépa
templates/chapitre-sciences-modele.html / .js   modèle des chapitres scientifiques en 6 étapes
templates/chapitre.html   ancien modèle (pages d'avant la refonte)
scripts/pdf2txt.py        convertit les PDF d'un dossier en .txt
.claude/skills/new-chapter/   commande /new-chapter
tests/                tests de cohérence (Python), tests/js/ (unitaires, node --test),
                      tests/e2e/ (navigateur : ordinateur, Android, iPhone, iPad)
```

## Ajouter un chapitre

Chapitre scientifique (le plus simple : la commande `/new-chapter`) :

1. Copier `templates/chapitre-sciences-modele.html` vers `<matière>/<slug>.html`, le `.js` voisin vers
   `<matière>/<slug>.js`, et `tests/js/modele-sciences.test.js` vers `tests/js/chapitre-<slug>.test.js`.
2. Ajouter ou mettre à jour l'entrée `{ "slug", "title", "summary", "tags", "published" }` dans
   `assets/chapters.js` (chaque dossier porte une `matiere` et un `level` : `1re`, `tle` ou `prepa`, décrit
   dans `levels` ; un chapitre de maths porte aussi son `track`). `"published": true` seulement après
   validation sur le site ; puis demander si c'était le dernier chapitre de sa section (voir
   « Publication sur l'accueil »).
3. Inscrire le chapitre dans la liste `CHAPTERS` de `tests/e2e/chapitre-6-etapes.spec.js`.
4. Lancer les tests unitaires et les tests navigateur ciblés.

## Tests

```bash
python3 -m unittest discover -s tests -v   # structure + tests unitaires JS (si node est installé)
npm ci && npx playwright install chromium   # une fois
npm run test:e2e                            # navigateur : ordinateur, Android, iPhone, iPad
```

Les tests de bout en bout vérifient sur chaque appareil émulé : aucune page ne déborde
horizontalement, menu mobile, plein écran des graphiques, brouillon, calculatrice, stylo.

Pour les chapitres en 6 étapes, ils vérifient aussi l'ordre des étapes, le contenu de chacune, la banque
de questions (`tests/js/chapitre-*.test.js` : réponses finies, pièges jamais confondus avec la bonne
réponse, évaluation sur 20) et tout le parcours dans le navigateur (`tests/e2e/chapitre-6-etapes.spec.js` :
série de 5, copie ratée qui reverrouille, copie réussie qui valide, mode examen, zéro erreur console).

Ils vérifient : manifeste ↔ fichiers, HTML bien formé, liens locaux, ancres, délimiteurs de
formules équilibrés, structure de chaque chapitre (définitions, ≥ 2 exemples, ≥ 1 widget,
quiz ≥ 4 questions avec réponse valide et explication, ≥ 2 liens vidéo), utilisation de l'API
`Course` existante, et syntaxe JavaScript (si `node` est installé). Ils tournent aussi en CI
(GitHub Actions) sur chaque pull request.

## Sources

Le contenu est original et suit les programmes officiels publiés au Bulletin officiel (voir
eduscol.education.fr) : programme de mathématiques de la classe de première technologique
(enseignement commun) et programme de spécialité « physique-chimie et mathématiques » de
première STI2D (BO spécial n° 1 du 22 janvier 2019), puis ceux de Terminale. Ce sont les mêmes
programmes que suivent les manuels utilisés en classe (*Algomaths 1re et Tle séries techno*,
Delagrave ; *Physique-Chimie 1re STI2D*, Delagrave ; *Physique-Chimie Tle STI2D*, Nathan).
Aucun contenu de ces manuels n'est reproduit. Les liens vidéo pointent vers des recherches YouTube
(chaînes pédagogiques françaises : Yvan Monka, etc.) pour rester valides dans le temps.
