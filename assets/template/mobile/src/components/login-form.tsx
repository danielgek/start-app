import { useState } from 'react'
import { Pressable, StyleSheet, TextInput } from 'react-native'

import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { Spacing } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'
import { authClient } from '@/lib/auth-client'
import { t } from '@/lib/words'

export function LoginForm() {
  const theme = useTheme()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [isSent, setIsSent] = useState(false)
  const [error, setError] = useState<string>()
  const [isPending, setIsPending] = useState(false)

  async function submit() {
    setError(undefined)
    setIsPending(true)
    const address = email.trim()
    if (isSent) {
      const result = await authClient.signIn.emailOtp({ email: address, otp: code.trim() })
      if (result.error) setError(t('wrongCode'))
    } else {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: address,
        type: 'sign-in',
      })
      if (result.error) setError(t('codeNotSent'))
      else setIsSent(true)
    }
    setIsPending(false)
  }

  const field = [
    styles.field,
    { color: theme.text, backgroundColor: theme.backgroundElement },
  ]

  return (
    <ThemedView style={styles.form}>
      {isSent ? (
        <>
          <ThemedText>{t('codeSentTo', { email: email.trim() })}</ThemedText>
          <TextInput
            key="code"
            testID="code"
            accessibilityLabel={t('codeSentTo', { email: email.trim() })}
            autoComplete="one-time-code"
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={setCode}
            style={field}
            value={code}
          />
        </>
      ) : (
        <TextInput
          key="email"
          testID="email"
          accessibilityLabel={t('email')}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder={t('email')}
          placeholderTextColor={theme.textSecondary}
          style={field}
          value={email}
        />
      )}
      {error && <ThemedText accessibilityRole="alert">{error}</ThemedText>}
      <Pressable accessibilityRole="button" disabled={isPending} onPress={submit} testID="submit">
        <ThemedView type="backgroundSelected" style={styles.button}>
          <ThemedText type="smallBold">{isSent ? t('signIn') : t('sendCode')}</ThemedText>
        </ThemedView>
      </Pressable>
      {isSent && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setIsSent(false)
            setCode('')
            setError(undefined)
          }}
          style={styles.button}
        >
          <ThemedText type="linkPrimary">{t('otherEmail')}</ThemedText>
        </Pressable>
      )}
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  form: { alignSelf: 'stretch', gap: Spacing.three },
  field: { borderRadius: Spacing.two, fontSize: 16, padding: Spacing.three },
  button: { alignItems: 'center', borderRadius: Spacing.two, padding: Spacing.three },
})
