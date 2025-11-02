// src/common/interceptors/logging.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, tap, catchError } from 'rxjs';
import { Request } from 'express';
import { FastifyRequest } from 'fastify';
import { Reflector } from '@nestjs/core';
import { isObject } from 'class-validator';
import { throwError } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request | FastifyRequest>();
    const method = req.method;
    const url = req.url;
    const ip = req.headers['x-forwarded-for'] || req.ip;
    const startTime = Date.now();

    const user = (req as any).user || null;
    const body = this.safeJson((req as any).body);
    const query = this.safeJson(req.query);
    const params = this.safeJson(req.params);
    const headers = this.safeJson(req.headers);

    return next.handle().pipe(
      tap((responseData) => {
        const elapsedTime = Date.now() - startTime;
        this.logger.log(
          `[${method}] ${url} ${elapsedTime}ms\n` +
          `IP: ${ip}\n` +
          `Query: ${JSON.stringify(query)}\n` +
          `Params: ${JSON.stringify(params)}\n` +
          `Body: ${JSON.stringify(body)}\n` +
          `Headers: ${JSON.stringify(headers)}\n` +
          `User: ${JSON.stringify(user)}\n` +
          `Response: ${this.preview(responseData)}\n`,
        );
      }),
      catchError((err) => {
        const elapsedTime = Date.now() - startTime;
        this.logger.error(
          `[${method}] ${url} ${elapsedTime}ms\n` +
          `IP: ${ip}\n` +
          `Query: ${JSON.stringify(query)}\n` +
          `Params: ${JSON.stringify(params)}\n` +
          `Body: ${JSON.stringify(body)}\n` +
          `Headers: ${JSON.stringify(headers)}\n` +
          `User: ${JSON.stringify(user)}\n` +
          `Error: ${err.message || err.toString()}`,
        );
        return throwError(() => err);
      }),
    );
  }

  private safeJson(obj: any): any {
    try {
      return isObject(obj) ? obj : {};
    } catch {
      return {};
    }
  }

  private preview(data: any): string {
    if (typeof data === 'string') return data.slice(0, 200);
    if (typeof data === 'object') return JSON.stringify(data).slice(0, 200);
    return String(data);
  }
}
