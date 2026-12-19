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

Les textes, les questions et l'e-mail de confirmation se modifient dans l'admin, page Contact, bloc « Formulaire ». Les prestations et formules viennent de la collection.

Tant que `RESEND_API_KEY` n'est pas configurée, la page Contact affiche à la place le bouton vers le formulaire externe (Typeform), comme avant. Son libellé et son lien se modifient dans l'admin, page Contact, bloc « Formulaire externe ». Ajouter la clé demande un nouveau déploiement pour que le formulaire intégré apparaisse.

À chaque demande :

- Jay reçoit un e-mail récapitulatif ; « Répondre » écrit directement à l'internaute, avec liens téléphone et WhatsApp ;
- l'internaute reçoit un accusé de réception (désactivable avec `CONTACT_AUTOREPLY=false`).

Protection anti-robots : champ piège invisible, délai minimal de remplissage, nombre de demandes limité par adresse IP.

### Mettre en place Resend

1. Créer un compte sur https://resend.com (offre gratuite : 3 000 e-mails par mois, 100 par jour, conditions [à confirmer] sur le site).
2. Domains, Add Domain : `jaydoesitall.com`. Resend affiche des enregistrements DNS (SPF, DKIM, et MX pour le retour des erreurs) à ajouter chez l'hébergeur du nom de domaine [à confirmer : registrar du domaine]. Attendre le statut « Verified ».
3. API Keys, Create API Key : droit « Sending access », limité au domaine `jaydoesitall.com`.
4. Dans Vercel, Settings, Environment Variables (Production et Preview) :
   - `RESEND_API_KEY` (type Sensitive) ;
   - `CONTACT_FROM_EMAIL=contact@jaydoesitall.com` (n'importe quelle adresse du domaine vérifié, sans boîte de réception nécessaire) ;
   - `CONTACT_TO_EMAIL` si les demandes doivent arriver ailleurs que sur l'e-mail affiché sur le site.
5. Redéployer, puis envoyer une demande de test depuis la page contact.

Pour tester la configuration en local avant la mise en ligne : renseigner `.env.local`, puis `yarn contact:test adresse@exemple.com`.

Tant que le domaine n'est pas vérifié, Resend n'envoie qu'à l'adresse du compte Resend, depuis `onboarding@resend.dev`. Sans clé, le formulaire ouvre la messagerie de l'internaute avec la demande rédigée.

## Variables d'environnement

Liste complète, valeurs par défaut et commentaires : `.env.example`. Les variables serveur sont validées dans `src/lib/env.ts` : une valeur invalide est signalée dans les logs et remplacée par sa valeur par défaut.

| Variable                                  | Rôle                                 | Défaut                                   |
| ----------------------------------------- | ------------------------------------ | ---------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                    | URL canonique                        | `https://www.jaydoesitall.com`           |
| `SITE_INDEXING`                           | Indexation (`auto`, `true`, `false`) | `auto` : production seulement            |
| `ALLOW_AI_BOTS`                           | Robots des assistants IA autorisés   | `true`                                   |
| `NEXT_PUBLIC_KEYSTATIC_STORAGE`           | Stockage de l'admin                  | `local`                                  |
| `NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT`     | Projet Keystatic Cloud               | -                                        |
| `RESEND_API_KEY`                          | Clé d'envoi des e-mails              | - (bouton Typeform)                      |
| `CONTACT_TO_EMAIL`                        | Destinataires (virgules)             | e-mail du site                           |
| `CONTACT_CC_EMAIL`, `CONTACT_BCC_EMAIL`   | Copie, copie cachée                  | -                                        |
| `CONTACT_FROM_EMAIL`, `CONTACT_FROM_NAME` | Expéditeur                           | `onboarding@resend.dev`, `Jay Doesitall` |
| `CONTACT_SUBJECT_PREFIX`                  | Préfixe de l'objet                   | `[Site]`                                 |
| `CONTACT_AUTOREPLY`                       | Accusé de réception                  | `true`                                   |
| `CONTACT_FALLBACK_MAILTO`                 | Repli messagerie sans clé            | `true`                                   |
| `CONTACT_MIN_FILL_MS`                     | Délai minimal anti-robots            | `2000`                                   |
| `CONTACT_RATE_LIMIT_PER_HOUR`             | Demandes max par IP et par heure     | `5`                                      |
| `RESEND_API_URL`                          | Point d'accès de l'API               | `https://api.resend.com`                 |

Les variables du mode GitHub de l'admin sont décrites plus haut.

## Prestations et formules

- Une prestation = une page (`/services/<adresse>`) et une carte sur l'accueil. Ses formules s'affichent en détail sur la page Prestations, suivies du tableau comparatif (de la moins chère à la plus chère).
- « Visible sur le site » décoché : la prestation disparaît (accueil, page Prestations, formulaire, sitemap, llms.txt) et son adresse redirige vers la page Prestations. C'est le cas de « Coaching personnalisés » et « Plans d'entraînement », conservés pour mémoire.
- « Masquer cette formule » : même chose pour une seule formule.
- « Inscriptions jusqu'au » (AAAA-MM-JJ) : le lendemain de la date, le bouton devient « Inscriptions closes ». Les pages sont régénérées toutes les 12 h.
- Bouton d'une formule : mène au formulaire de contact avec la prestation déjà choisie.
