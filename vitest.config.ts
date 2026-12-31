import path from 'path'
import { defineConfig } from 'vitest/config'

// Aparte de vite.config.ts para no cargar el plugin de Cloudflare en las pruebas.
export default defineConfig({
    resolve: {
        alias: { '@': path.resolve(__dirname, './src') },
    },
    test: {
        environment: 'happy-dom',
        include: ['src/**/*.test.{ts,tsx}'],
    },
})
