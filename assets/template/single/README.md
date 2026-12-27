# __TITLE__

TanStack Start on Cloudflare Workers, with D1, Drizzle and Better Auth. All the texts are in `src/words`.

## Start

```bash
pnpm install
cp .env.example .env.local     # then add a secret: openssl rand -base64 32
pnpm db:migrate:local
pnpm dev                       # http://localhost:3000
```

To log in, type any email. In development, the code shows in the terminal of `pnpm dev`.

## Checks

`pnpm check` runs lint, format, types and tests.
