import { createMcpHandler } from 'mcp-handler';

import packageJson from '@/package.json';

import { MCP_PAGE_PATH, SERVER_NAME } from '@/app/mcp/_shared/mcp-config';

import { boundedRequestOf, payloadTooLargeResponse } from './body-limit';
import { rateLimitedResponseOf } from './rate-limit';
import { registerPrompts } from './register-prompts';
import { registerTools } from './register-tools';
import { loadSearchIndex } from './search';

const SERVER_INSTRUCTIONS = [
  'ndekoui is an open-source React library (Base UI, motion, Tailwind CSS 4) installed with the shadcn CLI: primitives, components, blocks, templates and motion components that share one theme.',
  'Call get_design_guidelines once before writing UI. Find pieces with search_items, or browse with list_categories and list_items. Read one with get_item, then install with the command from get_install_command.',
  'The server is read-only: it returns data and commands, and never changes a project.',
].join('\n');

/** Browser-based clients call from another origin; the server is public and keeps no credentials, so any origin may read it. */
const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
  'Access-Control-Max-Age': '86400',
};

/** `public/_headers` covers the files of the site, not what this server answers. */
const SECURITY_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
};

const ANSWER_HEADERS = { ...CORS_HEADERS, ...SECURITY_HEADERS };

const BROWSER_REDIRECT_STATUS = 307;

const METHOD_NOT_ALLOWED_STATUS = 405;

/*
 * A call may use 10 ms of processor time on Cloudflare's free plan, and preparing the search takes
 * longer. Done here, it runs once when the Worker starts, which has its own allowance.
 */
await loadSearchIndex();

const mcpHandler = createMcpHandler(
  (server) => {
    registerTools(server);
    registerPrompts(server);
  },
  {
    serverInfo: { name: SERVER_NAME, version: packageJson.version },
    instructions: SERVER_INSTRUCTIONS,
    // The server only answers calls and never pushes events, so no subscription stream is held open.
    maxSubscriptions: 0,
  }
);

function withAnswerHeaders(response: Response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(ANSWER_HEADERS)) {
    headers.set(name, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** MCP clients never ask for HTML, so a person who opens the server address lands on the setup page. */
function isBrowserVisit(request: Request) {
  const accept = request.headers.get('accept') ?? '';
  return accept.includes('text/html');
}

async function answerCall(request: Request) {
  const limited = rateLimitedResponseOf(request);
  if (limited) {
    return withAnswerHeaders(limited);
  }
  const bounded = await boundedRequestOf(request);
  if (!bounded) {
    return withAnswerHeaders(payloadTooLargeResponse());
  }
  const response = await mcpHandler(bounded);
  return withAnswerHeaders(response);
}

function answerVisit(request: Request) {
  if (isBrowserVisit(request)) {
    const pageUrl = new URL(MCP_PAGE_PATH, request.url);
    return new Response(null, {
      status: BROWSER_REDIRECT_STATUS,
      headers: { ...SECURITY_HEADERS, Location: pageUrl.href },
    });
  }
  return answerCall(request);
}

export function answerMcp(request: Request) {
  switch (request.method) {
    case 'GET':
    case 'HEAD':
      return answerVisit(request);
    case 'POST':
    case 'DELETE':
      return answerCall(request);
    case 'OPTIONS':
      return new Response(null, { status: 204, headers: ANSWER_HEADERS });
    default:
      return new Response(null, {
        status: METHOD_NOT_ALLOWED_STATUS,
        headers: SECURITY_HEADERS,
      });
  }
}
