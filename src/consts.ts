export const SITE = "https://markdownpreview.app";
export const REPO_URL = "https://github.com/pluk-inc/markdown-preview";
export const RELEASES_URL = `${REPO_URL}/releases`;

// Linux releases (tags `linux-v…`) are never "latest", so they have no fixed
// download address. The download page finds the files with this API.
export const RELEASES_API_URL =
  "https://api.github.com/repos/pluk-inc/markdown-preview/releases?per_page=30";
export const LINUX_RELEASES_URL = `${RELEASES_URL}?q=Linux&expanded=true`;
export const LINUX_CHANGELOG_URL = `${REPO_URL}/blob/main/linux/CHANGELOG.md`;

export const ISSUES_URL = `${REPO_URL}/issues`;
export const SPONSOR_URL = "https://buymeacoffee.com/pluk";

// Direct DMG download — assumes every release uploads `Markdown-Preview.dmg`
// (versionless filename). GitHub redirects this URL to the asset on the release
// currently marked "latest".
export const DOWNLOAD_URL = `${RELEASES_URL}/latest/download/Markdown-Preview.dmg`;
