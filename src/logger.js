// Nota: usamos appendFileSync por simplicidad. Bloquea el event loop,
// pero acá son pocas escrituras por día. Si el servidor empieza a loguear
// por request, migrar a appendFile (async) o a un logger dedicado.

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

export function describirError(error, contexto = '') {
    // pref -> define desde donde sale el error ([scheduler] o [recolector] o ...)
    const pref = contexto ? `[${contexto}] ` : '';
    // si tiene status, es un error http 
    if (error.status) {
        return `${pref}Error HTTP: ${error.message} (Status: ${error.status}, ${error.statusText})`;
    }
    // si no tiene status, es otro tipo de error (como un dominio inexistente)
    return `${pref}Error: ${error.message}${error.cause ? ` (Causa: ${error.cause.message})` : ''}`;
}