import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { mongo } from 'mongoose';
import { fillDTO } from '../../helpers/common.js';
import { STATIC_UPLOAD_ROUTE } from '../../constants/static.constant.js';
import { createJWT } from '../../helpers/jwt.js';
import { Config } from '../../libs/config/config.interface.js';
import { RestSchema } from '../../libs/config/rest.schema.js';
import {
  BaseController,
  HttpError,
  HttpMethod,
  PrivateRouteMiddleware,
  UploadFileMiddleware,
  ValidateDtoMiddleware,
} from '../../libs/rest/index.js';
import { Component, TokenPayload } from '../../types/index.js';
import { CreateUserDto } from './create-user.dto.js';
import { LoginUserDto } from './login-user.dto.js';
import { AuthTokenRdo } from './rdo/auth-token.rdo.js';
import { UploadUserAvatarRdo } from './rdo/upload-user-avatar.rdo.js';
import { UserRdo } from './rdo/user.rdo.js';
import { UserService } from './user-service.interface.js';

const DUPLICATE_KEY_CODE = 11000;

@injectable()
export class UserController extends BaseController {
  constructor(
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {
    super();

    this.addRoute({
      path: '/register',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [new ValidateDtoMiddleware(CreateUserDto)],
    });
    this.addRoute({
      path: '/login',
      method: HttpMethod.Post,
      handler: this.login,
      middlewares: [new ValidateDtoMiddleware(LoginUserDto)],
    });
    this.addRoute({
      path: '/check',
      method: HttpMethod.Get,
      handler: this.checkAuthenticate,
      middlewares: [new PrivateRouteMiddleware()],
    });
    this.addRoute({
      path: '/avatar',
      method: HttpMethod.Post,
      handler: this.uploadAvatar,
      middlewares: [
        new PrivateRouteMiddleware(),
        new UploadFileMiddleware(this.config.get('UPLOAD_DIRECTORY'), 'avatar'),
      ],
    });
  }

  public async create({ body, tokenPayload }: Request<unknown, unknown, CreateUserDto>, res: Response): Promise<void> {
    if (tokenPayload) {
      throw new HttpError(StatusCodes.FORBIDDEN, 'Only anonymous clients can register', 'UserController');
    }

    try {
      const user = await this.userService.create(body, this.config.get('SALT'));
      this.sendCreated(res, fillDTO(UserRdo, user));
    } catch (error) {
      if (error instanceof mongo.MongoServerError && error.code === DUPLICATE_KEY_CODE) {
        throw new HttpError(StatusCodes.CONFLICT, `User with email ${body.email} already exists`, 'UserController');
      }

      throw error;
    }
  }

  public async login({ body }: Request<unknown, unknown, LoginUserDto>, res: Response): Promise<void> {
    const user = await this.userService.verifyUser(body.email, body.password, this.config.get('SALT'));

    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Incorrect email or password', 'UserController');
    }

    const token = await createJWT({ id: user.id, email: user.email }, this.config.get('JWT_SECRET'));

    this.sendOk(res, fillDTO(AuthTokenRdo, { token }));
  }

  public async checkAuthenticate({ tokenPayload }: Request, res: Response): Promise<void> {
    const user = await this.userService.findById((tokenPayload as TokenPayload).id);

    if (!user) {
      throw new HttpError(StatusCodes.UNAUTHORIZED, 'Unauthorized', 'UserController');
    }

    this.sendOk(res, fillDTO(UserRdo, user));
  }

  public async uploadAvatar({ tokenPayload, file }: Request, res: Response): Promise<void> {
    if (!file) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Avatar file is required', 'UserController');
    }

    const avatarUrl = `${STATIC_UPLOAD_ROUTE}/${file.filename}`;
    await this.userService.updateById((tokenPayload as TokenPayload).id, { avatarUrl });

    this.sendCreated(res, fillDTO(UploadUserAvatarRdo, { avatarUrl }));
  }
}
