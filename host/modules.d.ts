/** What the Worker is given by Cloudflare: the files of the site. */
declare module 'cloudflare:workers' {
  export const env: {
    ASSETS: { fetch(request: Request | URL | string): Promise<Response> };
  };
}

/** Wrangler hands this file over as text. */
declare module '@/docs/DESIGN-SYSTEM.md' {
  const markdown: string;
  export default markdown;
}
