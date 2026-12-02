// src/scheduler.js
// Scheduler de aprendizaje: registra una tarea diaria con node-cron.
// El proceso debe estar corriendo para que la tarea se dispare.
// Si se cierra, la próxima ejecución se pierde (igual que en un servidor sin proceso vivo).

import cron from 'node-cron';
import { recolectarPrecios } from './recolector.js';
import {log, logError, describirError} from './logger.js';

const CRON = process.env.CRON ?? '0 9 * * *';

log('Scheduler iniciado. Esperando tareas programadas...');
log('(Ctrl+C para salir. Si el proceso no está corriendo, la tarea se pierde.)');

// Todos los días a las 09:00 hora argentina.
// Sintaxis cron: "min hora día-mes mes día-semana"
// (para probar rápido, usar '* * * * *' y volver antes de commitear)
cron.schedule(CRON, async () => {

    log('▶ Ejecutando recolección programada...');

    try {
        await recolectarPrecios();
        log('✅ Recolección completada.');
    } catch (error) {
        logError(describirError(error, 'scheduler'));
    }

}, { timezone: 'America/Argentina/Buenos_Aires' });