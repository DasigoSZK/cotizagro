// src/scheduler.js
// Scheduler de aprendizaje: registra una tarea diaria con node-cron.
// El proceso debe estar corriendo para que la tarea se dispare.
// Si se cierra, la próxima ejecución se pierde (igual que en un servidor sin proceso vivo).

import cron from 'node-cron';
import { recolectarPrecios } from './recolector.js';
import {log, logError} from './logger.js';

log('Scheduler iniciado. Esperando tareas programadas...');
log('(Ctrl+C para salir. Si el proceso no está corriendo, la tarea se pierde.)');

// Todos los días a las 09:00. 
// Sintaxis de cron: "min hora día-mes mes día-semana"
// cambiar a '* * * * *' para que se ejecute cada 60 segundos (pruebas)
cron.schedule('0 9 * * *', async () => {
    log('▶ Ejecutando recolección programada...');
    try {
        await recolectarPrecios();
        log('✅ Recolección completada.');
    } catch (error) {
        if (error.status) {
            logError(`❌ [scheduler] Error HTTP: ${error.message} (Status: ${error.status}, ${error.statusText})`);
        } else {
            logError(`❌ [scheduler] Recolección falló: ${error.message}${error.cause ? ` (Causa: ${error.cause.message})` : ''}`);
        }
    }
});