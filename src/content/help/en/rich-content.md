---
title: "Content section"
description: "An image, heading, text and button to promote or inform."
order: 13
---

Add a promo card, a story, or a campaign to the account pages: an image, a heading, a short
text, and an optional button.

[Watch the demo: Schedule a promo and target it by customer tag](https://youtu.be/ElajAw5uIbE)

## Where it appears
**Order status**, **Orders**, **Profile**, and the **footer**. Add the **Optimalify Content section** block where you want it in the editor.

## Set it up
1. **Apps → Optimalify → Blocks → Content section**.
2. Fill in the fields (below), set **Status = Active**, and **Save**.
3. Add the **Optimalify Content section** block in the customer account editor — see
   [Add blocks to your pages](add-blocks-in-editor.md).

## Start from a template
Under your campaign list, **Start from a template** opens a new campaign with the text filled in. It stays a draft until you set **Status = Active** and save.

| Template | Who sees it |
|---|---|
| **Sale or promo** | Everyone. Add your button link. |
| **Notice for dealers or wholesale** | Customers with the tag `wholesale`. Change it to the tag your store uses. |
| **Shipping update** | Everyone. |
| **Thank returning customers** | Customers who have ordered more than once. |

## Fields

| Field | Notes |
|---|---|
| **Image** | Upload one from your computer — it's stored in your store's **Shopify Files** — or choose an existing file. |
| **Heading** | Max 80 characters. |
| **Text** | Max 500 characters. |
| **Button** | Optional. A **label** (max 30) and a **full `https://` link**. |
| **Discount code** | Optional, max 50 characters. Customers see it with a **Copy code** button. Create the code in Shopify **Discounts** first; the app only displays it. |
| **Track sales from this button** | Adds UTM tags to the button link (see below). |
| **Layout** | **Image left**, **Image right**, **Image on top**, or **Text only**. |

On narrow screens, **Image left** and **Image right** stack to **Image on top**.

## See what a campaign sells
With **Track sales from this button** on, the button link gets `utm_source=customer_account`, `utm_medium=optimalify` and
`utm_campaign` set to your campaign name. Look for them in your Shopify marketing reports. A link that already has UTM
tags is left as it is. Views and clicks for each campaign are in the campaign list and under **Analytics**.

## Tips
- Pair it with an [announcement banner](banner.md) for launches: the banner announces, the card tells the story.
- Use **Text only** for a simple announcement with a button.
- Make the button label an action, like "Shop the sale".

## Who sees it, and plans
- **Display conditions** let you show the block only to certain customers (by tag, country, and
  more) — see [Banner placements & targeting](banner-targeting.md).
- The **Free** plan runs **one active block** at a time; **Pro** unlocks all of them.

Not showing? See [FAQ & troubleshooting](faq-troubleshooting.md).
