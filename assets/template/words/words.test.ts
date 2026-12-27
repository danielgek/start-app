import { describe, expect, test } from 'vitest'

import { en } from './en'
import { translations } from './index'
import { languageOfHeader, pickLanguage } from './languages'
import { makeTranslator, type Message } from './translator'

const formsOf = (message: Message) =>
  typeof message === 'string' ? [message] : Object.values(message)
const holesOf = (message: Message) =>
  [...new Set(formsOf(message).flatMap((form) => form.match(/\{\w+\}/g) ?? []))].sort()

describe.each(Object.entries(translations))('the texts in %s', (_, texts) => {
  test('are the same ones as in English, with the same holes', () => {
    expect(Object.keys(texts).sort()).toEqual(Object.keys(en).sort())
    for (const [key, message] of Object.entries<Message>(texts)) {
      expect(holesOf(message), key).toEqual(holesOf(en[key as keyof typeof en]))
    }
  })

  test('are never empty', () => {
    for (const [key, message] of Object.entries<Message>(texts)) {
      for (const form of formsOf(message)) expect(form.trim(), key).not.toBe('')
    }
  })
})

test('fills the holes and picks the plural', () => {
  const t = makeTranslator('en', { days: { one: '{count} day', other: '{count} days' } } as const)
  expect(t('days', { count: 1 })).toBe('1 day')
  expect(t('days', { count: 1200 })).toBe('1,200 days')
})

test('picks the best language that we have', () => {
  expect(languageOfHeader('sv,de-AT;q=0.9,en;q=0.8')).toBe('de')
  expect(pickLanguage(['pt'])).toBe('pt-BR')
  expect(pickLanguage(['pt-PT'])).toBe('pt-PT')
  expect(pickLanguage(['zh-Hant-TW', 'ja-JP'])).toBe('ja')
  expect(languageOfHeader(null)).toBe('en')
})
