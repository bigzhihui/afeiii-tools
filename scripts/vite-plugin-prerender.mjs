import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import MarkdownIt from 'markdown-it';
import { parse as parseYaml } from 'yaml';
import { fingerprints, pagesRevision } from './version-assets.mjs';

const TOOLS_DIR = 'src/tools';
const LOCALE_FILE = 'locales/zh.yml';

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Mirrors ToolGuide.vue so crawlers that skip JavaScript read the same text.
function renderGuide(guide, titles, examples) {
  if (!guide?.intro) {
    return '';
  }

  const faq = [];
  for (let i = 1; i <= 5; i++) {
    const question = guide[`q${i}`];
    const answer = guide[`a${i}`];

    if (question && answer) {
      faq.push(`<dt>${escapeHtml(question)}</dt><dd>${escapeHtml(answer)}</dd>`);
    }
  }

  return [
    '<section>',
    `<h2>${escapeHtml(titles.about ?? '')}</h2><p>${escapeHtml(guide.intro)}</p>`,
    guide.usage ? `<h2>${escapeHtml(titles.usage ?? '')}</h2><p>${escapeHtml(guide.usage)}</p>` : '',
    examples ? [
      `<h2>${escapeHtml(titles.example)}</h2>`,
      ...examples.map(sample => `<pre style="white-space:pre-wrap;overflow-wrap:anywhere"><code>${escapeHtml(sample)}</code></pre>`),
      `<p>${escapeHtml(guide.result)}</p>`,
    ].join('') : '',
    faq.length ? `<h2>${escapeHtml(titles.faq ?? '')}</h2><dl>${faq.join('')}</dl>` : '',
    '</section>',
  ].join('');
}

function collectRoutes(links) {
  const locale = parseYaml(readFileSync(LOCALE_FILE, 'utf8'));
  const brand = locale?.brand?.name ?? '';
  const tools = readdirSync(TOOLS_DIR, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map((entry) => {
      const indexFile = join(TOOLS_DIR, entry.name, 'index.ts');

      if (!existsSync(indexFile)) {
        return null;
      }

      const match = readFileSync(indexFile, 'utf8').match(/^\s*path:\s*'([^']+)'/m);

      if (!match) {
        return null;
      }

      const path = match[1];
      // The tool layout resolves its i18n key from the route path, so the
      // prerendered copy has to use the same key to stay consistent.
      const entryLocale = locale?.tools?.[path.replace(/^\//, '')];

      if (!entryLocale?.title || !entryLocale?.description) {
        throw new Error(`Missing Chinese title or description for ${path}`);
      }

      return {
        path,
        title: entryLocale.title,
        description: entryLocale.description,
        guide: entryLocale.guide,
        sensitiveNotice: entryLocale.sensitiveNotice,
        storageNotice: entryLocale.storageNotice,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.path.localeCompare(b.path, 'en'));

  const examples = JSON.parse(readFileSync('src/tool-examples.json', 'utf8'));
  const related = JSON.parse(readFileSync('src/related-tools.json', 'utf8'));
  const byKey = new Map(tools.map(tool => [tool.path.slice(1), tool]));
  for (const tool of tools) {
    const keys = related[tool.path.slice(1)];
    if (!keys?.length || new Set(keys).size !== keys.length
      || keys.some(key => !byKey.has(key) || byKey.get(key) === tool)) {
      throw new Error(`Missing or invalid related tools for ${tool.path}`);
    }
    tool.examples = examples[tool.path.slice(1)];
    if (tool.examples && !tool.guide?.result) {
      throw new Error(`Missing example result for ${tool.path}`);
    }
    tool.related = keys.map(key => byKey.get(key));
  }

  const support = locale.supportPage;
  const pages = [
    { path: '/', title: brand, description: locale.home.description, isHome: true },
    {
      path: '/about',
      title: locale.home.nav.about,
      description: locale.about.description,
      body: new MarkdownIt().render(locale.about.content),
    },
    {
      path: '/privacy',
      title: locale.footer.privacyPolicy,
      description: locale.privacyPage.description,
      body: new MarkdownIt().render(locale.privacyPage.content
        .replaceAll('{advertising}', links.advertising)
        .replaceAll('{portalPrivacy}', links.portalPrivacy)),
    },
    {
      path: '/support',
      title: support.title,
      description: support.description,
      body: [
        `<h1>${escapeHtml(support.mainTitle)}</h1>`,
        `<p>${escapeHtml(support.description)}</p>`,
        `<h2>${escapeHtml(support.alipayTitle)}</h2>`,
        `<p>${escapeHtml(support.alipaySubtitle)}</p>`,
        `<img src="/alipay-sponsor.jpg" alt="${escapeHtml(support.alipayTitle)}" width="256">`,
        `<p>${escapeHtml(support.alipayScan)}</p>`,
      ].join(''),
    },
    ...tools,
  ];

  return { brand, tools, pages, locale };
}

function renderLinks(label, tools) {
  const links = tools.map(t => `<li><a href="${t.path}">${escapeHtml(t.title)}</a></li>`);
  return `<nav aria-label="${escapeHtml(label)}"><h2>${escapeHtml(label)}</h2><ul>${links.join('')}</ul></nav>`;
}

// Keep the complete directory on the homepage and the same contextual links
// as the interactive tool view on each detail page.
export function prerender({ siteUrl = 'https://tools.afeiii.com' } = {}) {
  const origin = siteUrl.replace(/\/$/, '');

  return {
    name: 'it-tools-prerender',
    apply: 'build',
    enforce: 'post',

    generateBundle(_options, bundle) {
      const indexAsset = Object.values(bundle).find(
        asset => asset.type === 'asset' && asset.fileName === 'index.html',
      );

      if (!indexAsset) {
        this.error('index.html not found in bundle');
      }

      // Run before Workbox generates its precache, including the per-route HTML revisions.
      const { files, rewrite } = fingerprints('public');
      for (const file of files) {
        this.emitFile({ type: 'asset', ...file });
      }
      const revision = pagesRevision();
      const template = rewrite(String(indexAsset.source)).replace('</head>',
        revision ? `<meta name="afeiii-revision" content="${revision}"></head>` : '</head>');
      const links = JSON.parse(readFileSync('src/afeiii-links.json', 'utf8'));
      const { brand, tools, pages, locale } = collectRoutes(links);
      const external = (href, label) =>
        `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
      const navigation = Object.values(links.navigation).map(site => external(site.href, site.name)).join(' · ');
      const footer = [
        `<nav aria-label="十三月工具导航">${navigation}</nav>`,
        `<a href="/about">${escapeHtml(locale.home.nav.about)}</a>`,
        `<a href="${escapeHtml(links.privacy)}">${escapeHtml(locale.footer.privacyPolicy)}</a>`,
        `<a href="/support">${escapeHtml(locale.supportPage.title)}</a>`,
      ].join(' · ');
      let emitted = 0;

      for (const page of pages) {
        const fullTitle = page.isHome
          ? `${brand} - ${locale.home.subtitle}`
          : `${page.title} - ${brand}`;
        const canonical = `${origin}${page.path}`;
        const metaDescription = escapeHtml(page.description);
        const content = page.body ?? [
          `<h1>${escapeHtml(page.title)}</h1>`,
          `<p>${metaDescription}</p>`,
          page.storageNotice ? `<p data-storage-notice>${escapeHtml(page.storageNotice)}</p>` : '',
          page.sensitiveNotice ? `<p data-sensitive-notice>${escapeHtml(page.sensitiveNotice)}</p>` : '',
          page.path === '/more-pdf-tools' ? [
            `<p>${escapeHtml(locale.tools['more-pdf-tools'].about)}</p>`,
            '<ul>',
            ...Object.entries(locale.tools['more-pdf-tools'].tasks).map(([slug, task]) =>
              `<li>${external(links.navigation.pdf.href + slug, task.title)} — ${escapeHtml(task.hint)}</li>`),
            '</ul>',
            `<p>${escapeHtml(locale.tools['more-pdf-tools'].privacy)}</p>`,
          ].join('') : '',
          page.path === '/image-to-pdf'
            ? `<p>${external(links.navigation.pdf.href + 'image-to-pdf', locale.tools['image-to-pdf'].qualityLink)}</p>`
            : '',
          renderGuide(page.guide, locale.toolGuide, page.examples),
          ...links.guides.filter(guide => guide.path === page.path)
            .map(guide => `<p>${external(guide.href, guide.label)}</p>`),
          page.isHome
            ? renderLinks(locale.home.categories.allTools, tools)
            : renderLinks(locale.home.relatedTools, page.related),
        ].join('');
        const body = `<main>${content}</main><footer>${footer}</footer>`;

        // Every tag in the template that carries the site's title or
        // description, since social cards and some crawlers read one set and
        // not the other. The image alt text stays: it describes the banner.
        const metaTags = [
          ['name', 'description', metaDescription],
          ['property', 'og:title', escapeHtml(fullTitle)],
          ['property', 'og:description', metaDescription],
          ['property', 'og:url', canonical],
          ['name', 'twitter:title', escapeHtml(fullTitle)],
          ['name', 'twitter:description', metaDescription],
        ];

        const html = metaTags
          .reduce(
            // A function rather than a replacement string, so that a `$` in the
            // text is not read as a pattern.
            (result, [attribute, key, value]) => result.replace(
              new RegExp(`(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*(")`),
              (_, before, after) => `${before}${value}${after}`,
            ),
            template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`),
          )
          .replace(
            /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
            `$1${canonical}$2`,
          )
          .replace('<div id="app"></div>', `<div id="app">${body}</div>`);

        if (page.isHome) {
          // The root index.html is emitted by Vite itself; replace it in place.
          indexAsset.source = html;
        }
        else {
          // Flat "<route>.html" rather than "<route>/index.html": Cloudflare
          // Pages serves a directory index only after a 308 redirect to the
          // trailing-slash URL, which would make every sitemap entry and every
          // canonical tag point at a redirect instead of the page itself.
          this.emitFile({
            type: 'asset',
            fileName: `${page.path.replace(/^\//, '')}.html`,
            source: html,
          });
        }

        emitted++;
      }

      this.info?.(`prerender: ${emitted} routes written`);
    },
  };
}
