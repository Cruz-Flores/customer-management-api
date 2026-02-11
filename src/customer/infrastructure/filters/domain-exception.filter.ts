import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';

import { DomainError } from '../../domain/errors/domain-error';
import { mapDomainError } from '../http/error-mapper';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  /**
   * @TODO: tipar correctamente la salida
   *
   * @param {DomainError} exception
   * @param {ArgumentsHost} host
   * @return {*}  {Record<string, any>}
   * @memberof DomainExceptionFilter
   */
  catch(exception: DomainError, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const mapped = mapDomainError(exception);
    if (!mapped) {
      throw exception;
    }

    response.status(mapped.status).json({
      statusCode: mapped.status,
      code: mapped.code,
      message: mapped.message,
    });
  }
}
