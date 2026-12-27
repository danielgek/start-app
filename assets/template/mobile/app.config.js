/**
 * app.json has the app for the stores. Each other build is "__TITLE__ (Dev)": an app of its own, so
 * it can sit next to the one from the store on the same phone. Only the production profile in
 * eas.json sets APP_VARIANT to "production".
 */
const isStore = process.env.APP_VARIANT === 'production'

module.exports = ({ config }) =>
  isStore
    ? config
    : {
        ...config,
        name: `${config.name} (Dev)`,
        // The server knows this one too: see trustedOrigins in apps/web/src/lib/auth.ts.
        scheme: `${config.scheme}-dev`,
        ios: { ...config.ios, bundleIdentifier: `${config.ios.bundleIdentifier}.dev` },
        android: { ...config.android, package: `${config.android.package}.dev` },
      }
