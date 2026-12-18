# Proposition d'animations

Objectif : donner au site l'énergie d'une marque sportive (vitesse, élan, précision) sans dégrader la performance ni l'accessibilité. Les effets reprennent des composants du catalogue 21st.dev (Magic UI, Aceternity, motion-primitives), réécrits sur framer-motion, déjà présent dans le projet.

Tout ce qui est listé dans les sections 1 à 4 est **implémenté** dans cette branche et visible sur la preview Vercel. La section 5 liste des pistes non implémentées, à arbitrer.

## Principes

- **Arrivée sans JavaScript** : les animations d'entrée (titre lettre par lettre, cadre vidéo, en-tête) sont en CSS pur. Elles démarrent dès le premier rendu, sans attendre l'hydratation, et ne retardent pas le LCP.
- **Scroll piloté par framer-motion** en `LazyMotion` : moteur chargé à la demande (environ 15 Ko au lieu de 34 Ko).
- **Une seule courbe** (`cubic-bezier(0.22, 1, 0.36, 1)`, expo out) pour une sensation homogène.
- **Accessibilité** : avec `prefers-reduced-motion`, plus de parallax, d'inclinaison ni de défilement automatique ; le texte apparaît directement. Le contenu animé reste lisible par les lecteurs d'écran (texte complet en `sr-only`, doublons en `aria-hidden`).
- **Tactile** : inclinaison 3D et boutons aimantés réservés à la souris.

## 1. Arrivée sur la page

| Où                    | Effet                                                            | Inspiration 21st.dev     | Composant             |
| --------------------- | ---------------------------------------------------------------- | ------------------------ | --------------------- |
| Accueil, hero         | La vidéo s'ouvre d'une carte arrondie au plein écran (clip-path) | Hero « Scale reveal »    | `animate-clip-open`   |
| Tous les titres H1    | Lettres qui montent en se défloutant, en cascade                 | Text Animate, Split Text | `SplitText`           |
| Sous-titres, boutons  | Fondu, montée et défloutage décalés                              | Blur Fade                | `animate-intro`       |
| Visuels de couverture | Léger dézoom (Ken Burns)                                         | Image reveal             | `animate-ken-burns`   |
| En-tête               | Glisse depuis le haut                                            | -                        | `animate-header-in`   |
| Accueil               | Fil vertical animé qui invite à scroller                         | Scroll indicator         | `animate-scroll-hint` |
| Toutes les pages      | Barre jaune de progression de lecture                            | Scroll Progress          | `ScrollProgress`      |

## 2. Au scroll

| Où                                       | Effet                                                                                                                               | Inspiration 21st.dev   | Composant            |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | -------------------- |
| Toutes les sections                      | Titres et blocs qui apparaissent en se défloutant                                                                                   | Blur Fade              | `Reveal`             |
| Grilles de cartes                        | Apparition en cascade                                                                                                               | Animated List, Stagger | `Stagger`            |
| Accueil, texte « À propos »              | Le paragraphe s'éclaire mot à mot                                                                                                   | Text Reveal            | `ScrollTextReveal`   |
| À propos, credo                          | La citation s'éclaire mot à mot                                                                                                     | Text Reveal            | `ScrollTextReveal`   |
| Accueil, entre hero et prestations       | Bandeau géant « Coach sportif, Running, Marathon… » qui défile lentement et accélère doucement avec le scroll, sans changer de sens | Scroll Based Velocity  | `VelocityMarquee`    |
| Accueil, « Pourquoi me faire confiance » | Les numéros 01 à 04 défilent jusqu'à leur valeur                                                                                    | Number Ticker          | `NumberTicker`       |
| Accueil, témoignages                     | Slider en boucle : défilement lent, glisser à la souris (avec inertie) ou au doigt, boutons précédent et suivant, pause au survol   | Testimonials carousel  | `TestimonialsSlider` |
| À propos, galerie                        | Défilement infini des photos                                                                                                        | Marquee                | `Marquee`            |

## 3. Parallax

| Où                                       | Effet                                                                                           | Composant           |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------- |
| Accueil, hero                            | La vidéo zoome et descend, le titre monte et s'efface, la carte « À propos » remonte par-dessus | `HomeHero`          |
| Accueil, « Pourquoi me faire confiance » | L'image de fond glisse moins vite que la section                                                | `ParallaxMedia`     |
| À propos, hero                           | Portrait en profondeur                                                                          | `ParallaxMedia`     |
| À propos, partenaires                    | Les deux cartes défilent à des vitesses différentes                                             | `Parallax`          |
| Pages Prestations et Contact             | Visuel collé en fond, recouvert par la carte de contenu                                         | `StickyHeroSection` |

## 4. Survol des cartes et boutons

| Où                              | Effet                                                                                                           | Inspiration 21st.dev       | Composant      |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------- | -------------- |
| Cartes prestations              | Inclinaison 3D légère et lente vers le curseur, halo jaune qui le suit, zoom lent de l'image, flèche qui glisse | 3D Card Effect, Magic Card | `TiltCard`     |
| Formules tarifaires             | Inclinaison légère et halo                                                                                      | Magic Card                 | `TiltCard`     |
| Formule mise en avant           | Bordure lumineuse qui tourne autour de la carte (case « Mettre en avant » dans l'admin)                         | Border Beam                | `.border-beam` |
| Boutons principaux              | Légère baisse d’opacité au survol (effet aimanté retiré : trop de mouvement)                                    | -                          | CSS            |
| Cartes témoignages et arguments | Soulèvement au survol                                                                                           | -                          | CSS            |
| Lieux                           | Zoom et retour à la couleur                                                                                     | -                          | CSS            |
| Liens du pied de page, réseaux  | Glissement et rotation légers                                                                                   | -                          | CSS            |

## 5. Pistes non implémentées

| Piste                                              | Intérêt                                                                          | Point d'attention                                   |
| -------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------- |
| Transitions entre pages (View Transitions API)     | Navigation fluide, le visuel de la carte devient l'en-tête de la page prestation | Support Next.js encore expérimental                 |
| Défilement adouci (Lenis)                          | Scroll plus « premium », parallax plus fluide                                    | +4 Ko, peut gêner certains utilisateurs au trackpad |
| Cartes empilées au scroll pour les formules        | Mise en scène des prix sur mobile                                                | À tester avec 3 formules et plus                    |
| Galerie horizontale pilotée par le scroll vertical | Remplace le marquee de la galerie À propos                                       | Section plus longue à parcourir                     |
| Curseur personnalisé                               | Signature visuelle forte                                                         | Peu utile au tactile, à limiter au desktop          |

## Réglages

- Vitesse du bandeau : `baseVelocity` dans `HomeServices.tsx`.
- Mots du bandeau : admin, Accueil, « Bandeau défilant ». Liste vide = bandeau masqué.
- Intensité de l'inclinaison : prop `max` de `TiltCard` (3° par défaut, 2° pour les formules) ; souplesse : ressort dans `TiltCard.tsx`.
- Vitesse des marquees : calculée selon le nombre d'éléments, ajustable via `duration`.
