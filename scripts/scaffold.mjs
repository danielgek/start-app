#!/usr/bin/env node
/**
 * Makes the first code of a new app in the current folder, with the official create tools and the
 * templates in ../assets/template. It never touches GitHub, Cloudflare or a store.
 *
 *   node scaffold.mjs --kind mobile --name my-app --title "My App" --domain my-app.com --app-id com.me.myapp
 *   node scaffold.mjs --kind web --name my-app --title "My App"
 *
 * mobile: a pnpm monorepo with apps/web (server + web app), apps/mobile (Expo) and packages/words.
 * web:    one TanStack Start app in the root of the folder.
 */
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

const { values: args } = parseArgs({
  options: {
    kind: { type: 'string' },
    name: { type: 'string' },
    title: { type: 'string' },
    domain: { type: 'string', default: 'example.com' },
    'app-id': { type: 'string' },
    runner: { type: 'string', default: 'github' },
    'skip-checks': { type: 'boolean', default: false },
  },
})

const stop = (message) => {
  console.error(`\nSTOP: ${message}`)
  process.exit(1)
}

const isMobile = args.kind === 'mobile'
if (!isMobile && args.kind !== 'web') stop('--kind must be "mobile" or "web".')
if (!/^[a-z][a-z0-9-]*$/.test(args.name ?? '')) stop('--name must be like "my-app".')
if (!args.title) stop('--title is the name that people see, like "My App".')
if (/['"`<>\\{}]/.test(args.title)) stop('--title cannot have quotes, brackets or backslashes.')
if (!/^[a-z0-9.-]+\.[a-z]+$/.test(args.domain)) stop('--domain must be like "my-app.com".')
if (isMobile && !/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/.test(args['app-id'] ?? '')) {
  stop('--app-id must be like "com.me.myapp": small letters and numbers, no dashes.')
}
if (!['github', 'self-hosted'].includes(args.runner)) stop('--runner: "github" or "self-hosted".')

const root = process.cwd()
const template = path.join(import.meta.dirname, '../assets/template')
const at = (...parts) => path.join(root, ...parts)
for (const taken of ['package.json', 'apps', 'packages', 'src']) {
  if (fs.existsSync(at(taken))) stop(`${at(taken)} is there already. Use an empty folder.`)
}

const web = isMobile ? 'apps/web' : '.'
const mobile = 'apps/mobile'
const packageName = `@${args.name}/words`
const flags = new Set([args.kind, args.runner])
const tokens = {
  __NAME__: args.name,
  __TITLE__: args.title,
  __DOMAIN__: args.domain,
  __SCHEME__: args.name.replaceAll('-', ''),
  __WORDS_INDEX__: isMobile ? packageName : '#/words/index',
  __WORDS_DIR__: isMobile ? 'packages/words' : 'src/words',
  __WORDS__: isMobile ? packageName : '#/words',
  __WEB_DIR__: isMobile ? 'apps/web/' : '',
}

const env = { ...process.env, CI: '1', EXPO_NO_TELEMETRY: '1' }
function run(folder, command, ...commandArgs) {
  console.log(`\n> ${command} ${commandArgs.join(' ')}   (${path.relative(root, at(folder)) || '.'})`)
  execFileSync(command, commandArgs, { cwd: at(folder), env, stdio: ['ignore', 'inherit', 'inherit'] })
}

const readJson = (...file) => JSON.parse(fs.readFileSync(at(...file), 'utf8'))
const writeJson = (value, ...file) =>
  fs.writeFileSync(at(...file), `${JSON.stringify(value, null, 2)}\n`)
const remove = (folder, names) =>
  names.forEach((name) => fs.rmSync(at(folder, name), { recursive: true, force: true }))

/** Keeps the lines between "#if flag" and "#endif" only when we have that flag, and fills the names. */
function fill(text) {
  let isOn = true
  const lines = text.split('\n').filter((line) => {
    const start = line.match(/^\s*(?:\/\/|#) #if ([\w-]+)$/)
    if (start) isOn = flags.has(start[1])
    else if (/^\s*(?:\/\/|#) #endif$/.test(line)) isOn = true
    else return isOn
    return false
  })
  return Object.entries(tokens).reduce((all, [key, value]) => all.replaceAll(key, value), lines.join('\n'))
}

/** Copies a part of the template. A name like "dot-env" becomes ".env". */
function copy(part, folder) {
  const from = path.join(template, part)
  for (const file of fs.readdirSync(from, { recursive: true })) {
    if (fs.statSync(path.join(from, file)).isDirectory()) continue
    const to = at(folder, file.replace(/(^|\/)dot-/g, '$1.'))
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.writeFileSync(to, fill(fs.readFileSync(path.join(from, file), 'utf8')))
  }
}

// 1. The official create tools make the apps.
const nursery = isMobile ? 'apps' : '.new-app'
fs.mkdirSync(at(nursery))
run(nursery, 'pnpm', 'dlx', '@tanstack/cli@latest', 'create', 'web', '--framework', 'React',
  '--package-manager', 'pnpm', '--deployment', 'cloudflare', '--no-toolchain',
  '--add-ons', 'shadcn,better-auth,drizzle', '--add-on-config', '{"drizzle":{"database":"sqlite"}}',
  '--no-examples', '--no-git', '--no-intent', '--no-install', '-y')
if (isMobile) run(nursery, 'pnpm', 'create', 'expo-app@latest', 'mobile', '--yes', '--no-install')
else {
  for (const file of fs.readdirSync(at(nursery, 'web'))) {
    if (!fs.existsSync(at(file))) fs.renameSync(at(nursery, 'web', file), at(file))
  }
  remove('.', [nursery])
}

// 2. Take away what we do not use, and put our own files on top.
remove(web, ['pnpm-workspace.yaml', '.npmrc', 'README.md', '.gitignore', '.env.local', '.cursorrules',
  'public/drizzle.svg', 'src/integrations'])
copy('shared', '.')
copy(isMobile ? 'mono' : 'single', '.')
copy('web', web)
copy('words', isMobile ? 'packages/words/src' : 'src/words')
if (isMobile) {
  remove(mobile, ['.git', 'LICENSE', 'README.md'])
  copy('mobile', mobile)
}

const rootRoute = at(web, 'src/routes/__root.tsx')
const edits = [
  ["import appCss from '../styles.css?url'", "import { getLanguage } from '#/lib/language'\nimport appCss from '../styles.css?url'"],
  ['export const Route = createRootRoute({', 'export const Route = createRootRoute({\n  loader: () => getLanguage(),\n  staleTime: Infinity,'],
  [/title: '[^']*'/, `title: '${args.title}'`],
  ['  return (\n    <html lang="en">', "  // An error page has no loader data.\n  const language = Route.useLoaderData() ?? 'en'\n  return (\n    <html lang={language}>"],
]
fs.writeFileSync(rootRoute, edits.reduce((text, [from, to]) => {
  const next = text.replace(from, to)
  if (next === text) stop(`The create tool changed __root.tsx. Update "edits" in ${import.meta.filename}: ${from}`)
  return next
}, fs.readFileSync(rootRoute, 'utf8')))

const tsconfig = at(web, 'tsconfig.json')
fs.writeFileSync(tsconfig, fs.readFileSync(tsconfig, 'utf8').replace('"include": [', '"include": [".cloudflare/types", '))

// 3. The package.json files.
const localDatabase = '00000000-0000-4000-8000-000000000000'
const webPackage = readJson(web, 'package.json')
delete webPackage.pnpm
for (const name of ['better-sqlite3', '@types/better-sqlite3', 'dotenv', 'tsx']) {
  delete webPackage.dependencies[name]
  delete webPackage.devDependencies[name]
}
webPackage.name = isMobile ? 'web' : args.name
webPackage.scripts = {
  dev: 'vite dev --port 3000',
  build: 'vite build',
  preview: 'vite preview',
  typecheck: 'cf workers types && tsc --noEmit',
  test: 'vitest run',
  'db:generate': 'drizzle-kit generate',
  'db:migrate:local': `cf d1 migrations apply ${localDatabase} --local`,
  deploy: 'pnpm run build && cf deploy --prebuilt',
}
const base = {
  private: true,
  packageManager: `pnpm@${execFileSync('pnpm', ['--version'], { encoding: 'utf8', cwd: root }).trim()}`,
  engines: { node: '>=22.12.0' },
}
const checks = {
  lint: 'oxlint',
  format: 'oxfmt .',
  'format:check': 'oxfmt --check .',
  check: 'pnpm lint && pnpm format:check && pnpm typecheck && pnpm test',
}

if (isMobile) {
  const mobilePackage = readJson(mobile, 'package.json')
  // Two copies of React break the app, so the web app takes the version of Expo.
  for (const name of ['react', 'react-dom']) webPackage.dependencies[name] = mobilePackage.dependencies[name]
  webPackage.dependencies[packageName] = 'workspace:*'
  mobilePackage.dependencies[packageName] = 'workspace:*'
  delete mobilePackage.scripts.lint
  mobilePackage.scripts.typecheck = 'expo customize tsconfig.json && tsc --noEmit'
  mobilePackage.scripts.testflight =
    'APP_VARIANT=production npx eas-cli@latest build --platform ios --profile production --auto-submit'
  mobilePackage.scripts.play =
    'APP_VARIANT=production npx eas-cli@latest build --platform android --profile production --auto-submit'
  writeJson(mobilePackage, mobile, 'package.json')

  const { expo } = readJson(mobile, 'app.json')
  writeJson({
    expo: {
      ...expo,
      name: args.title,
      slug: args.name,
      scheme: tokens.__SCHEME__,
      ios: { ...expo.ios, bundleIdentifier: args['app-id'], config: { usesNonExemptEncryption: false } },
      android: { ...expo.android, package: args['app-id'] },
    },
  }, mobile, 'app.json')

  writeJson({
    name: packageName,
    private: true,
    type: 'module',
    exports: { '.': './src/index.ts', './*': './src/*.ts' },
    scripts: { typecheck: 'tsc --noEmit', test: 'vitest run' },
  }, 'packages/words/package.json')
  writeJson({
    include: ['src'],
    compilerOptions: {
      target: 'ES2022', module: 'ESNext', moduleResolution: 'bundler', lib: ['ES2022'], types: [],
      verbatimModuleSyntax: true, noEmit: true, skipLibCheck: true, strict: true,
      noUncheckedIndexedAccess: true, noUnusedLocals: true, noUnusedParameters: true,
    },
  }, 'packages/words/tsconfig.json')
  writeJson({
    name: args.name,
    ...base,
    scripts: {
      'dev:web': 'pnpm --filter web dev',
      'dev:mobile': 'pnpm --filter mobile start',
      build: 'pnpm --filter web build',
      ...checks,
      typecheck: 'pnpm -r typecheck',
      test: 'pnpm -r test',
      'db:generate': 'pnpm --filter web db:generate',
      'db:migrate:local': 'pnpm --filter web db:migrate:local',
    },
  }, 'package.json')
} else {
  Object.assign(webPackage, base)
  Object.assign(webPackage.scripts, checks)
}
writeJson(webPackage, web, 'package.json')

// 4. Install, with the newest versions of what the create tools do not add.
run('.', 'pnpm', 'install')
run('.', 'pnpm', 'add', '-D', ...(isMobile ? ['-w'] : []), 'oxlint', 'oxfmt')
run(web, 'pnpm', 'add', 'better-auth', '@better-auth/drizzle-adapter', ...(isMobile ? ['@better-auth/expo'] : []))
run(web, 'pnpm', 'add', '-D', 'vitest')
run(web, 'pnpm', 'dlx', 'shadcn@latest', 'add', 'button', 'card', 'input', 'label', '-y')
if (isMobile) {
  run('packages/words', 'pnpm', 'add', '-D', 'vitest', `typescript@${readJson(mobile, 'package.json').devDependencies.typescript}`)
  run(mobile, 'pnpm', 'add', 'better-auth', '@better-auth/expo')
  // Expo writes its plugins in app.json only when there is no app.config.js.
  fs.renameSync(at(mobile, 'app.config.js'), at(mobile, 'later'))
  run(mobile, 'npx', 'expo', 'install', 'expo-secure-store', 'expo-network', 'expo-localization')
  fs.renameSync(at(mobile, 'later'), at(mobile, 'app.config.js'))
  const { expo } = readJson(mobile, 'app.json')
  const languages = [...fs.readFileSync(at('packages/words/src/languages.ts'), 'utf8')
    .match(/export const languages = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(([, name]) => name)
  // The settings of the phone show this list. It must be the same one as in packages/words.
  expo.plugins = [
    ...expo.plugins.filter((plugin) => ![plugin].flat().includes('expo-localization')),
    ['expo-localization', { supportedLocales: languages }],
  ]
  writeJson({ expo }, mobile, 'app.json')
}

// The local Cloudflare server refuses a date that is newer than itself.
const vitePlugin = fs.realpathSync(at(web, 'node_modules/@cloudflare/vite-plugin'))
const workerd = ['../../workerd', '../../miniflare/node_modules/workerd'].map((place) => path.join(vitePlugin, place, 'package.json'))
  .find((file) => fs.existsSync(file))
const day = workerd
  ? JSON.parse(fs.readFileSync(workerd, 'utf8')).version.replace(/^\d+\.(\d{4})(\d\d)(\d\d)\..*$/, '$1-$2-$3')
  : new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)
const config = at(web, 'cloudflare.config.ts')
fs.writeFileSync(config, fs.readFileSync(config, 'utf8').replace('__DATE__', day))

// 5. A secret for this computer only, and the first database.
const example = fs.readFileSync(at(web, '.env.example'), 'utf8')
fs.writeFileSync(
  at(web, '.env.local'),
  example.replace(/^#.*\n/gm, '').replace('BETTER_AUTH_SECRET=', `BETTER_AUTH_SECRET=${randomBytes(32).toString('base64')}`),
  { mode: 0o600 },
)
if (isMobile) fs.copyFileSync(at(mobile, '.env.example'), at(mobile, '.env.local'))
run(web, 'pnpm', 'db:generate', '--name', 'login')
run('.', 'pnpm', 'format')
run('.', 'pnpm', 'db:migrate:local')

// 6. Prove that it works.
if (!args['skip-checks']) {
  run('.', 'pnpm', 'build')
  run('.', 'pnpm', 'check')
}
console.log(`\nDONE. The app is in ${root}. Next: pnpm ${isMobile ? 'dev:web' : 'dev'}, then log in with any email.`)
