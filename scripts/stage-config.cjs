'use strict';

const os = require('node:os');
const path = require('node:path');

const root = path.resolve(process.env.LAB_STAGE_DIR || path.join(os.homedir(), 'grade-ci-staging'));
const port = Number(process.env.LAB_STAGE_PORT || 3100);
const activeFile = path.join(root, 'active.txt');
const releases = path.join(root, 'releases');
const validRevision = /^[a-f0-9]{40}$/;
module.exports = { port, activeFile, releases, validRevision };
