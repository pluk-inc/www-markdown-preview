# Markdown Preview

Landing page for [Markdown Preview](https://github.com/pluk-inc/markdown-preview), a native macOS app for reading Markdown files. Lives at [markdownpreview.app](https://markdownpreview.app/).

Built with Astro + Tailwind, deployed as static assets to Cloudflare Workers.

## Project structure

```text
.
├── public/                # Favicons, screenshots, static assets
├── src/
│   ├── assets/            # Images processed by Astro (app icon, etc.)
│   ├── components/        # FeatureCard.astro
│   ├── i18n/              # Translations — locales/*.json, one file per language
│   ├── layouts/           # Layout.astro — <head>, analytics, fonts
│   ├── pages/[...locale]/ # index.astro, download.astro, companies.astro — built once per language
│   └── styles/            # global.css — design tokens, typography
├── astro.config.mjs
├── wrangler.jsonc         # Cloudflare static-asset deploy config
└── package.json
```

The page expects screenshots under `public/screenshots/` (e.g. `hero@2x.png`, `feels-native@2x.png`). Missing images fall back to inline mocks rendered in `index.astro`, so the page stays presentable without them.

## Commands

Requires Node ≥ 22.12 and `pnpm`.

| Command         | Action                                       |
| :-------------- | :------------------------------------------- |
| `pnpm install`  | Install dependencies                         |
| `pnpm dev`      | Start dev server at `localhost:4321`         |
| `pnpm build`    | Build the static site to `./dist/`           |
| `pnpm preview`  | Preview the production build locally         |
| `pnpm astro …`  | Run the Astro CLI                            |

## Deployment

The site deploys to Cloudflare Workers as a pure static asset bundle — there is no Worker script. `wrangler.jsonc` points the `assets` directory at `./dist`, so the flow is:

```sh
pnpm build
pnpm dlx wrangler versions upload    # or `wrangler deploy`
```

## Translations

English lives at `/`. Every other language lives under its own prefix, for example `/zh-hant/`. All text on the site comes from one JSON file per language in `src/i18n/locales/`:

- `en.json` is the source. Change English wording here, never in a page.
- Every other file (`zh_TW.json`, …) is a translation of it, named after its [Lokalise](https://lokalise.com) language code.

A string that a translation does not have yet falls back to English, so a half-finished language still builds.

### Help translate or proofread

You do not need to know how the site is built. Ask for an invitation to the Lokalise project and edit there, or work on GitHub: open the language file, edit the text on the right-hand side of each line, and send a pull request. Three things to leave as they are:

- The names on the left (`"hero"`, `"titleLine1"`, …).
- Placeholders in curly braces, such as `{count}`. The site puts a number there.
- The tags `<strong>…</strong>` (bold), `<mono>…</mono>` (symbols and file extensions) and `<link>…</link>` (a link). Translate the words between them. No other HTML works; it is shown as plain text.

Run `pnpm dev` and open `localhost:4321/zh-hant/` to see your changes.

Only Traditional Chinese started as a hand-written draft. The 13 other languages started as Lokalise AI translations, and they wait for a native speaker to proofread them.

### Add a language

1. Copy `src/i18n/locales/en.json` to `src/i18n/locales/<code>.json` and translate it.
2. Add an entry for it to `LOCALES` in `src/i18n/index.ts` (URL prefix, language tag, and the language's own name).

The pages, the language menu in the navigation bar, the `hreflang` links, and `sitemap.xml` all pick it up from there.

### Lokalise sync

Three workflows keep the files in step with a Lokalise project. They do nothing until the repository is configured.

| Workflow            | When                                  | What                                                    |
| :------------------ | :------------------------------------ | :------------------------------------------------------ |
| `lokalise-push.yml` | `en.json` changes on `main`           | Uploads the English source text to Lokalise             |
| `lokalise-pull.yml` | Mondays, or run by hand               | Opens a pull request with the translations from Lokalise |
| `lokalise-send-translations.yml` | Another language file changes on `main` | Sends the changed texts to Lokalise, so the next pull keeps them |

The Lokalise project is "Markdown Preview Website". Its ID is in the repository variable `LOKALISE_PROJECT_ID`. Each language in the project has the same code as its file name (`zh_TW` for `zh_TW.json`).

What the repository needs:

1. The secret `LOKALISE_API_TOKEN` (a read/write Lokalise API token).
2. Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests".

The pull workflow brings back only keys that have the tag `main` in Lokalise. The push workflow adds that tag. Check the first pull request with care: placeholders (`{count}`) and tags must come back unchanged.

To add a language through Lokalise, add it to the project first, then do the two steps in "Add a language" above with the file that the pull workflow delivers.

## Analytics

PostHog is loaded in `src/layouts/Layout.astro`. The `phc_*` project key is a public client token and is safe to commit.

## License

MIT — see [LICENSE](./LICENSE).
