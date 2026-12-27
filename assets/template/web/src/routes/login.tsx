import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useState } from 'react'

import { Button } from '#/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { authClient } from '#/lib/auth-client'
import { useWords } from '#/lib/language'
import { getSession } from '#/lib/session'

export const Route = createFileRoute('/login')({
  beforeLoad: async () => {
    if (await getSession()) throw redirect({ to: '/' })
  },
  component: Login,
})

function Login() {
  const router = useRouter()
  const t = useWords()
  /** Where the code went. Before that, the form asks for the email. */
  const [sentTo, setSentTo] = useState<string>()
  const [error, setError] = useState<string>()
  const [isPending, setIsPending] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError(undefined)
    setIsPending(true)
    if (sentTo) {
      const otp = String(form.get('code')).trim()
      const result = await authClient.signIn.emailOtp({ email: sentTo, otp })
      if (result.error) setError(t('wrongCode'))
      else await router.navigate({ to: '/' })
    } else {
      const email = String(form.get('email')).trim()
      const result = await authClient.emailOtp.sendVerificationOtp({ email, type: 'sign-in' })
      if (result.error) setError(t('codeNotSent'))
      else setSentTo(email)
    }
    setIsPending(false)
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center p-6">
      {/* post: a submit before the page is ready must not put the email in the address. */}
      <form method="post" onSubmit={submit}>
        <Card>
          <CardHeader>
            <CardTitle>{t('signIn')}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            {sentTo ? (
              <>
                <Label htmlFor="code">{t('codeSentTo', { email: sentTo })}</Label>
                <Input
                  key="code"
                  id="code"
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                />
              </>
            ) : (
              <>
                <Label htmlFor="email">{t('email')}</Label>
                <Input
                  key="email"
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                />
              </>
            )}
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button type="submit" className="w-full" disabled={isPending}>
              {sentTo ? t('signIn') : t('sendCode')}
            </Button>
            {sentTo && (
              <Button type="button" variant="link" onClick={() => setSentTo(undefined)}>
                {t('otherEmail')}
              </Button>
            )}
          </CardFooter>
        </Card>
      </form>
    </main>
  )
}
