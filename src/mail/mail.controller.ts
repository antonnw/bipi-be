import { Request, Response } from 'express';
import { Controller, Get, Post, UseGuards, Res, Req } from '@nestjs/common';
import { MailService } from './mail.service';
import { LoggerService } from 'src/logger/logger.service';
import { JwtGuard } from 'src/common/guards';

@Controller('mail')
export class MailController {
  constructor(
    private mailService: MailService,
    private loggerService: LoggerService,
  ) {}

  @Post('send')
  async sendEmail(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.mailService.sendEmail('', '', '');

    return response.json(serviceData);
  }

  @Post('sender')
  async setSender(@Req() request: Request, @Res() response: Response) {
    const serviceData = await this.mailService.setSender();

    return response.json(serviceData);
  }
}
