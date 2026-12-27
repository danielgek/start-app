import { getRouteApi } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'

import { translatorFor } from '__WORDS_INDEX__'
import { languageOfHeader } from '__WORDS__/languages'

/** The language that the browser asks for. */
export const getLanguage = createServerFn({ method: 'GET' }).handler(() =>
  languageOfHeader(getRequestHeader('accept-language')),
)

const root = getRouteApi('__root__')

/** The texts in the language of the visitor. */
export const useWords = () => translatorFor(root.useLoaderData())
