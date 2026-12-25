export interface Logger {
  logInfo(message: string, ...args: unknown[]): void;
  logWarning(message: string, ...args: unknown[]): void;
  logError(message: string, error?: Error, ...args: unknown[]): void;
}
