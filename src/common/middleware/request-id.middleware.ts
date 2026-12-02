import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request & { requestId?: string }, res: Response, next: NextFunction) {
    const id = randomUUID();
    req.requestId = id;
    res.setHeader('X-Request-ID', id);
    this.logger.log(`${id} ${req.method} ${req.originalUrl}`);
    next();
  }
}