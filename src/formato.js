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

export function armarTabla(titulo, grupo, actualizado){

    // INVERNADA - MACHOS ($/kg)                         Actualizado: 30/11/2026 20:18

    // Categoría                        Actual      Promedio      Mínimo      Máximo
    // Terneros hasta 160 kg            $ 6.780       $ 6.640       $ 6.470       $ 6.780
    // Terneros 160-260 kg              $ 5.914       $ 5.897       $ 5.862       $ 5.915
    // Novillitos 260-300 kg            $ 5.130       $ 5.223       $ 5.130       $ 5.280
    // Novillitos +300 kg               $ 5.150       $ 5.070       $ 4.990       $ 5.150

    // 1. Armar titulo      -> "INVERNADA - MACHOS ($/kg)                         Actualizado: 30/11/2026 20:18"
    const tituloTablaParte2 = `Actualizado: ${formatearFecha(actualizado)}`;
    const tituloTablaParte1 = `${titulo} (${grupo.unidad})`.padEnd(80-tituloTablaParte2.length);
    const tituloTabla = tituloTablaParte1 + tituloTablaParte2 + '\n';

    // 2. Armar encabezados -> "Categoría                        Actual      Promedio      Mínimo      Máximo"
    const anchoMaxCat = Math.max('Categoría'.length, ...grupo.categorias.map((cat) => {return cat.nombre.length}));
    const cabeceraTabla = `${'Categoría'.padEnd(anchoMaxCat)} ${'Actual'.padStart(12)} ${'Promedio'.padStart(12)} ${'Mínimo'.padStart(12)} ${'Máximo'.padStart(12)}\n`;

    // 3. Armar cuerpo      -> "Terneros hasta 160 kg            $ 6.780       $ 6.640       $ 6.470       $ 6.780"
    const cuerpoTabla = grupo.categorias.map(cat => {
        const cNombre = cat.nombre.padEnd(anchoMaxCat);
        const pActual = formatearPrecio(cat.actual).padStart(12);
        const pPromedio = formatearPrecio(cat.promedio).padStart(12);
        const pMinimo = formatearPrecio(cat.minimo).padStart(12);
        const pMaximo = formatearPrecio(cat.maximo).padStart(12);
        return `${cNombre} ${pActual} ${pPromedio} ${pMinimo} ${pMaximo}`;
    }).join('\n');
    
    // 4. Armar tabla
    return tituloTabla + cabeceraTabla + cuerpoTabla;

}

