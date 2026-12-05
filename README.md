# Cotizagro

CLI que muestra un **resumen de los precios** de hacienda bovina en Argentina, agrupados por:
- destino (invernada/faena)
- categoría (ternero / novillo / vaca / ...). 

Recolecta los datos de la web **"deCampoaCampo"** una vez al día, los sirve por HTTP y los muestra en consola.

## 1. Requisitos

- Node.js **20.11.0 o superior** (usa `import.meta.dirname`)
<br><br>

## 2. Instalación

```bash
git clone https://github.com/DasigoSZK/cotizagro.git ./cotizagro
cd cotizagro
npm install
```
<br><br>

## 3. Uso

**1. Recolectar precios**<br>
Manda solicitudes https a 4 endpoints y escribe los datos procesados en `data/precios.json`.
Nota: el proyecto incluye un "scheduler" para hacer la recolección automáticamente, pero para pruebas locales se usa el recolector manualmente.
```bash
npm run recolector
```

**2. Levantar el servidor**<br>
Sirve `precios.json` en `http://localhost:3000/precios`.
```bash
npm run servidor
```

**3. Abrir el cliente**<br>
En otra terminal, ejecutar el cliente para abrir el menú interactivo.
```bash
npm run cliente
```

**4.1. Scheduler diario (opcional)**<br>
Ejecuta el `recolector` de manera automática a las 09:00 ART (solo funcional en un servidor hosteado real).
```bash
npm run scheduler                       # todos los días a las 09:00 ART
```

**4.2. Scheduler para pruebas (opcional)**<br>
Ejecuta el `recolector` de manera automática cada 1 minuto. Útil para probar el funcionamiento del recolector.
```bash
CRON="* * * * *" npm run scheduler      # para pruebas: recolecta cada 1 minuto
```

**5. Test**<br>
Ejecuta los test del proyecto
```bash
npm test
```
<br><br>

## 4. Estructura del proyecto
```bash
06_cotizagro/
├── src/
│   ├── calculos.js       # "helpers" del recolector -> precioPonderado, resumenGrupo, armarGrupo, armarPrecios
│   ├── categorias.js     # objeto plantilla con estructura de categorías simplificadas
│   ├── config.js         # URLs y rutas
│   ├── recolector.js     # pide los endpoints y escribe precios.json
│   ├── scheduler.js      # tarea diaria con node-cron
│   ├── servidor.js       # servidor http nativo
│   ├── cliente.js        # menú interactivo
│   ├── formato.js        # "helpers" del cliente -> formatearPrecio, formatearFecha, armarTabla
│   └── logger.js         # log y logError con timestamp
├── test/
│   ├── calculos.test.js
│   └── formato.test.js
├── data/
│   └── precios.json      # output del recolector
├── docs/
│   └── doc_diseno.md
├── package.json
└── README.md
```
<br><br>

## 5. Fuente de los datos
API interna **no documentada** de "deCampoaCampo". Es pública, pero puede cambiar sin aviso.
Uso personal y educativo.
<br><br>

## 6. Licencia
Proyecto de carácter **personal y educativo**, proporcionado **"tal cual" (`as is`)**, sin garantías de ningún tipo ni compromiso de mantenimiento.

- **Código del repositorio:**  
Este código se distribuye bajo la licencia **MIT**.  
- **Datos recolectados:**  
los precios provienen de una fuente externa (*deCampoaCampo*); esta sección aplica únicamente al código de este proyecto y no otorga derechos sobre los datos de terceros.


Listo. Quedó sumada la aclaración de `PORT` en el punto **2. Levantar el servidor**, corregido `npm run scheduler` en minúsculas en el punto **4.2** y completada la sección **6. Licencia**.

```markdown
# Cotizagro

CLI que muestra un **resumen de los precios** de hacienda bovina en Argentina, agrupados por:
- destino (invernada/faena)
- categoría (ternero / novillo / vaca / ...). 

Recolecta los datos de la web **"deCampoaCampo"** una vez al día, los sirve por HTTP y los muestra en consola.

## 1. Requisitos

- Node.js **20.11.0 o superior** (usa `import.meta.dirname`)
<br><br>

## 2. Instalación

```bash
git clone [https://github.com/DasigoSZK/cotizagro.git](https://github.com/DasigoSZK/cotizagro.git) ./cotizagro
cd cotizagro
npm install

```





## 3. Uso

**1. Recolectar precios**




Manda solicitudes https a 4 endpoints y escribe los datos procesados en `data/precios.json`.
Nota: el proyecto incluye un "scheduler" para hacer la recolección automáticamente, pero para pruebas locales se usa el recolector manualmente.

```bash
npm run recolector

```

**2. Levantar el servidor**




Sirve `precios.json` en `http://localhost:3000/precios` por defecto. Podés cambiar el puerto con la variable de entorno `PORT`.

```bash
npm run servidor

```

```bash
PORT=4000 npm run servidor              # opcional: usa otro puerto (por defecto: 3000)

```

**3. Abrir el cliente**




En otra terminal, ejecutar el cliente para abrir el menú interactivo.

```bash
npm run cliente

```

**4.1. Scheduler diario (opcional)**




Ejecuta el `recolector` de manera automática a las 09:00 ART (solo funcional en un servidor hosteado real).

```bash
npm run scheduler                       # todos los días a las 09:00 ART

```

**4.2. Scheduler para pruebas (opcional)**




Ejecuta el `recolector` de manera automática cada 1 minuto. Útil para probar el funcionamiento del recolector.

```bash
CRON="* * * * *" npm run scheduler      # para pruebas: recolecta cada 1 minuto

```

**5. Test**




Ejecuta los test del proyecto

```bash
npm test

```





## 4. Estructura del proyecto

```bash
06_cotizagro/
├── src/
│   ├── calculos.js       # "helpers" del recolector -> precioPonderado, resumenGrupo, armarGrupo, armarPrecios
│   ├── categorias.js     # objeto plantilla con estructura de categorías simplificadas
│   ├── config.js         # URLs y rutas
│   ├── recolector.js     # pide los endpoints y escribe precios.json
│   ├── scheduler.js      # tarea diaria con node-cron
│   ├── servidor.js       # servidor http nativo
│   ├── cliente.js        # menú interactivo
│   ├── formato.js        # "helpers" del cliente -> formatearPrecio, formatearFecha, armarTabla
│   └── logger.js         # log y logError con timestamp
├── test/
│   ├── calculos.test.js
│   └── formato.test.js
├── data/
│   └── precios.json      # output del recolector
├── docs/
│   └── doc_diseno.md
├── package.json
└── README.md

```





## 5. Fuente de los datos

API interna **no documentada** de "deCampoaCampo". Es pública, pero puede cambiar sin aviso.
Uso personal y educativo.






## 6. Licencia

Proyecto de carácter **personal y educativo**, proporcionado **"tal cual" (`as is`)**, sin garantías de ningún tipo ni compromiso de mantenimiento.

* **Código del repositorio:**
Este código se distribuye bajo la licencia **MIT**.
* **Datos recolectados:**
los precios provienen de una fuente externa (*deCampoaCampo*); esta sección aplica únicamente al código de este proyecto y no otorga derechos sobre los datos de terceros.

```