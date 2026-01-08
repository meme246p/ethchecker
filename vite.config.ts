import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Fix for __dirname in ESM: Derive __dirname using fileURLToPath and path.dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  // Use path.resolve() instead of process.cwd() to resolve current working directory
  // this avoids potential TypeScript errors where process.cwd is not recognized
  loadEnv(mode, path.resolve(), '');

  return {
    plugins: [react()],

    server: {
      host: '0.0.0.0',
      port: 3000,
    },

    resolve: {
      alias: {
        // Use the derived __dirname to resolve the '@' alias to the project root
        '@': path.resolve(__dirname),
      },
    },
  };
});