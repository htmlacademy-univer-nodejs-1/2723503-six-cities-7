import { Response, Router } from 'express';
import { Route } from '../types/route.interface.js';

export interface Controller {
  readonly router: Router;
  addRoute(route: Route): void;
  send<T>(res: Response, statusCode: number, data: T): void;
  sendOk<T>(res: Response, data: T): void;
  sendCreated<T>(res: Response, data: T): void;
  sendNoContent(res: Response): void;
}
