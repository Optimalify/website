import type {Locale} from './index';

export interface DemoCopy {
  title: string; description: string; h1: string; lede: string; useCases: string; note: string;
  pages: {title: string; alt: string; blocks: string; text: string}[];
}

export const demo: Record<Locale, DemoCopy> = {
  ja: {
    title: 'デモ：顧客アカウント上の全ブロックを見る',
    description: 'OptimalifyのブロックがShopifyの顧客アカウントページ（注文履歴、注文状況、プロフィール、カスタムページ）でどのように表示されるかをご確認いただけます。',
    h1: '顧客アカウント上での表示を見る',
    lede: 'デモストアで実際に動作しているブロックです。表示されているテキストはサンプルで、実際の内容はアプリで自由に設定できます。',
    useCases: '14のユースケースを見る',
    note: 'デモストアでは、最初のページにパスワードが表示されます。',
    pages: [
      {title: '注文履歴', blocks: 'お知らせバナー、コンテンツセクション、請求書ダウンロード',
        alt: 'バナー、ボタン付きのウェルカムカード、各注文の「請求書をダウンロード」ボタンが表示された注文履歴ページ',
        text: '注文一覧の上に、お知らせとウェルカムカードを表示します。各注文には「請求書をダウンロード」ボタンが付きます。'},
      {title: '注文履歴（ページ下部）', blocks: 'よくある質問、SNSリンク、お問い合わせ先',
        alt: 'よくある質問、SNSリンク、お問い合わせ先のフッターが表示された注文履歴ページの下部',
        text: 'よくある質問、ストアのSNSプロフィール、お問い合わせ方法を、注文一覧のすぐ下に表示します。'},
      {title: '注文状況', blocks: '決済アイコン、ストアポリシー、信頼バッジ',
        alt: '決済アイコン、お知らせバナー、ストアポリシー、信頼バッジが表示された注文状況ページ',
        text: 'お支払い方法、開閉式のポリシー、信頼バッジを、配送情報の隣に表示します。'},
      {title: 'プロフィール', blocks: 'プロフィール項目',
        alt: '誕生日の入力欄と連絡の希望のチェックボックスが表示されたプロフィールページ',
        text: 'お客様が、誕生日と受け取りたいお知らせの種類を保存できます。'},
      {title: 'カスタムページ', blocks: 'カスタムページ',
        alt: '顧客アカウントのメニューに表示されたサイズガイドのページ',
        text: 'サイズガイドなどの独自ページを、アカウントのメニューに追加できます。'},
    ],
  },
  en: {
    title: 'Demo: see every block in a customer account',
    description: 'See how Optimalify blocks look on Shopify customer account pages: Orders, Order status, Profile and custom pages.',
    h1: 'See it in a customer account',
    lede: 'These are the real blocks on our demo store. The text is sample content, and you write your own in the app.',
    useCases: 'See 14 use cases',
    note: 'The demo store shows its password on the first page.',
    pages: [
      {title: 'Orders', blocks: 'Announcement banner, Content section, Invoice download',
        alt: 'Orders page with a banner, a welcome card with a button, and Download invoice buttons on each order',
        text: 'A notice and a welcome card sit above the order list. Each order gets a Download invoice button.'},
      {title: 'Orders, further down', blocks: 'FAQ, Social links, Support contact',
        alt: 'Bottom of the Orders page with a FAQ list, social links and a support footer',
        text: 'Common questions, your social profiles and your contact options, right under the orders.'},
      {title: 'Order status', blocks: 'Payment icons, Store policies, Trust badges',
        alt: 'Order status page with payment icons, a banner, store policies and a trust badge',
        text: 'Payment methods, expandable policies and a trust badge beside the delivery details.'},
      {title: 'Profile', blocks: 'Profile fields',
        alt: 'Profile page with a birthday field and contact preference checkboxes',
        text: 'Customers save their birthday and what they want to hear about.'},
      {title: 'Custom page', blocks: 'Custom pages',
        alt: 'A size guide page in the customer account menu',
        text: 'Add your own page, such as a size guide, to the account menu.'},
    ],
  },
};
