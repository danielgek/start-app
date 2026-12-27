import { translatorFor } from '__WORDS_INDEX__'
import { pickLanguage } from '__WORDS__/languages'
import { getLocales } from 'expo-localization'

/** The language of the phone, or the best one that we have. */
export const language = pickLanguage(getLocales().map(({ languageTag }) => languageTag))

/** The texts in the language of the phone. */
export const t = translatorFor(language)
