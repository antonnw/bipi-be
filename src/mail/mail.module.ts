import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailController } from './mail.controller';
import { NotificationsService } from 'src/notifications/notifications.service';

@Module({
  controllers: [MailController],
  providers: [MailService, NotificationsService],
})
export class MailModule {}
