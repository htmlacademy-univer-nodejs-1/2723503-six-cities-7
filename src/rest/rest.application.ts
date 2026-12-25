import cors from 'cors';
import express, { Express } from 'express';
import { inject, injectable } from 'inversify';
import { STATIC_FILES_ROUTE, STATIC_UPLOAD_ROUTE } from '../shared/constants/static.constant.js';
import { getMongoURI } from '../shared/helpers/database.js';
import { Config } from '../shared/libs/config/config.interface.js';
import { RestSchema } from '../shared/libs/config/rest.schema.js';
import { DatabaseClient } from '../shared/libs/database-client/database-client.interface.js';
import { Logger } from '../shared/libs/logger/logger.interface.js';
import { Controller, ExceptionFilter, ParseTokenMiddleware } from '../shared/libs/rest/index.js';
import { Component } from '../shared/types/index.js';

@injectable()
export class RestApplication {
  private readonly server: Express = express();

  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
    @inject(Component.DatabaseClient) private readonly databaseClient: DatabaseClient,
    @inject(Component.OfferController) private readonly offerController: Controller,
    @inject(Component.FavoriteController) private readonly favoriteController: Controller,
    @inject(Component.UserController) private readonly userController: Controller,
    @inject(Component.CommentController) private readonly commentController: Controller,
    @inject(Component.ExceptionFilter) private readonly exceptionFilter: ExceptionFilter,
  ) {}

  private async initDb(): Promise<void> {
    await this.databaseClient.connect(getMongoURI({
      DB_USER: this.config.get('DB_USER'),
      DB_PASSWORD: this.config.get('DB_PASSWORD'),
      DB_HOST: this.config.get('DB_HOST'),
      DB_PORT: this.config.get('DB_PORT'),
      DB_NAME: this.config.get('DB_NAME'),
    }));
  }

  private async initMiddleware(): Promise<void> {
    this.server.use(cors());
    this.server.use(express.json());
    this.server.use(STATIC_UPLOAD_ROUTE, express.static(this.config.get('UPLOAD_DIRECTORY')));
    this.server.use(STATIC_FILES_ROUTE, express.static(this.config.get('STATIC_DIRECTORY')));

    const parseTokenMiddleware = new ParseTokenMiddleware(this.config.get('JWT_SECRET'));
    this.server.use(parseTokenMiddleware.execute.bind(parseTokenMiddleware));
  }

  private async initControllers(): Promise<void> {
    this.server.use('/offers', this.offerController.router);
    this.server.use('/offers', this.commentController.router);
    this.server.use('/favorites', this.favoriteController.router);
    this.server.use('/users', this.userController.router);
  }

  private async initExceptionFilters(): Promise<void> {
    this.server.use(this.exceptionFilter.handleException.bind(this.exceptionFilter));
  }

  private async initServer(): Promise<void> {
    const port = this.config.get('PORT');

    await new Promise<void>((resolve, reject) => {
      const server = this.server.listen(port, () => {
        server.off('error', reject);
        resolve();
      });
      server.once('error', reject);
    });

    this.logger.logInfo(`Server started on http://localhost:${port}`);
  }

  public async init(): Promise<void> {
    this.logger.logInfo('Application initialized');

    await this.initDb();
    try {
      await this.initMiddleware();
      await this.initControllers();
      await this.initExceptionFilters();
      await this.initServer();
    } catch (error) {
      await this.databaseClient.disconnect();
      throw error;
    }
  }
}
