import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// import { PrismaService } from 'src/prisma/prisma.service';
import { Client, SendEmailV3_1, LibraryResponse } from 'node-mailjet';
import * as fs from 'fs/promises';
import * as handlebars from 'handlebars';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class MailService {
  private mailjet: any;

  constructor(
    // private prisma: PrismaService,
    @Inject('bipi') private readonly bipi: PrismaClient,
  ) {
    this.mailjet = new Client({
      apiKey: process.env.MAILJET_API_KEY,
      apiSecret: process.env.MAILJET_SECRET_KEY,
    });
  }

  async sendEmail(
    userEmail: string,
    userName: string,
    templateEmail: string,
    isCc?: boolean,
    isBcc?: boolean,
    ccEmails?: { Email: string; Name: string }[],
    bbcEmails?: { Email: string; Name: string }[],
  ) {
    const message: SendEmailV3_1.Message = {
      From: {
        Email: process.env.EMAIL_ADDRESS,
        Name: process.env.EMAIL_NAME,
      },
      To: [
        {
          Email: userEmail,
          Name: userName,
        },
      ],
      Subject: process.env.EMAIL_SUBJECT,
      TextPart: 'Bipi World Email!',
      HTMLPart: `${templateEmail}`,
    };

    if (isCc && ccEmails.length > 0) {
      message.Cc = ccEmails;
    }

    if (isBcc && bbcEmails.length > 0) {
      message.Bcc = bbcEmails;
    }

    const data: SendEmailV3_1.Body = {
      Messages: [message],
    };

    try {
      const result: LibraryResponse<SendEmailV3_1.Response> = await this.mailjet
        .post('send', { version: 'v3.1' })
        .request(data);

      return result.body;
    } catch (error) {
      console.error('Gagal mengirim email:', error);
      throw new Error('Gagal mengirim email');
    }
  }

  async setSender() {
    const data = {
      EmailType: 'transactional',
      IsDefaultSender: true,
      Name: 'Temporary Admin',
      Email: 'sideofworld13@gmail.com',
    };

    try {
      const result = await this.mailjet
        .post('sender', { version: 'v3' })
        .request(data);

      return result.body;
    } catch (error) {
      console.error('Error ' + error);
      throw new Error('Failed ' + error);
    }
  }

  async setEmailTemplate(templateDir: string, data: object) {
    const templatePath = templateDir;
    const templateHtml = await fs.readFile(templatePath, 'utf-8');

    const compiledTemplate = handlebars.compile(templateHtml);
    const templateEmail: string = compiledTemplate(data);

    return templateEmail;
  }
}
