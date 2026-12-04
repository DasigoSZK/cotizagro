import {createInterface} from 'node:readline/promises';
import {stdin, stdout} from 'node:process';
import { armarTabla } from './formato.js';

// Variables y constantes
const PORT = process.env.PORT ?? 3000;
const OPCIONES = {
    '1': { titulo: 'INVERNADA - MACHOS', grupo: (precios) => precios.invernada.machos },
    '2': { titulo: 'INVERNADA - HEMBRAS', grupo: (precios) => precios.invernada.hembras },
    '3': { titulo: 'INVERNADA - VIENTRES', grupo: (precios) => precios.invernada.vientres},
    '4': { titulo: 'FAENA', grupo: (precios) => precios.faena }
};
const rl = createInterface({input: stdin, output: stdout});

// Funciones
function mostrarMenu(){
    console.log('COTIZAGRO — Precios de hacienda')
    console.log('  1) Invernada – Machos')
    console.log('  2) Invernada – Hembras')
    console.log('  3) Invernada – Vientres')
    console.log('  4) Faena')
    console.log('  0) Salir')
}

async function obtenerPrecios(){

    let res;
    // 1. fetch con captura de error "no se pudo conectar el servidor"
    try {
        res = await fetch(`http://localhost:${PORT}/precios`);
    } catch (error) {
        throw new Error('No se pudo conectar al servidor...', {cause: error});
    }

    // 2. respuestas con 503
    if(res.status === 503){
        const body = await res.json();
        throw new Error(body.error);
    }

    // 3. todas las demás respuestas "no exitosas"
    if(!res.ok){
        throw new Error(`Error del servidor (HTTP ${res.status})`);
    }

    // 4. fetch exitoso
    return await res.json();
}

// ------------------------------------


// main
async function main(){
    while(true){
        mostrarMenu();
        const opcion = (await rl.question('Elegí una opción: \n')).trim();
        console.log();

        // "0" -> salir
        if(opcion === "0") {
            console.log('Hasta la próxima...');
            rl.close(); 
            return;
        };

        // no existe en OPCIONES -> volver al menu
        if( !Object.hasOwn(OPCIONES, opcion) ){
            console.log(`La opción escogida ('${opcion}') es inválida, intente de nuevo.\n`);
            continue;
        } 

        // existe -> muestra datos
        const seleccionada = OPCIONES[opcion];
        try {
            const precios = await obtenerPrecios();
            const grupo = seleccionada.grupo(precios);
            console.log(armarTabla(seleccionada.titulo, grupo, precios.actualizado));
            await rl.question('\nPresioná Enter para volver al menú...');
            console.log();
        } catch (error) {
            console.error('❌', error.message);
        }
    }
}

main();
