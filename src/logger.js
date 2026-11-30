// src/logger.js
// Logger simple: prefija cada mensaje con la fecha/hora en formato ISO.
// `log`     → console.log   → stdout (mensajes normales)
// `logError` → console.error → stderr (errores)

export function log(msg) {
    console.log(`[${new Date().toISOString()}] ${msg}`);
}

export function logError(msg) {
    console.error(`[${new Date().toISOString()}] ${msg}`);
}