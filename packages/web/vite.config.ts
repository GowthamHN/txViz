import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@txviz/core': path.resolve(__dirname, '../core/src/index.ts'),
      '@txviz/ethereum': path.resolve(__dirname, '../ethereum/src/index.ts'),
      '@txviz/bitcoin': path.resolve(__dirname, '../bitcoin/src/index.ts'),
      '@txviz/solana': path.resolve(__dirname, '../solana/src/index.ts'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
