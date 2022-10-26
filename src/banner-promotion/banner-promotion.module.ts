import { Module } from '@nestjs/common';
import { BannerPromotionController } from './banner-promotion.controller';
import { BannerPromotionService } from './banner-promotion.service';

@Module({
  controllers: [BannerPromotionController],
  providers: [BannerPromotionService],
})
export class BannerPromotionModule {}
