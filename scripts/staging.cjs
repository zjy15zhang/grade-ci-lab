'use strict';

// The classroom staging host listens independently of Jenkins and reads the active revision.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { port, activeFile, releases, validRevision } = require('./stage-config.cjs');

fs.mkdirSync(releases, { recursive: true });
const server = http.createServer((request, response) => {
  try {
    const revision = fs.readFileSync(activeFile, 'utf8').trim();
    if (!validRevision.test(revision)) throw new Error('Invalid active revision');
    const { createHandler } = require(path.join(releases, revision + '.cjs'));
    return createHandler(revision)(request, response);
  } catch (error) {
    const waiting = error.code === 'ENOENT' && error.path === activeFile;
    response.writeHead(waiting ? 503 : 500, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ status: waiting ? 'waiting' : 'staging_error' }));
    if (!waiting) console.error(error.message);
  }
});
server.listen(port, '127.0.0.1', () => {
  console.log('Staging: http://127.0.0.1:' + server.address().port + '/health');
  console.log('Active revision file: ' + activeFile);
});
