import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// `VITE_BASE` lets GitHub Actions pass the real repository name, so the
// build works without editing this file after the repo is created.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = mode === 'development' ? '/' : env.VITE_BASE || '/snowpocalypse/';

  return {
    base,
    plugins: [react()],
    build: {
      target: 'es2020',
      sourcemap: false,
    },
  };
});
