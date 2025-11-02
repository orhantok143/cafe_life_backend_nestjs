import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
 catch(exception: unknown, host: ArgumentsHost) {
  const ctx = host.switchToHttp();
  const response = ctx.getResponse();
  const request = ctx.getRequest();

  const status =
    exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

  let message =
    exception instanceof HttpException
      ? exception.getResponse()
      : (exception as any).message || 'Internal server error';

  if (typeof message === 'object' && message !== null && (message as any).message) {
    message = (message as any).message;
  }

  console.error('Exception thrown:', exception); // Burada detaylı log al

  response.status(status).send({
    statusCode: status,
    timestamp: new Date().toISOString(),
    path: request.url,
    error: message,
  });
}

}
