import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${path.resolve(__dirname, 'src')}/` },
      // Garde-fou Next.js sans effet hors du bundler.
      {
        find: 'server-only',
        replacement: path.resolve(__dirname, 'tests/stubs/empty.ts'),
      },
      // next-intl importe « next/server » sans extension (résolu par le bundler de Next).
      { find: /^next\/server$/, replacement: 'next/server.js' },
    ],
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    server: { deps: { inline: ['next-intl'] } },
  },
})
