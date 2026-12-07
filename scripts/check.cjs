'use strict';

// Start the built artifact on a free port, then pass the real Newman CLI exit code to CI.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');
const { once } = require('node:events');

async function main() {
  const root = path.resolve(__dirname, '..');
  const reports = path.join(root, 'reports');
  fs.mkdirSync(reports, { recursive: true });
  fs.rmSync(path.join(reports, 'newman.xml'), { force: true });
  const { createHandler } = require('../dist/grade.cjs');
  const revision = fs.readFileSync(path.join(root, 'dist', 'revision.txt'), 'utf8').trim();
  const server = http.createServer(createHandler(revision));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const baseUrl = 'http://127.0.0.1:' + server.address().port;
    const args = [
      require.resolve('newman/bin/newman.js'), 'run', 'postman/grade.json',
      '-e', 'postman/local.json', '--env-var', 'baseUrl=' + baseUrl,
      '-r', 'cli,junit', '--reporter-junit-export', 'reports/newman.xml',
      '--timeout', '60000', '--timeout-request', '5000'
    ];
    console.log('Testing ' + revision + ' at ' + baseUrl);
    const child = spawn(process.execPath, args, { cwd: root, stdio: 'inherit' });
    const [code] = await once(child, 'close');
    process.exitCode = code ?? 1;
  } finally {
    server.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
