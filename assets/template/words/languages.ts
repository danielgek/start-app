/** The languages of the app, the emails and the site. English is the source of all the others. */
export const languages = ['en', 'zh-Hans', 'hi', 'es', 'fr', 'pt-BR', 'pt-PT', 'ja', 'de', 'it'] as const;

export type Language = (typeof languages)[number];

/** Each language in its own words, for a list to pick from. */
export const languageNames: Record<Language, string> = {
  en: 'English',
  'zh-Hans': '简体中文',
  hi: 'हिन्दी',
  es: 'Español',
  fr: 'Français',
  'pt-BR': 'Português (Brasil)',
  'pt-PT': 'Português (Portugal)',
  ja: '日本語',
  de: 'Deutsch',
  it: 'Italiano',
};

/** Here, Chinese has the traditional signs when the tag does not say which. We do not have those. */
const traditionalRegions = ['TW', 'HK', 'MO'];

/** Here, people write like in Portugal. In Brazil, and with no region, they write like in Brazil. */
const portugalRegions = ['PT', 'AO', 'CH', 'CV', 'GQ', 'GW', 'LU', 'MO', 'MZ', 'ST', 'TL'];

/** Our language for a tag like "de-AT" or "zh-Hans-CN". */
function matchLanguage(tag: string): Language | undefined {
  const [first = '', ...others] = tag.split(/[-_]/);
  const base = first.toLowerCase();
  const script = others.find((part) => /^[a-z]{4}$/i.test(part))?.toLowerCase();
  const region = others.find((part) => /^[a-z]{2}$/i.test(part))?.toUpperCase() ?? '';
  if (base === 'pt') return portugalRegions.includes(region) ? 'pt-PT' : 'pt-BR';
  if (base === 'zh') {
    const isSimplified = script ? script === 'hans' : !traditionalRegions.includes(region);
    return isSimplified ? 'zh-Hans' : undefined;
  }
  return languages.find((language) => language === base);
}

/** The first of these tags that we have. The one that the person likes best comes first. */
export function pickLanguage(tags: readonly string[]): Language {
  for (const tag of tags) {
    const language = matchLanguage(tag);
    if (language) return language;
  }
  return 'en';
}

/** Reads the header of a request, like "de-AT,de;q=0.9,en;q=0.8". */
export function languageOfHeader(header: string | null | undefined): Language {
  const tags = (header ?? '').split(',').map((part) => {
    const [tag = '', ...options] = part.split(';').map((text) => text.trim());
    const quality = options.find((option) => option.startsWith('q='));
    return { tag, quality: quality ? Number(quality.slice(2)) || 0 : 1 };
  });
  return pickLanguage(
    tags
      .filter(({ quality }) => quality > 0)
      .sort((a, b) => b.quality - a.quality)
      .map(({ tag }) => tag),
  );
}
