import { expoClient } from '@better-auth/expo/client'
import { emailOTPClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import Constants from 'expo-constants'
import * as SecureStore from 'expo-secure-store'

import { language } from '@/lib/words'

export const authClient = createAuthClient({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  // The email with the login code has this language.
  fetchOptions: { headers: { 'Accept-Language': language } },
  plugins: [
    expoClient({
      // Must match trustedOrigins in apps/web/src/lib/auth.ts.
      scheme: String(Constants.expoConfig?.scheme ?? '__SCHEME__'),
      storagePrefix: '__SCHEME__',
      storage: SecureStore,
    }),
    emailOTPClient(),
  ],
})
