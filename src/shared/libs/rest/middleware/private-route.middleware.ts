import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../errors/http-error.js';
import { Middleware, MiddlewareParameters } from './middleware.interface.js';

export class PrivateRouteMiddleware implements Middleware {
  public execute(...[{ tokenPayload }, , next]: MiddlewareParameters): void {
    if (!tokenPayload) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', 'PrivateRouteMiddleware');
    }

    next();
  }
}
