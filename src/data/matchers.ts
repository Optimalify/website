// How a line the merchant types is matched to an app type. Kept apart from the guides so the
// browser downloads only this, not every prompt twice.
export interface Matcher {
  id: string;
  /** App names checked on the Shopify App Store on 2026-12-25. */
  names?: string[];
  /** Words that give the type away. The longest match wins. */
  words: string[];
}

export const matchers: Matcher[] = [
  {id: 'announcement', words: ['announcement', 'banner', 'shipping bar', 'countdown', 'notification bar', 'top bar']},
  {id: 'faq', words: ['faq', 'accordion']},
  {id: 'size-chart', names: ['kiwi size'], words: ['size chart', 'size guide', 'sizing', 'size recommend']},
  {id: 'badges', words: ['trust badge', 'badge', 'payment icon', 'icons']},
  {id: 'store-locator', names: ['storemapper', 'stockist'], words: ['store locator', 'dealer locator', 'store finder']},
  {id: 'reports', words: ['report', 'order tag', 'auto tag', 'bulk edit', 'order export', 'low stock alert']},
  {id: 'forms', words: ['contact form', 'form builder', 'custom form', 'forms', 'survey']},
  {id: 'popup', words: ['popup', 'pop up', 'pop-up', 'exit intent', 'spin wheel', 'age verification', 'age gate']},
  {id: 'bundles', names: ['bundler', 'bundles.app'], words: ['bundle', 'volume discount', 'quantity break', 'tiered pricing']},
  {id: 'wholesale', words: ['wholesale', 'b2b', 'trade account', 'price list']},
  {id: 'options', words: ['product option', 'variant option', 'custom option', 'personaliz', 'personalis', 'engraving']},
  {id: 'back-in-stock', names: ['amp back in stock'], words: ['back in stock', 'restock', 'waitlist', 'notify me']},
  {id: 'wishlist', names: ['swym'], words: ['wishlist', 'wish list', 'favorites']},
  {id: 'pages', names: ['pagefly'], words: ['page builder', 'landing page', 'section builder']},
  {id: 'preorder', words: ['pre-order', 'preorder', 'pre order']},
  {id: 'subscriptions', names: ['recharge', 'seal subscriptions'], words: ['subscription', 'membership', 'recurring']},
  {id: 'reviews', names: ['judge.me', 'loox'], words: ['review', 'testimonial', 'star rating']},
  {id: 'email', names: ['klaviyo', 'omnisend', 'privy', 'shopify messaging'], words: ['email', 'sms', 'whatsapp', 'newsletter']},
  {id: 'loyalty', names: ['smile:', 'smile.io'], words: ['loyalty', 'reward', 'referral', 'store credit']},
  {id: 'tax', words: ['tax', 'accounting', 'bookkeeping', 'invoice', 'fraud', 'chargeback', 'compliance']},
  {id: 'shipping', names: ['returngo'], words: ['returns', 'exchange', 'shipping', 'tracking', 'fulfillment', 'delivery', 'dropship', 'print on demand']},
  {id: 'checkout', words: ['checkout', 'post purchase', 'post-purchase', 'payment customization']},
  {id: 'support', names: ['tidio'], words: ['live chat', 'chatbot', 'helpdesk', 'help desk', 'ticket']},
];

const clean = (s: string) => s.toLowerCase().replace(/[\u2010-\u2015]/g, '-').replace(/\s+/g, ' ').trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The app type for one line, or null when nothing matches. */
export function matchType(line: string): string | null {
  const text = clean(line);
  const named = matchers.find((m) => m.names?.some((n) => text.includes(n)));
  if (named) return named.id;
  let best: {id: string; length: number} | null = null;
  for (const m of matchers) {
    for (const w of m.words) {
      if ((!best || w.length > best.length) && new RegExp(`(^|[^a-z0-9])${escape(w)}`).test(text)) {
        best = {id: m.id, length: w.length};
      }
    }
  }
  return best?.id ?? null;
}

/** One app per line or comma. Drops lines that come along when the admin's Apps page is pasted. */
export function parseApps(input: string): string[] {
  const noise = /^(apps?|installed|uninstalled|uninstall|open|pin|search|app settings|sort|free|\W*\d[\d.,]*\s*(usd)?\s*((\/|per|every)?\s*\d*\s*(mo|months?|years?|days?|weeks?|hours?)\b.*)?)$/i;
  const seen = new Set<string>();
  return input
    .split(/[\n,;]+/)
    .map((s) => s.replace(/^[\s•*-]+/, '').trim())
    .filter((s) => s.length > 1 && s.length < 120 && !noise.test(s))
    .filter((s) => !seen.has(clean(s)) && seen.add(clean(s)))
    .slice(0, 100);
}
