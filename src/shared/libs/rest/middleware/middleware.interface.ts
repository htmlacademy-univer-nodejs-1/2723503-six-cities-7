import { NextFunction, Request, Response } from 'express';

export type MiddlewareParameters = [Request, Response, NextFunction];

export interface Middleware {
  execute(...parameters: MiddlewareParameters): void | Promise<void>;
}
