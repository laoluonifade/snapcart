import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request & { tenantSlug?: string }, _res: Response, next: NextFunction): void {
    const host = req.headers.host ?? '';
    const [subdomain] = host.split('.');

    if (subdomain && !['localhost', 'api', 'www'].includes(subdomain)) {
      req.tenantSlug = subdomain;
    }

    next();
  }
}
