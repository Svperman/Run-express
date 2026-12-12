import { useState } from 'react'

// Photos servies par Vercel : redimensionnées à la taille d'affichage et converties en AVIF ou WebP
// selon le navigateur. En local (npm run dev / preview), la photo d'origine est utilisée.
const OPTIMIZE = __IMAGE_OPT__
const ALLOWED = /^https:\/\/upload\.wikimedia\.org\//
export const WIDTHS = [384, 640, 828, 1200, 1920]

const canOptimize = (src) => OPTIMIZE && ALLOWED.test(src || '')

/** Adresse de la photo à la largeur demandée. */
export function imgUrl(src, w, q = 70) {
  return canOptimize(src) ? `/_vercel/image?url=${encodeURIComponent(src)}&w=${w}&q=${q}` : src
}

/** srcset pour <img> (undefined si la photo ne peut pas être optimisée). */
export function srcSet(src, widths = WIDTHS) {
  return canOptimize(src) ? widths.map((w) => `${imgUrl(src, w)} ${w}w`).join(', ') : undefined
}

/** Fond CSS : 1x et 2x via image-set, avec une valeur simple avant pour les anciens navigateurs. */
export function bgStyle(src, w = 1200) {
  if (!canOptimize(src)) return { backgroundImage: `url("${src}")` }
  const one = imgUrl(src, w)
  const two = imgUrl(src, Math.min(w * 2, 1920))
  return {
    '--bg-fallback': `url("${one}")`,
    '--bg-set': `image-set(url("${one}") 1x, url("${two}") 2x)`,
  }
}

/** <img> optimisée ; si l'optimisation échoue, recharge la photo d'origine. */
export function Photo({ src, sizes = '100vw', widths, alt = '', ...rest }) {
  const [failed, setFailed] = useState(false)
  const optimized = !failed && canOptimize(src)
  return (
    <img
      {...rest}
      alt={alt}
      src={optimized ? imgUrl(src, (widths || WIDTHS)[Math.min(2, (widths || WIDTHS).length - 1)]) : src}
      srcSet={optimized ? srcSet(src, widths) : undefined}
      sizes={optimized ? sizes : undefined}
      decoding="async"
      onError={optimized ? () => setFailed(true) : undefined}
    />
  )
}
