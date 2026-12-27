# __TITLE__

- `apps/web`: the server and the web app. TanStack Start on Cloudflare Workers, with D1, Drizzle and Better Auth.
- `apps/mobile`: the iPhone and Android app. Expo.
- `packages/words`: all the texts, in each language.

## Start

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local       # then add a secret: openssl rand -base64 32
cp apps/mobile/.env.example apps/mobile/.env.local
pnpm db:migrate:local
pnpm dev:web      # http://localhost:3000
pnpm dev:mobile
```

To log in, type any email. In development, the code shows in the terminal of `pnpm dev:web`.

## Checks

`pnpm check` runs lint, format, types and tests.
