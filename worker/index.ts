import { handleQuote, type QuoteEnv } from '../src/lib/quote-handler';

interface Env extends QuoteEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** Cloudflare Workers entry: the quote form's server part, and the built site for everything else. */
export default {
  fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    return pathname === '/api/quote' || pathname === '/api/quote/' ? handleQuote(request, env) : env.ASSETS.fetch(request);
  },
};
