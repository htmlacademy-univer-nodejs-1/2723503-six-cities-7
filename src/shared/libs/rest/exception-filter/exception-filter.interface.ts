import { NextFunction, Request, Response } from 'express';

export interface ExceptionFilter {
  handleException(error: Error, req: Request, res: Response, next: NextFunction): void;
}
