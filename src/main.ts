import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createHead } from '@vueuse/head';

import { registerSW } from 'virtual:pwa-register';
import shadow from 'vue-shadow-dom';
import { plausible } from './plugins/plausible.plugin';

import 'virtual:uno.css';

import { naive } from './plugins/naive.plugin';

import App from './App.vue';
import router from './router';
import { usageEvent } from './afeiii-usage';
import { i18nPlugin } from './plugins/i18n.plugin';

registerSW();

const app = createApp(App);

app.use(createPinia());
app.use(createHead());
app.use(i18nPlugin);
app.use(router);
app.use(naive);
app.use(plausible);
app.use(shadow);

router.afterEach(() => usageEvent('entry'));

// Keep the prerendered links until the initial route is committed. An earlier
// RouterLink click would replace the deep link instead of adding a history entry.
router.isReady().then(
  () => app.mount('#app'),
  () => {
    // Vue Router reports the load error. Keep the static links usable.
  },
);
