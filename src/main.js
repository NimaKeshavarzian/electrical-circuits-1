import { createApp } from 'vue';
import App from './components/App.js';
import { setLocale } from './lib/i18n.js';

setLocale('en');
createApp(App).mount('#app');
