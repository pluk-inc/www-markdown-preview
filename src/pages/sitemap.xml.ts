import type { APIRoute } from "astro";
import { SITE } from "../consts";
import { DEFAULT_LOCALE, LOCALES, localeCodes, localePath } from "../i18n";

// Canonical paths, without a language prefix. Add new pages here when they ship
// so the next build regenerates sitemap.xml with them included. Every path is
// listed once per language, each entry pointing at its translations.
const paths = ["/", "/download", "/companies"];

export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = paths.flatMap((p) => {
    const alternates = [
      ...localeCodes.map(
        (code) =>
          `    <xhtml:link rel="alternate" hreflang="${LOCALES[code].lang}" href="${SITE}${localePath(code, p)}"/>`,
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${localePath(DEFAULT_LOCALE, p)}"/>`,
    ].join("\n");
    return localeCodes.map(
      (code) => `  <url>
    <loc>${SITE}${localePath(code, p)}</loc>
    <lastmod>${lastmod}</lastmod>
${alternates}
  </url>`,
    );
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
