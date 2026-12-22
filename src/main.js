import { createApp } from 'vue';

import {
    createApiClient
} from '@e12110037/js-npmpackage/api-client';

import {
    SharedApp
} from '@e12110037/js-npmpackage/vue';

import '@e12110037/js-npmpackage/vue.css';

const api = createApiClient(
    import.meta.env.VITE_API_BASE_URL || '/api'
);

createApp(SharedApp, { api }).mount('#app');