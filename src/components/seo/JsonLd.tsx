// @path: src/components/seo/JsonLd.tsx
// JSON-LD rendu côté serveur dans le HTML (lisible par Google et les crawlers LLM sans JS).
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  )
}
