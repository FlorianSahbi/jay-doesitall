// @path: src/components/shared/CoverImage.tsx
import { getImageProps } from 'next/image'

type CoverImageProps = {
  desktop: string
  mobile?: string
  alt: string
  priority?: boolean
  className?: string
  sizes?: string
}

/**
 * Image plein cadre avec direction artistique mobile / desktop.
 * Un seul fichier est téléchargé (balise <picture>), au lieu de deux images
 * prioritaires dont l'une est masquée en CSS.
 */
export default function CoverImage({
  desktop,
  mobile,
  alt,
  priority = false,
  className = '',
  sizes = '100vw',
}: CoverImageProps) {
  const common = { alt, fill: true, sizes, priority, quality: 80 } as const
  const d = getImageProps({ ...common, src: desktop }).props
  const m = getImageProps({ ...common, src: mobile || desktop }).props
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={d.srcSet} sizes={sizes} />
      <img {...m} alt={alt} className={`object-cover ${className}`} />
    </picture>
  )
}
