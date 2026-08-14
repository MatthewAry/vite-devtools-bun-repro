import { DevTools } from '@vitejs/devtools'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    {
      name: 'repro:runtime-identity',
      configResolved() {
        const runtime = typeof Bun === 'undefined'
          ? `node ${process.version}`
          : `bun ${Bun.version}`
        console.log(`[repro] Vite host runtime: ${runtime}`)
      },
    },
    DevTools({
      builtinDevTools: false,
      clientAuth: false,
    }),
  ],
})
