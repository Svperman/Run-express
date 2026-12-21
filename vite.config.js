import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En local (npm run dev), sert aussi les fonctions du dossier api/ comme sur Vercel.
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const match = req.url.match(/^\/api\/([a-z-]+)(?:\?|$)/)
        if (!match) return next()
        try {
          const mod = await server.ssrLoadModule(`/api/${match[1]}.js`)
          await mod.default(req, res)
        } catch (err) {
          console.error(err)
          res.statusCode = 404
          res.end('{"error":"API introuvable"}')
        }
      })
    },
  }
}

// Sur Vercel, les photos passent par l'optimiseur d'images (voir src/img.jsx et vercel.json).
const IMAGE_OPT = Boolean(process.env.VERCEL)

// Précharge la première photo de l'accueil pour qu'elle s'affiche au plus vite.
function preloadHero() {
  return {
    name: 'preload-hero',
    async transformIndexHtml() {
      const { HERO_SLIDES } = await import('./src/data.js')
      const src = HERO_SLIDES[0].src
      const widths = [384, 640, 828, 1200, 1920] // identique à WIDTHS dans src/img.jsx
      const url = (w) => `/_vercel/image?url=${encodeURIComponent(src)}&w=${w}&q=70`
      const attrs = IMAGE_OPT
        ? { rel: 'preload', as: 'image', fetchpriority: 'high', imagesrcset: widths.map((w) => `${url(w)} ${w}w`).join(', '), imagesizes: '100vw' }
        : { rel: 'preload', as: 'image', fetchpriority: 'high', href: src }
      return [{ tag: 'link', attrs, injectTo: 'head' }]
    },
  }
}

// Site de démonstration (DEMO dans src/data.js) : bandeau affiché avant même le JavaScript, et page non référencée.
function demoSite() {
  return {
    name: 'demo-site',
    async transformIndexHtml(html) {
      const { DEMO } = await import('./src/data.js')
      if (!DEMO) return html
      return {
        html: html.replace('<div id="root">', '<p class="demo-bar"><strong>Site de démonstration.</strong> Entreprise fictive, aucune voiture n’est louée.</p>\n    <div id="root">'),
        tags: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' }, injectTo: 'head' }],
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), localApi(), preloadHero(), demoSite()],
  define: { __IMAGE_OPT__: JSON.stringify(IMAGE_OPT) },
})
