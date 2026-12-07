'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { port, activeFile, releases, validRevision } = require('./stage-config.cjs');

function activate(revision) {
  const temp = activeFile + '.' + randomUUID();
  try {
    fs.writeFileSync(temp, revision + '\n', { flag: 'wx' });
    fs.renameSync(temp, activeFile);
  } finally {
    fs.rmSync(temp, { force: true });
  }
}

async function deploy() {
  const dist = path.resolve(__dirname, '..', 'dist');
  const revision = fs.readFileSync(path.join(dist, 'revision.txt'), 'utf8').trim();
  if (!validRevision.test(revision)) throw new Error('Expected a full Git commit SHA');
  const url = 'http://127.0.0.1:' + port + '/health';
  const before = await fetch(url, { signal: AbortSignal.timeout(5000) });
  const old = await before.json();
  const previous = fs.existsSync(activeFile) ? fs.readFileSync(activeFile, 'utf8').trim() : null;
  const ready = previous ? before.ok && old.revision === previous
                         : before.status === 503 && old.status === 'waiting';
  if (!ready) throw new Error('Check the staging port, account and LAB_STAGE_DIR');

  fs.mkdirSync(releases, { recursive: true });
  const source = path.join(dist, 'grade.cjs');
  const target = path.join(releases, revision + '.cjs');
  // The job serializes builds. A retry may reuse the identical artifact for this commit.
  if (fs.existsSync(target)) {
    if (!fs.readFileSync(target).equals(fs.readFileSync(source))) {
      throw new Error('Different artifact already exists for ' + revision);
    }
  } else {
    const temp = target + '.' + randomUUID();
    try {
      fs.copyFileSync(source, temp);
      fs.renameSync(temp, target);
    } finally {
      fs.rmSync(temp, { force: true });
    }
  }
  activate(revision);
  try {
    const health = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const body = await health.json();
    if (!health.ok || body.status !== 'ok' || body.revision !== revision) {
      throw new Error('Staging smoke test returned the wrong revision');
    }
    console.log('STAGING OK ' + revision + ' ' + url);
  } catch (error) {
    if (previous) activate(previous);
    else fs.rmSync(activeFile, { force: true });
    throw error;
  }
}

deploy().catch(error => {
  console.error('Deploy failed: ' + error.message);
  process.exitCode = 1;
});
