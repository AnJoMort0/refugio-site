import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const execute = promisify(execFile);
const project = fileURLToPath(new URL('../', import.meta.url));

test('project checks reject renamed interpolation variables in public and message catalogues', async t => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'refugio-catalogue-check-'));
  t.after(async () => {
    if (path.dirname(directory) !== path.resolve(os.tmpdir()) || !path.basename(directory).startsWith('refugio-catalogue-check-')) throw new Error('Unsafe fixture cleanup');
    await rm(directory, { recursive: true, force: true });
  });
  await cp(path.join(project, 'public'), path.join(directory, 'public'), { recursive: true });
  await cp(path.join(project, 'scripts'), path.join(directory, 'scripts'), { recursive: true });
  await writeFile(path.join(directory, 'package.json'), '{"type":"module"}');
  for (const language of ['pt', 'en', 'fr', 'es']) {
    const file = path.join(directory, 'public/locales', `${language}.json`);
    const catalogue = JSON.parse(await readFile(file, 'utf8'));
    catalogue.catalogueCheckFixture = '{count} / {total}';
    await writeFile(file, JSON.stringify(catalogue));
  }
  const check = () => execute(process.execPath, [path.join(directory, 'scripts/check-project.mjs')], { cwd: directory });
  await check();
  const englishFile = path.join(directory, 'public/locales/en.json');
  const english = JSON.parse(await readFile(englishFile, 'utf8'));
  english.catalogueCheckFixture = '{count} / {translated_total}';
  await writeFile(englishFile, JSON.stringify(english));
  await assert.rejects(check(), error => error.code === 1 && /different interpolation variables.*catalogueCheckFixture/.test(error.stderr));
  english.catalogueCheckFixture = '{total} / {count} / {count}';
  await writeFile(englishFile, JSON.stringify(english));
  const messagesFile = path.join(directory, 'public/locales/messages.json');
  const messages = JSON.parse(await readFile(messagesFile, 'utf8'));
  messages.snippets.catalogueCheckFixture = { pt: '{count}', en: '{count}', fr: '{compte}', es: '{count}' };
  await writeFile(messagesFile, JSON.stringify(messages));
  await assert.rejects(check(), error => error.code === 1 && /different interpolation variables.*catalogueCheckFixture.fr/.test(error.stderr));
});
