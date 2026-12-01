import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import config from './config.js';

// PUERTO
// nullish coalescing -> "??" -> elija el 2do valor solo si el 1ero es ESTRICTAMENTE "null" o "undefined"
const PORT = process.env.PORT ?? 3000;

// HELPER
function responderJSON(res, status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

// SERVER
const server = createServer(async (req, res) => {

    try {
        // 0. Construye la URL "manualmente"
        const url = new URL(req.url, `http://${req.headers.host}`);

        // 1. Validar método
        if (req.method !== 'GET') {
            return responderJSON(res, 405, { error: `Método ${req.method} no permitido` });
        }

        // 2. Routing por URL
        if(url.pathname === '/precios'){
            
            try {
                const raw = await readFile(config.paths.preciosPath, 'utf8');
                const preciosJSON = JSON.parse(raw);
                responderJSON(res, 200, preciosJSON);
            } catch (error) {
                if (error.code === 'ENOENT') {
                    return responderJSON(res, 503, {
                       error: 'Datos no disponibles. Corré el recolector primero.'
                    });
                }
                throw error;   // ← JSON corrupto, permisos, etc. → cae en el catch externo → 500
            }
            return;

        }

        // 3. Si ninguna ruta coincida
        responderJSON(res, 404, {error: 'Ruta no encontrada'});

    } catch (error) {
        
        responderJSON(res, 500, {
            // En producción: { error: 'Error interno' } — sin detalles
            // En desarrollo: mostramos el mensaje para debuggear
            error: `Error interno: ${error.message}`
        });
    }
    

});

server.listen(PORT, ()=>{
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});