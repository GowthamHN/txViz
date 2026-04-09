import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'bitcoin',
    include: ['src/__tests__/**/*.test.ts'],
  },
});
