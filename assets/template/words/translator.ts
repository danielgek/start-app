import type { Language } from './languages';

/** Japanese and Chinese have only `other`. The hole for the number is always `{count}`. */
export type Plural = { readonly one?: string; readonly other: string };
export type Message = string | Plural;

/** All the texts of one language, by key. A text can have holes, like "Hello {name}". */
export type Catalog = Readonly<Record<string, Message>>;

/** The same texts in another language. */
export type Translation<English extends Catalog> = {
  readonly [Key in keyof English]: English[Key] extends string ? string : Plural;
};

type HolesIn<Text extends string> = Text extends `${string}{${infer Hole}}${infer Rest}`
  ? Hole | HolesIn<Rest>
  : never;
type Holes<M extends Message> = M extends string
  ? HolesIn<M>
  : M extends Plural
    ? 'count' | HolesIn<M['other']>
    : never;
type Values<M extends Message> = [Holes<M>] extends [never]
  ? []
  : [values: { [Hole in Holes<M>]: Hole extends 'count' ? number : string | number }];

/** A part of a text. `<b>` in the text makes a bold part. */
export type TextPart = { text: string; isBold: boolean };

export type Translator<English extends Catalog> = {
  /** A number in a hole gets the signs of the language, like "1,200" or "1.200". */
  <Key extends keyof English>(key: Key, ...values: Values<English[Key]>): string;
  /** The same text, but cut where the bold parts start and end. */
  parts<Key extends keyof English>(key: Key, ...values: Values<English[Key]>): TextPart[];
  language: Language;
};

/** The languages that say 0 like 1: "0 personne" in French. */
const zeroIsOne: readonly Language[] = ['fr', 'pt-BR', 'hi'];

function formOf(message: Message, language: Language, count: unknown) {
  if (typeof message === 'string') return message;
  const isOne = count === 1 || (count === 0 && zeroIsOne.includes(language));
  return (isOne ? message.one : undefined) ?? message.other;
}

export function makeTranslator<English extends Catalog>(
  language: Language,
  texts: Translation<English>,
): Translator<English> {
  type AnyValues = [values?: Record<string, string | number>];
  const catalog: Catalog = texts;

  const textOf = (key: string, values: AnyValues[0]) =>
    formOf(catalog[key] ?? key, language, values?.count);
  const fill = (text: string, values: AnyValues[0] = {}) =>
    text.replace(/\{(\w+)\}/g, (hole, name: string) => {
      const value = values[name];
      return typeof value === 'number' ? value.toLocaleString(language) : (value ?? hole);
    });

  const translate = (key: string, ...[values]: AnyValues) => fill(textOf(key, values), values);
  const parts = (key: string, ...[values]: AnyValues) =>
    textOf(key, values)
      .split(/<\/?b>/)
      // The parts outside and inside of <b> take turns. The holes come after, so a name with "<b>" is safe.
      .map((text, index) => ({ text: fill(text, values), isBold: index % 2 === 1 }))
      .filter(({ text }) => text !== '');
  return Object.assign(translate, { parts, language }) as Translator<English>;
}
