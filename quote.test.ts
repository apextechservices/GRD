import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyQuote, validateQuote, validateStep, type Quote } from '../src/lib/quote';
import { handleQuote, type QuoteEnv, type QuoteStore } from '../src/lib/quote-handler';

const future = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
const good: Quote = {
  ...emptyQuote, moveType: 'home', from: 'Etobicoke', to: 'Mississauga', date: future,
  property: 'condo', size: 'two', extras: ['packing'], discuss: ['assembly'],
  name: 'Test Person', phone: '437 555 0123', email: 'test@example.com', contactMethod: 'email', consent: true,
};
const env: QuoteEnv = { RESEND_API_KEY: 'test-key', QUOTE_TO_EMAIL: 'to@example.com', QUOTE_FROM_EMAIL: 'from@example.com' };
const id = '123e4567-e89b-42d3-a456-426614174000';
const post = (over: object = {}, init: RequestInit = {}) =>
  new Request('https://site.test/api/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://site.test' },
    body: JSON.stringify({ requestId: id, elapsed: 60_000, website: '', quote: good, ...over }),
    ...init,
  });
const read = async (r: Response) => ({ status: r.status, body: (await r.json()) as Record<string, any> });
const kv = (): QuoteStore => {
  const m = new Map<string, string>();
  return { get: async (k) => m.get(k) ?? null, put: async (k, v) => void m.set(k, v) };
};

let send: ReturnType<typeof vi.fn>;
beforeEach(() => {
  send = vi.fn(async () => new Response('{"id":"1"}', { status: 200 }));
  vi.stubGlobal('fetch', send);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('validation', () => {
  it('accepts a complete quote', () => expect(validateQuote(good).errors).toEqual({}));
  it('reports every missing field in step one', () =>
    expect(Object.keys(validateStep(0, emptyQuote).errors).sort()).toEqual(['date', 'from', 'moveType', 'to']));
  it('lets a flexible move skip the date', () => expect(validateStep(0, { ...good, date: '', flexible: true }).errors).toEqual({}));
  it('rejects past dates', () => expect(validateStep(0, { ...good, date: '2020-01-01' }).errors.date).toMatch(/passed/));
  it('rejects a short phone number', () => expect(validateStep(3, { ...good, phone: '555' }).errors.phone).toBeTruthy());
  it('needs an email only when email is the reply method', () => {
    expect(validateStep(3, { ...good, email: '' }).errors.email).toBeTruthy();
    expect(validateStep(3, { ...good, email: '', contactMethod: 'phone' }).errors).toEqual({});
  });
  it('requires consent', () => expect(validateStep(3, { ...good, consent: false }).errors.consent).toBeTruthy());
  it('rejects options that are not on the list', () => expect(validateStep(2, { ...good, extras: ['free-truck'] }).errors.extras).toBeTruthy());
});

describe('server', () => {
  it('sends the email and returns a reference', async () => {
    const { status, body } = await read(await handleQuote(post(), env));
    expect(status).toBe(200);
    expect(body).toEqual({ ok: true, reference: 'GRD-123E45' });
    const mail = JSON.parse(send.mock.calls[0][1].body);
    expect(mail.to).toEqual(['to@example.com']);
    expect(mail.reply_to).toBe('test@example.com');
    expect(mail.text).toContain('From: Etobicoke');
  });
  it('never reports success without a provider', async () => {
    const { status, body } = await read(await handleQuote(post(), {}));
    expect([status, body.ok, body.code]).toEqual([503, false, 'not_configured']);
    expect(send).not.toHaveBeenCalled();
  });
  it('never reports success when the provider refuses', async () => {
    send.mockResolvedValueOnce(new Response('no', { status: 500 }));
    expect((await read(await handleQuote(post(), env))).body).toMatchObject({ ok: false, code: 'delivery_failed' });
  });
  it('never reports success when the provider is unreachable', async () => {
    send.mockRejectedValueOnce(new Error('offline'));
    expect((await read(await handleQuote(post(), env))).body.ok).toBe(false);
  });
  it('validates again on the server', async () => {
    const { status, body } = await read(await handleQuote(post({ quote: { ...good, phone: 'x' } }), env));
    expect([status, body.code, !!body.errors.phone]).toEqual([422, 'invalid', true]);
  });
  it('escapes HTML and strips line breaks from the subject', async () => {
    await handleQuote(post({ quote: { ...good, name: 'A\r\nBcc: x@evil.test', notes: '<img src=x onerror=alert(1)>' } }), env);
    const mail = JSON.parse(send.mock.calls[0][1].body);
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.html).not.toContain('<img');
    expect(mail.html).toContain('&lt;img');
  });
  it('blocks the honeypot, instant submissions and other origins', async () => {
    expect((await read(await handleQuote(post({ website: 'spam' }), env))).body.code).toBe('spam');
    expect((await read(await handleQuote(post({ elapsed: 200 }), env))).body.code).toBe('spam');
    const other = post({}, { headers: { 'Content-Type': 'application/json', Origin: 'https://evil.test' } });
    expect((await read(await handleQuote(other, env))).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });
  it('rejects wrong methods, bad JSON and oversized bodies', async () => {
    expect((await handleQuote(new Request('https://site.test/api/quote'), env)).status).toBe(405);
    expect((await handleQuote(post({}, { body: '{' }), env)).status).toBe(400);
    expect((await handleQuote(post({}, { body: 'x'.repeat(20_001) }), env)).status).toBe(413);
  });
  it('sends a repeated request once, and limits floods, when KV is bound', async () => {
    const withKv = { ...env, QUOTE_KV: kv() };
    await handleQuote(post(), withKv);
    expect((await read(await handleQuote(post(), withKv))).body.ok).toBe(true);
    expect(send).toHaveBeenCalledTimes(1);
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await handleQuote(post({ requestId: id.replace(/.$/, String(i + 1)) }), withKv)).status);
    expect(codes).toContain(429);
  });
  it('requires a Turnstile token when a secret is set', async () => {
    expect((await read(await handleQuote(post(), { ...env, TURNSTILE_SECRET_KEY: 's' }))).body.code).toBe('spam');
  });
});
