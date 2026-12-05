# Documento de diseño — Cotizagro

> Fecha: 05/12/2026
> Versión: 1.0

---

## 1. Descripción

Proyecto de consola (CLI) que muestra un resumen de los precios de hacienda bovina en Argentina, agrupados por:

- Destino (invernada o faena).
- Categoría y peso del animal.

Un recolector obtiene los precios de la fuente una vez por día y los guarda en un archivo JSON. Un servidor entrega esos datos y un cliente de consola los muestra.

## 2. Objetivo de aprendizaje

Practicar los temas del curso de fundamentos de Node.js de jonmircha y los conceptos básicos del backend:

- Iniciar un proyecto con Node: `npm init`, `package.json`, dependencias de producción y de desarrollo, scripts personalizados.
- Uso de npm: `install`, `install -D`, `package-lock.json`, versionado semántico.
- Módulos nativos de Node: `fs/promises`, `path`, `readline/promises`, `http`.
- Dependencias sencillas de terceros: `chalk` (colores), `node-cron` (scheduler).
- Objetos globales de Node: `globalThis`, `process`, `process.env`, `process.argv`.
- Solicitudes HTTP con `fetch` y `async/await`.
- Un servidor con el módulo nativo `http`, sin frameworks.
- Separar responsabilidades: obtener datos, guardarlos, entregarlos y mostrarlos.
- Test runner nativo: `node --test` con `node:test` y `node:assert/strict`.
- Escritura atómica de archivos con `fs.rename`.
- JSDoc para documentar funciones.
- `Promise.all` vs `Promise.allSettled`.

## 3. Alcance

**Sí hace (v1):**

- Obtiene los precios de la fuente una vez por día y los guarda procesados.
- Muestra, para cada categoría simplificada: precio actual, promedio, mínimo y máximo.
- Muestra la unidad de cada grupo ($/kg o $/cabeza) y la fecha de actualización de los datos.
- Puede programarse con `node-cron` para correr diariamente.

**No hace (por ahora):**

- Tendencia alcista o bajista.
- Cotización del dólar oficial y blue.
- Historial propio de precios (solo se guarda la última consulta).
- CRUD de la hacienda del productor (registrar, listar, actualizar y eliminar animales o tropas).

## 4. Fuente de datos

Fuente: API interna no documentada de deCampoaCampo. Es pública (no requiere login), pero puede cambiar sin aviso.

| Endpoint (URL) | Qué devuelve | Unidad |
|---|---|---|
| `https://www.decampoacampo.com/gh_funciones.php?function=getListadoPreciosInvernada&p=1&m=peso` | Invernada: machos | $/kg |
| `https://www.decampoacampo.com/gh_funciones.php?function=getListadoPreciosInvernada&p=2&m=peso` | Invernada: hembras | $/kg |
| `https://www.decampoacampo.com/gh_funciones.php?function=getListadoPreciosInvernada&p=3&m=peso` | Invernada: vientres | $/cabeza |
| `https://www.decampoacampo.com/gh_funciones.php?function=getListadoPreciosGordo` | Faena (Mercado de Cañuelas) | $/kg |

Datos de cada subcategoría que se usan: `categoria`, `cantidad_semana_1/2/3` y `precio_semana_1/2/3`.

- Semana 1: semana en curso (ventana móvil de 7 días que termina el día de la consulta).
- Semana 2: semana pasada.
- Semana 3: semana anterior a la pasada ("repasada").

## 5. Reglas de negocio

### 5.1 Categorías

```
INVERNADA – MACHOS ($/kg)          ← p=1
  Terneros hasta 160 kg            ← Terneros -160 Kg.
  Terneros 160-260 kg              ← Terneros 160-180, 180-200, 200-230, 230-260 Kg.
  Novillitos 260-300 kg            ← Novillitos 260-300 Kg.
  Novillitos +300 kg               ← Novillitos +300 Kg.

INVERNADA – HEMBRAS ($/kg)         ← p=2
  Terneras hasta 150 kg            ← Terneras -150 Kg.
  Terneras 150-210 kg              ← Terneras 150-170, 170-190, 190-210 Kg.
  Vaquillonas 210-290 kg           ← Vaquillonas 210-250, 250-290 Kg.
  Vaquillonas +290 kg              ← Vaquillonas +290 Kg.

INVERNADA – VIENTRES ($/cabeza)    ← p=3
  Vaquillonas (entorar / preñadas) ← Vaquillonas Para Entorar, Vaquillonas Preñadas
  Vacas preñadas                   ← Vacas Nuevas, 1/2 diente y CUT Preñadas
  Vacas con cría                   ← Vacas Nuevas, 1/2 diente y CUT con cría
  Vacas de invernada               ← Vacas de Invernada

FAENA ($/kg)                       ← getListadoPreciosGordo
  Novillitos hasta 390 kg          ← Novillitos hasta 390 Kg.
  Novillos 391-490 kg              ← Novillitos 391/430, Novillos 431/460, Novillos 461/490 Kg.
  Vaquillonas hasta 390 kg         ← Vaquillonas hasta 390 Kg.
  Vacas                            ← Vacas Buenas, Vacas Regulares, Vacas Conserva
```

### 5.2 Cálculos

Todas las categorías usan **la misma fórmula**, tengan una o varias subcategorías.

**Paso 1: precio ponderado de cada semana (PW).** Para cada semana `s` (1, 2 y 3):

```
PW_s = Σ (precio_semana_s × cantidad_semana_s) / Σ cantidad_semana_s
```

Si el grupo tiene una sola subcategoría, PW_s es directamente su precio de esa semana.

**Paso 2: datos que se muestran.**

- **Actual:** `PW_1`
- **Promedio:** `(PW_1 + PW_2 + PW_3) / 3`
- **Mínimo:** `min(PW_1, PW_2, PW_3)`
- **Máximo:** `max(PW_1, PW_2, PW_3)`

**Redondeo:** los cuatro valores se guardan redondeados a pesos enteros.

**Semanas sin ventas:** si en una semana la suma de cantidades del grupo es 0, esa semana no se usa. Promedio, mínimo y máximo se calculan con las semanas que sí tienen ventas. Si la semana 1 no tiene ventas, "actual" se guarda como `null`.

### 5.3 Exclusiones

Se descartan de la fuente:

- `cotizacion_*` (dólar): funcionalidad futura.
- `precio_*_usd`, `precio_*_blue`: se guardan solo los precios en pesos.
- `*_formatted`: se guardan números sin formato; el formato se aplica al mostrar.
- `variacion_*`: no se usan en la v1 (sin tendencia).
- Categorías "Holando": raza lechera, fuera del alcance.

## 6. Formato de los datos guardados (precios.json)

Se guarda **solo la última consulta**. Cada ejecución del recolector reemplaza el archivo completo.

Ejemplo (valores calculados con datos reales del 09/11/2026; se muestran algunas categorías):

```json
{
  "actualizado": "2026-11-10T09:00:00.000Z",
  "invernada": {
    "machos": {
      "unidad": "$/kg",
      "categorias": [
        { "nombre": "Terneros hasta 160 kg", "actual": 6490, "promedio": 6507, "minimo": 6410, "maximo": 6620 },
        { "nombre": "Terneros 160-260 kg", "actual": 5879, "promedio": 5879, "minimo": 5833, "maximo": 5926 }
      ]
    },
    "hembras": {
      "unidad": "$/kg",
      "categorias": []
    },
    "vientres": {
      "unidad": "$/cabeza",
      "categorias": [
        { "nombre": "Vacas preñadas", "actual": 2075704, "promedio": 2076538, "minimo": 2016641, "maximo": 2137268 }
      ]
    }
  },
  "faena": {
    "unidad": "$/kg",
    "categorias": []
  }
}
```

**Campos:**

- **actualizado:** fecha y hora en que se ejecutó el recolector (`new Date().toISOString()`). El cliente la muestra para que el usuario sepa de cuándo son los datos.
- **invernada / faena:** destinos. Invernada se divide en tres grupos (machos, hembras, vientres); faena es un solo grupo.
- **unidad:** unidad de todos los precios del grupo.
- **categorias:** lista de categorías simplificadas del grupo, en el orden de la sección 5.1.
- **nombre:** nombre de la categoría simplificada.
- **actual, promedio, minimo, maximo:** según la sección 5.2. Siempre con estos mismos nombres, en todos los grupos.

## 7. Componentes

```
[deCampoaCampo: 4 endpoints]
            │  1 vez por día (scheduler)
            ▼
     [Scheduler node-cron] ── dispara ──► [Recolector] ── calcula y guarda ──► [precios.json]
                                              │ lee
                                              ▼
                                         [Servidor http] ◄── pide datos ── [Cliente de consola]
                                              └──────── responde JSON ──────►
```

- **Scheduler:** dispara el recolector una vez por día. Usa `node-cron`, configurable con `process.env.CRON` (default `'0 9 * * *'`, timezone `America/Argentina/Buenos_Aires`). Requiere un proceso vivo.
- **Recolector:** pide los 4 endpoints con `Promise.all` ("todo o nada"), aplica las reglas de la sección 5, escribe `precios.json` de forma atómica (`writeFile` a `.tmp` + `rename`).
- **precios.json:** guarda la última consulta procesada. Funciona como una base de datos mínima.
- **Servidor:** lee `precios.json` en cada request y lo entrega en JSON. No da formato ni muestra nada. Usa `http` nativo, puerto configurable con `process.env.PORT` (default 3000).
- **Cliente de consola:** menú con `readline/promises`, pide los datos al servidor con `fetch`, los presenta legibles (tabla formateada, `Intl.NumberFormat` con locale es-AR, colores con `chalk`).
- **Logger:** helper compartido por recolector y scheduler. Escribe en stdout/stderr con timestamp ISO: `log`, `logError`, `describirError`.
- **formato.js:** funciones puras de presentación (`formatearPrecio`, `formatearFecha`, `armarTabla`), con tests.

## 8. Riesgos

| Qué puede salir mal | Qué hace el programa |
|---|---|
| La fuente no responde (sin internet o caída) | El recolector usa `Promise.all`: si un endpoint falla, no se escribe nada. `precios.json` conserva los datos anteriores. El servidor sigue entregando los últimos datos y el cliente muestra su fecha. |
| La fuente cambia la estructura del JSON | `armarGrupo` valida que estén todas las subcategorías; si falta una, lanza un error con el nombre faltante. El recolector valida que `res.data` sea un array antes de procesarlo. |
| El proceso muere a mitad de escritura | Escritura atómica: `writeFile` a `precios.tmp.json` + `rename`. `precios.json` siempre está completo (viejo o nuevo). |
| Una subcategoría o semana sin ventas (cantidad 0) | Se excluye esa semana del cálculo (sección 5.2). Si la semana 1 no tiene ventas, `actual` es `null`. El cliente muestra "sin ventas". |
| Todavía no existe `precios.json` | El servidor responde 503 con `{ error: "Datos no disponibles..." }`. El cliente lo informa. |
| El servidor no está encendido | El cliente captura `ECONNREFUSED` y muestra "No se pudo conectar al servidor". |
| El usuario elige una opción inválida | El cliente vuelve a mostrar el menú. |
| Términos de uso de la fuente | Uso personal y educativo. Para uso comercial futuro: pedir permiso o buscar una fuente oficial. |

## 9. Preguntas abiertas

- Al promediar "Vacas preñadas" se pierde la diferencia entre vaca nueva y CUT. ¿Conviene mostrar el rango entre subcategorías, o una tabla edad × situación?
- ¿"Vacas de invernada" está bien como categoría aparte? Verificar el significado como productor.
- **Acoplamiento:** `cliente.js` depende del formato interno de `armarTabla` (línea 0 = título, línea 1 = headers). Si `armarTabla` cambia su estructura, los colores se rompen sin que ningún test lo detecte. Alternativa: que `armarTabla` devuelva `{ titulo, cabecera, filas }` y el cliente decida cómo pintar cada parte.

## 10. Ideas futuras

- Tendencia alcista o bajista con colores (comparando actual y promedio).
- Mostrar la cantidad de cabezas vendidas como indicador de confianza del precio.
- Historial propio de precios (un registro por día o por semana).
- Cotización del dólar y precios en dólares.
- Definiciones cortas de cada categoría para el productor.
- Tabla de vientres por edad (nueva, 1/2 diente, CUT) × situación (preñada, con cría).
- Menú principal con dos opciones: "Precios de hacienda hoy" y "Mi hacienda".
- CRUD sencillo de la hacienda del productor.
- Pasar el servidor a Express.
- Reemplazar el JSON por una base de datos real.
- Separar `armarTabla` en `{ titulo, cabecera, filas }` para evitar el acoplamiento del cliente.

---

## Cambios respecto a v0.2

1. **Scheduler con `node-cron`** en lugar de un disparador del sistema operativo. Configurable con `process.env.CRON` (default `'0 9 * * *'`), timezone `America/Argentina/Buenos_Aires`. Requiere un proceso vivo (si el proceso no está corriendo a la hora programada, la tarea se pierde).
2. **Logger centralizado** en `src/logger.js`: `log`, `logError`, `describirError`. Timestamp ISO en cada mensaje. Formato de errores unificado entre recolector y scheduler.
3. **Escritura atómica** de `precios.json`: `writeFile` a `precios.tmp.json` + `rename`. El archivo final nunca queda a medias si el proceso muere a mitad de escritura.
4. **Recolector "todo o nada"** con `Promise.all`: si falla un endpoint, no se escribe nada. `precios.json` conserva los datos anteriores.
5. **Validación en `armarGrupo`**: si falta una subcategoría, lanza un error indicando **cuál**. Cumple el riesgo "la fuente cambia la estructura".
6. **Validación de `data` en el recolector**: si la respuesta del endpoint no trae un array `data`, lanza un error explícito con el nombre del grupo.
7. **Cliente de consola** con `readline/promises`, tabla formateada (`Intl.NumberFormat` es-AR, `padEnd`/`padStart`), colores con `chalk`. Menú basado en datos (`OPCIONES`) en lugar de `switch` por número. `try/catch` dentro del `while` para volver al menú después de un error.
8. **`formato.js`** con funciones puras (`formatearPrecio`, `formatearFecha`, `armarTabla`) y tests.
9. **`process.env.PORT`** en servidor y cliente para configurar el puerto. **`process.env.CRON`** en scheduler.
10. **JSDoc** en las funciones exportadas de `calculos.js`.
11. **17 tests** con `node:test` y `node:assert/strict`: 11 de cálculos, 3 de formato, 3 de `armarTabla`.
12. **Estructura del proyecto** ampliada: `src/logger.js`, `src/scheduler.js`, `src/formato.js`, `test/formato.test.js`.
13. **Scripts nuevos** en `package.json`: `recolector`, `scheduler`, `servidor`, `cliente`, `test`, `dev` (`node --watch`).