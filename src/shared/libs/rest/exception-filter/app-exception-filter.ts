import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { Component } from '../../../types/index.js';
import { Logger } from '../../logger/logger.interface.js';
import { HttpError } from '../errors/http-error.js';
import { ExceptionFilter } from './exception-filter.interface.js';

@injectable()
export class AppExceptionFilter implements ExceptionFilter {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
  ) {}

  private handleHttpError(error: HttpError, res: Response): void {
    this.logger.logError(`[${error.detail ?? 'HttpError'}]: ${error.httpStatusCode} — ${error.message}`, error);
    res.status(error.httpStatusCode).json({ error: error.message });
  }

  private handleServerError(error: Error, req: Request, res: Response): void {
    this.logger.logError(`${req.method} ${req.path}: ${error.message}`, error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Internal server error' });
  }

  public handleException(error: Error, req: Request, res: Response, next: NextFunction): void {
    if (res.headersSent) {
      return next(error);
    }

    if ('type' in error && error.type === 'entity.too.large') {
      res.status(StatusCodes.REQUEST_TOO_LONG).json({ error: 'Request body too large' });
      return;
    }

    if (error instanceof SyntaxError && 'type' in error && error.type === 'entity.parse.failed') {
      res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid JSON' });
      return;
    }

    if (error instanceof HttpError) {
      return this.handleHttpError(error, res);
    }

    this.handleServerError(error, req, res);
  }
}
