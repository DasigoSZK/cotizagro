import config from './config.js';
import {writeFile, rename} from 'node:fs/promises';
import path from 'node:path';
import {armarPrecios} from './calculos.js';
import {fileURLToPath} from 'node:url';
import {log, logError} from './logger.js';

// Función para obtener un JSON desde una URL
export async function obtenerJSON(url) {

    const res = await fetch(url);

    if (!res.ok) {
        const error = new Error("Error HTTP.");
        error.status = res.status;
        error.statusText = res.statusText ? res.statusText : "No se proporcionó un mensaje de error.";
        throw error;
    }

    const data = await res.json();

    return data;
}



// Función para pedir datos a los endpoints y escribir "precios.json"
export async function recolectarPrecios(){

    // 1. Pedir datos a los 4 endpoints y guardar los "data" en un objeto
    let dataCrudo = await Promise.all(

        Object.entries(config.urls).map(async ([clave, valor])=>{
            const res = await obtenerJSON(valor);

            // Validar la forma de la respuesta antes de usarla
            if (!Array.isArray(res.data)) {
                throw new Error(`La respuesta de '${clave}' no trae un array 'data'`);
            }
            
            return [clave, res.data];
        })
    );

    dataCrudo = Object.fromEntries(dataCrudo);

    // 2. Armar el objeto final que va en precios.json
    const precios = armarPrecios(dataCrudo, new Date().toISOString());


    // 3. Crear/reescribir el archivo "precios.json"
    // Nota - "Escritura atómica": 
    //    - escribir en archivo temporal, después renombrar.
    //    - writeFile NO es atómico: si el proceso muere a mitad, el archivo queda a medias.
    //    - rename SÍ es atómico en el mismo filesystem: el archivo final siempre
    //      es "el viejo completo" o "el nuevo completo", nunca intermedio.
    //    - Si algo falla antes del rename, precios.json queda intacto (datos del día anterior).
    const tmpPath = path.join(config.paths.dataDir, 'precios.tmp.json');
    const jsonStr = JSON.stringify(precios, null, 2);

    await writeFile(tmpPath, jsonStr, 'utf8');
    await rename(tmpPath, config.paths.preciosPath);
}

// --------------------------------------------------------------------


if(process.argv[1] === fileURLToPath(import.meta.url)){
    try {
        await recolectarPrecios();
        log('precios.json actualizado correctamente.');
    } catch (error) {
        if (error.status) {
            logError(`Error HTTP: ${error.message} (Status: ${error.status}, ${error.statusText})`);
        } else {
            logError(`Error en el recolector: ${error.message}${error.cause ? ` (Causa: ${error.cause.message})` : ''}`);
        }

        // process.exitCode -> establece que el proceso debe terminar con código 1 (pero no mata el proceso automáticamente)
        // echo $? imprime el "exit code" del último comando
        process.exitCode = 1;
    }    
}







