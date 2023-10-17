import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from 'src/prisma/prisma.service';
import { Client, SendEmailV3_1, LibraryResponse } from 'node-mailjet';

@Injectable()
export class MailService {
  private mailjet: any;

  constructor(private prisma: PrismaService) {
    this.mailjet = new Client({
      apiKey: process.env.MAILJET_API_KEY,
      apiSecret: process.env.MAILJET_SECRET_KEY,
    });
  }

  async sendEmail() {
    const data: SendEmailV3_1.Body = {
      Messages: [
        {
          From: {
            Email: 'sideofworld13@gmail.com',
            Name: 'Mailjet Pilot',
          },
          To: [
            {
              Email: 'tjahja.lol43@gmail.com',
              Name: 'passenger 1',
            },
          ],
          Subject: 'Your email flight plan!',
          TextPart:
            'Dear passenger 1, welcome to Mailjet! May the delivery force be with you!',
          HTMLPart:
            '<h3>Dear passenger 1, welcome to <a href="https://www.mailjet.com/">Mailjet</a>!</h3><br />May the delivery force be with you!',
        },
      ],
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
}
