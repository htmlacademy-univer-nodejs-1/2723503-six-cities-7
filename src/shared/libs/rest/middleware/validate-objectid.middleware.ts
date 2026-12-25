import { StatusCodes } from 'http-status-codes';
import { isObjectIdOrHexString } from 'mongoose';
import { HttpError } from '../errors/http-error.js';
import { Middleware, MiddlewareParameters } from './middleware.interface.js';

export class ValidateObjectIdMiddleware implements Middleware {
  constructor(private readonly param: string) {}

  public execute(...[{ params }, , next]: MiddlewareParameters): void {
    const objectId = params[this.param];

    if (!isObjectIdOrHexString(objectId)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, `${objectId} is invalid ObjectID`, 'ValidateObjectIdMiddleware');
    }

    next();
  }
}
