import test from 'node:test';
import assert from 'node:assert/strict';
import {formatearPrecio, formatearFecha} from '../src/formato.js';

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