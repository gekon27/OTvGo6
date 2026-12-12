import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const repo = 'gekon27/OTvGo6';
export function validateChannel(channel) {
  if (!/^(preview|main|v\d+\.\d+\.\d+-test|v\d+\.\d+\.\d+-rc\.\d+)$/.test(channel)) throw new Error('Invalid release channel');
  return channel;
}
export function urls(channel, path) {
  validateChannel(channel);
  if (!['package.json', 'main.js'].includes(path)) throw new Error('Unsupported file');
  const suffix = '/gh/' + repo + '@' + channel + '/' + path;
  return { cdn: 'https://cdn.jsdelivr.net' + suffix, purge: 'https://purge.jsdelivr.net' + suffix };
}
const digest = value => createHash('sha256').update(value).digest('hex');
export async function check(channel, { purge = false, attempts = 3, delayMs = 10000, fetchImpl = globalThis.fetch, read = path => readFile(new URL('../' + path, import.meta.url)), log = console.log } = {}) {
  validateChannel(channel);
  const names = ['package.json', 'main.js'];
  const expected = new Map(await Promise.all(names.map(async name => [name, digest(await read(name))])));
  const version = JSON.parse((await read('package.json')).toString()).version;
  if (purge) {
    for (const name of names) {
      try {
        const response = await fetchImpl(urls(channel,name).purge, { signal: AbortSignal.timeout(15000), redirect: 'error' });
        log('Purge ' + name + ': HTTP ' + response.status + ' (request only; verification follows)');
        await response.arrayBuffer();
      } catch (e) { log('Purge ' + name + ' unavailable: ' + e.message); }
    }
  }
  for (let attempt = 1; attempt <= attempts; attempt++) {
    let matched = true;
    for (const name of names) {
      try {
        const response = await fetchImpl(urls(channel,name).cdn, { signal: AbortSignal.timeout(15000), redirect: 'error' });
        const ok = response.ok && digest(Buffer.from(await response.arrayBuffer())) === expected.get(name);
        log('Attempt ' + attempt + ': ' + name + ' ' + (ok ? 'MATCH' : 'MISMATCH / HTTP ' + response.status));
        if (!ok) matched = false;
      } catch(e) { matched = false; log('CDN ' + name + ': ' + e.message); }
    }
    if (matched) { log('CDN verified: ' + channel + ' version ' + version); return true; }
    if (attempt < attempts) await new Promise(resolve => setTimeout(resolve,delayMs));
  }
  log('CDN not verified; cache, access restrictions or wrong branch may be responsible.');
  return false;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const channel = process.argv[2] || 'preview';
    process.exitCode = await check(channel, {purge:process.argv.includes('--purge')}) ? 0 : 1;
  } catch(e) { console.error(e.message); process.exitCode = 1; }
}
