import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor(config: ConfigService) {
    super({
      datasources: {
        db: {
          url: config.get('DATABASE_URL'),
        },
      },
    });
  }

  cleanDatabase() {
    return this.$transaction([
      this.notification.deleteMany(),
      this.review.deleteMany(),
      this.wishlist.deleteMany(),
      this.traveler.deleteMany(),
      this.bannerPromotion.deleteMany(),
      this.apiLog.deleteMany(),
      this.activity.deleteMany(),
      this.article.deleteMany(),
      this.merchantHotel.deleteMany(),
      this.merchantTourism.deleteMany(),
      this.merchant.deleteMany(),
      this.user.deleteMany(),
      // this.area.deleteMany(),
      // this.city.deleteMany(),
      // this.country.deleteMany(),
    ]);
  }
}
