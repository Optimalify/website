// Only Shopify admin may frame the app; anyone who opens it elsewhere goes to the website.
const SHOP = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i;

export async function onRequest({request, next}) {
  const url = new URL(request.url);
  if (url.pathname === '/' && !url.searchParams.has('host')) return Response.redirect('https://optimalify.org/', 302);
  const res = await next();
  if (!(res.headers.get('content-type') ?? '').includes('text/html')) return res;
  const shop = url.searchParams.get('shop') ?? '';
  const out = new Response(res.body, res);
  out.headers.set('content-security-policy', `frame-ancestors ${SHOP.test(shop) ? `https://${shop} ` : ''}https://admin.shopify.com;`);
  out.headers.set('cache-control', 'no-store');
  return out;
}
