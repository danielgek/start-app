import { ActivityIndicator, Pressable, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { LoginForm } from '@/components/login-form'
import { ThemedText } from '@/components/themed-text'
import { ThemedView } from '@/components/themed-view'
import { MaxContentWidth, Spacing } from '@/constants/theme'
import { authClient } from '@/lib/auth-client'
import { t } from '@/lib/words'

export default function HomeScreen() {
  const { data: session, isPending } = authClient.useSession()

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="subtitle">__TITLE__</ThemedText>
        {isPending ? (
          <ActivityIndicator />
        ) : session ? (
          <>
            <ThemedText>{t('signedInAs', { email: session.user.email })}</ThemedText>
            <Pressable accessibilityRole="button" onPress={() => authClient.signOut()}>
              <ThemedText type="linkPrimary">{t('signOut')}</ThemedText>
            </Pressable>
          </>
        ) : (
          <LoginForm />
        )}
      </SafeAreaView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row', justifyContent: 'center' },
  safeArea: {
    alignItems: 'center',
    flex: 1,
    gap: Spacing.four,
    maxWidth: MaxContentWidth,
    padding: Spacing.four,
  },
})
