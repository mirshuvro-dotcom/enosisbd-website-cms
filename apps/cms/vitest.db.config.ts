import { defineConfig } from 'vitest/config'

// DB integration tests need a real PostgreSQL (TEST_PG_ADMIN_URI). Kept out of the root `pnpm run ci` so that stays DB-free.
export default defineConfig({
  test: { include: ['test/db/**/*.test.ts'], testTimeout: 180_000, hookTimeout: 180_000, fileParallelism: false },
})
