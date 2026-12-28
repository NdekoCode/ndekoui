import { env } from 'cloudflare:workers';

import { answerMcp } from '@/app/mcp/_server/answer';
import { MCP_PATH } from '@/app/mcp/_shared/mcp-config';

import { partialResponseOf } from './partial-response';

const worker = {
  async fetch(request: Request) {
    const url = new URL(request.url);
    if (url.pathname === MCP_PATH) {
      return answerMcp(request);
    }
    const file = await env.ASSETS.fetch(request);
    return partialResponseOf(request, file);
  },
};

export default worker;
