# Administration du contenu

L'admin est servie sur `/keystatic`. Elle édite les fichiers JSON de `src/content/<langue>/` et les images de `public/seed/`. Il n'y a pas de base de données : chaque modification est un commit, le site est regénéré au déploiement suivant.

## Ce qui est éditable

| Section               | Contenu                                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Prestations (FR / EN) | Ajouter, modifier, supprimer une prestation : carte, visuels, formules, prix, ordre, affichage sur l'accueil, SEO |
| Accueil               | Hero (titre, vidéo, image de remplacement), bandeau défilant, titres, témoignages, arguments, SEO                 |
| À propos              | Textes, credo, galerie photo, lieux, partenaires, SEO                                                             |
| Page Prestations      | En-tête, introduction, SEO                                                                                        |
| Contact               | Textes, e-mail, lien du formulaire, SEO                                                                           |
| Réglages globaux      | Menu, réseaux sociaux, identité (Google et IA), liens automatiques, libellés d'interface, page 404                |

Chaque langue se modifie séparément : une correction en français ne change pas la version anglaise.

## Ajouter une prestation

1. Prestations (FR), bouton « Add ».
2. Renseigner le titre. L'adresse de la page se génère toute seule (ex. `prepa-hyrox`), on peut la modifier.
3. Ajouter le visuel de la carte, le visuel d'en-tête, puis les formules (nom, contenu, prix affiché, montant en euros, unité).
4. « Save ».
5. Refaire la même chose dans Prestations (EN) **avec la même adresse de page**. Sans version anglaise, la page anglaise affiche le texte français.

La prestation apparaît automatiquement sur la page Prestations, sur l'accueil si la case est cochée, dans le sitemap, dans les données structurées Google et dans `/llms.txt`.

Le champ « Montant en euros » alimente Google et les assistants IA : il doit correspondre au prix affiché.

## Utiliser l'admin en local

```bash
yarn dev
```

Puis ouvrir http://localhost:3000/keystatic. Les modifications sont écrites directement dans les fichiers du dépôt, à committer ensuite.

## Mettre l'admin en ligne

En production, `/keystatic` renvoie une 404 tant qu'aucun stockage distant n'est configuré. Deux options.

### Option retenue : Keystatic Cloud

Connexion par e-mail, sans compte GitHub. Le contenu reste écrit dans le dépôt, sous forme de commits sur la branche principale ; Vercel redéploie à chaque enregistrement.

1. Sur https://keystatic.cloud, créer une équipe puis un projet, et le relier au dépôt `FlorianSahbi/jay-doesitall` (Keystatic installe sa GitHub App sur le dépôt).
2. Relever l'identifiant du projet, au format `equipe/projet`.
3. Dans Vercel (Production et Preview), ajouter :
   - `NEXT_PUBLIC_KEYSTATIC_STORAGE=cloud`
   - `NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT=equipe/projet`
4. Redéployer (les variables `NEXT_PUBLIC_` sont lues au build), puis inviter Jay depuis Keystatic Cloud.

Tant que l'identifiant n'est pas renseigné, `/keystatic` reste en 404 en production.

### Alternative : GitHub

Chaque éditeur doit avoir un compte GitHub avec accès au dépôt.

1. Dans Vercel, ajouter `NEXT_PUBLIC_KEYSTATIC_STORAGE=github` et redéployer.
2. Ouvrir `/keystatic` sur le site : Keystatic propose de créer la GitHub App et affiche les variables à reporter dans Vercel (`KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`).
3. Redéployer.

Les modifications partent sur une branche `content/...` ou directement sur la branche principale selon le choix fait dans l'admin. Vercel redéploie à chaque commit.

## Images

- Format conseillé : JPEG ou WebP, 2 400 px de large au plus.
- Next.js sert ensuite chaque image en AVIF ou WebP, à la taille de l'écran.
- Après un import de photos lourdes, lancer `yarn images:optimize` : le script compresse ce qui dépasse 350 Ko et met à jour les références dans le contenu.
- Les images d'une prestation sont rangées par Keystatic dans `public/seed/prestations/<langue>/<adresse>/`. Chaque langue a son dossier pour qu'un enregistrement en français ne supprime pas les images de la version anglaise.

## Vidéo du hero

Le champ « Vidéo de fond » pointe vers un MP4 de `public/`. Si des variantes portent le même nom à côté du fichier, elles sont utilisées automatiquement :

- `video.webm` : version plus légère pour les navigateurs compatibles ;
- `video_mobile.mp4` et `video_mobile.webm` : version portrait pour les écrans de moins de 768 px.

Commandes utilisées pour la vidéo actuelle :

```bash
ffmpeg -i source.mp4 -an -vf scale=1600:-2 -c:v libx264 -preset slow -crf 30 -movflags +faststart video.mp4
```

```bash
ffmpeg -i source.mp4 -an -vf scale=1600:-2 -c:v libvpx-vp9 -b:v 0 -crf 40 video.webm
```

```bash
ffmpeg -i source.mp4 -an -vf "scale=-2:960,crop=720:960" -c:v libx264 -preset slow -crf 30 -movflags +faststart video_mobile.mp4
```

## Validation du contenu

Le contenu est vérifié au build par des schémas Zod (`src/content/schemas/`). Un champ obligatoire vide fait échouer le build avec le nom du fichier et du champ en cause, au lieu de publier une page cassée.

## Formulaire de contact

Le formulaire est sur la page contact (`/contact#formulaire`). Tous les boutons de réservation y mènent :

- bouton d'une page prestation : prestation pré-remplie (`?prestation=coaching`) ;
- bouton « Choisir cette formule » : prestation et formule pré-remplies (`?prestation=coaching&formule=2`, numéro de la formule à partir de 1).

Les textes, les questions et les objectifs proposés se modifient dans l'admin, page Contact, bloc « Formulaire ». Les prestations et formules viennent de la collection.

Envoi des demandes :

- avec `RESEND_API_KEY` : e-mail envoyé à `CONTACT_TO_EMAIL` (par défaut l'e-mail des réglages communs), avec réponse directe à l'internaute. `CONTACT_FROM_EMAIL` doit utiliser un domaine vérifié dans Resend ;
- sans clé : la messagerie de l'internaute s'ouvre avec la demande déjà rédigée.

Protection anti-robots : champ piège invisible et délai minimal de remplissage.
