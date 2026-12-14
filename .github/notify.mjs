// Runs after a manually requested release. No file names or data from the editor.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const root = 'https://ntbaoheyhey.github.io/cuetidy/';
const key = readFileSync(join(process.env.RUNNER_TEMP, 'indexnow'), 'utf8');
if (!/^[0-9a-f]{40}$/.test(key)) throw new Error('Unexpected IndexNow key format');
const keyLocation = root + key + '.txt';
const urlList = [root, root + 'guide/', root + 'huong-dan/'];

async function served(url, expected) {
  try {
    const result = await fetch(url, {
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
    return result.ok && (await result.text()) === expected;
  } catch {
    return false;
  }
}
async function live() {
  if (!(await served(keyLocation, key))) return false;
  const checks = await Promise.all(urlList.map((url) =>
    served(url, readFileSync(join('docs', url.slice(root.length), 'index.html'), 'utf8'))
  ));
  return checks.every(Boolean);
}

let ready = false;
for (const delay of [0, 5, 10, 20, 35, 60]) {
  if (delay) await wait(delay * 1000);
  if (await live()) {
    ready = true;
    break;
  }
}
if (!ready) throw new Error('Live pages do not match the release. No notification sent.');
const result = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  redirect: 'error',
  signal: AbortSignal.timeout(25000),
  body: JSON.stringify({ host: new URL(root).hostname, key, keyLocation, urlList }),
});
console.log('IndexNow response for three public URLs: HTTP ' + result.status);
if (![200, 202].includes(result.status)) throw new Error('IndexNow did not accept the request.');
