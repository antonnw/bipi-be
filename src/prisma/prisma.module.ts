import { Global, Module } from '@nestjs/common';
// import { PrismaService } from './prisma.service';
import { PrismaClient } from '@prisma/client';

@Global()
// @Module({
//   providers: [PrismaService],
//   exports: [PrismaService],
// })
@Module({
  providers: [
    {
      provide: 'bipi',
      useFactory: () => {
        return new PrismaClient({
          datasources: {
            db: {
              url: process.env.DATABASE_URL,
            },
          },
        });
      },
    },
    {
      provide: 'bipi_log',
      useFactory: () => {
        return new PrismaClient({
          datasources: {
            db: {
              url: process.env.DATABASE_LOG_URL,
            },
          },
        });
      },
    },
  ],
  exports: ['bipi', 'bipi_log'],
})
export class PrismaModule {}
