import { defineConfig } from 'vitest/config'
import path from 'path'
import { config } from 'dotenv'
import { existsSync } from 'fs'

// .env.local 파일이 있으면 로드
if (existsSync(path.resolve(__dirname, '.env.local'))) {
  config({ path: path.resolve(__dirname, '.env.local') })
}

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./src/tests/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        global: {
          branches: 85,
          functions: 85,
          lines: 85,
          statements: 85,
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
