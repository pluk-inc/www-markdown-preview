/**
 * Site translations.
 *
 * `locales/en.json` is the source of truth. Every other file in `locales/` is a
 * translation of it, named after its Lokalise language code so the Lokalise
 * GitHub Actions can sync it without any mapping. A key that a translation does
 * not have yet falls back to English, so a half-finished language still builds.
 *
 * To add a language: add `locales/<code>.json`, then add an entry to LOCALES.
 */
import en from "./locales/en.json";
import de from "./locales/de.json";
import es from "./locales/es.json";
import fa from "./locales/fa.json";
import fr from "./locales/fr.json";
import it from "./locales/it.json";
import ja from "./locales/ja.json";
import ko from "./locales/ko.json";
import nl from "./locales/nl.json";
import pl from "./locales/pl.json";
import ptBR from "./locales/pt_BR.json";
import ru from "./locales/ru.json";
import tr from "./locales/tr.json";
import zhCN from "./locales/zh_CN.json";
import zhTW from "./locales/zh_TW.json";

type Messages = { [key: string]: string | Messages };

interface LocaleInfo {
  /** URL prefix. Empty for the default language, which lives at `/`. */
  path: string;
  /** BCP 47 tag for `<html lang>` and hreflang. */
  lang: string;
  /** Open Graph locale. */
  ogLocale: string;
  /** The language's own name, shown in the language switcher. */
  label: string;
  /** Set for right-to-left scripts. */
  rtl?: boolean;
  /** Written without spaces between words, so wrapped title lines join bare. */
  noWordSpaces?: boolean;
  messages: Messages;
}

export const DEFAULT_LOCALE = "en";

/** localStorage key for the language a visitor picked in the language menu. */
export const LANGUAGE_STORAGE_KEY = "mp:lang";

export const LOCALES = {
  en: {
    path: "",
    lang: "en",
    ogLocale: "en_US",
    label: "English",
    messages: en,
  },
  de: {
    path: "de",
    lang: "de",
    ogLocale: "de_DE",
    label: "Deutsch",
    messages: de,
  },
  es: {
    path: "es",
    lang: "es",
    ogLocale: "es_ES",
    label: "Español",
    messages: es,
  },
  fr: {
    path: "fr",
    lang: "fr",
    ogLocale: "fr_FR",
    label: "Français",
    messages: fr,
  },
  it: {
    path: "it",
    lang: "it",
    ogLocale: "it_IT",
    label: "Italiano",
    messages: it,
  },
  nl: {
    path: "nl",
    lang: "nl",
    ogLocale: "nl_NL",
    label: "Nederlands",
    messages: nl,
  },
  pl: {
    path: "pl",
    lang: "pl",
    ogLocale: "pl_PL",
    label: "Polski",
    messages: pl,
  },
  "pt-br": {
    path: "pt-br",
    lang: "pt-BR",
    ogLocale: "pt_BR",
    label: "Português (Brasil)",
    messages: ptBR,
  },
  tr: {
    path: "tr",
    lang: "tr",
    ogLocale: "tr_TR",
    label: "Türkçe",
    messages: tr,
  },
  ru: {
    path: "ru",
    lang: "ru",
    ogLocale: "ru_RU",
    label: "Русский",
    messages: ru,
  },
  fa: {
    path: "fa",
    lang: "fa",
    ogLocale: "fa_IR",
    label: "فارسی",
    rtl: true,
    messages: fa,
  },
  ja: {
    path: "ja",
    lang: "ja",
    ogLocale: "ja_JP",
    label: "日本語",
    noWordSpaces: true,
    messages: ja,
  },
  ko: {
    path: "ko",
    lang: "ko",
    ogLocale: "ko_KR",
    label: "한국어",
    messages: ko,
  },
  "zh-hans": {
    path: "zh-hans",
    lang: "zh-Hans",
    ogLocale: "zh_CN",
    label: "简体中文",
    noWordSpaces: true,
    messages: zhCN,
  },
  "zh-hant": {
    path: "zh-hant",
    lang: "zh-Hant-TW",
    ogLocale: "zh_TW",
    label: "繁體中文",
    noWordSpaces: true,
    messages: zhTW,
  },
} satisfies Record<string, LocaleInfo>;

export type Locale = keyof typeof LOCALES;

export const localeCodes = Object.keys(LOCALES) as Locale[];

/** `getStaticPaths` entries for a page under `src/pages/[...locale]/`. */
export const localeStaticPaths = () =>
  localeCodes.map((code) => ({
    params: { locale: LOCALES[code].path || undefined },
  }));

/** The locale for a `[...locale]` route param (`undefined` is the default). */
export const localeFromParam = (param: string | undefined): Locale => {
  const code = localeCodes.find((c) => LOCALES[c].path === (param ?? ""));
  if (!code) throw new Error(`Unknown locale path: ${param}`);
  return code;
};

/** Prefix a site path (`/`, `/companies`, `/#features`) for a locale. */
export const localePath = (locale: Locale, path = "/") => {
  const prefix = LOCALES[locale].path;
  if (!prefix) return path;
  return path === "/" || path.startsWith("/#")
    ? `/${prefix}/${path.slice(1)}`
    : `/${prefix}${path}`;
};

const lookup = (messages: Messages, key: string) => {
  let node: string | Messages | undefined = messages;
  for (const part of key.split(".")) {
    if (typeof node !== "object") return undefined;
    node = node[part];
  }
  return typeof node === "string" && node !== "" ? node : undefined;
};

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

type Vars = Record<string, string | number>;

export const useTranslations = (locale: Locale) => {
  const info: LocaleInfo = LOCALES[locale];

  /** Plain text for `key`, with `{name}` placeholders filled from `vars`. */
  const t = (key: string, vars: Vars = {}) => {
    const text = lookup(info.messages, key) ?? lookup(en, key);
    if (text === undefined) throw new Error(`Missing translation key: ${key}`);
    return text.replace(/\{(\w+)\}/g, (match, name) =>
      name in vars ? String(vars[name]) : match,
    );
  };

  /**
   * HTML for a string that carries inline markup. Translations come from
   * outside contributors, so the text is escaped first and only three known
   * tags are turned back into markup:
   *   <strong>…</strong>  bold
   *   <mono>…</mono>      monospace, for symbols and file extensions
   *   <link>…</link>      a link to `linkHref`
   * Use with `set:html`.
   */
  const rich = (key: string, opts: { vars?: Vars; linkHref?: string } = {}) =>
    escapeHtml(t(key, opts.vars))
      .replace(/&lt;(\/?)strong&gt;/g, "<$1strong>")
      .replace(/&lt;mono&gt;/g, '<span class="font-mono">')
      .replace(/&lt;\/mono&gt;/g, "</span>")
      .replace(
        /&lt;link&gt;/g,
        `<a href="${escapeHtml(opts.linkHref ?? "#")}" class="link">`,
      )
      .replace(/&lt;\/link&gt;/g, "</a>");

  /** Joins two title lines that share a line on small screens. */
  const lineJoiner = info.noWordSpaces ? "" : " ";

  return { t, rich, lineJoiner, info };
};
