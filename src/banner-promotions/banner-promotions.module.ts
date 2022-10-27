import { Module } from '@nestjs/common';
import { BannerPromotionsController } from './banner-promotions.controller';
import { BannerPromotionsService } from './banner-promotions.service';

@Module({
  controllers: [BannerPromotionsController],
  providers: [BannerPromotionsService],
})
export class BannerPromotionsModule {}
