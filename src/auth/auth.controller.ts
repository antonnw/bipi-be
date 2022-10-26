import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Req,
  Res,
  Post,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LoggerService } from 'src/logger/logger.service';

import { AuthService } from './auth.service';
import { LoginDto } from './dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private loggerService: LoggerService,
  ) {}

  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(
    @Req() request: Request,
    @Body() dto: LoginDto,
    @Res() response: Response,
  ) {
    const serviceData = await this.authService.login(dto);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'login',
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Post('register')
  async register(
    @Req() request: Request,
    @Body() dto: LoginDto,
    @Res() response: Response,
  ) {
    const serviceData = await this.authService.register(dto);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'register',
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
