import test from 'node:test';
import assert from 'node:assert/strict';
import {formatearPrecio, formatearFecha, armarTabla} from '../src/formato.js';

// 1. Test de formatearPrecio con valores normales
test('formatearPrecio: agrega $ y separador de miles', ()=>{
    assert.equal(formatearPrecio(6480), '$ 6.480');
    assert.equal(formatearPrecio(1234567), '$ 1.234.567');
});

// 2. Test de formatearPrecio con valores null
test('formatearPrecio: null devuelve "sin ventas"', ()=>{
    assert.equal(formatearPrecio(null), 'sin ventas');
});

// 3. Test de formatearFecha
test('formatearFecha: convierte UTC a hora argentina', ()=>{
    assert.equal(formatearFecha('2026-11-30T23:18:01.045Z'), '30/11/2026 20:18')
});

// 4. Test de armarTabla -> ¿contiene el título y fecha formateada?
test('armarTabla: contiene el título y la fecha formateada', () => {
    const grupo = {
        unidad: '$/kg',
        categorias: [
            { nombre: 'Vacas', actual: 1000, promedio: 1100, minimo: 900, maximo: 1200 }
        ]
    };
    const tabla = armarTabla('FAENA', grupo, '2026-11-30T23:18:01.045Z');

    assert.match(tabla, /FAENA/);
    assert.match(tabla, /\$\/kg/);
    assert.match(tabla, /30\/11\/2026 20:18/);
});

// 5. test de armarTabla -> ¿contiene los headers?
test('armarTabla: contiene headers de columnas', () => {
    const grupo = { unidad: '$/kg', categorias: [{ nombre: 'A', actual: 1, promedio: 1, minimo: 1, maximo: 1 }] };
    const tabla = armarTabla('X', grupo, '2026-11-30T00:00:00Z');

    assert.match(tabla, /Categoría/);
    assert.match(tabla, /Actual/);
    assert.match(tabla, /Promedio/);
    assert.match(tabla, /Mínimo/);
    assert.match(tabla, /Máximo/);
});

// 6. test de armarTabla -> ¿null se convierte en "sin ventas"?
test('armarTabla: muestra "sin ventas" cuando actual es null', () => {
    const grupo = {
        unidad: '$/kg',
        categorias: [
            { nombre: 'Novillitos', actual: null, promedio: 4645, minimo: 4600, maximo: 4690 }
        ]
    };
    const tabla = armarTabla('FAENA', grupo, '2026-11-30T00:00:00Z');

    assert.match(tabla, /sin ventas/);
});