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
    paths: [
      'password',
      '*.password',
      '*.*.password',
      'token',
      '*.token',
      '*.*.token',
      'refreshToken',
      '*.refreshToken',
      'accessToken',
      '*.accessToken',
      'secret',
      '*.secret',
      '*.*.secret',
      'apiKey',
      '*.apiKey',
      'encryptedSecret',
      '*.encryptedSecret',
      'authorization',
      'headers.authorization',
      'req.headers.authorization',
      'cookie',
      'headers.cookie',
      'req.headers.cookie',
      'set-cookie',
      'headers["set-cookie"]',
      'req.headers["set-cookie"]',
      'stripe-signature',
      'headers["stripe-signature"]',
      'req.headers["stripe-signature"]',
    ],
    censor: '[REDACTED]',
  },
});

export function createLogger(correlationId: string): pino.Logger {
  return baseLogger.child({ correlationId });
}

export { baseLogger as logger };
