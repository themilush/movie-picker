import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Plex server URL for dev proxy — override via PLEX_URL env var
const plexUrl = process.env.PLEX_URL || 'http://192.168.1.XXX:32400';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/plex-api': {
        target: plexUrl,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/plex-api/, ''),
      },
    },
  },
});
