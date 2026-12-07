'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const revision = execFileSync('git', ['rev-parse', '--verify', 'HEAD'], {
  cwd: root, encoding: 'utf8'
}).trim();
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(path.join(root, 'src', 'grade.cjs'), path.join(dist, 'grade.cjs'));
fs.writeFileSync(path.join(dist, 'revision.txt'), revision + '\n');
console.log('Built grade.cjs from ' + revision);
