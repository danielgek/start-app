# App Store and Google Play

Store rules change. Before you submit, check the current rules on Apple's and Google's own pages.

## Start early

- **Google:** a personal account made after 13 November 2023 needs a closed test with 12 testers for 14 days in a row before production. Find about 15.
- **Apple:** the first build needs the user's own Apple login.
- Create the app in App Store Connect early. That reserves the name.

## Builds

1. `npx eas-cli@latest init` in `apps/mobile`. It can write over `app.json`: look at the diff, and keep only `projectId` and `owner`.
2. After the app exists in App Store Connect, add its `ascAppId` to `submit.production.ios` in `eas.json`.
3. `pnpm install --frozen-lockfile`, then `pnpm run testflight` or `pnpm run play` in `apps/mobile`.

- Store builds need `APP_VARIANT=production`. All others are "<App> (Dev)" with their own ID, so both fit on one phone.
- After a change in `app.json`, delete `ios/` and `android/`. They are made again.
- An Android cloud build that runs out of memory can run with `--local`.
- Push needs an APNs key and Firebase's `google-services.json`.
- An over-the-air update only works when the native part is the same: `eas fingerprint:compare`. Ask first.

## What the stores want

- Privacy and support pages on the public site, and terms when there are payments or posts.
- Account deletion in the app, and a web page for it.
- Privacy forms (App Privacy, Data safety) that match what the code really does. Check the code and each SDK.
- Age rating, category, content rights, countries, price, export compliance, and trader status for the EU.
- Users can post: rules, report, block and moderation.
- Subscriptions: a review picture, and links to terms and privacy.
- With Google login, check Apple's current rule for a second login choice.

## Review account

The reviewer cannot read our email, so one test account has a fixed code. Keep `REVIEW_EMAIL` and `REVIEW_CODE` (6 random digits) as Cloudflare secrets. Use Better Auth's `generateOTP` to return the code only for that email, and send no email for it. The account is never an admin and has only made-up data. Turn it off by deleting the secrets.

## Texts

| Field | Apple | Google |
| --- | --- | --- |
| Name | 30 | 30 |
| Subtitle / short description | 30 | 80 |
| Keywords | 100 bytes, commas, no spaces | none |
| Promotional text | 170 | none |
| Description | 4000 | 4000 |
| What's new | 4000 | 500 |

Use these skills in order: `keyword-research`, `metadata-optimization` for Apple, `android-aso` for Google, `localization`. Research keywords in each language; do not only translate them. Do not repeat a word of the name or subtitle in the keywords.

| App | App Store | Google Play |
| --- | --- | --- |
| en | en-US | en-US |
| zh-Hans | zh-Hans | zh-CN |
| hi | hi | hi-IN |
| es | es-ES, es-MX | es-ES, es-419 |
| fr | fr-FR, fr-CA | fr-FR, fr-CA |
| pt-BR / pt-PT | same | same |
| ja / de / it | ja / de-DE / it | ja-JP / de-DE / it-IT |

Upload with fastlane (`deliver`, `supply`) or in the user's Chrome, where they are logged in. Do not change the Play listing while EAS submits a build: the two cancel each other. The user presses the final "submit", or says yes to it.
