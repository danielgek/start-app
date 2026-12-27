import { defineConfig } from 'vitest/config'

// Not the plugins of vite.config.ts: tests run plain modules, not the whole server.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ['src/**/*.test.ts'], passWithNoTests: true },
})
