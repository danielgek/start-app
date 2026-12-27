# __TITLE__

## Rules

- Before a commit: `pnpm check`.
- All texts that a person sees come from `__WORDS_DIR__`, never from a component. English is the source.
- Web screens use shadcn/ui from `__WEB_DIR__src/components/ui`. Add one with `pnpm dlx shadcn@latest add <component>` in the web app folder, before you write your own.
- Change the database in `__WEB_DIR__src/db/schema.ts`, then `pnpm db:generate`. Never edit, rename or renumber a migration that ran in production.
- Deploy with `pnpm run deploy`. `pnpm deploy` is a different command of pnpm. Production migrations go before the deploy.
- Secrets live in `.env.local` (never in git) and in Cloudflare. `.env.example` has only the names.
