/** The English texts. They are the source of all other languages. */
export const en = {
  signIn: 'Sign in',
  signOut: 'Sign out',
  signedInAs: 'You are signed in as {email}.',
  email: 'Email',
  sendCode: 'Send me a code',
  codeSentTo: 'We sent a code to {email}.',
  otherEmail: 'Use a different email',
  wrongCode: 'This code does not work. Try again, or ask for a new one.',
  codeNotSent: 'We could not send the code. Wait a minute and try again.',
  codeEmailSubject: '{code} is your login code',
  codeEmailText: 'Your login code is:',
  codeEmailEnd:
    'It works for {minutes} minutes. If you did not ask for it, you can ignore this email.',
} as const
