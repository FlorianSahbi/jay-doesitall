# Jay Doesitall

Site de Jérémie « Jay » Seck, coach sportif et running. Next.js 15 (App Router), Tailwind CSS 4, next-intl (fr / en), framer-motion, Keystatic.

```bash
yarn install
```

```bash
yarn dev
```

- Site : http://localhost:3000
- Admin : http://localhost:3000/keystatic

## Structure

| Dossier | Rôle |
| --- | --- |
| `src/content/<langue>/` | Contenu éditorial (JSON), édité via l'admin |
| `src/content/<langue>/prestations/` | Une prestation par fichier |
| `src/content/schemas/` | Schémas Zod qui valident le contenu au build |
| `src/content/loader.ts` | Lecture du contenu |
| `src/components/motion/` | Bibliothèque d'animations |
| `src/lib/seo.ts` | Métadonnées et données structurées |
| `src/lib/llms.ts` | Génération de `/llms.txt` et `/llms-full.txt` |
| `keystatic.config.tsx` | Modèle de l'admin |

## Scripts

| Commande | Rôle |
| --- | --- |
| `yarn build` | Build de production |
| `yarn lint` | ESLint |
| `yarn format` | Prettier |
| `yarn images:optimize` | Compresse les images lourdes de `public/seed` |

## Documentation

- [Administration du contenu](docs/ADMIN.md)
- [Proposition d'animations](docs/ANIMATIONS.md)
- [Webperf, SEO et intégration LLM](docs/SEO-PERF.md)
