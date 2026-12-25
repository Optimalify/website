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
const SHELL = 'https://shell.shopify.com/';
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
let saved = {
  text: '', // apps typed by the merchant
  picked: {} as Record<string, string>, // app name → guide id, chosen by hand
  edits: {} as Record<string, string>, // prompt key → text with the brackets filled in
  done: [] as string[], // apps already switched
  hasShell: false,
};
const opened = new Set<string>();
let planText = () => ''; // built on click, so it has the latest prompt edits
let firstRender = true; // opens the best app to start with, once

const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage blocked: still works */ } };
const problem = (text: string) => { $('problem').textContent = text; $('problem').hidden = false; };

/** Copies inside the click itself, so a link on the same button can still open a new tab. */
function copyNow(text: string) {
  const back = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement('textarea'), {value: text});
  field.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(field);
  field.select();
  const ok = document.execCommand('copy');
  field.remove();
  back?.focus({preventScroll: true});
  return ok;
}

async function copy(text: string, done = 'Copied') {
  const ok = copyNow(text) || await navigator.clipboard.writeText(text).then(() => true, () => false);
  shopify.toast.show(ok ? done : 'Copy failed. Select the text and copy it.', {isError: !ok});
}

/** A row that opens to show its details. */
function row(key: string, name: string, note: string, badge: HTMLElement | null, body: () => Node[]) {
  const panel = el('s-stack', {gap: 'base'});
  const button = el('s-button', {variant: 'tertiary'});
  const show = (open: boolean) => {
    if (open && !panel.childElementCount) panel.append(...body());
    // Attached only while open: a hidden child would still add the stack's gap.
    open ? outer.append(panel) : panel.remove();
    open ? opened.add(key) : opened.delete(key);
    button.textContent = open ? 'Hide' : 'Show';
    button.setAttribute('accessibilityLabel', `${button.textContent} details for ${name}`);
  };
  button.addEventListener('click', () => show(!panel.isConnected));
  const right = el('s-stack', {direction: 'inline', gap: 'small', alignItems: 'center'}, ...(badge ? [badge] : []), button);
  const outer = el('s-stack', {gap: 'base'},
    el('s-grid', {gridTemplateColumns: '1fr auto', gap: 'base', alignItems: 'center'},
      el('s-stack', {gap: 'none'}, el('s-text', {type: 'strong'}, name), el('s-text', {color: 'subdued'}, note)), right));
  show(opened.has(key));
  return el('s-box', {padding: 'base', border: 'base', borderRadius: 'base'}, outer);
}

/** A prompt the merchant can fill in here. Edits are kept in this browser. */
function promptBox(key: string, text: string) {
  const box = el('s-text-area', {label: 'Your prompt', details: 'Fill in the [brackets], then paste it in Shell.', rows: 14, value: saved.edits[key] ?? text}) as any;
  const reset = el('s-button', {variant: 'tertiary', click: () => { box.value = text; delete saved.edits[key]; store(); reset.remove(); }}, 'Undo my edits');
  const actions = el('s-stack', {direction: 'inline', gap: 'small'},
    el('s-button', {variant: 'primary', href: SHELL, target: '_blank', click: () => copy(box.value, 'Copied. Paste it in Shell.')}, 'Copy and open Shell'),
    el('s-button', {click: () => copy(box.value)}, 'Copy'),
    ...(key in saved.edits ? [reset] : []));
  box.addEventListener('input', () => { saved.edits[key] = box.value; store(); actions.append(reset); });
  return [box, actions];
}

function render() {
  const names = [...found.map((f) => f.name), ...parseApps(saved.text)]
    .filter((n, i, all) => all.findIndex((x) => x.toLowerCase() === n.toLowerCase()) === i);
  const plan = $('plan');
  $('copy-plan').disabled = names.length === 0;
  if (!names.length) {
    planText = () => '';
    $('progress').textContent = '';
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
  const isDone = (name: string) => saved.done.includes(name);
  known.sort((a, b) => Number(isDone(a.name)) - Number(isDone(b.name)) || rank[a.guide.verdict] - rank[b.guide.verdict]);
  const canSwitch = known.filter((k) => k.guide.prompt);
  $('progress').textContent = canSwitch.length ? `${canSwitch.filter((k) => isDone(k.name)).length} of ${canSwitch.length} switched` : '';
  if (firstRender && canSwitch.length && !isDone(canSwitch[0].name)) opened.add(canSwitch[0].name);
  if (known.length) firstRender = false;

  const rows = known.map(({name, guide}) => {
    const off = found.find((f) => f.name === name && !f.active);
    const prompt = guide.prompt?.split(data.token).join(name) ?? null;
    const badge = isDone(name) ? el('s-badge', {tone: 'info'}, 'Switched')
      : el('s-badge', {tone: TONE[guide.verdict]}, data.verdicts[guide.verdict].label);
    return row(name, name, off ? `${guide.name}. Switched off in your theme` : guide.name, badge, () => {
      const done = el('s-checkbox', {label: 'I switched this app', 'data-done': name, ...(isDone(name) ? {checked: ''} : {})}) as any;
      done.addEventListener('change', () => {
        saved.done = done.checked ? [...saved.done, name] : saved.done.filter((n) => n !== name);
        store();
        render();
        ([...document.querySelectorAll('[data-done]')] as HTMLElement[]).find((n) => n.dataset.done === name)?.focus();
      });
      return [
        el('s-paragraph', {}, guide.why),
        el('s-text', {type: 'strong'}, guide.prompt ? 'Save this first' : 'Keep a backup of'),
        el('s-unordered-list', {}, ...guide.save.map((x) => el('s-list-item', {}, x))),
        ...(prompt ? [...promptBox(name, prompt), done] : []),
      ];
    });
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
  planText = () => `# My app plan\n\n${known.map(({name, guide}) => [
    `## ${name} (${guide.name}): ${data.verdicts[guide.verdict].label}`, guide.why,
    `Save first:\n${guide.save.map((x) => `- ${x}`).join('\n')}`,
    ...(guide.prompt ? [`Prompt:\n\n${saved.edits[name] ?? guide.prompt.split(data.token).join(name)}`] : []),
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
  if (saved.hasShell) $('get-shell').remove();
  $('has-shell')?.addEventListener('click', () => { saved.hasShell = true; store(); $('get-shell').remove(); });
  const [res] = await Promise.all([fetch('/api/guides'), scan()]);
  if (!res.ok) {
    $('plan').replaceChildren();
    problem('The guides didn’t load. Reload the page, or email mia@optimalify.org if it keeps happening.');
    return;
  }
  data = await res.json();
  $('steps').append(...data.steps.map((s) => el('s-list-item', {}, `${s.h}: ${s.p}`)));
  $('templates').append(...data.templates.map((t) => row(`template:${t.id}`, t.name, t.when, null, () => promptBox(`template:${t.id}`, t.text))));
  render();
  let timer = 0;
  $('apps').addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => { saved.text = $('apps').value; store(); render(); }, 400);
  });
  $('rescan').addEventListener('click', async () => { await scan(); render(); });
  $('copy-plan').addEventListener('click', () => copy(planText()));
}

declare const shopify: any;
start();
