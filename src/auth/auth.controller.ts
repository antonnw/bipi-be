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
  Param,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { LoggerService } from 'src/logger/logger.service';
import { FacebookGuard, GoogleOauthGuard, TwitterGuard } from './guards';
import { AuthService } from './auth.service';
import { ResetPassword, LoginDto, RegisterDto, TokenReset } from './dto';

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
  async googleAuthCallback(@Req() request: any, @Res() response: Response) {
    const { email, name, username, provider, providerId, photo } = request.user;
    const serviceData = await this.authService.loginWithProvider({
      email,
      name,
      username,
      provider,
      providerId,
      photo,
    });

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'login google',
      serviceData['errorNotes'],
    );

    if (serviceData.res.code !== 200) {
      return response.status(serviceData.res.code).json(serviceData.res);
    }
    const tokenQueryParam = encodeURIComponent(JSON.stringify(serviceData.res));

    const redirectUrl = `${process.env.FE_DOMAIN}?status=${serviceData.res.code}&token=${tokenQueryParam}`;
    return response.redirect(redirectUrl);
  }

  @Get('facebook')
  @UseGuards(FacebookGuard)
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async loginWithFacebook() {}

  @Get('facebook/callback')
  @UseGuards(FacebookGuard)
  async facebookAuthCallback(@Req() request: any, @Res() response: Response) {
    const { email, name, username, provider, providerId, photo } = request.user;
    const serviceData = await this.authService.loginWithProvider({
      email,
      name,
      username,
      provider,
      providerId,
      photo,
    });

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'login google',
      serviceData['errorNotes'],
    );

    if (serviceData.res.code !== 200) {
      return response.status(serviceData.res.code).json(serviceData.res);
    }
    const tokenQueryParam = encodeURIComponent(JSON.stringify(serviceData.res));

    const redirectUrl = `${process.env.FE_DOMAIN}?status=${serviceData.res.code}&token=${tokenQueryParam}`;
    return response.redirect(redirectUrl);
  }

  @Get('twitter')
  @UseGuards(TwitterGuard)
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  async loginWithTwitter() {}

  @Get('twitter/callback')
  @UseGuards(TwitterGuard)
  async twitterAuthCallback(@Req() request: any, @Res() response: Response) {
    const { email, name, username, provider, providerId, photo } = request.user;

    const serviceData = await this.authService.loginWithProvider({
      email,
      name,
      username,
      provider,
      providerId,
      photo,
    });

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'login twitter',
      serviceData['errorNotes'],
    );

    if (serviceData.res.code !== 200) {
      return response.status(serviceData.res.code).json(serviceData.res);
    }
    const tokenQueryParam = encodeURIComponent(JSON.stringify(serviceData.res));

    const redirectUrl = `${process.env.FE_DOMAIN}?status=${serviceData.res.code}&token=${tokenQueryParam}`;
    return response.redirect(redirectUrl);
  }

  @Post('forget-password')
  async forgotPassword(
    @Req() request: Request,
    @Body() dto: TokenReset,
    @Res() response: Response,
  ) {
    const serviceData = await this.authService.sendResetPasswordToken(dto);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'forget password',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Post('reset-password/:resetToken')
  async resetPassword(
    @Param('resetToken') resetToken: string,
    @Req() request: Request,
    @Res() response: Response,
    @Body() dto: ResetPassword,
  ) {
    const serviceData = await this.authService.resetPassword(dto, resetToken);

    await this.loggerService.logToDatabase(
      request,
      serviceData.res,
      serviceData.activity,
      'Auth',
      'reset password',
      serviceData['errorNotes'],
    );

    return response.status(serviceData.res.code).json(serviceData.res);
  }

  @Post('check-token-validity/:token')
  async checkTokenValidation(
    @Param('token') resetToken: string,
    @Res() response: Response,
  ) {
    const res = await this.authService.checkResetToken(resetToken);

    return response.status(200).json(res);
  }
}
