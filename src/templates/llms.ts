import {SITE} from '../config';
import {getHelp, getPosts, slugOf} from '../utils/blog';
import {withLocale, type Locale} from '../i18n';
import {ui} from '../i18n/ui';
import {guides, templates, verdicts} from '../data/guides';

/**
 * llms.txt — a machine-readable index of the Help Center, pointing at the raw
 * Markdown for each article. See https://llmstxt.org. One per locale:
 * `/llms.txt` (Japanese, the default) and `/en/llms.txt`.
 */
export async function llmsTxt(locale: Locale): Promise<Response> {
  const t = ui[locale];
  const abs = (path: string) => `${SITE.url}${withLocale(path, locale)}`;

  const docs = (await getHelp(locale))
    .filter((a) => slugOf(a.id) !== 'index')
    .map((a) => `- [${a.data.title}](${abs(`/help/${slugOf(a.id)}.md`)}): ${a.data.description}`)
    .join('\n');
  const posts = (await getPosts(locale))
    .map((p) => `- [${p.data.title}](${abs(`/blog/${slugOf(p.id)}`)}): ${p.data.description}`)
    .join('\n');

  const tool = `## Replace Shopify apps with your own

Use the page: ${SITE.url}/

${guides.map((g) => `- ${g.name}: ${verdicts[g.verdict].label}. ${g.why}`).join('\n')}

Prompt templates for Shopify Shell: ${templates.map((x) => x.name).join(', ')}.`;

  const body =
    locale === 'ja'
      ? `# ${SITE.name}

> ${t.siteDescription}

${tool}

## 以前のアプリ（2026年12月24日に終了）

Optimalify Customer Accountのヘルプ記事です。URLの末尾に \`.md\` を付けるとMarkdownとして取得できます。
English version: ${SITE.url}/en/llms.txt

${docs}

## ブログ

${posts}

## その他

- サポート: ${SITE.supportEmail}
`
      : `# ${SITE.name}

> ${t.siteDescription}

${tool}

## Our old app (closed December 24, 2026)

Help Center articles for Optimalify Customer Account. Each one is available as Markdown by
appending \`.md\` to its URL.
日本語版: ${SITE.url}/llms.txt

${docs}

## Blog

${posts}

## Optional

- Support: ${SITE.supportEmail}
`;
  return new Response(body, {headers: {'content-type': 'text/plain; charset=utf-8'}});
}
