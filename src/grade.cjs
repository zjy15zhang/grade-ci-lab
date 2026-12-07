'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

function json(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(value));
}

function createHandler(revision) {
  return async function handle(request, response) {
    if (request.method === 'GET' && request.url === '/health') {
      return json(response, 200, { status: 'ok', revision });
    }
    if (request.method !== 'POST' || request.url !== '/api/grade') {
      return json(response, 404, { error: 'NOT_FOUND' });
    }

    let input;
    try {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return json(response, 400, { error: 'INVALID_JSON' });
    }
    const score = input?.score;
    if (!Number.isInteger(score) || score < 0 || score > 100) {
      return json(response, 400, { error: 'INVALID_SCORE' });
    }
    return json(response, 200, { score, passed: score >= 60 });
  };
}

module.exports = { createHandler };

if (require.main === module) {
  const manifest = path.join(__dirname, 'revision.txt');
  const revision = fs.existsSync(manifest) ? fs.readFileSync(manifest, 'utf8').trim() : 'local';
  const port = Number(process.env.PORT || 3000);
  const server = http.createServer(createHandler(revision));
  server.listen(port, '127.0.0.1', () => {
    console.log('Grade API: http://127.0.0.1:' + server.address().port + '/health');
  });
}
