import pino from 'pino';

const isProduction = process.env.NODE_ENV === 'production';

const baseLogger = pino({
  level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
  transport: isProduction ? undefined : { target: 'pino-pretty' },
  formatters: {
    level(label) {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: ['password', 'token', 'refreshToken', 'accessToken', 'secret'],
    censor: '[REDACTED]',
  },
});

export function createLogger(correlationId: string): pino.Logger {
  return baseLogger.child({ correlationId });
}

export { baseLogger as logger };
