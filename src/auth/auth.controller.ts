import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Req,
  Res,
  Post,
  Get,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { LoggerService } from 'src/logger/logger.service';
import { FacebookGuard, GoogleOauthGuard, TwitterGuard } from './guards';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto } from './dto';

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
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Post('register')
  async register(
    @Req() request: Request,
    @Body() dto: RegisterDto,
    @Res() response: Response,
  ) {
    const serviceData = await this.authService.register(dto);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'register',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get('google')
  @UseGuards(GoogleOauthGuard)
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async loginWithGoogle() {}

  @Get('google/callback')
  @UseGuards(GoogleOauthGuard)
  async googleAuthCallback(@Req() request, @Res() response: Response) {
    const { email, provider, providerId } = request.user;
    const serviceData = await this.authService.loginWithProvider({
      email,
      provider,
      providerId,
    });

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'login google',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Get('facebook')
  @UseGuards(FacebookGuard)
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async loginWithFacebook() {}

  @Get('twitter')
  @UseGuards(TwitterGuard)
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async loginWithTwitter() {}

  @Get('twitter/callback')
  @UseGuards(TwitterGuard)
  async twitterAuthCallback(@Req() request, @Res() response: Response) {
    const { email, provider, providerId } = request.user;
    const serviceData = await this.authService.loginWithProvider({
      email,
      provider,
      providerId,
    });

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'login google',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }
}
