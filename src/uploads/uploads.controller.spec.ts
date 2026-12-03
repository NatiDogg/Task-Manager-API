import { BadRequestException } from '@nestjs/common';

jest.mock('@nestjs/passport', () => ({
  AuthGuard: () => class MockAuthGuard {},
}));

import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
  UploadsController,
} from './uploads.controller';

describe('UploadsController', () => {
  let controller: UploadsController;

  beforeEach(() => {
    controller = new UploadsController();
  });

  it('should return filename, size, and mimetype for an uploaded file', () => {
    const mockFile = {
      filename: '1700000000000-123456.png',
      size: 2048,
      mimetype: 'image/png',
      originalname: '../../evil.png',
    } as Express.Multer.File;

    expect(controller.uploadFile(mockFile)).toEqual({
      filename: '1700000000000-123456.png',
      size: 2048,
      mimetype: 'image/png',
    });
  });

  it('should throw BadRequestException when no file is provided', () => {
    expect(() => controller.uploadFile(undefined)).toThrow(BadRequestException);
  });

  it('should enforce 5 MB limit and allowed MIME types', () => {
    expect(MAX_FILE_SIZE_BYTES).toBe(5 * 1024 * 1024);
    expect([...ALLOWED_MIME_TYPES]).toEqual([
      'image/jpeg',
      'image/png',
      'application/pdf',
    ]);
  });
});
