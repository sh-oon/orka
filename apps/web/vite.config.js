import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { resolve } from 'node:path';
const serverUrl = process.env.SERVER_URL || 'http://localhost:4000';
export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: { '@': resolve(import.meta.dirname, 'src') },
    },
    server: {
        proxy: {
            '/api': {
                target: serverUrl,
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, ''),
            },
            '/auth': { target: serverUrl, changeOrigin: true },
            '/sdui': { target: serverUrl, changeOrigin: true },
        },
    },
});
//# sourceMappingURL=vite.config.js.map