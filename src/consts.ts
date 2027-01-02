export const SITE = "https://markdownpreview.app";
export const REPO_URL = "https://github.com/pluk-inc/markdown-preview";
export const RELEASES_URL = `${REPO_URL}/releases`;

// The versions on the download page. Linux releases (tags `linux-v…`) are in
// the same list and are never "latest"; public/install.sh installs them.
export const RELEASES_API_URL =
  "https://api.github.com/repos/pluk-inc/markdown-preview/releases?per_page=30";
export const LINUX_CHANGELOG_URL = `${REPO_URL}/blob/main/linux/CHANGELOG.md`;

export const REX_URL = "https://www.superlogical.com/rex";
export const REX_PLUGIN_URL = `${REPO_URL}/tree/main/plugins/rex`;

export const ISSUES_URL = `${REPO_URL}/issues`;
export const SPONSOR_URL = "https://buymeacoffee.com/pluk";

// Direct DMG download — assumes every release uploads `Markdown-Preview.dmg`
// (versionless filename). GitHub redirects this URL to the asset on the release
// currently marked "latest".
export const DOWNLOAD_URL = `${RELEASES_URL}/latest/download/Markdown-Preview.dmg`;
