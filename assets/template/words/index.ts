import { en } from './en'
import type { Language } from './languages'
import { makeTranslator, type Translation } from './translator'

/** A language that is not in this list yet shows English. */
export const translations: Partial<Record<Language, Translation<typeof en>>> = { en }

export const translatorFor = (language: Language) => {
  const texts = translations[language]
  return texts ? makeTranslator<typeof en>(language, texts) : makeTranslator<typeof en>('en', en)
}
