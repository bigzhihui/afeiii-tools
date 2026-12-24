import { createRouter, createWebHistory } from 'vue-router';
import { layouts } from './layouts/index';
import HomePage from './pages/Home.page.vue';
import NotFound from './pages/404.page.vue';
import { tools } from './tools';
import { config } from './config';

// The demo module eagerly imports every component demo. Exclude it from builds.
const demoRoutes = import.meta.env.DEV ? (await import('./ui/demo/demo.routes')).routes : [];

const toolsRoutes = tools.map(({ path, name, component, ...config }) => ({
  path,
  name,
  component,
  meta: { isTool: true, layout: layouts.toolLayout, name, ...config },
}));
const toolsRedirectRoutes = tools
  .filter(({ redirectFrom }) => redirectFrom && redirectFrom.length > 0)
  .flatMap(
    ({ path, redirectFrom }) => redirectFrom?.map(redirectSource => ({ path: redirectSource, redirect: path })) ?? [],
  );

// A precached HTML file can be served directly, bypassing Pages' extension redirect.
const htmlRedirects = ['/', '/about', '/privacy', '/support', ...toolsRoutes.map(tool => tool.path)].map(path => ({
  path: path === '/' ? '/index.html' : `${path}.html`,
  redirect: path,
}));

const router = createRouter({
  history: createWebHistory(config.app.baseUrl),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('./pages/About.vue'),
    },
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('./pages/Privacy.vue'),
    },
    {
      path: '/support',
      name: 'support',
      component: () => import('./pages/Support.vue'),
    },
    ...toolsRoutes,
    ...toolsRedirectRoutes,
    ...htmlRedirects,
    ...demoRoutes,
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound },
  ],
});

export default router;
