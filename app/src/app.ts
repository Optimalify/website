import {matchType, parseApps} from '../../src/data/matchers';
import {findApps, type Found} from './scan';

interface Guide {id: string; name: string; verdict: 'first' | 'careful' | 'keep'; why: string; save: string[]; prompt: string | null}
interface Data {
  guides: Guide[];
  templates: {id: string; name: string; when: string; text: string}[];
  steps: {h: string; p: string}[];
  verdicts: Record<Guide['verdict'], {label: string}>;
  token: string;
}

const KEY = 'app-switch-planner';
const TONE = {first: 'success', careful: 'warning', keep: 'neutral'} as const;
const $ = (id: string) => document.getElementById(id) as any;
const el = (tag: string, props: Record<string, unknown> = {}, ...kids: (Node | string)[]) => {
  const node = document.createElement(tag) as any;
  for (const [k, v] of Object.entries(props)) typeof v === 'function' ? node.addEventListener(k, v) : node.setAttribute(k, String(v));
  node.append(...kids);
  return node as HTMLElement;
};

let data: Data;
let found: Found[] = [];
let saved: {text: string; picked: Record<string, string>} = {text: '', picked: {}};
let planText = '';

const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage blocked: still works */ } };
const problem = (text: string) => { $('problem').textContent = text; $('problem').hidden = false; };

async function copy(text: string) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {
    const field = Object.assign(document.createElement('textarea'), {value: text});
    field.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(field);
    field.select();
    ok = document.execCommand('copy');
    field.remove();
  }
  shopify.toast.show(ok ? 'Copied' : 'Copy failed', {isError: !ok});
}

/** A row that opens to show its details. */
function row(name: string, note: string, badge: HTMLElement | null, body: () => Node[]) {
  const panel = el('s-stack', {gap: 'base'});
  const button = el('s-button', {variant: 'tertiary', accessibilityLabel: `Show details for ${name}`}, 'Show');
  button.addEventListener('click', () => {
    if (!panel.childElementCount) panel.append(...body());
    // Attached only while open: a hidden child would still add the stack's gap.
    panel.isConnected ? panel.remove() : outer.append(panel);
    const next = panel.isConnected ? 'Hide' : 'Show';
    button.textContent = next;
    button.setAttribute('accessibilityLabel', `${next} details for ${name}`);
  });
  const right = el('s-stack', {direction: 'inline', gap: 'small', alignItems: 'center'}, ...(badge ? [badge] : []), button);
  const outer = el('s-stack', {gap: 'base'},
    el('s-grid', {gridTemplateColumns: '1fr auto', gap: 'base', alignItems: 'center'},
      el('s-stack', {gap: 'none'}, el('s-text', {type: 'strong'}, name), el('s-text', {color: 'subdued'}, note)), right));
  return el('s-box', {padding: 'base', border: 'base', borderRadius: 'base'}, outer);
}

const promptBox = (label: string, text: string, what: string) => [
  el('s-text-area', {label, rows: 14, readOnly: '', value: text}),
  el('s-stack', {direction: 'inline'}, el('s-button', {click: () => copy(text)}, `Copy ${what}`)),
];

function render() {
  const names = [...found.map((f) => f.name), ...parseApps(saved.text)]
    .filter((n, i, all) => all.findIndex((x) => x.toLowerCase() === n.toLowerCase()) === i);
  const plan = $('plan');
  $('copy-plan').disabled = names.length === 0;
  if (!names.length) {
    planText = '';
    plan.replaceChildren(el('s-paragraph', {}, 'No apps yet. Add the ones you use above.'));
    return;
  }
  const rank = {first: 0, careful: 1, keep: 2};
  const known: {name: string; guide: Guide}[] = [];
  const lost: string[] = [];
  for (const name of names) {
    const guide = data.guides.find((g) => g.id === (saved.picked[name] || matchType(name)));
    guide ? known.push({name, guide}) : lost.push(name);
  }
  known.sort((a, b) => rank[a.guide.verdict] - rank[b.guide.verdict]);

  const rows = known.map(({name, guide}) => {
    const off = found.find((f) => f.name === name && !f.active);
    const prompt = guide.prompt?.split(data.token).join(name) ?? null;
    return row(name, off ? `${guide.name}. Switched off in your theme` : guide.name,
      el('s-badge', {tone: TONE[guide.verdict]}, data.verdicts[guide.verdict].label), () => [
        el('s-paragraph', {}, guide.why),
        el('s-text', {type: 'strong'}, guide.prompt ? 'Save this first' : 'Keep a backup of'),
        el('s-unordered-list', {}, ...guide.save.map((x) => el('s-list-item', {}, x))),
        ...(prompt ? promptBox('Paste this in Shell', prompt, 'prompt') : []),
      ]);
  });
  const pick = lost.map((name) => {
    const select = el('s-select', {label: name, placeholder: 'What does it do?'},
      ...data.guides.map((g) => el('s-option', {value: g.id}, g.name))) as any;
    select.addEventListener('change', () => { saved.picked[name] = select.value; store(); render(); });
    return select as Node;
  });
  plan.replaceChildren(
    ...(pick.length ? [el('s-box', {padding: 'base', background: 'subdued', borderRadius: 'base'},
      el('s-stack', {gap: 'base'}, el('s-text', {type: 'strong'}, 'We don’t recognize these. Choose the closest type.'), ...pick))] : []),
    ...rows);
  planText = `# My app plan\n\n${known.map(({name, guide}) => [
    `## ${name} (${guide.name}): ${data.verdicts[guide.verdict].label}`, guide.why,
    `Save first:\n${guide.save.map((x) => `- ${x}`).join('\n')}`,
    ...(guide.prompt ? [`Prompt:\n\n${guide.prompt.split(data.token).join(name)}`] : []),
  ].join('\n\n')).join('\n\n')}\n`;
  $('copy-plan').disabled = known.length === 0;
}

const QUERY = `#graphql
  query ThemeApps($after: String) {
    themes(first: 1, roles: [MAIN]) {
      nodes {
        name
        files(first: 100, after: $after, filenames: ["config/settings_data.json", "templates/*.json", "sections/*.json"]) {
          nodes {
            filename
            body {
              ... on OnlineStoreThemeFileBodyText { content }
            }
          }
          pageInfo { hasNextPage endCursor }
        }
      }
    }
  }`;

async function scan() {
  const note = $('scan-note');
  note.textContent = 'Looking for apps in your live theme…';
  try {
    const files: {filename: string; content: string}[] = [];
    let after: string | null = null, theme = '', unread = 0;
    do {
      const res = await fetch('shopify:admin/api/2026-10/graphql.json', {method: 'POST', body: JSON.stringify({query: QUERY, variables: {after}})});
      const json: any = await res.json();
      if (json.errors) throw new Error(JSON.stringify(json.errors));
      const node = json.data.themes.nodes[0];
      if (!node) { found = []; note.textContent = 'This store has no live theme. Add your apps below.'; return; }
      theme = node.name;
      for (const f of node.files.nodes) f.body?.content != null ? files.push({filename: f.filename, content: f.body.content}) : unread++;
      after = node.files.pageInfo.hasNextPage ? node.files.pageInfo.endCursor : null;
    } while (after);
    found = findApps(files);
    note.textContent = (found.length
      ? `Found ${found.length} ${found.length === 1 ? 'app' : 'apps'} in your live theme, ${theme}.`
      : `No app blocks or embeds in your live theme, ${theme}.`)
      + (unread ? ` ${unread} ${unread === 1 ? 'file was' : 'files were'} too large to read, so some apps may be missing.` : '');
  } catch (e) {
    console.error(e);
    found = [];
    note.textContent = 'We couldn’t read your theme. Add your apps below, or scan again.';
  }
}

async function start() {
  try { saved = {...saved, ...JSON.parse(localStorage.getItem(KEY) ?? '{}')}; } catch { /* start empty */ }
  $('apps').value = saved.text;
  const [res] = await Promise.all([fetch('/api/guides'), scan()]);
  if (!res.ok) {
    $('plan').replaceChildren();
    problem('The guides didn’t load. Reload the page, or email mia@optimalify.org if it keeps happening.');
    return;
  }
  data = await res.json();
  $('steps').append(...data.steps.map((s) => el('s-list-item', {}, `${s.h}: ${s.p}`)));
  $('templates').append(...data.templates.map((t) => row(t.name, t.when, null, () => promptBox('Fill in the [brackets] before you send', t.text, 'template'))));
  render();
  $('check').addEventListener('click', () => { saved.text = $('apps').value; store(); render(); });
  $('rescan').addEventListener('click', async () => { await scan(); render(); });
  $('copy-plan').addEventListener('click', () => copy(planText));
}

declare const shopify: any;
start();
