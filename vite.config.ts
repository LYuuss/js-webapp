import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const headers = {
    'Cache-Control': 'private, no-cache',
    'Vary': 'Accept-Encoding'
};

export default defineConfig({
    plugins: [vue()],

    server: {
        port: 5173,

        headers,

        proxy: {
            '/api': {
                target: 'http://localhost:8080',
                changeOrigin: true,
                rewrite: path => path.replace(/^\/api/, '')
            }
        }
    },

    preview: {
        headers
    }
});
