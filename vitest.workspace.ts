import { defineWorkspace } from 'vitest/config';
import path from 'path';

export default defineWorkspace([
  {
    test: {
      name: 'core',
      include: ['packages/core/src/__tests__/**/*.test.ts'],
    },
  },
  {
    resolve: {
      alias: {
        '@txviz/core': path.resolve(__dirname, 'packages/core/src/index.ts'),
      },
    },
    test: {
      name: 'ethereum',
      include: ['packages/ethereum/src/__tests__/**/*.test.ts'],
    },
  },
  {
    resolve: {
      alias: {
        '@txviz/core': path.resolve(__dirname, 'packages/core/src/index.ts'),
      },
    },
    test: {
      name: 'bitcoin',
      include: ['packages/bitcoin/src/__tests__/**/*.test.ts'],
    },
  },
  {
    resolve: {
      alias: {
        '@txviz/core': path.resolve(__dirname, 'packages/core/src/index.ts'),
      },
    },
    test: {
      name: 'solana',
      include: ['packages/solana/src/__tests__/**/*.test.ts'],
    },
  },
]);
