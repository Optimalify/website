import {APP_TOKEN, buildPrompt, guides, steps, templates, verdicts} from '../../../src/data/guides.ts';

/** Public id of the app, the same as `client_id` in shopify.app.toml. */
const CLIENT_ID = '2dc553e50b7dcf1241d85145b261cfa8';

const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** App Bridge adds the session token to every request from the embedded page. */
async function validSession(request, env) {
  try {
    const [head, payload, sig] = (request.headers.get('authorization') ?? '').replace(/^Bearer /, '').split('.');
    if (JSON.parse(new TextDecoder().decode(bytes(head))).alg !== 'HS256') return false;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SHOPIFY_API_SECRET), {name: 'HMAC', hash: 'SHA-256'}, false, ['verify']);
    if (!(await crypto.subtle.verify('HMAC', key, bytes(sig), new TextEncoder().encode(`${head}.${payload}`)))) return false;
    const claims = JSON.parse(new TextDecoder().decode(bytes(payload)));
    const now = Date.now() / 1000;
    return claims.aud === CLIENT_ID && claims.exp > now - 5 && claims.nbf < now + 5
      && new URL(claims.iss).hostname === new URL(claims.dest).hostname;
  } catch {
    return false;
  }
}

export async function onRequestGet({request, env}) {
  if (!(await validSession(request, env))) return new Response('Unauthorized', {status: 401});
  return Response.json({
    guides: guides.map((g) => ({...g, prompt: g.prompt ? buildPrompt(g.prompt) : null})),
    templates, steps, verdicts, token: APP_TOKEN,
  }, {headers: {'cache-control': 'no-store'}});
}
