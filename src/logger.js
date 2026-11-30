import { appendFileSync } from 'node:fs';
import path from 'node:path';
import config from './config.js';

const LOG_PATH = path.join(config.paths.dataDir, 'recolector.log');

export function log(msg) {
    const line = `[${new Date().toISOString()}] ${msg}`;
    console.log(line);
    appendFileSync(LOG_PATH, line + '\n', 'utf8');
}

export function logError(msg) {
    const line = `[${new Date().toISOString()}] ${msg}`;
    console.error(line);
    appendFileSync(LOG_PATH, line + '\n', 'utf8');
}