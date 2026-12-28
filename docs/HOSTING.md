# Hosting

https://ui.ndekocode.dev is served by Cloudflare Workers, on the free plan.

## What runs where

- `pnpm build` writes the whole site as files in `out/`. Cloudflare serves them for free, without a limit on visits.
- `host/worker.ts` runs for four addresses only: `/mcp`, and `/audio/*`, `/videos/*` and `/media/videos/*`, because Safari plays a clip only when the host can send a part of it. These calls share 100,000 a day with the other Workers of the account.
- `public/_redirects` holds the old addresses that are already published, and `public/_headers` the headers of the files.
- `public/.assetsignore` leaves out the client navigation data of the previews, which nothing reads.

The route in `host/wrangler.jsonc` sends `ui.ndekocode.dev` to the Worker. It works only while the `ui` record of the zone exists and is proxied (orange cloud). Nothing reads the target of that record.

The free plan accepts 20,000 files per version and 25 MiB per file. Wrangler refuses to put a larger site online.

The star count of the home page is read when the site is built, so it changes with each release.

## Releases

`.github/workflows/site.yml` builds the site on every pull request, and puts it online on every push to `main`. It needs two secrets in the GitHub repository: `CLOUDFLARE_API_TOKEN`, with the "Edit Cloudflare Workers" template, and `CLOUDFLARE_ACCOUNT_ID`. The codes that prove the site to search engines are variables of the repository, named in `app/_site/seo.ts`.

## On your machine

`pnpm dev` runs the pages without the Worker, so `/mcp` does not answer there. To run the site as it is online:

```bash
pnpm build
pnpm start
```

`pnpm start` checks the files once an hour only: watching each of them closely takes more open files than macOS allows. Start it again after a build.

## Going back

Cloudflare keeps the earlier versions. This puts the previous one back online:

```bash
pnpm exec wrangler rollback --config host/wrangler.jsonc
```

The files in `out/` can also be served by any other static host. Only `/mcp`, the redirects and the headers depend on Cloudflare.

## Rules of the Cloudflare zone

These live in the Cloudflare dashboard, not in this repository:

- a limit on `/mcp` of 100 calls per 10 seconds for one address, on top of the one in `app/mcp/_server/rate-limit.ts`
- blocked networks and bulk training crawlers
- no browser check on this host, so the shadcn CLI and coding assistants are never asked to prove they are a browser
