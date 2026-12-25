import { open, rename, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { extension } from 'mime-types';
import multer, { MulterError } from 'multer';
import { nanoid } from 'nanoid';
import { HttpError } from '../errors/http-error.js';
import { Middleware } from './middleware.interface.js';

const MULTIPART_ERRORS = new Set([
  'Multipart: Boundary not found',
  'Malformed content type',
  'Malformed part header',
  'Unexpected end of form',
  'Unexpected end of file',
]);

const IMAGE_SIGNATURES: Record<string, { header: Buffer; trailer: Buffer }> = {
  'image/jpeg': { header: Buffer.from('ffd8ff', 'hex'), trailer: Buffer.from('ffd9', 'hex') },
  'image/png': { header: Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), trailer: Buffer.from('0000000049454e44ae426082', 'hex') },
};

async function isValidImage(file: Express.Multer.File): Promise<boolean> {
  const signature = IMAGE_SIGNATURES[file.mimetype];
  if (!signature || file.size <= signature.header.length + signature.trailer.length) {
    return false;
  }

  const image = await open(file.path, 'r');
  try {
    const header = Buffer.alloc(signature.header.length);
    const trailer = Buffer.alloc(signature.trailer.length);
    await image.read(header, 0, header.length, 0);
    await image.read(trailer, 0, trailer.length, file.size - trailer.length);

    return header.equals(signature.header) && trailer.equals(signature.trailer);
  } finally {
    await image.close();
  }
}

export class UploadFileMiddleware implements Middleware {
  constructor(
    private readonly uploadDirectory: string,
    private readonly fieldName: string,
  ) {}

  public async execute(req: Request, res: Response, next: NextFunction): Promise<void> {
    const upload = multer({ dest: join(this.uploadDirectory, '.tmp') }).single(this.fieldName);

    await new Promise<void>((resolve, reject) => {
      upload(req, res, (error?: unknown) => {
        if (error instanceof MulterError) {
          return reject(new HttpError(StatusCodes.BAD_REQUEST, error.message, 'UploadFileMiddleware'));
        }
        if (error instanceof Error && MULTIPART_ERRORS.has(error.message)) {
          return reject(new HttpError(StatusCodes.BAD_REQUEST, 'Invalid multipart form', 'UploadFileMiddleware'));
        }
        if (error) {
          return reject(error);
        }

        resolve();
      });
    });

    const { file } = req;
    if (file) {
      if (!await isValidImage(file)) {
        await unlink(file.path);
        throw new HttpError(StatusCodes.BAD_REQUEST, 'Expected a JPG or PNG image', 'UploadFileMiddleware');
      }

      const fileExtension = extension(file.mimetype);
      file.filename = `${nanoid()}.${fileExtension === 'jpeg' ? 'jpg' : fileExtension}`;
      const filePath = join(this.uploadDirectory, file.filename);
      await rename(file.path, filePath);
      file.path = filePath;
      file.destination = this.uploadDirectory;
    }

    next();
  }
}
