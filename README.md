# OTEL Angular 19 Sample Project

Este repositorio contiene un proyecto **Angular 19** minimalista configurado para enviar trazas, métricas y logs automáticamente a tu stack de observabilidad utilizando OpenTelemetry. Incluye un `docker‑compose.yml` con un Collector OTEL, Tempo, Loki, Prometheus y Grafana listos para usar. 

## Contenido

- **Angular 19 App** en `src/` con instrumentación automática de trazas, métricas y logs.
- **`docker‑compose.yml`** para levantar Collector, Tempo, Loki, Prometheus y Grafana.
- **Dashboards de Grafana** de ejemplo en `grafana/dashboards`.

## Cómo usar

1. **Instalar dependencias** (requiere internet):

   ```bash
   npm install
   ```

2. **Arrancar el stack de observabilidad**:

   ```bash
   docker compose up -d
   ```

   Esto levanta el Collector en `localhost:4318`, Tempo en `localhost:3200`, Loki en `localhost:3100`, Prometheus en `localhost:9090` y Grafana en `localhost:3000` (usuario `admin`, contraseña `admin`).

3. **Iniciar la aplicación Angular**:

   ```bash
   npm start
   ```

   La aplicación se servirá en `http://localhost:4200`. Navega por ella, realiza peticiones XHR o fetch y observa los datos aparecer en Tempo/Loki/Grafana.

4. **Importar dashboards** (opcional):

   Dentro de Grafana, importa los archivos JSON de `grafana/dashboards` para visualizar Web Vitals, latencias de red, trazas y logs correlados.

## Notas de Instrumentación

La instrumentación se realiza en `src/main.ts` y `src/otel.ts`. Se utilizan las instrumentaciones de OpenTelemetry para:

- Carga de documento (`DocumentLoadInstrumentation`)
- XHR/Fetch (`XMLHttpRequestInstrumentation` y `FetchInstrumentation`)
- Interacciones de usuario (`UserInteractionInstrumentation`)
- Tareas largas (`LongTaskInstrumentation`)

Además, se capturan las [Web Vitals](https://web.dev/vitals/) (LCP, CLS, INP, FCP, TTFB) como métricas y se envían errores no capturados como logs. Todos los datos se exportan mediante OTLP HTTP al Collector.

Consulta el código para más detalles y ajusta los `service.name`, `service.version` y la URL del Collector según tu entorno.