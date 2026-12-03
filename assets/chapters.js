/* Manifeste du cours. Le bloc entre les marqueurs est du JSON strict :
   il est relu par les tests (tests/test_site.py). */
window.COURSE = /* BEGIN-JSON */ {
  "subjects": [
    {
      "id": "maths-1re",
      "level": "1re",
      "matiere": "maths",
      "title": "Mathématiques — Première",
      "short": "Maths 1re",
      "color": "maths",
      "desc": "Tronc commun de 1re technologique + partie maths de la spécialité « physique-chimie et mathématiques » STI2D.",
      "complete": [],
      "chapters": [
        {
          "slug": "automatismes",
          "title": "Automatismes : pourcentages, évolutions, calcul",
          "summary": "Proportions, taux d'évolution, indices, puissances, équations, droites.",
          "tags": [
            "tronc commun",
            "essentiel"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "suites",
          "title": "Suites : modèles d'évolutions discrètes",
          "summary": "Récurrence, suites arithmétiques et géométriques, variations, seuil.",
          "tags": [
            "tronc commun",
            "essentiel"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "second-degre",
          "title": "Fonctions polynômes du second degré",
          "summary": "Paraboles, sommet, axe de symétrie, racines et signe.",
          "tags": [
            "tronc commun",
            "essentiel"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "degre-3",
          "title": "Fonctions polynômes de degré 3",
          "summary": "x ↦ ax³ + b, forme factorisée, signe, racine cubique.",
          "tags": [
            "tronc commun"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "nombre-derive",
          "title": "Nombre dérivé et tangente",
          "summary": "Taux de variation, sécantes, tangente, dy/dx, approximation affine.",
          "tags": [
            "tronc commun",
            "spé",
            "essentiel"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "fonctions-derivees",
          "title": "Fonctions dérivées et variations",
          "summary": "xⁿ, 1/x, produit, quotient, cos, sin, f(ax + b), tableaux de variations.",
          "tags": [
            "spé",
            "essentiel"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "trigonometrie",
          "title": "Trigonométrie : cercle, radians, cos et sin",
          "summary": "Radian, angles orientés, angles associés, A cos(ωt + φ).",
          "tags": [
            "spé",
            "essentiel"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "produit-scalaire",
          "title": "Produit scalaire dans le plan",
          "summary": "Projection, coordonnées, orthogonalité, Al Kashi, travail d'une force.",
          "tags": [
            "spé"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "complexes",
          "title": "Nombres complexes : forme algébrique et trigonométrique",
          "summary": "Calculs, conjugué, module, argument, plan complexe.",
          "tags": [
            "spé STI2D",
            "essentiel"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "primitives",
          "title": "Primitives et méthode d'Euler",
          "summary": "Primitives des polynômes et de A cos(ωt + φ), méthode d'Euler.",
          "tags": [
            "spé"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "statistiques",
          "title": "Statistiques à deux variables",
          "summary": "Tableaux croisés, fréquences conditionnelles, nuage, ajustement affine.",
          "tags": [
            "tronc commun"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "probabilites",
          "title": "Probabilités conditionnelles et indépendance",
          "summary": "P_A(B), indépendance, arbres, épreuves de Bernoulli répétées.",
          "tags": [
            "tronc commun"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "variables-aleatoires",
          "title": "Variables aléatoires et loi de Bernoulli",
          "summary": "Loi, espérance, Bernoulli, simulation et fluctuation d'échantillonnage.",
          "tags": [
            "tronc commun"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "algorithmique",
          "title": "Algorithmique et programmation en Python",
          "summary": "Variables, conditions, boucles, fonctions, listes, simulations.",
          "tags": [
            "tronc commun",
            "outils"
          ],
          "track": "tc",
          "published": false
        }
      ]
    },
    {
      "id": "physique-1re",
      "level": "1re",
      "matiere": "physique",
      "title": "Physique-chimie — Première",
      "short": "Physique 1re",
      "color": "physique",
      "desc": "Partie physique-chimie de la spécialité « physique-chimie et mathématiques » STI2D : énergie, matière et matériaux, ondes et informations.",
      "track": "spe",
      "complete": [],
      "chapters": [
        {
          "slug": "energie-enjeux",
          "title": "L'énergie et ses enjeux",
          "summary": "Formes et sources d'énergie, chaînes énergétiques, rendement, E = P × Δt.",
          "tags": [
            "énergie",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "energie-interne",
          "title": "Énergie interne",
          "summary": "Température et kelvin, transferts thermiques, ΔU = m·c·ΔT, changements d'état Q = m·L, calorimètre.",
          "tags": [
            "énergie"
          ],
          "published": true
        },
        {
          "slug": "energie-chimique",
          "title": "Énergie chimique",
          "summary": "Système chimique, transformations exo- et endothermiques, combustion, pouvoir calorifique E = m × PC, dangers.",
          "tags": [
            "énergie"
          ],
          "published": true
        },
        {
          "slug": "combustions",
          "title": "Équation de réaction et molécules",
          "summary": "Alcanes, alcènes, alcools, équation de combustion, n = m / M et n = V / Vm, tableau d’avancement, réactif limitant.",
          "tags": [
            "matière"
          ],
          "published": true
        },
        {
          "slug": "electricite-continu",
          "title": "Électricité en régime continu",
          "summary": "Flécher une tension, conventions générateur et récepteur, loi des mailles, loi des nœuds, loi d’Ohm U = R × I.",
          "tags": [
            "énergie",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "electricite-variable",
          "title": "Électricité en régime variable",
          "summary": "Grandeur périodique, période et fréquence f = 1/T, valeurs maximale, moyenne et efficace Ueff = Umax/√2, oscillogramme, composante continue.",
          "tags": [
            "énergie",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "energie-electrique",
          "title": "Puissance électrique",
          "summary": "P = U × I, puissance instantanée et moyenne, P = k × Ueff × Ieff, conventions générateur et récepteur, E = P × Δt, effet Joule P = R × I².",
          "tags": [
            "énergie",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "solutions-aqueuses",
          "title": "Préparations de solutions aqueuses",
          "summary": "Mole et masse molaire n = m / M, concentrations massique Cm = m / V et molaire C = n / V, Cm = C × M, dissolution d’un solide, dilution, verrerie et protocoles.",
          "tags": [
            "matière",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "oxydoreduction",
          "title": "Oxydoréduction et piles",
          "summary": "Oxydant, réducteur, couple Ox/Red, demi-équation Ox + n e⁻ = Red en milieu acide, équation d’oxydoréduction, piles : anode, cathode, pile Daniell, pile à combustible.",
          "tags": [
            "matière",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "ondes",
          "title": "Notion d'onde",
          "summary": "Onde : perturbation qui transporte de l’énergie sans matière, ondes mécaniques et électromagnétiques, transversales et longitudinales, période T, fréquence f, longueur d’onde λ, célérité c = λ / T = d / Δt, retard.",
          "tags": [
            "ondes",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "ondes-sonores",
          "title": "Ondes sonores",
          "summary": "Onde sonore mécanique longitudinale, célérité selon le milieu, écho d = c × Δt / 2, hauteur, timbre et intensité, intensité sonore I = P / S, niveau sonore L = 10 log(I / I0), 20 Hz – 20 kHz, infrasons, ultrasons, dangers du bruit (75, 85, 120 dB), réflexion, absorption, transmission.",
          "tags": [
            "ondes",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "ondes-electromagnetiques",
          "title": "Ondes électromagnétiques",
          "summary": "Domaines des ondes électromagnétiques, visible 400 – 800 nm, c = 3,00 × 10⁸ m·s⁻¹, λ = c / ν, solide chaud (spectre continu, loi de Wien λmax = B / T), gaz chaud (spectre de raies), risques, laser : monochromatique, directif, irradiance I = P / S, classes.",
          "tags": [
            "ondes",
            "essentiel"
          ],
          "published": true
        },
        {
          "slug": "mesures-incertitudes",
          "title": "Mesures et incertitudes",
          "summary": "Unités SI, chiffres significatifs, erreurs, incertitude-type, écart normalisé.",
          "tags": [
            "méthode",
            "essentiel"
          ],
          "published": false
        },
        {
          "slug": "energie-mecanique",
          "title": "Mouvement et énergie mécanique",
          "summary": "Vitesse, accélération, Ec, Ep, Em, forces, principe d'inertie, travail.",
          "tags": [
            "énergie",
            "essentiel"
          ],
          "published": false
        },
        {
          "slug": "pression-hydrostatique",
          "title": "Pression et statique des fluides",
          "summary": "Pression, force pressante, principe fondamental de l'hydrostatique.",
          "tags": [
            "énergie"
          ],
          "published": false
        },
        {
          "slug": "lumiere-energie",
          "title": "Énergie transportée par la lumière",
          "summary": "Irradiance, panneaux photovoltaïques, rendement, laser et protection.",
          "tags": [
            "énergie"
          ],
          "published": false
        },
        {
          "slug": "matiere-materiaux",
          "title": "Organisation de la matière et matériaux",
          "summary": "Atome, isotopes, Lewis, concentrations, dilution, propriétés des matériaux.",
          "tags": [
            "matière",
            "essentiel"
          ],
          "published": false
        }
      ]
    },
    {
      "id": "maths",
      "level": "tle",
      "matiere": "maths",
      "title": "Mathématiques — Terminale",
      "short": "Maths Tle",
      "color": "maths",
      "desc": "Tronc commun + spécialité STI2D : analyse, nombres complexes, géométrie, probabilités.",
      "complete": [],
      "chapters": [
        {
          "slug": "suites",
          "title": "Suites numériques",
          "summary": "Arithmétiques, géométriques, sommes, limites, algorithme de seuil.",
          "tags": [
            "tronc commun",
            "essentiel"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "derivation",
          "title": "Dérivation et variations",
          "summary": "Nombre dérivé, tangente, formules, variations, optimisation.",
          "tags": [
            "tronc commun",
            "spé",
            "essentiel"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "exponentielle",
          "title": "Fonction exponentielle",
          "summary": "Règles de calcul, limites, e^(kt), constante de temps τ.",
          "tags": [
            "spé",
            "essentiel"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "logarithme",
          "title": "Logarithmes (ln et log)",
          "summary": "ln réciproque de exp, règles de calcul, seuils, décibels et pH.",
          "tags": [
            "tronc commun",
            "spé"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "integrales",
          "title": "Primitives et intégrales",
          "summary": "Primitives usuelles, intégrale et aire, valeur moyenne et efficace.",
          "tags": [
            "spé",
            "essentiel"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "equations-differentielles",
          "title": "Équations différentielles",
          "summary": "y' = ay, y' = ay + b, y'' + ω²y = 0, applications physiques.",
          "tags": [
            "spé"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "trigonometrie",
          "title": "Trigonométrie et signaux sinusoïdaux",
          "summary": "Radians, cercle trigo, formules, A cos(ωt + φ).",
          "tags": [
            "spé",
            "essentiel"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "complexes",
          "title": "Nombres complexes",
          "summary": "Formes algébrique, trigonométrique, exponentielle ; impédances.",
          "tags": [
            "spé STI2D",
            "essentiel"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "produit-scalaire",
          "title": "Vecteurs, produit scalaire et espace",
          "summary": "Produit scalaire, orthogonalité, travail d'une force, droites et plans.",
          "tags": [
            "spé"
          ],
          "track": "spe",
          "published": false
        },
        {
          "slug": "probabilites",
          "title": "Probabilités et loi binomiale",
          "summary": "Conditionnelles, arbres, espérance, loi binomiale, simulation.",
          "tags": [
            "tronc commun",
            "spé"
          ],
          "track": "tc",
          "published": false
        },
        {
          "slug": "statistiques",
          "title": "Statistiques à deux variables",
          "summary": "Nuage de points, moindres carrés, corrélation, changement de variable.",
          "tags": [
            "tronc commun"
          ],
          "track": "tc",
          "published": false
        }
      ]
    },
    {
      "id": "physique",
      "level": "tle",
      "matiere": "physique",
      "title": "Physique-chimie — Terminale",
      "short": "Physique Tle",
      "color": "physique",
      "desc": "Spécialité physique-chimie et mathématiques STI2D : mécanique, énergie, électricité, ondes, thermique, fluides, chimie.",
      "track": "spe",
      "complete": [],
      "chapters": [
        {
          "slug": "mecanique",
          "title": "Mouvement et lois de Newton",
          "summary": "Cinématique, PFD, plan incliné, tir de projectile.",
          "tags": [
            "mouvement",
            "essentiel"
          ],
          "published": false
        },
        {
          "slug": "energie",
          "title": "Énergie, puissance et rendement",
          "summary": "Ec, Ep, théorème de l'énergie cinétique, chaînes de conversion.",
          "tags": [
            "énergie",
            "essentiel"
          ],
          "published": false
        },
        {
          "slug": "electricite",
          "title": "Électricité : circuits, condensateur, alternatif",
          "summary": "Kirchhoff, Joule, circuit RC, valeurs efficaces, P, Q, S.",
          "tags": [
            "énergie électrique",
            "essentiel"
          ],
          "published": false
        },
        {
          "slug": "ondes",
          "title": "Ondes et signaux",
          "summary": "λ = v/f, spectre, photons, atténuation, débit binaire.",
          "tags": [
            "ondes"
          ],
          "published": false
        },
        {
          "slug": "thermique",
          "title": "Énergie thermique et transferts",
          "summary": "mcΔθ, chaleur latente, résistance thermique, isolation.",
          "tags": [
            "énergie thermique"
          ],
          "published": false
        },
        {
          "slug": "fluides",
          "title": "Mécanique des fluides",
          "summary": "Pression, Pascal, Archimède, débit, Bernoulli.",
          "tags": [
            "fluides"
          ],
          "published": false
        },
        {
          "slug": "chimie",
          "title": "Chimie : oxydoréduction, piles, combustions",
          "summary": "Avancement, redox, piles, électrolyse, combustions, pH.",
          "tags": [
            "chimie",
            "énergie chimique"
          ],
          "published": false
        }
      ]
    },
    {
      "id": "prepa",
      "level": "prepa",
      "matiere": "maths",
      "title": "Pont vers la prépa",
      "short": "Prépa",
      "color": "prepa",
      "desc": "Ce qu'on attend de toi dès septembre en CPGE (TSI, PTSI, TPC) : rigueur de calcul, raisonnement, méthodes.",
      "complete": [],
      "chapters": [
        {
          "slug": "calcul-algebrique",
          "title": "Calcul algébrique sans faute",
          "summary": "Fractions, puissances, identités, second degré, inéquations.",
          "tags": [
            "indispensable",
            "essentiel"
          ],
          "published": false
        },
        {
          "slug": "logique-raisonnement",
          "title": "Logique et raisonnement",
          "summary": "Quantificateurs, implication, contraposée, absurde, rédaction.",
          "tags": [
            "rédaction"
          ],
          "published": false
        },
        {
          "slug": "sommes-recurrence",
          "title": "Sommes et récurrence",
          "summary": "Symbole Σ, télescopage, sommes usuelles, récurrence.",
          "tags": [
            "outils",
            "essentiel"
          ],
          "published": false
        },
        {
          "slug": "attendus-prepa",
          "title": "Réussir son entrée en prépa",
          "summary": "Prépa TSI, colles, méthodes, auto-diagnostic et planning.",
          "tags": [
            "méthode"
          ],
          "published": false
        }
      ]
    }
  ],
  "levels": [
    {
      "id": "1re",
      "title": "Première STI2D",
      "short": "Première",
      "desc": "Tout le programme de 1re : enseignement commun de maths et spécialité « physique-chimie et mathématiques »."
    },
    {
      "id": "tle",
      "title": "Terminale STI2D",
      "short": "Terminale",
      "desc": "Tronc commun, spécialité maths et spécialité physique-chimie de Terminale."
    },
    {
      "id": "prepa",
      "title": "Vers la prépa",
      "short": "Prépa",
      "desc": "Ce qu'on attend de toi dès septembre en CPGE."
    }
  ],
  "matieres": [
    {
      "id": "maths",
      "title": "Mathématiques",
      "icon": "maths",
      "color": "maths",
      "desc": "Fonctions, suites, probabilités, complexes : les outils de toutes les sciences."
    },
    {
      "id": "physique",
      "title": "Physique-chimie",
      "icon": "physique",
      "color": "physique",
      "desc": "Énergie, électricité, ondes et transformations de la matière."
    },
    {
      "id": "ingenierie",
      "title": "Ingénierie · I2D",
      "icon": "ingenierie",
      "color": "ingenierie",
      "desc": "Innovation technologique, éco-conception et systèmes.",
      "levels": [
        "1re",
        "tle"
      ]
    },
    {
      "id": "philosophie",
      "title": "Philosophie",
      "icon": "philosophie",
      "color": "philosophie",
      "desc": "Notions, auteurs et méthode de la dissertation.",
      "levels": [
        "tle"
      ]
    }
  ],
  "tracks": [
    {
      "id": "tc",
      "title": "Tronc commun"
    },
    {
      "id": "spe",
      "title": "Spécialité"
    }
  ]
} /* END-JSON */;
