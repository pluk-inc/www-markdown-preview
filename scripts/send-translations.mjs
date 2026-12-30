// Sends the translations that changed since a commit to Lokalise, so that a
// correction made on GitHub is not undone by the next pull.
//
//   node scripts/send-translations.mjs <commit> [--dry-run]
//
// Only the changed texts are sent: a text that somebody edited in Lokalise in
// the meantime stays as it is there.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const [since, flag] = process.argv.slice(2);
const dryRun = flag === '--dry-run';
const { LOKALISE_API_TOKEN: token, LOKALISE_PROJECT_ID: project } = process.env;
if (!since || (!dryRun && !(token && project))) {
  console.error('usage: node scripts/send-translations.mjs <commit> [--dry-run]');
  process.exit(1);
}

const folder = 'src/i18n/locales';
const api = `https://api.lokalise.com/api2/projects/${project}`;
const base = JSON.parse(readFileSync(`${folder}/en.json`, 'utf8'));

function before(file) {
  const listed = execFileSync('git', ['ls-tree', '--name-only', since, '--', file], { encoding: 'utf8' });
  return listed ? JSON.parse(execFileSync('git', ['show', `${since}:${file}`], { encoding: 'utf8' })) : {};
}

// The texts of `now` that differ from `old` and that the English file also has.
function changes(now, old, english) {
  const changed = {};
  for (const [key, value] of Object.entries(now)) {
    if (typeof value === 'string') {
      if (value && value !== old?.[key] && typeof english?.[key] === 'string') changed[key] = value;
    } else {
      const inner = changes(value, old?.[key], english?.[key]);
      if (Object.keys(inner).length) changed[key] = inner;
    }
  }
  return changed;
}

async function request(path, body) {
  const response = await fetch(`${api}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-Api-Token': token, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Lokalise answered ${response.status}: ${await response.text()}`);
  return (await response.json()).process;
}

async function send(language, file, texts) {
  // The same settings as lokalise-push-action, which uploads en.json.
  let upload = await request('files/upload', {
    filename: file,
    lang_iso: language,
    data: Buffer.from(JSON.stringify(texts)).toString('base64'),
    replace_modified: true,
    include_path: true,
    distinguish_by_file: true,
  });
  for (let tries = 0; !['finished', 'failed', 'cancelled'].includes(upload.status); tries++) {
    if (tries === 60) throw new Error(`Lokalise did not finish ${file}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    upload = await request(`processes/${upload.process_id}`);
  }
  if (upload.status !== 'finished') throw new Error(`${file}: ${upload.status} ${upload.message}`);
  console.log(`${file}: sent`, JSON.stringify(upload.details?.files ?? ''));
}

for (const name of readdirSync(folder)) {
  const language = name.replace(/\.json$/, '');
  if (language === 'en') continue;
  const file = `${folder}/${name}`;
  const texts = changes(JSON.parse(readFileSync(file, 'utf8')), before(file), base);
  if (!Object.keys(texts).length) continue;
  console.log(`${file}:`, JSON.stringify(texts, null, 2));
  if (!dryRun) await send(language, file, texts);
}
