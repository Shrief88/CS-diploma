// Cloudflare Pages Function for the AI study assistant (deployed with the static site by
// `wrangler pages deploy dist`). The logic lives in src/lib/chat-server.ts, which is unit tested.
import { handleChatConfig, handleChatRequest, type ChatEnv } from '../../src/lib/chat-server';

interface PagesContext {
  request: Request;
  env: ChatEnv;
  waitUntil(promise: Promise<unknown>): void;
}

/** Public settings for the chat drawer: whether it's on, and the Turnstile site key if there is one. */
export const onRequestGet = ({ env }: PagesContext): Response => handleChatConfig(env);

/** A question: answered as a stream of server-sent events, or a JSON error. */
export const onRequestPost = (ctx: PagesContext): Promise<Response> =>
  handleChatRequest(ctx.request, ctx.env, { waitUntil: (p) => ctx.waitUntil(p) });
