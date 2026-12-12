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

export default defineConfig({ plugins: [react(), localApi()] })
