import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';

@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const isHttp = exception instanceof HttpException;
    // Body-parser errors (e.g. body too large) are not HttpException but carry statusCode.
    const status: number = isHttp ? exception.getStatus() : (exception?.statusCode ?? 500);
    if (status >= 500) this.logger.error(exception);

    const body: any = isHttp ? exception.getResponse() : undefined;
    host.switchToHttp().getResponse().status(status).json({
      successful: false,
      error_code: body?.error_code ?? HttpStatus[status] ?? 'UNKNOWN_ERROR',
      data: null,
    });
  }
}
