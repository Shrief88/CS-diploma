// Protected usage stats endpoint for the AI study assistant (deployed with the static site by
// `wrangler pages deploy dist`). Logic lives in src/lib/chat-stats.ts, which is unit tested.
import { handleChatStats, type ChatStatsEnv } from '../../src/lib/chat-stats';

interface PagesContext {
  request: Request;
  env: ChatStatsEnv;
}

/** Aggregated anonymous usage stats from D1, gated by `Authorization: Bearer <CHAT_STATS_TOKEN>`. */
export const onRequestGet = ({ request, env }: PagesContext): Promise<Response> => handleChatStats(request, env);
