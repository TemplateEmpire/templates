// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

const createTransportMock = vi.hoisted(() => vi.fn());
const sendMailMock = vi.hoisted(() => vi.fn());
const loggerMock = vi.hoisted(() => ({
  info: vi.fn(),
  error: vi.fn(),
}));

vi.mock('nodemailer', () => ({
  default: {
    createTransport: createTransportMock,
  },
}));

vi.mock('@/lib/logger', () => ({
  logger: loggerMock,
}));

const originalEnv = {
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  SMTP_FROM: process.env.SMTP_FROM,
};

async function loadEmailModule() {
  vi.resetModules();
  createTransportMock.mockReturnValue({
    sendMail: sendMailMock,
  });
  return import('@/lib/email');
}

afterEach(() => {
  process.env.SMTP_HOST = originalEnv.SMTP_HOST;
  process.env.SMTP_PORT = originalEnv.SMTP_PORT;
  process.env.SMTP_USER = originalEnv.SMTP_USER;
  process.env.SMTP_PASS = originalEnv.SMTP_PASS;
  process.env.SMTP_FROM = originalEnv.SMTP_FROM;
  createTransportMock.mockReset();
  sendMailMock.mockReset();
  loggerMock.info.mockReset();
  loggerMock.error.mockReset();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('email helpers', () => {
  it('logs and skips sending email when SMTP is not configured', async () => {
    delete process.env.SMTP_HOST;
    vi.stubEnv('NODE_ENV', 'development');

    const { sendEmail } = await loadEmailModule();
    await sendEmail({
      to: 'dev@example.com',
      subject: 'Hello',
      html: '<p>hi</p>',
    });

    expect(createTransportMock).not.toHaveBeenCalled();
    expect(loggerMock.info).toHaveBeenCalledWith(
      { subject: 'Hello' },
      'Email (dev mode - not sent)',
    );
  });

  it('fails closed in production when SMTP is not configured', async () => {
    delete process.env.SMTP_HOST;
    vi.stubEnv('NODE_ENV', 'production');

    const { sendEmail } = await loadEmailModule();
    await expect(
      sendEmail({
        to: 'dev@example.com',
        subject: 'Hello',
        html: '<p>hi</p>',
      }),
    ).rejects.toThrow('SMTP_HOST is required in production');

    expect(createTransportMock).not.toHaveBeenCalled();
    expect(loggerMock.info).not.toHaveBeenCalled();
  });

  it('includes plain-text email previews only in explicit dev mode', async () => {
    delete process.env.SMTP_HOST;
    vi.stubEnv('NODE_ENV', 'development');

    const { sendEmail } = await loadEmailModule();
    await sendEmail({
      to: 'dev@example.com',
      subject: 'Magic link',
      html: '<p>hi</p>',
      text: 'Click https://example.com/magic?token=secret',
    });

    expect(loggerMock.info).toHaveBeenCalledWith(
      {
        subject: 'Magic link',
        previewText: 'Click https://example.com/magic?token=secret',
      },
      'Email (dev mode - not sent)',
    );
  });

  it('sends email through nodemailer when SMTP is configured', async () => {
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '465';
    process.env.SMTP_USER = 'mailer-user';
    process.env.SMTP_PASS = 'mailer-pass';
    process.env.SMTP_FROM = 'alerts@example.com';

    const { sendEmail } = await loadEmailModule();
    await sendEmail({
      to: 'user@example.com',
      subject: 'Reset',
      html: '<p>reset</p>',
    });

    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'smtp.example.com',
      port: 465,
      secure: true,
      auth: {
        user: 'mailer-user',
        pass: 'mailer-pass',
      },
    });
    expect(sendMailMock).toHaveBeenCalledWith({
      from: 'alerts@example.com',
      to: 'user@example.com',
      subject: 'Reset',
      html: '<p>reset</p>',
    });
    expect(loggerMock.info).toHaveBeenCalledWith({ subject: 'Reset' }, 'Email sent');
  });

  it('logs and rethrows transporter failures', async () => {
    process.env.SMTP_HOST = 'smtp.example.com';
    sendMailMock.mockRejectedValueOnce(new Error('SMTP offline'));

    const { sendEmail } = await loadEmailModule();

    await expect(
      sendEmail({
        to: 'user@example.com',
        subject: 'Failure',
        html: '<p>fail</p>',
      }),
    ).rejects.toThrow('SMTP offline');

    expect(loggerMock.error).toHaveBeenCalled();
  });

  it('builds the password reset, magic link, and verification emails', async () => {
    const { magicLinkEmail, passwordResetEmail, verificationEmail } = await loadEmailModule();

    expect(passwordResetEmail('https://example.com/reset').html).toContain(
      'https://example.com/reset',
    );
    expect(magicLinkEmail('https://example.com/magic').html).toContain('https://example.com/magic');
    expect(verificationEmail('https://example.com/verify').html).toContain(
      'https://example.com/verify',
    );
  });
});
