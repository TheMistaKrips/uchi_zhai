import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Локально (npm run dev) запускаем те же обработчики /api/*, что работают на Vercel.
// Данные хранятся в .data/db.json, картинки — в public/uploads.
function localApi() {
  return {
    name: 'uchiznay-local-api',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '')
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v

      // Файлы, загруженные в админке локально (на Vercel они лежат в Vercel Blob)
      const types = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.json': 'application/json', '.lottie': 'application/zip' }
      server.middlewares.use((req, res, next) => {
        if (!req.url.startsWith('/uploads/')) return next()
        const name = decodeURIComponent(req.url.slice(9).split(/[?#]/)[0])
        const file = path.resolve('public/uploads', name)
        if (name.includes('/') || name.includes('\\') || !fs.existsSync(file)) return next()
        res.setHeader('Content-Type', types[path.extname(file).toLowerCase()] || 'application/octet-stream')
        fs.createReadStream(file).pipe(res)
      })

      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/api/')) return next()
        const name = req.url.slice(5).split(/[?/#]/)[0]
        const file = path.resolve('api', `${name}.js`)
        if (!/^[a-z-]+$/.test(name) || !fs.existsSync(file)) return next()
        try {
          const mod = await server.ssrLoadModule(file)
          await mod.default(req, res)
        } catch (e) {
          console.error(e)
          res.statusCode = 500
          res.end(JSON.stringify({ ok: false, error: e.message }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApi()],
  server: { watch: { ignored: ['**/.data/**', '**/public/uploads/**'] } },
})
