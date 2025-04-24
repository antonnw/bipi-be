import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

import { getCurrentDateTimeString } from '../utils';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class HeaderAuthorization implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const privateToken = req.headers['private_token'];

    if (!privateToken) {
      console.log('this block', privateToken);
      return res.status(404).json({ code: 404, message: 'Not Found...' });
    }

    const allowedToken =
      getCurrentDateTimeString('Asia/Jakarta') + process.env.TOKEN_SECRET;
    const isMatched = await bcrypt.compare(allowedToken, privateToken);

    if (isMatched) {
      next();
    } else {
      return res
        .status(401)
        .json({ code: 401, message: 'Unauthorized, Source Unknown' });
    }
  }
}
