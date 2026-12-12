import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'react-vendor';
          }
          if (id.includes('/src/data/tasks')) {
            return 'curriculum-tasks';
          }
          if (id.includes('/src/engines/sqlEngine')) {
            return 'engine-sql';
          }
          if (id.includes('/src/engines/pythonEngine')) {
            return 'engine-python';
          }
          return undefined;
        }
      }
    }
  }
});
