import { Injectable, NestMiddleware, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { serviceData } from '../utils';

@Injectable()
export class LimitListMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (!req.query.limit) {
      return res
        .status(HttpStatus.BAD_REQUEST)
        .json({
          code: HttpStatus.BAD_REQUEST,
          message: 'Bad request',
          error: {
            message: 'query limit cannot be empty',
          },
        })
        .end();
    }
    next();
  }
}
