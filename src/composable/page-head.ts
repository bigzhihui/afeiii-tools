import { useHead } from '@vueuse/head';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';

export function usePageHead() {
  const route = useRoute();
  const { t, locale } = useI18n();
  useHead(computed(() => ({ htmlAttrs: { lang: locale.value === 'zh' ? 'zh-CN' : 'en' } })));

  useHead(computed(() => {
    const brand = t('brand.name');
    const path = route.matched.at(-1)?.path;
    if (!path) {
      return {};
    }

    const url = `${import.meta.env.SITE_URL}${path}`;
    let title = `${brand} - ${t('home.subtitle')}`;
    let description = t('home.description');

    if (route.meta.isTool) {
      const key = path.slice(1);
      title = `${t(`tools.${key}.title`, String(route.meta.name))} - ${brand}`;
      description = t(`tools.${key}.description`, String(route.meta.description));
    }
    else if (path === '/about') {
      title = `${t('home.nav.about')} - ${brand}`;
      description = t('about.description');
    }
    else if (path === '/privacy') {
      title = `${t('footer.privacyPolicy')} - ${brand}`;
      description = t('privacyPage.description');
    }
    else if (path === '/support') {
      title = `${t('supportPage.title')} - ${brand}`;
      description = t('supportPage.description');
    }
    else if (path !== '/') {
      return { title: `${t('404.notFound')} - ${brand}`, meta: [{ name: 'robots', content: 'noindex, follow' }] };
    }

    return {
      title,
      link: [{ rel: 'canonical', href: url }],
      meta: [
        { name: 'description', content: description },
        { name: 'keywords', content: ((route.meta.keywords ?? []) as string[]).join(',') },
        { property: 'og:url', content: url },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
      ],
    };
  }));
}
