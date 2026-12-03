import { Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

jest.mock('@nestjs/config', () => ({
  ConfigService: jest.fn(),
}));

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

import { MailService } from './mail.service';

interface SentMailPayload {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}

describe('MailService', () => {
  const sendMailMock = jest.fn<
    Promise<{ messageId: string }>,
    [SentMailPayload]
  >();

  const makeConfigService = (overrides: Record<string, string> = {}) => {
    const values: Record<string, string> = {
      SMTP_HOST: 'sandbox.smtp.mailtrap.io',
      SMTP_PORT: '587',
      SMTP_USER: 'mailtrap-user',
      SMTP_PASS: 'mailtrap-pass',
      ...overrides,
    };
    return {
      get: jest.fn((key: string) => values[key]),
    } as unknown as ConfigService;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (nodemailer.createTransport as jest.Mock).mockReturnValue({
      sendMail: sendMailMock,
    });
  });

  it('should configure STARTTLS (secure: false) on port 587', () => {
    new MailService(makeConfigService({ SMTP_PORT: '587' }));

    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: 'sandbox.smtp.mailtrap.io',
      port: 587,
      secure: false,
      auth: { user: 'mailtrap-user', pass: 'mailtrap-pass' },
    });
  });

  it('should configure TLS (secure: true) on port 465', () => {
    new MailService(makeConfigService({ SMTP_PORT: '465' }));

    expect(nodemailer.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        port: 465,
        secure: true,
      }),
    );
  });

  it('should send welcome email with escaped HTML name and plain text', async () => {
    sendMailMock.mockResolvedValue({ messageId: '123' });
    const service = new MailService(makeConfigService());

    const result = await service.sendWelcomeEmail(
      'ada@example.com',
      '<script>Ada & "Bob"</script>',
    );

    expect(result).toEqual({ sent: true });
    expect(sendMailMock).toHaveBeenCalledTimes(1);
    const payload = sendMailMock.mock.calls[0][0];
    expect(payload.to).toBe('ada@example.com');
    expect(payload.subject).toBe('Welcome to Task Manager API');
    expect(payload.text).toContain('<script>Ada & "Bob"</script>');
    expect(payload.html).toContain(
      '&lt;script&gt;Ada &amp; &quot;Bob&quot;&lt;/script&gt;',
    );
  });

  it('should catch and log SMTP errors and return generic failure', async () => {
    sendMailMock.mockRejectedValue(new Error('535 Authentication failed'));
    const loggerSpy = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const service = new MailService(makeConfigService());

    const result = await service.sendWelcomeEmail('ada@example.com', 'Ada');

    expect(result).toEqual({ sent: false });
    expect(loggerSpy).toHaveBeenCalledWith(
      expect.stringContaining('535 Authentication failed'),
    );
    loggerSpy.mockRestore();
  });
});
