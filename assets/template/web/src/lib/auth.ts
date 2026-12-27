import { env } from 'cloudflare:workers'
import { drizzleAdapter } from '@better-auth/drizzle-adapter'
// #if mobile
import { expo } from '@better-auth/expo'
// #endif
import { betterAuth } from 'better-auth'
import { emailOTP } from 'better-auth/plugins'
import { tanstackStartCookies } from 'better-auth/tanstack-start'

import { db } from '#/db/index'
import * as schema from '#/db/schema'
import { codeMinutes, sendCode } from '#/lib/login-code'
import { languageOfHeader } from '__WORDS__/languages'

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: 'sqlite', schema }),
  // A client can write any "x-forwarded-for". Cloudflare writes this one itself.
  advanced: { ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] } },
  rateLimit: {
    enabled: true,
    // The memory of one server is not enough: Cloudflare runs many.
    storage: 'database',
    customRules: {
      '/email-otp/send-verification-otp': { window: 60, max: 3 },
      '/sign-in/email-otp': { window: 60, max: 10 },
    },
  },
  // #if mobile
  trustedOrigins: [
    // Must match "scheme" in apps/mobile/app.json and in app.config.js.
    '__SCHEME__://',
    '__SCHEME__-dev://',
    ...(import.meta.env.DEV ? ['exp://', 'exp://**'] : []),
  ],
  // #endif
  plugins: [
    // #if mobile
    expo(),
    // #endif
    emailOTP({
      expiresIn: codeMinutes * 60,
      allowedAttempts: 5,
      storeOTP: 'hashed',
      sendVerificationOTP: ({ email, otp }, ctx) =>
        sendCode(email, otp, languageOfHeader(ctx?.headers?.get('accept-language'))),
    }),
    // Must stay last.
    tanstackStartCookies(),
  ],
})
