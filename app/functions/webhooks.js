// Mandatory privacy webhooks. The app stores nothing about shops or customers, so there is nothing
// to return or delete: verify the signature and acknowledge.
export async function onRequestPost({request, env}) {
  const body = await request.arrayBuffer();
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SHOPIFY_API_SECRET), {name: 'HMAC', hash: 'SHA-256'}, false, ['verify']);
  let given;
  try {
    given = Uint8Array.from(atob(request.headers.get('x-shopify-hmac-sha256') ?? ''), (c) => c.charCodeAt(0));
  } catch {
    return new Response('Unauthorized', {status: 401});
  }
  const ok = await crypto.subtle.verify('HMAC', key, given, body);
  return ok ? new Response(null, {status: 200}) : new Response('Unauthorized', {status: 401});
}
