import { bindings, defineConfig } from 'cf/config'

// A made-up id for the local database only. `db:migrate:local` in package.json uses the same id.
const localDatabaseId = '00000000-0000-4000-8000-000000000000'

export default defineConfig(({ mode }) => ({
  worker: {
    name: '__NAME__',
    compatibilityDate: '__DATE__',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: '@tanstack/react-start/server-entry',
    // Keeps only what our code logs. An invocation log has the address and the place of the user.
    observability: { logs: { enabled: true, invocationLogs: false } },
    env: {
      // Production has no id: `cf deploy` creates the database on the first deploy.
      DB: bindings.d1({
        name: '__NAME__',
        id: mode === 'development' ? localDatabaseId : undefined,
      }),
      // Sends the login codes. In development, no email goes out: see src/lib/login-code.ts.
      EMAIL: bindings.sendEmail({ allowedSenderAddresses: ['login@__DOMAIN__'] }),
      BETTER_AUTH_URL: bindings.secret(),
      BETTER_AUTH_SECRET: bindings.secret(),
    },
  },
}))
