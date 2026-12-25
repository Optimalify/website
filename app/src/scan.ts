// Finds app blocks and app embeds in theme files.
export interface Found {name: string; handle: string; active: boolean}

const TYPE = /^shopify:\/\/apps\/([^/]+)\/blocks\/([^/]+)/;
const CAPS = new Set(['faq', 'sms', 'seo', 'ai', 'b2b', 'gdpr', 'pdf']);
const title = (handle: string) => handle.split('-').filter(Boolean)
  .map((w) => (CAPS.has(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');

/** Theme JSON may start with a comment block. */
function parse(content: string): unknown {
  try {
    return JSON.parse(content.replace(/^\s*\/\*[\s\S]*?\*\//, ''));
  } catch {
    return null;
  }
}

export function findApps(files: {filename: string; content: string}[]): Found[] {
  const apps = new Map<string, Found>();
  const walk = (node: any, off: boolean) => {
    if (!node || typeof node !== 'object') return;
    const disabled = off || node.disabled === true;
    const m = typeof node.type === 'string' ? TYPE.exec(node.type) : null;
    if (m) {
      const old = apps.get(m[1]);
      apps.set(m[1], {handle: m[1], name: title(m[1]), active: (old?.active ?? false) || !disabled});
    }
    Object.values(node).forEach((child) => walk(child, disabled));
  };
  for (const f of files) {
    let data: any = parse(f.content);
    // settings_data.json also holds unused presets: read only what is live.
    if (f.filename === 'config/settings_data.json' && data) {
      data = typeof data.current === 'string' ? data.presets?.[data.current] : data.current;
    }
    walk(data, false);
  }
  return [...apps.values()].sort((a, b) => a.name.localeCompare(b.name));
}
