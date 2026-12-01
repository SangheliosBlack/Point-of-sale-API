import { createLogger, format, transports } from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import DatadogWinston from 'datadog-winston';

import loggerConfig from '../config/loggerConfig.js';
import environmentConfig from '../config/environmentConfig.js';

const datadogFormat = format.combine(
  format.timestamp(),
  format.json()
);

const datadogTransport = process.env.DD_API_KEY
  ? new DatadogWinston({
      apiKey: process.env.DD_API_KEY,
      hostname: process.env.DD_HOSTNAME || 'tresga-server',
      service: process.env.DD_SERVICE || 'tresga-server',
      ddsource: 'nodejs',
      intakeRegion: 'us5',
      ddtags: 'env:' + (process.env.DD_ENV || 'development'),
      format: datadogFormat,
    })
  : null;

const fileTransport = new transports.File({
  filename: loggerConfig.fileLogger,
  format: format.combine(
    format.errors({ stack: true }),
    format.timestamp({ format: loggerConfig.loggerFormat }),
    format.align(),
    format.printf(
      (info) => `[${info.timestamp}] ${info.level}: ${info.message}`
    )
  ),
});

const rotateFile = new DailyRotateFile({
  filename: loggerConfig.rotateFileLogger,
  datePattern: loggerConfig.rotateDatePattern,
  zippedArchive: true,
  maxSize: loggerConfig.rotateMaxSize,
  maxFiles: loggerConfig.rotateMaxDays,
  format: format.combine(
    format.errors({ stack: true }),
    format.timestamp({ format: loggerConfig.loggerFormat }),
    format.align(),
    format.printf(
      (info) =>
        `[${info.timestamp}] ${info.level}: ${info.message} ${
          info.stack ? '\n ' + info.stack : ''
        }`
    )
  ),
});

const consoleTransport = new transports.Console({
  format: format.combine(
    format.errors({ stack: true }),
    format.colorize(),
    format.timestamp({ format: loggerConfig.loggerFormat }),
    format.align(),
    format.printf(
      (info) =>
        `[${info.timestamp}] ${info.level}: ${info.message} ${
          info.stack ? '\n ' + info.stack : ''
        }`
    )
  ),
});

const activeTransports = environmentConfig.environment === 'production'
  ? [consoleTransport, rotateFile]
  : [consoleTransport, fileTransport];

if (datadogTransport) activeTransports.push(datadogTransport);

const logger = createLogger({
  transports: activeTransports,
  exitOnError: false,
});

export default logger;
