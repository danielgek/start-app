# start-app

A skill for coding agents. It takes an app from an empty folder to production, web or mobile.

It works in phases, and each one has a clear "done when", so you can stop and continue in a new session:

1. Name and kind (web, or web and mobile)
2. Private GitHub repo
3. First code: TanStack Start, shadcn/ui, Cloudflare Workers, D1, Drizzle, Better Auth, and Expo for mobile
4. [Matt Pocock's skills](https://github.com/mattpocock/skills) with GitHub issues
5. Grill session
6. Design in Cavy, a design canvas for agents (you can also use a different tool)
7. Tickets
8. Build in parallel
9. Cloudflare production: domain, email, database, secrets
10. Languages
11. App Store and Google Play, with pictures in all languages
12. Launch

## Install

```bash
git clone https://github.com/danielgek/start-app ~/.claude/skills/start-app
```

Then open an empty folder and say: "start a new app".

## You need

- Node 22.12 or newer, pnpm, and the GitHub CLI (`gh`), logged in
- Matt Pocock's skills: `claude plugin install mattpocock-skills@claude-plugins-official`
- For production: a Cloudflare account. For mobile: Apple Developer, Google Play and Expo accounts.

The skill also names other skills, for example for store texts. They help, but you can work without them.

## Only the setup script

`scripts/scaffold.mjs` also works alone, in an empty folder. It touches nothing online except to download packages.

```bash
node ~/.claude/skills/start-app/scripts/scaffold.mjs --kind web --name my-app --title "My App"
node ~/.claude/skills/start-app/scripts/scaffold.mjs --kind mobile --name my-app --title "My App" --domain my-app.com --app-id com.me.myapp
```

It uses the newest version of each create tool, so a change in one of them can break it. Issues and pull requests are welcome.

## Your own defaults

Put your own tools, names and examples in a file `personal.md` next to `SKILL.md`. The skill reads it first. Git ignores it.

## License

MIT
