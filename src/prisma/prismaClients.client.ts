import { PrismaClient } from '@prisma/client';

const prisma1 = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_URL } },
});

const prisma2 = new PrismaClient({
  datasources: { db: { url: process.env.DATABASE_LOG_URL } },
});

export { prisma1, prisma2 };
