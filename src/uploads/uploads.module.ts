import { Module, OnModuleInit } from '@nestjs/common';
import { mkdirSync } from 'fs';
import { UPLOAD_DIR, UploadsController } from './uploads.controller';

@Module({
  controllers: [UploadsController],
})
export class UploadsModule implements OnModuleInit {
  onModuleInit(): void {
    mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}
