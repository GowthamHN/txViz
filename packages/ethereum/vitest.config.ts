import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'ethereum',
    include: ['src/__tests__/**/*.test.ts'],
  },
});
