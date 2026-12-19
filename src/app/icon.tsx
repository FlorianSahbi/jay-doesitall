// @path: src/app/icon.tsx
// Icône provisoire (monogramme « J » aux couleurs du site), à remplacer par le logo de Jay.
import { ImageResponse } from 'next/og'

export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000000',
          color: '#FFC300',
          fontSize: 44,
          fontWeight: 800,
          borderRadius: 12,
        }}
      >
        J
      </div>
    ),
    size,
  )
}
