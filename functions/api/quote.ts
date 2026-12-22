import { handleQuote, type QuoteEnv } from '../../src/lib/quote-handler';

/** Cloudflare Pages Function served at /api/quote. */
export const onRequest = ({ request, env }: { request: Request; env: QuoteEnv }) => handleQuote(request, env);
