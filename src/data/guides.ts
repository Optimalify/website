// The switching guides, prompts and templates on the home page. English only: Shell is in English.
// Platform facts were checked on 2026-12-25; the links are in `sources`.

export type Verdict = 'first' | 'careful' | 'keep';

export const verdicts: Record<Verdict, {label: string; note: string}> = {
  first: {label: 'Try first', note: 'Small job, little to lose if it goes wrong.'},
  careful: {label: 'Test carefully', note: 'Possible, but it touches prices, customer data or email.'},
  keep: {label: 'Keep for now', note: 'The risk is bigger than the monthly fee.'},
};

interface PromptParts {
  goal: string;
  data: string[];
  show: string;
  rules: string[];
  tests: string[];
}

export interface Guide {
  id: string;
  name: string;
  verdict: Verdict;
  why: string;
  /** What to save from the old app before anything else. */
  save: string[];
  /** Left out for apps to keep. */
  prompt?: PromptParts;
}

export const guides: Guide[] = [
  {
    id: 'announcement', name: 'Announcement bar or banner', verdict: 'first',
    why: 'It is mostly text and holds no customer data.',
    save: ['The wording, links and colors of each message', 'Start and end dates', 'Pages or countries where each message shows'],
    prompt: {
      goal: 'Show one message bar at the top of my online store.',
      data: ['Message: [your text]', 'Link: [URL]', 'Starts: [date and time]. Ends: [date and time]', 'I need to edit the text, link, dates and colors myself, without code.'],
      show: 'Above the header on every page.',
      rules: ['Reserve the height so the page does not jump while it loads.', 'Use the store’s time zone for the dates.', 'Add a close button that works with a keyboard. Once closed, it stays closed for that visit.'],
      tests: ['Before the start date, nothing shows.', 'After the end date, it is gone.', 'A long message still fits on a phone 360 px wide.'],
    },
  },
  {
    id: 'faq', name: 'FAQ or accordion', verdict: 'first',
    why: 'It is content you already own, and easy to compare side by side.',
    save: ['Every question and answer, in order', 'Categories, and the pages or products each one belongs to'],
    prompt: {
      goal: 'Show my questions and answers as an FAQ that I can edit myself.',
      data: ['Store each question as its own entry: question, answer, category, order.', 'Import these: [paste your questions and answers]'],
      show: 'On the page [FAQ page URL], and on product pages for the category [category].',
      rules: ['Keep my wording. Do not rewrite or add answers.', 'Answers open and close with a keyboard as well as a mouse.', 'All answers stay in the page’s HTML so search engines can read them.'],
      tests: ['The number of questions matches my list.', 'Links inside answers still work.', 'A product with no questions shows no empty box.'],
    },
  },
  {
    id: 'size-chart', name: 'Size chart', verdict: 'first',
    why: 'A chart is a table and a rule for which products use it.',
    save: ['Each chart as a table or screenshot', 'Which products, collections or vendors use each chart', 'Size recommendation rules, if you use them'],
    prompt: {
      goal: 'Show the right size chart on each product page.',
      data: ['Charts: [paste each table, with its name]', 'Rules: collection [name] uses chart [name]. Repeat for each one.', 'I need to edit charts and rules myself.'],
      show: 'A “Size guide” link next to the size picker on product pages. It opens the chart on top of the page.',
      rules: ['Offer both inches and centimeters. Convert exactly and show one decimal.', 'If a product matches no rule, show no link.', 'The chart closes with the Escape key and by tapping outside it.'],
      tests: ['Check one product from each collection.', 'Check a product that is in two collections, and tell me which chart wins.', 'Wide charts scroll inside their own box on a phone.'],
    },
  },
  {
    id: 'badges', name: 'Trust badges or payment icons', verdict: 'first',
    why: 'These are images and short text.',
    save: ['The image files', 'The text and link of each badge', 'Where each badge shows'],
    prompt: {
      goal: 'Show a row of badges that I can edit myself.',
      data: ['Badges: [text], [image], [link]. Repeat for each one.'],
      show: 'Under the Add to cart button on product pages.',
      rules: ['Only use the badges I list. Do not invent guarantees, awards or certifications.', 'Every image needs alt text.', 'Load images at the size they are shown.'],
      tests: ['The row wraps cleanly on a phone.', 'Removing a badge leaves no gap.'],
    },
  },
  {
    id: 'store-locator', name: 'Store locator', verdict: 'first',
    why: 'Your locations fit in one spreadsheet. The map is the only outside part.',
    save: ['All locations: name, address, phone, hours, coordinates', 'Filters or tags, such as “repairs” or “open Sunday”'],
    prompt: {
      goal: 'Let shoppers find my nearest location.',
      data: ['Import this CSV: [name, address, city, postcode, country, phone, hours, latitude, longitude]', 'I need to add and edit locations myself.'],
      show: 'On the page [page URL].',
      rules: ['Start with a searchable list. Add a map only if you can do it without a paid key, and tell me which service you use.', 'Ask before using the visitor’s location. Search by city or postcode must work without it.', 'Phone numbers and directions are links.'],
      tests: ['The number of locations matches my file.', 'Searching a city with no store shows the nearest one, not an empty page.', 'It works when the visitor refuses to share a location.'],
    },
  },
  {
    id: 'reports', name: 'Reports, order tags or bulk edits', verdict: 'first',
    why: 'Only your team sees it, so shoppers are not affected while you test.',
    save: ['The rules you set up, such as “tag orders over $200 as VIP”', 'One recent report to compare numbers with'],
    prompt: {
      goal: 'Give my team one page in the admin for [the report or task].',
      data: ['Use my store’s orders, products and customers.', 'Show these columns: [list]', 'Filters: [date range, tag, vendor]'],
      show: 'In the Shopify admin only.',
      rules: ['Read only at first. Ask me before any action that changes orders, products or customers.', 'For bulk changes, show a preview with the number of items, then wait for my OK.', 'Keep a log of what changed, when, and the old value.'],
      tests: ['Totals for [last month] match the report I pasted: [numbers].', 'Refunded and cancelled orders are counted the way I describe: [how].'],
    },
  },
  {
    id: 'forms', name: 'Contact or custom form', verdict: 'careful',
    why: 'The form is simple. The email that tells you about it is the risky part: one early tester’s Shell app saved entries but sent no email.',
    save: ['Every field, including which ones are required', 'Past submissions as CSV', 'Who gets notified, and the wording of any auto-reply'],
    prompt: {
      goal: 'Collect [type of request] from shoppers and tell my team about each one.',
      data: ['Fields: [name, type, required or not]. Repeat for each one.', 'Save every entry where I can search it and export it as CSV.'],
      show: 'On the page [page URL].',
      rules: ['Send an email to [address] for each entry. If you cannot send email, tell me now instead of leaving it out.', 'Entries are private. Never show them on the storefront.', 'Block spam without a puzzle for shoppers.', 'If saving fails, keep what the shopper typed and show an error.'],
      tests: ['Send three test entries and confirm three emails arrived.', 'Leave a required field empty and check the message.', 'Open the page signed out and confirm no entry can be read.'],
    },
  },
  {
    id: 'popup', name: 'Popup or age check', verdict: 'careful',
    why: 'It collects consent, and a mistake shows on every page.',
    save: ['The wording, image and discount code', 'When it shows: delay, pages, how often', 'Your subscriber list as CSV'],
    prompt: {
      goal: 'Show a popup that offers [offer] in return for an email address.',
      data: ['Text: [heading], [body], [button]', 'Save each signup as a Shopify customer with email marketing consent and the tag [tag].'],
      show: 'After [10] seconds on [pages]. Never on cart or checkout.',
      rules: ['The consent box starts unticked and says what people sign up for.', 'After closing it, do not show it again for [30] days.', 'It closes with the Escape key, and the page behind it does not scroll.'],
      tests: ['A new signup appears in Customers with the right consent.', 'An existing customer who unsubscribed is not subscribed again without ticking the box.', 'It does not cover the whole page on a phone.'],
    },
  },
  {
    id: 'bundles', name: 'Bundles or volume discounts', verdict: 'careful',
    why: 'It changes what people pay and what leaves your stock.',
    save: ['Each bundle: products, quantities, price or discount', 'How stock is counted for each part', 'Other discounts it can combine with'],
    prompt: {
      goal: 'Sell these offers: [bundle or quantity break], with the discount applied in the cart.',
      data: ['Offers: [products], [quantity], [discount]. Repeat for each one.'],
      show: 'On the product pages of the products in each offer.',
      rules: ['First tell me how the discount reaches checkout. If you can only change the price shown on the page, stop.', 'Stock must go down for every product in the bundle.', 'Follow my rules for combining discounts: [rules].'],
      tests: ['The price on the page, in the cart and at checkout is the same.', 'Removing one item from the cart removes the discount.', 'Refund one item of a test order and check the amount.'],
    },
  },
  {
    id: 'wholesale', name: 'Wholesale or trade accounts', verdict: 'careful',
    why: 'A mistake can show trade prices to everyone.',
    save: ['Approved customers and their tags', 'Price rules and minimum orders', 'The application form and its past entries'],
    prompt: {
      goal: 'Let businesses apply for a trade account, and let me approve them.',
      data: ['Application fields: [company, tax number, website, message]', 'On approval, add the tag [wholesale] to the customer.'],
      show: 'The form on [page URL]. The approval list in the admin.',
      rules: ['Start with applications and approval only. Leave prices alone.', 'Nobody gets the tag without my approval.', 'Then explain how trade prices would work in this store and on my plan, before you build them.'],
      tests: ['A new application does not get the tag by itself.', 'Signed out, no trade price or application can be seen.', 'Removing the tag removes access.'],
    },
  },
  {
    id: 'options', name: 'Product options or personalization', verdict: 'careful',
    why: 'The text has to reach the order, and extra charges have to reach checkout.',
    save: ['Every option: type, choices, limits, extra price', 'Which products use each option', 'One recent order that shows how options appear'],
    prompt: {
      goal: 'Let shoppers add [engraving text, color, file] to these products: [products].',
      data: ['Options: [name], [type], [required or not], [limit]. Repeat for each one.'],
      show: 'On the product page, above Add to cart.',
      rules: ['Save each choice on the order line, so it shows in the cart, the order and the packing slip.', 'Build options without extra charges first. If I need extra charges, explain how they reach checkout before you build them.', 'Check required fields before the item goes in the cart.'],
      tests: ['Place a test order and find the text on the order.', 'Try 0 characters, the limit, and one over the limit.', 'Add the same product twice with different text: two lines, not one.'],
    },
  },
  {
    id: 'back-in-stock', name: 'Back in stock alerts', verdict: 'careful',
    why: 'It is only useful if the email goes out, once, at the right time.',
    save: ['The waiting list as CSV: email, product, variant, date', 'The wording of the email'],
    prompt: {
      goal: 'Let shoppers ask for an email when a sold-out variant is back.',
      data: ['Import this waiting list: [email, variant, date]', 'Save new requests in the same list.'],
      show: 'On product pages, only when the chosen variant is sold out.',
      rules: ['First tell me how you will send the email and what limits apply. If you cannot send email, stop.', 'One email per request, then mark it as sent.', 'If the number of people waiting is higher than the stock, email the oldest requests first.'],
      tests: ['Set a test variant to 0, sign up, set it to 5: one email arrives.', 'Change stock from 5 to 8: no second email.'],
    },
  },
  {
    id: 'wishlist', name: 'Wishlist', verdict: 'careful',
    why: 'Shoppers lose saved items if the lists do not move over.',
    save: ['Saved lists as CSV, if the app lets you', 'Wishlist emails you send today'],
    prompt: {
      goal: 'Let shoppers save products and find them again.',
      data: ['Signed in: save the list on the customer. Signed out: save it in the browser.', 'Import these lists: [customer email, product]'],
      show: 'A heart on product cards and product pages, and a page at [URL].',
      rules: ['When someone signs in, merge both lists.', 'Hide products that are no longer for sale, but keep them in the list.'],
      tests: ['Save three items signed out, then sign in: all three are there.', 'One customer can never see another customer’s list.'],
    },
  },
  {
    id: 'pages', name: 'Page builder', verdict: 'careful',
    why: 'Each page is its own job, and pages may break when the app goes.',
    save: ['A list of every page made with the app, with its URL and visits', 'Full-page screenshots, desktop and phone', 'All text and original images'],
    prompt: {
      goal: 'Rebuild this page without a page builder app: [page URL].',
      data: ['Text and images: [paste or attach]', 'Keep the same URL, page title and meta description.'],
      show: 'As a normal page in my theme that I can edit in the theme editor.',
      rules: ['One page at a time. Start with this one.', 'Use my theme’s fonts, colors and buttons.', 'Do not copy scripts or styles from the old app.'],
      tests: ['Compare with my screenshots, section by section.', 'Every link and button goes to the same place as before.', 'The page works with the old app’s embed switched off.'],
    },
  },
  {
    id: 'preorder', name: 'Pre-orders', verdict: 'careful',
    why: 'You are taking money for something that ships later.',
    save: ['Products on pre-order, limits and ship dates', 'Open pre-orders that are not shipped yet'],
    prompt: {
      goal: 'Take pre-orders for [products], paid in full at checkout.',
      data: ['For each product: [ship date], [maximum number]'],
      show: 'On the product page: the button says “Pre-order” and the ship date is next to it.',
      rules: ['Full payment only. Do not build deposits or later charges.', 'Show the ship date in the cart, and tag the order [pre-order].', 'Stop selling at the maximum.'],
      tests: ['A test order has the tag and the ship date.', 'At the maximum, the button changes to sold out.', 'Products not on pre-order look the same as before.'],
    },
  },
  {
    id: 'subscriptions', name: 'Subscriptions or memberships', verdict: 'keep',
    why: 'Renewals have to charge on time, every time. One early tester’s Shell subscription app charged only the first order.',
    save: ['A monthly export of active subscribers, as a backup'],
  },
  {
    id: 'reviews', name: 'Product reviews', verdict: 'keep',
    why: 'You would have to rebuild request emails, moderation, photos and spam control, and lost reviews are hard to win back.',
    save: ['All reviews as CSV, with photos if the app allows it'],
  },
  {
    id: 'email', name: 'Email and SMS marketing', verdict: 'keep',
    why: 'Delivery, unsubscribes and consent records are the product, not the editor.',
    save: ['Subscribers with consent dates', 'Automations and templates'],
  },
  {
    id: 'loyalty', name: 'Loyalty or referrals', verdict: 'keep',
    why: 'Points are a balance you owe to customers. A wrong number costs money or trust.',
    save: ['Point balances and history as CSV'],
  },
  {
    id: 'tax', name: 'Tax, invoices or fraud', verdict: 'keep',
    why: 'Rules change, and mistakes have legal or financial cost.',
    save: ['Past documents and reports you must keep by law'],
  },
  {
    id: 'shipping', name: 'Shipping, returns or tracking', verdict: 'keep',
    why: 'It depends on live connections to carriers and warehouses.',
    save: ['Rules, rates and open returns'],
  },
  {
    id: 'checkout', name: 'Checkout customization', verdict: 'keep',
    why: 'Shopify has not said whether Shell can build inside checkout.',
    save: ['Screenshots and settings of each checkout rule or block'],
  },
  {
    id: 'support', name: 'Live chat or helpdesk', verdict: 'keep',
    why: 'Your team needs a reliable inbox, history and mobile alerts.',
    save: ['Conversation history and saved replies'],
  },
];

const list = (items: string[]) => items.map((x) => `- ${x}`).join('\n');
const numbered = (items: string[]) => items.map((x, i) => `${i + 1}. ${x}`).join('\n');

/** Replaced in the browser with the name the merchant typed. */
export const APP_TOKEN = 'my current app';

export function buildPrompt(p: PromptParts): string {
  return `I want to replace ${APP_TOKEN} with my own version in this store.
Keep everything in draft. Do not publish anything, and do not change or remove any app I have now.

GOAL
${p.goal}

DATA
${list(p.data)}

WHERE IT SHOWS
${p.show}

RULES
${list(p.rules)}

BEFORE YOU BUILD
- Ask me about anything in [brackets] that I have not filled in.
- Tell me which parts you cannot do in this store. Do not fake them or leave them out quietly.

WHEN YOU FINISH
Test each of these and show me the result:
${numbered(p.tests)}`;
}

export interface Template {id: string; name: string; when: string; text: string}

export const templates: Template[] = [
  {
    id: 't-audit', name: 'Review my apps', when: 'Start here if you are not sure what to replace.',
    text: `Help me decide which Shopify apps I could replace with my own version.
Do not build, change or remove anything.

If you can see the apps installed on this store, list them. If you cannot, say so and use my list:
[app name, monthly cost, what I use it for]

For each app, give me one row:
- What I would lose without it
- What data it holds, and whether I can export it
- Whether shoppers see it, or only my team
- Whether it touches prices, checkout, payments or email
- Your verdict: try first, test carefully, or keep

Then pick the one app that is safest to replace first, and explain why.`,
  },
  {
    id: 't-blank', name: 'Replace any app', when: 'A blank version of the prompts in the guides.',
    text: `I want to replace [app name] with my own version in this store.
Keep everything in draft. Do not publish anything, and do not change or remove any app I have now.

GOAL
[One sentence: who does what, and why.]

I USE THESE FEATURES
- [feature]
- [feature]
I do not need anything else from the old app.

DATA
- [what it stores, and the file or list to import]

WHERE IT SHOWS
[page, or “admin only”]

RULES
- I can edit [what] myself, without code.
- [anything that must never happen]

BEFORE YOU BUILD
- Ask me about anything that is missing.
- Tell me which parts you cannot do in this store. Do not fake them or leave them out quietly.

WHEN YOU FINISH
Test each of these and show me the result:
1. [normal case]
2. [empty or wrong input]
3. [phone, 360 px wide]
4. [signed out]`,
  },
  {
    id: 't-import', name: 'Check my data before import', when: 'After you export a CSV from the old app.',
    text: `I exported this file from [app name]: [attach or paste the file]
Do not import it yet.

1. Tell me how many rows it has, and what each column means.
2. Show how each column maps to the new app. List columns with no place to go.
3. Find problems: empty required values, duplicates, broken dates, products or customers that are not in my store.
4. Show me 5 rows as they will look after the import.

Wait for my OK. Then import, and report rows imported, rows skipped, and why.
If I run the import twice, it must not create duplicates.`,
  },
  {
    id: 't-compare', name: 'Compare old and new', when: 'Before you make the draft live.',
    text: `Compare the draft you built with [app name], which is still running.
Do not publish anything.

The old one is here: [page URL]
What it does today: [list]

Make a table: feature, old, new, same or different.
Check it on desktop and on a phone 360 px wide, signed in and signed out.
Count the records in both and show me the numbers.

List every difference, even small ones. End with one line: ready to go live, or not, and why.`,
  },
  {
    id: 't-fix', name: 'Fix one problem', when: 'When something in the draft is wrong.',
    text: `Something is wrong in [the app or page you built].

What I did: [steps]
What I expected: [result]
What happened: [result, screenshot or error]

Find the cause first and tell me what it is.
Then fix only that, in draft. Do not redesign or change anything else.
Repeat my steps and show me that it works now.`,
  },
  {
    id: 't-cleanup', name: 'Find what the old app left behind', when: 'After you uninstall the old app.',
    text: `I uninstalled [app name]. Check what it left in my store.
Only look. Do not delete or edit anything.

Look for:
- Code in my published theme that mentions the app: file, line, and what it does
- App blocks or embeds that no longer work
- Pages, menu links, discounts, customer tags and metafields it created

For each one, say whether it is safe to remove, and what could break.
Do the check on a copy of my theme if you need to try something.`,
  },
];

export const steps: {h: string; p: string}[] = [
  {h: 'Back up', p: 'Duplicate your theme: Online Store → ••• next to the theme → Duplicate. Take screenshots of the old app’s settings.'},
  {h: 'Export', p: 'Save the data listed in the guide. Some apps hold data you can’t get back after you uninstall.'},
  {h: 'Build a draft', p: 'Open Shell, paste the prompt and fill in the [brackets]. By default, changes stay in a draft until you apply them.'},
  {h: 'Compare', p: 'Keep the old app running. Go through every check at the end of the prompt, on your phone too.'},
  {h: 'Switch', p: 'Apply the draft, then turn off the old one: Online Store → Edit theme → App embeds. Watch it for a week.'},
  {h: 'Uninstall', p: 'Settings → Apps → ••• → Uninstall. Look for leftover theme code. If the app bills you outside Shopify, cancel that too.'},
];

export const plans = {
  price: '$29',
  free: [
    'Check as many apps as you like',
    `Guides for ${guides.length} types of app`,
    'Every prompt and template on this page',
    'Your list saved in your browser, and a plan you can copy',
  ],
  kit: [
    'A scan of your theme for app blocks, embeds and leftover code',
    'The prompt filled in with your own pages, products and settings',
    'The old app’s export turned into a file that is ready to import',
    'A side-by-side check of old and new before you cancel',
    '30 days of checks that the new one still works',
  ],
};

export const sources = [
  {label: 'Introducing Shell', href: 'https://www.shopify.com/news/introducing-shell'},
  {label: 'Shell FAQ', href: 'https://shell.app/'},
  {label: 'Manage apps', href: 'https://help.shopify.com/en/manual/apps/managing-apps'},
  {label: 'Uninstall apps', href: 'https://help.shopify.com/en/manual/apps/uninstalling-apps'},
  {label: 'App embeds', href: 'https://help.shopify.com/en/manual/online-store/themes/customizing-themes/apps'},
  {label: 'Duplicate a theme', href: 'https://help.shopify.com/en/manual/online-store/themes/managing-themes/duplicating-themes'},
  {label: 'Early Shell tests', href: 'https://wholesalehelper.io/blog/shopify-shell/'},
];
