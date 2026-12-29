import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-vendor',
              test: /node_modules[\\/](three|@react-three|@monogrid|troika)/,
              priority: 30,
            },
            {
              name: 'math-vendor',
              test: /node_modules[\\/](mathjs|decimal\.js|complex\.js|fraction\.js|typed-function)/,
              priority: 25,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|lucide-react|framer-motion)/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
});
