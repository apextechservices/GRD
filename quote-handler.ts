/**
 * Server side of the quote form. Runs as a Cloudflare Pages Function
 * (functions/api/quote.ts) and never ships to the browser.
 *
 * It answers { ok: true } only after the email provider has accepted the message.
 */
import { business } from '../config/business';
import { summarize, validateQuote, type Quote } from './quote';

export interface QuoteStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface QuoteEnv {
  RESEND_API_KEY?: string;
  QUOTE_TO_EMAIL?: string;
  QUOTE_FROM_EMAIL?: string;
  /** Optional spam check. Pair with PUBLIC_TURNSTILE_SITE_KEY at build time. */
  TURNSTILE_SECRET_KEY?: string;
  /** Optional KV binding: rate limiting and duplicate protection. */
  QUOTE_KV?: QuoteStore;
  /** Only for local testing against a mock provider. */
  RESEND_API_URL?: string;
}

export type QuoteErrorCode =
  | 'method' | 'origin' | 'too_large' | 'bad_request' | 'invalid'
  | 'spam' | 'rate_limited' | 'not_configured' | 'delivery_failed';

const MAX_BYTES = 20_000;
const MIN_FILL_MS = 3_000;
const LIMIT = 5;
const WINDOW_S = 600;

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
const fail = (status: number, code: QuoteErrorCode, extra = {}) => json(status, { ok: false, code, ...extra });

const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
/** Drop control characters; keep line breaks only where they're allowed. */
const clean = (v: string, multiline = false) =>
  // eslint-disable-next-line no-control-regex
  v.replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, ' ').trim();

const hash = async (v: string) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
};

export function buildEmail(q: Quote, reference: string) {
  const sections = summarize(q);
  const subject = clean(`Quote request ${reference}: ${q.name}, ${q.from} to ${q.to}`).slice(0, 180);
  const text = [
    `New moving quote request (${reference})`,
    ...sections.filter((s) => s.rows.length).map((s) => `\n${s.title.toUpperCase()}\n${s.rows.map(([k, v]) => `${k}: ${v}`).join('\n')}`),
    '\nThe customer agreed to be contacted about this quote.',
  ].join('\n');
  const html = `<div style="font-family:Arial,sans-serif;color:#1b1f29;max-width:600px">
<h1 style="font-size:20px">New moving quote request</h1><p>Reference ${escapeHtml(reference)}</p>
${sections.filter((s) => s.rows.length).map((s) => `<h2 style="font-size:15px;margin:24px 0 8px;border-bottom:2px solid #f0b63f;padding-bottom:4px">${escapeHtml(s.title)}</h2>
<table style="border-collapse:collapse;width:100%">${s.rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#555b69;vertical-align:top;width:130px">${escapeHtml(k)}</td><td style="padding:4px 0">${escapeHtml(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`).join('')}
<p style="margin-top:24px;color:#555b69;font-size:13px">The customer agreed to be contacted about this quote.</p></div>`;
  return { subject, text, html };
}

async function passesTurnstile(token: unknown, secret: string, ip: string) {
  if (typeof token !== 'string' || !token) return false;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, ...(ip ? { remoteip: ip } : {}) }),
  }).catch(() => null);
  return !!res && !!((await res.json().catch(() => null)) as { success?: boolean } | null)?.success;
}

export async function handleQuote(request: Request, env: QuoteEnv): Promise<Response> {
  if (request.method !== 'POST') return fail(405, 'method');

  // Browsers always send Origin on a cross-site POST, so a mismatch isn't our form.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return fail(403, 'origin');
  if (!request.headers.get('Content-Type')?.includes('application/json')) return fail(415, 'bad_request');

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return fail(413, 'too_large');
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, 'bad_request');
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400, 'bad_request');

  // Honeypot field, and forms finished faster than a person can type.
  const elapsed = Number(body.elapsed);
  if (body.website || !(elapsed >= MIN_FILL_MS)) return fail(422, 'spam');

  const requestId = String(body.requestId ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(requestId)) return fail(400, 'bad_request');

  const { values, errors } = validateQuote(body.quote);
  if (!values) return fail(422, 'invalid', { errors });

  const { RESEND_API_KEY, QUOTE_TO_EMAIL, QUOTE_FROM_EMAIL } = env;
  if (!RESEND_API_KEY || !QUOTE_TO_EMAIL || !QUOTE_FROM_EMAIL) {
    console.error('Quote form is not configured: set RESEND_API_KEY, QUOTE_TO_EMAIL and QUOTE_FROM_EMAIL.');
    return fail(503, 'not_configured');
  }

  const reference = `GRD-${requestId.replace(/-/g, '').slice(0, 6).toUpperCase()}`;
  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  const kv = env.QUOTE_KV;

  if (kv) {
    if (await kv.get(`sent:${requestId}`)) return json(200, { ok: true, reference });
    const key = `rate:${await hash(ip || 'unknown')}`;
    const used = Number(await kv.get(key)) || 0;
    if (used >= LIMIT) return fail(429, 'rate_limited');
    await kv.put(key, String(used + 1), { expirationTtl: WINDOW_S });
  }
  if (env.TURNSTILE_SECRET_KEY && !(await passesTurnstile(body.turnstile, env.TURNSTILE_SECRET_KEY, ip)))
    return fail(422, 'spam');

  const quote = Object.fromEntries(
    Object.entries(values).map(([k, v]) => [k, typeof v === 'string' ? clean(v, k === 'notes' || k === 'accessNote') : v]),
  ) as Quote;
  const email = buildEmail(quote, reference);

  const res = await fetch(env.RESEND_API_URL || 'https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      // The provider drops repeats of the same key, so a retry can't send twice.
      'Idempotency-Key': `quote/${requestId}`,
    },
    body: JSON.stringify({
      from: `${business.name} website <${QUOTE_FROM_EMAIL}>`,
      to: [QUOTE_TO_EMAIL],
      ...(quote.email ? { reply_to: quote.email } : {}),
      ...email,
    }),
  }).catch(() => null);

  if (!res?.ok) {
    // Status only. Customer details stay out of the logs.
    console.error(`Quote email was not accepted by the provider (status ${res?.status ?? 'network error'}).`);
    return fail(502, 'delivery_failed');
  }
  if (kv) await kv.put(`sent:${requestId}`, '1', { expirationTtl: 86_400 });
  return json(200, { ok: true, reference });
}
