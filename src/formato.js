// Funciones puras para formatear valores antes de mostrarlos en consola (cliente)

// Objeto nativo - formatea números a precios/monedas/procentajes/... según la región
const formatARG = Intl.NumberFormat('es-AR');

export function formatearPrecio(valor){

    if(valor === null) return 'sin ventas';
    return '$ ' + formatARG.format(valor);
}

export function formatearFecha(iso){

    const fecha = new Date(iso);
    // timeZone explícito para que la hora no cambie en otros países
    return fecha.toLocaleString('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).replace(',', '');

}