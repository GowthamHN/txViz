import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'solana',
    include: ['src/__tests__/**/*.test.ts'],
  },
});
