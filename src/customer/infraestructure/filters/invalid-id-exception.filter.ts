import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

import { InvalidIdException } from '../../domain/exceptions/invalid-id.exception';

@Catch(InvalidIdException)
export class InvalidIdExceptionFilter implements ExceptionFilter {
  catch(exception: InvalidIdException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    response.status(HttpStatus.BAD_REQUEST).json({
      statusCode: HttpStatus.BAD_REQUEST,
      message: exception.message,
      error: 'Bad Request',
    });
  }
}
