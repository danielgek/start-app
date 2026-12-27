---
name: start-app
description: Starts a new app from an empty folder and takes it to production - private GitHub repo, TanStack Start with shadcn/ui on Cloudflare (D1, Drizzle, Better Auth), an Expo app in a pnpm monorepo when it is mobile, Matt Pocock skills with GitHub issues, a grill session, design in Cavy, tickets, parallel builds, then domain, email, deploy, translations, multi-language screenshots and the App Store and Google Play. Use it whenever the user wants to start, bootstrap, scaffold or set up a new app, project, product or repo, says "new app", "empty folder", or "same setup as always", or wants to continue or launch an app that was started this way, even if they name only one step.
---

# Start an app

Takes an idea from an empty folder to production. It runs in phases, and it uses other skills for most of the work. Each phase has a "done when", so any session can see where the project is and continue.

## How to work

- **Read `personal.md` first**, if it is next to this file. It has the owner's own tools, names and examples, and it is never in git.
- **Find the phase first.** Look at the repo, the GitHub issues and `CLAUDE.md`. Start at the first phase that is not done. Most projects need several sessions.
- **Ask little.** Ask only what the repo cannot tell you, in one numbered round, each with your pick. The user often answers "yes to all".
- **Get a yes before anything that others can see or that costs money:** the first deploy, a domain, a store upload, a store review, an over-the-air update.
- **Never put a secret in chat or in git.** Use a private input tool (`request_secret` in T3 Code), or ask the user to type it in their own terminal.
- **Finish a phase with a commit** and one short report: what is done, and what comes next.

### Matt Pocock skills

Some can be called with the Skill tool: `mattpocock-skills:grilling`, `domain-modeling`, `tdd`, `code-review`, `prototype`, `research`. Others only start when a person types them: `setup-matt-pocock-skills`, `grill-with-docs`, `to-spec`, `to-tickets`, `implement`. For those, read the file and follow it. By starting this skill, the user asked for them.

Not installed? `claude plugin install mattpocock-skills@claude-plugins-official`, or see https://github.com/mattpocock/skills.

```bash
ls ~/.claude/plugins/cache/claude-plugins-official/mattpocock-skills/*/skills/*/<name>/SKILL.md | sort -V | tail -1
# not there? ~/.agents/skills/<name>/SKILL.md
```

## Phase 1: Name and kind

Settle these first. An app ID can never change after the first store upload, and a late new name means moving data.

1. What is it, in one sentence?
2. Web only, or mobile too?
3. Name. Search for it in the App Store, Google Play and as a domain. Report what you found. A search cannot prove that a store name is free: only creating the app in App Store Connect reserves it.
4. Domain: check names and prices with part 1 of `references/domains-and-email.md`. For mobile, also the app ID, like `com.<owner>.<name>`.

**Done when** the user picked the name, kind, domain and app ID.

## Phase 2: GitHub repo

Check that the folder is empty and that `gh auth status` works. Then:

```bash
git init -b main
gh repo create <name> --private --source=. --remote=origin
```

**Done when** `git remote -v` shows the private repo.

## Phase 3: First code

| Kind | Shape |
| --- | --- |
| Web only | One TanStack Start app with shadcn/ui in the root. No monorepo. |
| Mobile | pnpm monorepo: `apps/web` (server and web app, TanStack Start with shadcn/ui), `apps/mobile` (Expo), `packages/words` (all texts) |

`scripts/scaffold.mjs` does this with the official create tools and the templates in `assets/template`:

```bash
node <this skill>/scripts/scaffold.mjs --kind mobile --name <name> --title "<Title>" --domain <domain> --app-id <app id>
node <this skill>/scripts/scaffold.mjs --kind web --name <name> --title "<Title>" --domain <domain>
```

It gives: Cloudflare Workers, D1, Drizzle, Better Auth with a code by email (no passwords), shadcn/ui with button, card, input and label, texts ready for 10 languages, oxlint, oxfmt, Vitest, and CI for pull requests. It touches nothing online. If a create tool changed and the script stops, read the error, fix the script, and tell the user.

CI uses GitHub's machines by default. `--runner self-hosted` uses the user's own Apple silicon Mac, but then a runner must be registered for this repo, or each job waits forever.

Build all web screens with shadcn/ui. Add a component when a screen needs it, in the web app folder: `pnpm dlx shadcn@latest add <component>`. It is for web only: the Expo app does not use it.

Start the app and log in once yourself: in development, the code shows in the terminal. Then commit and push to `main`.

**Done when** `pnpm check` and `pnpm build` pass, a login works, and the code is on GitHub.

## Phase 4: Matt Pocock setup

Follow `setup-matt-pocock-skills` with the usual answers: GitHub Issues, the default labels, single context, `CLAUDE.md`. Commit and push.

**Done when** `docs/agents/` exists, `CLAUDE.md` has "Agent skills", and `gh label list` shows the labels.

## Phase 5: Grill session

Follow `grill-with-docs` (it is `grilling` plus `domain-modeling`). It writes `GLOSSARY.md` and `docs/adr/`.

Grill the product first. Then cover what production needs, because these are costly to add late:

- Who can see what? Can users post things? Then the stores want report, block, moderation and rules.
- Which data about people do we keep, and for how long? Account deletion is required when there are accounts.
- Free or paid? Subscriptions change the store setup.
- What needs AI, and what is the limit per user?
- Which Cloudflare products? Read `references/cloudflare.md`.
- Which languages at launch? Usual: en, zh-Hans, hi, es, fr, pt-BR, pt-PT, ja, de, it.
- Mobile: iPhone only or iPad too? Offline? Notifications?
- What is in the first version, and what is not?

**Done when** the user says that you both understand the same thing, and the docs are pushed.

## Phase 6: Design in Cavy

Cavy is a design canvas with an MCP server. Read `references/cavy.md`; it also says what to do without Cavy. Make the theme, then components, screens and flows. For a big choice, show a few options and let the user pick.

**Done when** the user approved the main screens.

## Phase 7: Tickets

Follow `to-spec`, then `to-tickets`: thin slices that each work from end to end, with what blocks what. Add production tickets as well, so nobody forgets them: deploy and domain, email, translations, privacy, terms and support pages, account deletion, error logs. For mobile, also icon, screenshots, store texts and store forms.

**Done when** the user approved the list and the issues are on GitHub.

## Phase 8: Build

Work on all issues that nothing blocks, in parallel: one agent, one worktree and one pull request for each. Agents follow `implement` and `tdd`. Review each pull request with `code-review`. Merge when the checks pass, then start the issues that this unblocked. Remove worktrees and close simulators when each one is done.

Run the first deploy (phase 9) early, after the first slice works. For mobile, send a first build to TestFlight early too. Problems with accounts and signing take days, not minutes.

**Done when** all issues for the first version are closed.

## Phase 9: Cloudflare production

1. Read `references/domains-and-email.md`: buy and connect the domain, send login codes, receive support email.
2. Read `references/cloudflare.md`: database, secrets, AI Gateway, order of the deploy.

**Done when** a real person can log in on the real domain with a code from a real email, and an email to `support@<domain>` arrives.

## Phase 10: Languages

English first. When the English texts are final, translate all of them: app, emails, site and store. Add one file for each language next to `en.ts` and list it in `index.ts`; the tests find missing texts. Put the same texts in Cavy (`import_text_keys`, `set_text_key_texts`), because the store pictures use them. Look at the longest language (often German) and at Hindi and Japanese on a small screen.

**Done when** the tests pass for each language and no text is cut off.

## Phase 11: Stores (mobile only)

1. Read `references/stores.md` for accounts, builds, forms and review.
2. Read `references/screenshots.md` for the pictures and texts in all languages.

Start the Google closed test early: a new personal account needs 12 testers for 14 days in a row.

**Done when** the user approved the listing, and both stores have the app in review.

## Phase 12: Launch

Release after the review, install the app from each store, log in, and use the main feature. Read the error logs on the first days. For a refused app, use `app-rejection-recovery`. For the launch plan, use `app-launch`.

**Done when** the app is live and checked from a real store install or the real domain.

## Only the user can do these

Tell them early, all in one list: Apple Developer login and agreements, Google Play identity check, bank and tax forms, buying the domain, finding testers, and the final "submit".
