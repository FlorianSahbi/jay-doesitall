# Webperf, SEO et intégration LLM

## Corrections de bugs

- **Prix running invisibles** : les prix des plans 10 km, semi et marathon ne s'affichaient pas (le code attendait une liste, le contenu contenait une chaîne). Corrigé.
- **Prix faux dans Google** : les données structurées annonçaient 59/69/89 € et 109/159/89 €, contre 69/89/109 € et 110/160/90 € affichés. Elles sont désormais générées à partir des prix affichés. Les meta descriptions ont été corrigées dans la foulée.
- **Canonical de l'accueil** : il pointait vers `/`, qui redirige vers `/fr`. Chaque page pointe maintenant vers sa propre URL, avec ses alternatives `hreflang`.
- **Domaine incohérent** : `jaydoesitall.com` dans les balises, `www.jaydoesitall.com` dans le sitemap. Une seule source : `NEXT_PUBLIC_SITE_URL`.
- **Liens internes** : plusieurs boutons utilisaient `next/link` sans la langue, d'où une redirection en plus (et un risque de changer de langue). Corrigé.
- **Page 404** : textes en dur en français et image introuvable. Traduite, image corrigée.
- **Images Open Graph** : plusieurs URL pointaient vers des fichiers inexistants. Elles sont calculées à partir des visuels réels.

## Webperf

| Poste | Avant | Après |
| --- | --- | --- |
| Vidéo du hero | 17,4 Mo, `preload="auto"`, sans poster | 4,5 Mo en MP4, 2,7 Mo en WebM, 1,4 Mo en portrait mobile, poster de 66 Ko |
| Dossier `public/seed` | 73 Mo (PNG jusqu'à 8,5 Mo) | 16 Mo |
| Visuels de couverture | 2 images prioritaires par page (mobile et desktop, l'une masquée en CSS) | 1 seule via `<picture>` |
| Images hors écran | Plusieurs en `priority` | Chargement différé |
| JS au premier chargement, À propos | 228 Ko | 198 Ko (Swiper supprimé) |
| Composants client | Presque tous en `'use client'` | Composants serveur, animations en îlots client |
| Formats d'image | WebP | AVIF puis WebP |
| Cache des médias | Par défaut | 1 an pour `/seed/*` |

Lighthouse mobile, build de production en local (18/12/2026) :

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Accueil | 92 | 96 | 96 | 92 | 3,3 s | 70 ms | 0 |
| Coaching | 95 | 96 | 96 | 92 | 2,9 s | 70 ms | 0 |
| À propos | 91 | 94 | 96 | 92 | 3,4 s | 110 ms | 0 |

Le score SEO de 92 vient uniquement du canonical, qui pointe vers le domaine de production et non vers `localhost`. Le point d'accessibilité restant est le contraste du jaune sur fond blanc (surtitres) : c'est la couleur de marque, à arbitrer avec Jay (un jaune plus foncé pour le texte sur blanc réglerait le point).

Autres points :

- polices en `display: swap` ;
- JSON-LD rendu dans le HTML serveur au lieu d'un `next/script` `beforeInteractive` ;
- en-têtes de sécurité de base (`nosniff`, `Referrer-Policy`, `X-Frame-Options`) ;
- admin isolée sur `/keystatic` : son bundle n'est jamais chargé par les visiteurs.

## SEO

- Métadonnées générées par page (`src/lib/seo.ts`) : titre, description, canonical, `hreflang` fr-FR / en-GB / x-default, Open Graph, Twitter.
- Titre et description éditables dans l'admin, avec limite de longueur indicative.
- Données structurées en graphe unique par page : `Person`, `WebSite`, `WebPage` typée (`AboutPage`, `ContactPage`, `CollectionPage`), `BreadcrumbList`, `Service` avec `OfferCatalog` et `UnitPriceSpecification` (par mois, par heure).
- Sitemap généré au build, avec alternatives de langue : une prestation ajoutée dans l'admin y entre toute seule.
- `robots.txt` : admin et API exclues.

## Intégration LLM

- **`/llms.txt`** ([convention llmstxt.org](https://llmstxt.org)) : résumé du site en Markdown, avec prestations, formules, prix, contact et réseaux. Généré au build depuis le contenu, donc toujours à jour.
- **`/llms-full.txt`** : contenu complet du site en Markdown, en français et en anglais.
- **`robots.txt`** autorise explicitement les robots des assistants (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended, Meta-ExternalAgent, MistralAI-User, CCBot).
- Tout le texte est dans le HTML serveur, y compris le texte animé : un robot qui n'exécute pas le JavaScript lit la page en entier.
- Données structurées détaillées (prix, unités, zone desservie, profils sociaux) : ce sont elles que les moteurs de réponse reprennent pour citer une offre.

## À confirmer ou à faire

- [à confirmer] Domaine canonique : `www.jaydoesitall.com` est utilisé par défaut (celui du sitemap déclaré). Si le site est servi sans `www`, renseigner `NEXT_PUBLIC_SITE_URL` dans Vercel.
- [à confirmer] Autoriser les robots d'IA est un choix éditorial : retirer une ligne de `src/app/robots.ts` pour exclure un robot.
- Textes alternatifs de la galerie À propos : ils valent « TBD ». À renseigner dans l'admin (À propos, Galerie) : c'est un point d'accessibilité et de SEO image.
- Noms des partenaires : « Partenaire 1 » et « Partenaire 2 », à remplacer par « On » et « Powerbar ».
- Image Open Graph dédiée en 1 200 × 630 : les visuels actuels sont recadrés par les réseaux.
- Google Search Console : soumettre à nouveau `sitemap.xml` après la mise en production.
