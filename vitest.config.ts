import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import AutoImport from 'unplugin-auto-import/vite'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [
    // Vite's define does not replace import.meta.client in Vitest 4; this keeps browser-only branches testable.
    {
      name: 'vitest-nuxt-client-flag',
      enforce: 'pre',
      transform(code, id) {
        if (id.includes('/composables/') || id.includes('/stores/')) {
          return { code: code.replaceAll('import.meta.client', 'true'), map: null }
        }
      },
    },
    AutoImport({
      imports: ['vue'],
      dirs: ['composables', 'stores', 'utils'],
      dts: false,
    }),
  ],
  resolve: {
    alias: {
      '~': root,
      '@': root,
      '#app': fileURLToPath(new URL('./tests/stubs/nuxt-app.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'html'],
      include: ['utils/**', 'composables/**', 'stores/**'],
      exclude: ['tests/**'],
    },
  },
})
