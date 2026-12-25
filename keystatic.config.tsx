// @path: keystatic.config.tsx
//
// Administration du contenu : /keystatic
// Les textes, images et prestations sont stockés dans src/content/<langue>/ (JSON versionné).
// - en local (yarn dev) : les modifications sont écrites directement dans les fichiers ;
// - en production : chaque enregistrement crée un commit sur GitHub, qui déclenche le redéploiement.
// Voir docs/ADMIN.md pour la mise en route.
import {
  collection,
  config,
  fields,
  singleton,
  type Config,
} from '@keystatic/core'

type Lang = 'fr' | 'en'
const LANGS: Lang[] = ['fr', 'en']
const LANG_LABEL: Record<Lang, string> = { fr: 'FR', en: 'EN' }

/* ------------------------------------------------------------------ */
/* Champs réutilisables                                                */
/* ------------------------------------------------------------------ */

const text = (label: string, description?: string) =>
  fields.text({ label, description, validation: { isRequired: true } })
const optText = (label: string, description?: string) =>
  fields.text({ label, description })
const longText = (label: string, description?: string) =>
  fields.text({
    label,
    description,
    multiline: true,
    validation: { isRequired: true },
  })

/** Image stockée dans public/seed/<dir>, référencée en /seed/<dir>/fichier. */
const image = (label: string, dir: string, description?: string) =>
  fields.image({
    label,
    description,
    directory: `public/seed/${dir}`,
    publicPath: `/seed/${dir}/`,
    validation: { isRequired: true },
  })

const seo = () =>
  fields.object(
    {
      title: fields.text({
        label: 'Titre Google',
        description:
          'Affiché dans l’onglet et dans Google. 50 à 60 caractères.',
        validation: { length: { max: 70 } },
      }),
      description: fields.text({
        label: 'Description Google',
        description:
          'Résumé affiché sous le titre dans Google. 140 à 160 caractères.',
        multiline: true,
        validation: { length: { max: 180 } },
      }),
    },
    { label: 'Référencement (SEO)' },
  )

const cover = (dir: string) =>
  fields.object(
    {
      desktop: image(
        'Visuel desktop',
        dir,
        'Format paysage, 2400 px de large conseillé.',
      ),
      mobile: fields.image({
        label: 'Visuel mobile',
        description:
          'Format portrait. Laisser vide pour réutiliser le visuel desktop.',
        directory: `public/seed/${dir}`,
        publicPath: `/seed/${dir}/`,
      }),
    },
    { label: 'Visuel de couverture' },
  )

const pagePath = (lang: Lang, page: string) =>
  `src/content/${lang}/${page}/data`

/* ------------------------------------------------------------------ */
/* Pages (singletons)                                                  */
/* ------------------------------------------------------------------ */

const globals = (lang: Lang) =>
  singleton({
    label: `Réglages globaux (${LANG_LABEL[lang]})`,
    path: pagePath(lang, 'globals'),
    format: { data: 'json' },
    schema: {
      brand: text('Nom de marque (en-tête)'),
      menu: fields.array(
        fields.object({
          label: text('Libellé'),
          href: text('Lien', 'Ex. /about, /services'),
        }),
        { label: 'Menu', itemLabel: (p) => p.fields.label.value },
      ),
      openLabel: text('Bouton « Menu »'),
      closeLabel: text('Bouton « Fermer »'),
      navLabel: text('Nom du menu (lecteurs d’écran)'),
      followLabel: text('Libellé réseaux (pied de page)'),
      socials: fields.array(
        fields.object({
          label: text('Nom'),
          href: fields.url({ label: 'Lien', validation: { isRequired: true } }),
          icon: fields.select({
            label: 'Icône',
            options: [
              { label: 'Instagram', value: 'instagram' },
              { label: 'YouTube', value: 'youtube' },
              { label: 'TikTok', value: 'tiktok' },
            ],
            defaultValue: 'instagram',
          }),
        }),
        { label: 'Réseaux sociaux', itemLabel: (p) => p.fields.label.value },
      ),
      copyright: text('Mention de copyright'),
      identity: fields.object(
        {
          fullName: text('Nom complet'),
          jobTitle: text('Métier'),
          email: optText('E-mail'),
          city: optText('Ville'),
          linkedin: optText('Profil LinkedIn'),
          image: image('Photo de profil', 'home'),
          description: longText(
            'Présentation courte',
            'Deux ou trois phrases factuelles : métier, diplômes, expérience, lieu.',
          ),
        },
        {
          label: 'Identité',
          description:
            'Utilisée par Google et les assistants IA (données structurées, llms.txt).',
        },
      ),
      keywordLinks: fields.array(
        fields.object({ keyword: text('Mot'), href: text('Lien') }),
        {
          label: 'Liens automatiques',
          description:
            'Ces mots deviennent des liens dans les textes (ex. « On », « Instagram »). Sensible à la casse.',
          itemLabel: (p) => p.fields.keyword.value,
        },
      ),
      ui: fields.object(
        {
          bookLabel: text('Bouton de réservation par défaut'),
          backToServices: text('Lien « Retour aux prestations »'),
          websiteLabel: text('Lien « Site internet » (lieux)'),
          homeLabel: text('Libellé « Accueil » (fil d’Ariane)'),
          notFoundTitle: text('Page 404 : titre'),
          notFoundSubtitle: text('Page 404 : texte'),
          notFoundCta: text('Page 404 : bouton'),
          previousLabel: text('Bouton « Précédent » (sliders)'),
          nextLabel: text('Bouton « Suivant » (sliders)'),
          choosePlanLabel: text('Bouton sous chaque formule (par défaut)'),
          includedLabel: text('Titre « Ce qui est inclus »'),
          extrasLabel: text('Mention « En plus »'),
          detailsLabel: text('Lien « Voir le détail » (formules)'),
          closedLabel: text('Mention « Inscriptions closes »'),
          otherServicesTitle: text(
            'Titre des encarts « Les autres formules » (bas des pages prestation)',
          ),
          compareCurrentLabel: text(
            'Mention de la formule consultée (comparateur)',
          ),
          privacyLabel: text('Lien « Confidentialité » (pied de page)'),
          legalLabel: text('Lien « Mentions légales » (pied de page)'),
        },
        { label: 'Libellés d’interface' },
      ),
    },
  })

const home = (lang: Lang) =>
  singleton({
    label: `Accueil (${LANG_LABEL[lang]})`,
    path: pagePath(lang, 'home'),
    format: { data: 'json' },
    schema: {
      hero: fields.object(
        {
          title: text('Titre'),
          subtitle: text('Sous-titre'),
          ctaLabel: text('Bouton'),
          backgroundVideo: text(
            'Vidéo de fond',
            'Chemin du fichier MP4 dans /public, ex. /seed/home/home_hero_video.mp4',
          ),
          backgroundImage: image(
            'Image de remplacement',
            'home',
            'Affichée pendant le chargement de la vidéo.',
          ),
          imageAlt: text('Description de l’image (accessibilité)'),
          about: fields.object(
            {
              kicker: text('Surtitre'),
              text: longText('Texte de présentation'),
              ctaLabel: text('Bouton'),
            },
            { label: 'Bloc « À propos »' },
          ),
        },
        { label: 'En-tête' },
      ),
      marquee: fields.array(fields.text({ label: 'Mot' }), {
        label: 'Bandeau défilant',
        description:
          'Mots affichés en grand entre l’en-tête et les prestations. Vider la liste pour masquer le bandeau.',
        itemLabel: (p) => p.value,
      }),
      services: fields.object(
        {
          title: text('Titre'),
          ctaLabel: text('Bouton'),
          ctaHref: text('Lien du bouton'),
        },
        {
          label: 'Prestations',
          description:
            'Les cartes viennent de la collection « Prestations » (case « Afficher sur l’accueil »).',
        },
      ),
      testimonials: fields.object(
        {
          title: text('Titre'),
          items: fields.array(
            fields.object({
              text: longText('Témoignage'),
              author: text('Auteur'),
            }),
            { label: 'Témoignages', itemLabel: (p) => p.fields.author.value },
          ),
        },
        { label: 'Témoignages' },
      ),
      whyMe: fields.object(
        {
          title: text('Titre'),
          backgroundImage: image('Image de fond', 'home'),
          backgroundAlt: text('Description de l’image'),
          ctaLabel: text('Bouton'),
          items: fields.array(
            fields.object({
              num: text('Numéro'),
              title: text('Titre'),
              desc: longText('Texte'),
            }),
            {
              label: 'Arguments',
              itemLabel: (p) => `${p.fields.num.value} ${p.fields.title.value}`,
            },
          ),
        },
        { label: 'Pourquoi me faire confiance' },
      ),
      seo: seo(),
    },
  })

const about = (lang: Lang) =>
  singleton({
    label: `À propos (${LANG_LABEL[lang]})`,
    path: pagePath(lang, 'about'),
    format: { data: 'json' },
    schema: {
      hero: fields.object(
        {
          cover: image('Visuel desktop', 'about'),
          coverMobile: image('Visuel mobile', 'about'),
          kicker: text('Surtitre'),
          title: text('Titre'),
          paragraphs: fields.array(longText('Paragraphe'), {
            label: 'Paragraphes',
            itemLabel: (p) => p.value.slice(0, 60),
          }),
          credo: fields.object(
            {
              kicker: text('Surtitre'),
              title: text('Citation'),
              text: longText('Texte'),
            },
            { label: 'Credo' },
          ),
          overlap: fields.text({
            label: 'Chevauchement du texte sur l’image',
            defaultValue: '12vh',
          }),
        },
        { label: 'En-tête' },
      ),
      reasons: fields.object(
        {
          title: text('Titre'),
          items: fields.array(longText('Raison'), {
            label: 'Raisons',
            itemLabel: (p) => p.value.slice(0, 60),
          }),
          ctaLabel: text('Bouton'),
          gallery: fields.array(
            fields.object({
              src: image('Photo', 'about'),
              alt: text('Description de la photo'),
            }),
            { label: 'Galerie', itemLabel: (p) => p.fields.alt.value },
          ),
        },
        { label: 'Pourquoi se faire coacher' },
      ),
      locations: fields.object(
        {
          wrapperTitle: text('Titre'),
          places: fields.array(
            fields.object({
              name: text('Nom du lieu'),
              src: image('Photo', 'about'),
              siteUrl: optText('Site internet'),
              sections: fields.array(
                fields.object({
                  title: text('Nom'),
                  subtitle: fields.object(
                    {
                      text: text('Adresse'),
                      href: optText('Lien Google Maps'),
                    },
                    { label: 'Adresse' },
                  ),
                }),
                { label: 'Adresses', itemLabel: (p) => p.fields.title.value },
              ),
            }),
            { label: 'Lieux', itemLabel: (p) => p.fields.name.value },
          ),
        },
        { label: 'Où me retrouver' },
      ),
      partners: fields.object(
        {
          title: text('Titre'),
          intro: longText('Introduction'),
          items: fields.array(
            fields.object({
              imgSrc: image('Visuel', 'about'),
              alt: text('Nom du partenaire'),
              description: longText(
                'Texte',
                'Durée qui augmente seule chaque 1er janvier : écrire {{5@2027}} (vaut 5 en 2027, 6 en 2028…).',
              ),
            }),
            { label: 'Partenaires', itemLabel: (p) => p.fields.alt.value },
          ),
        },
        { label: 'Partenaires' },
      ),
      seo: seo(),
    },
  })

const servicesIndex = (lang: Lang) =>
  singleton({
    label: `Page Prestations (${LANG_LABEL[lang]})`,
    path: pagePath(lang, 'services'),
    format: { data: 'json' },
    schema: {
      hero: fields.object(
        { cover: cover('services'), alt: optText('Description du visuel') },
        { label: 'En-tête' },
      ),
      kicker: text('Surtitre'),
      title: text('Titre'),
      intro: longText(
        'Introduction',
        'Séparer les paragraphes par une ligne vide.',
      ),
      compare: fields.object(
        {
          title: optText(
            'Titre du tableau',
            'Laisser vide pour masquer le tableau comparatif.',
          ),
          formula: text('Colonne « Formule »'),
          price: text('Colonne « Prix »'),
          commitment: text('Colonne « Engagement »'),
          followUp: text('Colonne « Suivi »'),
          contact: text('Colonne « Contact »'),
          seats: text('Colonne « Places »'),
        },
        { label: 'Tableau comparatif' },
      ),
      faq: fields.object(
        {
          title: optText(
            'Titre de la FAQ',
            'Laisser vide pour masquer la FAQ.',
          ),
          items: fields.array(
            fields.object({
              question: text('Question'),
              answer: longText(
                'Réponse',
                'Séparer les paragraphes par une ligne vide.',
              ),
            }),
            {
              label: 'Questions',
              itemLabel: (props) => props.fields.question.value,
            },
          ),
        },
        { label: 'FAQ' },
      ),
      seo: seo(),
    },
  })

const contact = (lang: Lang) =>
  singleton({
    label: `Contact (${LANG_LABEL[lang]})`,
    path: pagePath(lang, 'contact'),
    format: { data: 'json' },
    schema: {
      hero: fields.object(
        { cover: cover('contact'), alt: optText('Description du visuel') },
        { label: 'En-tête' },
      ),
      kicker: text('Surtitre'),
      title: text('Titre'),
      intro: longText(
        'Introduction',
        'Écrire {email} à l’endroit où doit apparaître le lien vers l’adresse e-mail.',
      ),
      email: optText('E-mail'),
      cta: fields.object(
        {
          label: text('Libellé du bouton'),
          href: text('Lien du formulaire externe (Typeform)'),
        },
        {
          label: 'Formulaire externe',
          description:
            'Affiché à la place du formulaire intégré tant que RESEND_API_KEY n’est pas configurée.',
        },
      ),
      form: fields.object(
        {
          title: text('Titre du formulaire'),
          serviceLabel: text('Question « prestation »'),
          undecidedLabel: text('Choix « je ne sais pas encore »'),
          planLabel: text('Question « formule »'),
          goalLabel: text('Question « objectif »'),
          goals: fields.array(text('Objectif'), {
            label: 'Objectifs proposés (laisser vide pour masquer la question)',
            itemLabel: (p) => p.value,
          }),
          firstNameLabel: text('Champ « prénom »'),
          lastNameLabel: text('Champ « nom »'),
          emailLabel: text('Champ « e-mail »'),
          phoneLabel: text('Champ « téléphone »'),
          messageLabel: text('Champ « message »'),
          messagePlaceholder: optText('Exemple dans le champ message'),
          optionalLabel: text('Mention « facultatif »'),
          submitLabel: text('Bouton d’envoi'),
          sendingLabel: text('Bouton pendant l’envoi'),
          successTitle: text('Confirmation : titre'),
          successText: longText('Confirmation : texte'),
          errorText: longText('Message d’erreur'),
          fallbackTitle: text('Titre si l’envoi automatique est indisponible'),
          fallbackText: longText(
            'Texte si l’envoi automatique est indisponible',
            'Affiché quand la messagerie de l’internaute s’ouvre à la place.',
          ),
          privacyText: optText('Mention sous le bouton'),
          autoReplySubject: text('E-mail de confirmation : objet'),
          autoReplyText: longText(
            'E-mail de confirmation : texte',
            'Envoyé à l’internaute après sa demande. Écrire {firstName} pour insérer son prénom.',
          ),
        },
        { label: 'Formulaire' },
      ),
      seo: seo(),
    },
  })

/* ------------------------------------------------------------------ */
/* Prestations (collection)                                            */
/* ------------------------------------------------------------------ */

// Chaque langue a son propre dossier d'images (public/seed/prestations/<langue>/<slug>/) :
// Keystatic range et nettoie les images d'une prestation dans son dossier à l'enregistrement,
// des fichiers partagés entre FR et EN seraient supprimés par l'autre langue.
const services = (lang: Lang) =>
  collection({
    label: `Prestations (${LANG_LABEL[lang]})`,
    path: `src/content/${lang}/prestations/*`,
    format: { data: 'json' },
    slugField: 'title',
    columns: ['title', 'order'],
    schema: {
      title: fields.slug({
        name: {
          label: 'Titre de la prestation',
          validation: { isRequired: true },
        },
        slug: {
          label: 'Adresse de la page',
          description:
            'Utiliser le même identifiant en FR et en EN (ex. hyrox) : la page sera /fr/services/hyrox et /en/services/hyrox.',
        },
      }),
      order: fields.integer({
        label: 'Ordre d’affichage',
        description: '1 = en premier.',
        defaultValue: 10,
      }),
      published: fields.checkbox({
        label: 'Visible sur le site',
        description:
          'Décocher pour retirer la prestation sans la supprimer : son adresse renvoie alors vers la page Prestations.',
        defaultValue: true,
      }),
      showOnHome: fields.checkbox({
        label: 'Afficher sur l’accueil',
        defaultValue: true,
      }),
      kicker: text('Surtitre'),
      description: longText('Description courte'),
      card: fields.object(
        {
          title: optText(
            'Titre de la carte',
            'Laisser vide pour reprendre le titre en majuscules.',
          ),
          cover: image('Visuel de la carte', `prestations/${lang}`),
          ctaLabel: text('Bouton de la carte'),
        },
        { label: 'Carte (accueil et page Prestations)' },
      ),
      hero: fields.object(
        { cover: cover(`prestations/${lang}`) },
        { label: 'En-tête de la page' },
      ),
      plans: fields.array(
        fields.object({
          type: optText('Type', 'Petit surtitre jaune (ex. Coaching, Plan).'),
          title: text('Nom de la formule'),
          tagline: optText(
            'Ligne sous le titre',
            'Ex. « Sans engagement » ou « 10 places · Inscriptions jusqu’au 10 janvier 2027 ».',
          ),
          features: fields.array(longText('Point'), {
            label: 'Ce qui est inclus',
            itemLabel: (p) => p.value.slice(0, 60),
          }),
          extras: fields.array(longText('Point'), {
            label: 'En plus',
            itemLabel: (p) => p.value.slice(0, 60),
          }),
          note: fields.text({
            label: 'Conditions',
            description: 'Engagement, conditions du tarif. Affiché en petit.',
            multiline: true,
          }),
          tip: fields.text({
            label: 'Conseil mis en valeur',
            description: 'Ex. orienter vers une autre formule.',
            multiline: true,
          }),
          ctaLabel: optText(
            'Bouton',
            'Ex. « Je réserve ma place ». Mène au formulaire de contact pré-rempli.',
          ),
          availableUntil: optText(
            'Inscriptions jusqu’au',
            'Date au format AAAA-MM-JJ. Une fois passée, le bouton affiche « Inscriptions closes ».',
          ),
          compare: fields.object(
            {
              commitment: optText('Engagement'),
              followUp: optText('Suivi'),
              contact: optText('Contact'),
              seats: optText('Places'),
            },
            { label: 'Tableau comparatif' },
          ),
          hidden: fields.checkbox({
            label: 'Masquer cette formule',
            description: 'Retirée du site sans être supprimée.',
          }),
          price: optText(
            'Prix affiché',
            'Tel qu’il apparaît sur la carte, ex. « 110€/mois ».',
          ),
          priceAmount: fields.number({
            label: 'Montant en euros',
            description:
              'Chiffre seul, ex. 110. Sert à Google et aux assistants IA.',
          }),
          priceUnit: fields.select({
            label: 'Unité',
            options: [
              { label: 'Paiement unique', value: 'once' },
              { label: 'Par mois', value: 'month' },
              { label: 'Par heure', value: 'hour' },
              { label: 'Par séance', value: 'session' },
            ],
            defaultValue: 'once',
          }),
          highlighted: fields.checkbox({
            label: 'Mettre en avant',
            description: 'Ajoute une bordure lumineuse animée.',
          }),
        }),
        {
          label: 'Formules',
          itemLabel: (p) => `${p.fields.title.value} ${p.fields.price.value}`,
        },
      ),
      ctaLabel: optText(
        'Bouton de réservation',
        'Laisser vide pour le libellé par défaut.',
      ),
      seo: seo(),
    },
  })

/* ------------------------------------------------------------------ */
/* Stockage                                                            */
/* ------------------------------------------------------------------ */

const cloudProject = process.env.NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT
// Sans identifiant de projet, le mode cloud retombe sur le stockage local.
const mode =
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'cloud' && !cloudProject
    ? 'local'
    : process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE

const storage: Config['storage'] =
  mode === 'github'
    ? {
        kind: 'github',
        repo: (process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO ||
          'FlorianSahbi/jay-doesitall') as `${string}/${string}`,
        branchPrefix: 'content/',
      }
    : mode === 'cloud'
      ? { kind: 'cloud' }
      : { kind: 'local' }

const textPage = (key: string, name: string) => (lang: Lang) =>
  singleton({
    label: `${name} (${LANG_LABEL[lang]})`,
    path: pagePath(lang, key),
    format: { data: 'json' },
    schema: {
      hero: fields.object(
        { cover: cover('contact'), alt: optText('Description du visuel') },
        { label: 'Visuel' },
      ),
      kicker: text('Surtitre'),
      title: text('Titre'),
      intro: longText('Introduction'),
      updatedAt: optText('Date de mise à jour', 'Ex. 19/12/2026'),
      updatedLabel: optText('Libellé « Dernière mise à jour »'),
      sections: fields.array(
        fields.object({
          title: text('Titre de la section'),
          paragraphs: fields.array(longText('Paragraphe'), {
            label: 'Paragraphes',
            itemLabel: (p) => p.value.slice(0, 60),
          }),
        }),
        { label: 'Sections', itemLabel: (p) => p.fields.title.value },
      ),
      seo: seo(),
    },
  })

const privacy = textPage('privacy', 'Confidentialité')
const legal = textPage('legal', 'Mentions légales')

const byLang = <T,>(make: (l: Lang) => T, key: string) =>
  Object.fromEntries(LANGS.map((l) => [`${key}_${l}`, make(l)])) as Record<
    string,
    T
  >

export default config({
  storage,
  ...(mode === 'cloud' && {
    cloud: {
      project: cloudProject as `${string}/${string}`,
    },
  }),
  ui: {
    brand: { name: 'Jay Doesitall' },
    navigation: Object.fromEntries(
      LANGS.map((l) => [
        l === 'fr' ? 'Français' : 'English',
        [
          `services_${l}`,
          '---',
          `home_${l}`,
          `about_${l}`,
          `servicesIndex_${l}`,
          `contact_${l}`,
          `privacy_${l}`,
          `legal_${l}`,
          '---',
          `globals_${l}`,
        ],
      ]),
    ),
  },
  collections: byLang(services, 'services'),
  singletons: {
    ...byLang(globals, 'globals'),
    ...byLang(home, 'home'),
    ...byLang(about, 'about'),
    ...byLang(servicesIndex, 'servicesIndex'),
    ...byLang(contact, 'contact'),
    ...byLang(privacy, 'privacy'),
    ...byLang(legal, 'legal'),
  },
})
