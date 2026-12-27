# Cloudflare

These commands were right in December 2026. Check with `npx cf <command> --help` or the `cloudflare` and `wrangler` skills before you change production.

## Pick the product

Add a product only when a feature needs it. Each one is a line in `env` of `cloudflare.config.ts`.

| Need | Product | Binding |
| --- | --- | --- |
| App data | D1 with Drizzle | `bindings.d1` |
| Pictures and files | R2 | `bindings.r2` |
| Text, pictures or search with AI | Workers AI through AI Gateway | `bindings.ai` |
| Search by meaning | Vectorize | `bindings.vectorize` |
| Cache, flags: read often, can be a minute old | KV | `bindings.kv` |
| Live rooms, one owner of a state | Durable Objects | `durable-objects` skill |
| Work that can wait | Queues | `bindings.queue` |
| Long work with steps and retries | Workflows | `bindings.workflow` |
| Work at a set time | Cron | `triggers.scheduled` |
| Send email | Email Sending | `bindings.sendEmail` |
| Stop bots on public forms | Turnstile | `turnstile-spin` skill |
| Chat agents with memory | Agents SDK | `agents-sdk` skill |

Never use KV for logins, money or counters: it can give an old value.

## Addresses

- Web only: the app is on `<domain>`.
- Mobile: the server is on `app.<domain>`, the public site on `<domain>`, a back office on `admin.<domain>`. Only `apps/web` opens the database. The server address is inside each store build, so it must never change.

## First deploy

1. Ask for a yes. Log in with `npx cf auth login` (this is not the same login as Wrangler).
2. Set the domain in the config: `domains: ['app.<domain>']`. This turns off the workers.dev address, unless `workersDev: true`.
3. Turn on Email Sending for the domain (`cloudflare-email-service` skill). Without it, nobody can log in.
4. Put `BETTER_AUTH_URL` and a new `BETTER_AUTH_SECRET` in a temporary file outside the repo that only the user can read. Never use the secret of development.
5. Try it with `--dry-run`, then `npx cf deploy --secrets-file <file>`. It makes the D1 database and R2 buckets. Delete the file.
6. Find the database with `npx cf d1 list`, then `npx cf d1 migrations apply <id>`.
7. Log in on the real address.

## Each later deploy

Order: database migration, then server, then site and back office. The old server must work with the new database for a moment, so add columns first and remove them in a later deploy.

- Use `pnpm run deploy`. `pnpm deploy` is a different command.
- Never edit or renumber a migration that ran in production.
- One secret: `npx wrangler@latest secret put <NAME> --name <worker>`.

## AI

- Send all calls through an AI Gateway with login, logs and a rate limit. See `npx cf ai-gateway gateways create --help`; it has `--dry-run`.
- Workers AI does not run on the computer: `bindings.ai({ dev: { remote: true } })` calls Cloudflare and costs money in development too.
- Limit the calls for each user in D1. Check the shape of each AI answer before you save it.

## Privacy

Keep `invocationLogs: false`. Never log emails, codes or tokens.
