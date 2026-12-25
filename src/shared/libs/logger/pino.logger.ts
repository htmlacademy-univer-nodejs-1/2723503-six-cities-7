import { injectable } from 'inversify';
import { pino, Logger as PinoInstance } from 'pino';
import { Logger } from './logger.interface.js';

@injectable()
export class PinoLogger implements Logger {
  private readonly logger: PinoInstance = pino();

  public logInfo(message: string, ...args: unknown[]): void {
    this.logger.info(message, ...args);
  }

  public logWarning(message: string, ...args: unknown[]): void {
    this.logger.warn(message, ...args);
  }

  public logError(message: string, error?: Error, ...args: unknown[]): void {
    this.logger.error(error, message, ...args);
  }
}
