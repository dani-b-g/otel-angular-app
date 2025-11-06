/**
 * Archivo encargado de inicializar la instrumentación de OpenTelemetry para la aplicación Angular.
 * Se configura un provider de trazas para capturar navegación, fetch/xhr, interacciones de usuario y
 * tareas largas. También se exportan métricas de Web Vitals y logs de errores globales.
 */

import { environment } from "./environments/environment";

// --- Dependencias de trazas ---
import { WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { BatchSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { registerInstrumentations } from "@opentelemetry/instrumentation";
import { DocumentLoadInstrumentation } from "@opentelemetry/instrumentation-document-load";
import { FetchInstrumentation } from "@opentelemetry/instrumentation-fetch";
import { XMLHttpRequestInstrumentation } from "@opentelemetry/instrumentation-xml-http-request";
import { UserInteractionInstrumentation } from "@opentelemetry/instrumentation-user-interaction";
import { LongTaskInstrumentation } from "@opentelemetry/instrumentation-long-task";
import { Resource } from "@opentelemetry/resources";

// --- Dependencias de métricas ---
import {
  MeterProvider,
  PeriodicExportingMetricReader,
} from "@opentelemetry/sdk-metrics";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import {
  onCLS,
  onLCP,
  onINP,
  onFCP,
  onTTFB,
  type Metric as WebVitalMetric,
} from "web-vitals";

// --- Dependencias de logs ---
import {
  LoggerProvider,
  BatchLogRecordProcessor,
} from "@opentelemetry/sdk-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";

// Configura el tracer provider para enviar spans al Collector
const tracerProvider = new WebTracerProvider({
  resource: new Resource({
    "service.name": "otel-angular-app",
    "service.version": "0.0.1",
    "deployment.environment": environment.production ? "prod" : "dev",
  }),
});

const traceExporter = new OTLPTraceExporter({
  // Ajusta la URL al endpoint de tu Collector OTLP HTTP
  url: "http://localhost:4318/v1/traces",
});
tracerProvider.addSpanProcessor(new BatchSpanProcessor(traceExporter));
tracerProvider.register();

// Registra las instrumentaciones disponibles en web
registerInstrumentations({
  instrumentations: [
    new DocumentLoadInstrumentation(),
    new FetchInstrumentation({
      // Propaga los headers W3C traceparent/tracestate en todas las solicitudes
      propagateTraceHeaderCorsUrls: [/./],
    }),
    new XMLHttpRequestInstrumentation(),
    new UserInteractionInstrumentation(),
    new LongTaskInstrumentation(),
  ],
});

// Configura el provider de métricas y exporta Web Vitals
const meterProvider = new MeterProvider({
  resource: new Resource({
    "service.name": "otel-angular-app",
    "service.version": "0.0.1",
    "deployment.environment": environment.production ? "prod" : "dev",
  }),
});

const metricExporter = new OTLPMetricExporter({
  url: "http://localhost:4318/v1/metrics",
});
const metricReader = new PeriodicExportingMetricReader({
  exporter: metricExporter,
  exportIntervalMillis: 10000, // exporta cada 10 s
});
meterProvider.addMetricReader(metricReader);

const meter = meterProvider.getMeter("web-vitals");

// Crea instrumentos para las Web Vitals: contadores e histogramas
const vitalCounters: Record<
  string,
  ReturnType<typeof meter.createCounter>
> = {};
const vitalHistograms: Record<
  string,
  ReturnType<typeof meter.createHistogram>
> = {};

["cls", "lcp", "inp", "fcp", "ttfb"].forEach((name) => {
  vitalCounters[name] = meter.createCounter(`web_vital_${name}_count`, {
    description: `Número de veces que se midió ${name.toUpperCase()}`,
  });
  vitalHistograms[name] = meter.createHistogram(`web_vital_${name}_value`, {
    description: `Valor de la métrica ${name.toUpperCase()}`,
  });
});

// Función genérica de reporte para cada Web Vital
function reportVital(name: string) {
  return (metric: WebVitalMetric) => {
    vitalCounters[name].add(1);
    vitalHistograms[name].record(metric.value);
  };
}

// Inicializa la medición de Web Vitals
onCLS((m: WebVitalMetric) => {});
onLCP((m: WebVitalMetric) => {});
onINP((m: WebVitalMetric) => {});
onFCP((m: WebVitalMetric) => {});
onTTFB((m: WebVitalMetric) => {});

// Configura logs: captura errores globales y reenvía al Collector
const loggerProvider = new LoggerProvider({
  resource: new Resource({
    "service.name": "otel-angular-app",
    "service.version": "0.0.1",
    "deployment.environment": environment.production ? "prod" : "dev",
  }),
});

const logExporter = new OTLPLogExporter({
  url: "http://localhost:4318/v1/logs",
});
loggerProvider.addLogRecordProcessor(new BatchLogRecordProcessor(logExporter));

const logger = loggerProvider.getLogger("browser");

// Captura errores no manejados en el navegador y los reporta como logs
window.addEventListener("error", (event) => {
  logger.emit({
    body: `Error: ${event.message}`,
    severityNumber: 17, // ERROR
  });
});

window.addEventListener(
  "unhandledrejection",
  (event: PromiseRejectionEvent) => {
    logger.emit({
      body: `UnhandledRejection: ${String(event.reason)}`,
      severityNumber: 17,
    });
  }
);

// El archivo no exporta nada, simplemente ejecuta la inicialización al importarse desde main.ts.
