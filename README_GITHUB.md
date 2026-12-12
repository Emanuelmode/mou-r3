# MOU/R³ · Marco de Observabilidad Útil

**La distancia correcta revela la información útil.**

¿Qué cambia cuando miramos la misma señal con otra escala, ventana o distancia de observación? La [portada](index.html) presenta la hipótesis, las métricas, los controles y el alcance de las observaciones.

## Los tres campos explorados

| Campo | Qué se puede explorar | Origen de lo que se ve |
| --- | --- | --- |
| [CWRU · Rodamientos](cwru-three-scene.html) | Selección de canal y condición, mediana de Ω, valor de k, ventanas y controles disponibles | Resultados procesados de la fase 21 sobre datos del Bearing Data Center de Case Western Reserve University. Son 19 combinaciones con 48 ventanas cada una, 912 en total. El rodamiento y la onda animada son ilustrativos. |
| [ECG · Corazón](ecg-three-scene.html) | Reproducción de 10 ventanas y [comparación de perfiles](ecg-3d-viewer-R3-MOU-fixed.html) | Secuencia sintética y modelos esquemáticos. Los valores de la demo no corresponden a los registros 100 y 214 de MIT-BIH. |
| [EEG · Cerebro](eeg-three-scene.html) | Ritmos, transitorios y artefactos | Cuatro escenarios simulados. Las intensidades de los electrodos son ilustrativas. |

El [laboratorio](mou-lab.html) permite variar los parámetros de una señal sintética y comparar la señal de origen con la observada. Los gráficos de la portada también son didácticos.

## Alcance y trazabilidad

Los resultados de CWRU son exploratorios. Las ventanas de una misma combinación no constituyen ensayos independientes. La web reproduce valores ya procesados. No ejecuta la extracción desde señales crudas ni demuestra validez clínica o capacidad de diagnóstico de fallas.

- [Resultados CWRU por ventana](cwru_observability_data.js)
- [Secuencia sintética de ECG](r3-playback-data.json)
- [Procedencia y límites de los indicadores de ECG](r3-provenance.json)

## Ejecución local

Con Python 3, desde la raíz del repositorio, ejecutá `python -m http.server 8000 --bind 127.0.0.1` y abrí [la portada](http://127.0.0.1:8000/). La vista 3D requiere WebGL 2. Cuando el navegador no lo admite, la web muestra gráficos 2D con los mismos datos y controles de lectura. El sitio es estático y trae sus dependencias locales, incluida [Three.js y su licencia MIT](LICENSE-three.txt). No requiere compilación.

El flujo de publicación de GitHub Pages se encuentra en [pages.yml](https://github.com/Emanuelmode/mou-r3/blob/main/.github/workflows/pages.yml) en la rama `main`.

Sergio Emanuel Duarte Belén · MOU/R³

### Cómo ver las ventanas negativas de CWRU

En el visor de rodamientos elegí **DE48** y abrí **Ventanas**. El caso **B_14** contiene 5 valores de Ω negativos y **IR_14** contiene 7, sobre 48 ventanas en cada caso. Los puntos rosados conservan esos valores. El eje vertical se extiende por debajo de cero cuando corresponde. Para comparar los casos, revisá los límites del eje y los mínimos y máximos de la tabla.
