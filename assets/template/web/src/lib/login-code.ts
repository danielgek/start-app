import { env } from 'cloudflare:workers'

import { translatorFor } from '__WORDS_INDEX__'
import type { Language } from '__WORDS__/languages'

/** How long a login code works, in minutes. */
export const codeMinutes = 10

const sender = { email: 'login@__DOMAIN__', name: '__TITLE__' }

/** Sends a login code. In development, it shows the code in the terminal and sends nothing. */
export async function sendCode(email: string, code: string, language: Language) {
  if (import.meta.env.DEV) {
    console.log(`The login code of ${email} is ${code}`)
    return
  }
  const t = translatorFor(language)
  const lines = [t('codeEmailText'), code, t('codeEmailEnd', { minutes: codeMinutes })]
  await env.EMAIL.send({
    to: email,
    from: sender,
    subject: t('codeEmailSubject', { code }),
    text: lines.join('\n\n'),
    html: `<p>${lines[0]}</p><p style="font-size:32px;font-weight:700;letter-spacing:6px">${code}</p><p>${lines[2]}</p>`,
  })
}
