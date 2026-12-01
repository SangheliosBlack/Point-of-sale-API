import 'dotenv/config';
import tracer from 'dd-trace';

tracer.init({
  logLevel: process.env.DD_TRACE_LOG_LEVEL || 'error',
  startupLogs: false,
  logInjection: true,
  runtimeMetrics: true,
  agentless: true,
  site: process.env.DD_SITE || 'us5.datadoghq.com',
  service: process.env.DD_SERVICE || 'server-template',
  env: process.env.DD_ENV || process.env.NODE_ENV || 'development',
  version: process.env.DD_VERSION || '1.0.0',
  experimental: {
    exporter: 'datadog',
  },
});

export default tracer;
