import { Response, Router } from 'express';
import asyncHandler from 'express-async-handler';
import { injectable } from 'inversify';
import { StatusCodes } from 'http-status-codes';
import { Route } from '../types/route.interface.js';
import { Controller } from './controller.interface.js';

@injectable()
export abstract class BaseController implements Controller {
  public readonly router: Router = Router();

  public addRoute(route: Route): void {
    const middlewareHandlers = route.middlewares?.map(
      (middleware) => asyncHandler(middleware.execute.bind(middleware))
    ) ?? [];

    this.router[route.method](route.path, ...middlewareHandlers, asyncHandler(route.handler.bind(this)));
  }

  public send<T>(res: Response, statusCode: number, data: T): void {
    res
      .type('application/json')
      .status(statusCode)
      .json(data);
  }

  public sendOk<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.OK, data);
  }

  public sendCreated<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.CREATED, data);
  }

  public sendNoContent(res: Response): void {
    res.status(StatusCodes.NO_CONTENT).end();
  }
}
