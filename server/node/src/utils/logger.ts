import winston from 'winston';
import path from 'path';
import { LOG_DIR } from './constants';

const getCurrentTime = () => {
  const now = new Date();
  return now.toISOString().replace(/[-:T.]/g, '').slice(0, 14);
};

const setupLogger = (name: string = 'bili2mind') => {
  const currentTime = getCurrentTime();
  const logFilename = `err-${currentTime}.log`;
  const logPath = path.join(LOG_DIR, logFilename);

  const logger = winston.createLogger({
    level: 'info',
    defaultMeta: { service: name },
    transports: [
      new winston.transports.File({
        filename: logPath,
        level: 'error',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.printf((info) => {
            const { timestamp, level, message, service } = info;
            return `${timestamp} - ${service} - ${level.toUpperCase()} - ${message}`;
          })
        ),
      }),
      new winston.transports.Console({
        level: 'info',
        format: winston.format.combine(
          winston.format.printf((info) => {
            return String(info.message);
          })
        ),
      }),
    ],
  });

  return logger;
};

export const logger = setupLogger();
