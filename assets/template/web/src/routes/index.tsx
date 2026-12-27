import { Link, createFileRoute, useRouter } from '@tanstack/react-router'

import { Button } from '#/components/ui/button'
import { authClient } from '#/lib/auth-client'
import { useWords } from '#/lib/language'
import { getSession } from '#/lib/session'

export const Route = createFileRoute('/')({
  loader: () => getSession(),
  component: Home,
})

function Home() {
  const session = Route.useLoaderData()
  const router = useRouter()
  const t = useWords()

  async function signOut() {
    await authClient.signOut()
    await router.invalidate()
  }

  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold">__TITLE__</h1>
      {session ? (
        <>
          <p>{t('signedInAs', { email: session.user.email })}</p>
          <Button variant="outline" onClick={signOut}>
            {t('signOut')}
          </Button>
        </>
      ) : (
        <Button asChild>
          <Link to="/login">{t('signIn')}</Link>
        </Button>
      )}
    </main>
  )
}
