import { DurableObject } from 'cloudflare:workers';

const COLOR_KEYS = [
  'themePrimaryDark', 'themePrimary', 'themePrimaryLight', 'themeAccent',
  'themeBodyBg', 'themeHeaderText', 'themeSubtitleText', 'themeBodyText',
];
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

function parseTheme(input) {
  if (!input || typeof input !== 'object') return null;
  if (!/^[a-z-]{1,30}$/.test(input.themePreset)) return null;
  const theme = { themePreset: input.themePreset };
  for (const key of COLOR_KEYS) {
    if (!/^#[0-9a-f]{6}$/.test(input[key])) return null;
    theme[key] = input[key];
  }
  return theme;
}

async function samePin(a, b) {
  const [x, y] = await Promise.all([a, b].map((s) =>
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
  return crypto.subtle.timingSafeEqual(x, y);
}

export class SharedTheme extends DurableObject {
  async read() {
    return (await this.ctx.storage.get('current')) ?? { version: 0, theme: null };
  }

  async publish(theme, pin, ip) {
    const now = Date.now();
    const key = `failures:${ip}`;
    let failures = await this.ctx.storage.get(key);
    if (failures && now - failures.at > LOCK_MS) failures = undefined;
    if (failures?.count >= MAX_FAILURES) return { error: 'locked' };

    // Count the attempt before the async comparison so parallel guesses are limited too
    await this.ctx.storage.put(key, { count: (failures?.count ?? 0) + 1, at: now });
    if (!(await samePin(pin, this.env.THEME_ADMIN_PIN))) return { error: 'wrong_pin' };
    await this.ctx.storage.delete(key);

    const { version } = await this.read();
    const current = { version: version + 1, theme };
    await this.ctx.storage.put('current', current);
    return current;
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/theme') {
      return new Response('Not found', { status: 404 });
    }
    const store = env.SHARED_THEME.get(env.SHARED_THEME.idFromName('global'));

    if (request.method === 'GET') return json(await store.read());
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);
    if (!env.THEME_ADMIN_PIN) return json({ error: 'not_configured' }, 503);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'bad_request' }, 400);
    }
    const theme = parseTheme(body?.theme);
    if (!theme || typeof body.pin !== 'string') return json({ error: 'bad_request' }, 400);

    const result = await store.publish(theme, body.pin, request.headers.get('cf-connecting-ip') ?? 'unknown');
    const status = { wrong_pin: 403, locked: 429 }[result.error] ?? 200;
    return json(result, status);
  },
};
