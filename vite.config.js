import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // o Three.js sozinho passa de 500 kB; separado em um chunk próprio fica em cache entre deploys
    chunkSizeWarningLimit: 700,
    rollupOptions: { output: { manualChunks: { three: ['three'] } } },
  },
});
