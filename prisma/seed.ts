import { PrismaClient } from '@prisma/client';
import * as argon from 'argon2';
import { MerchantCategoryEnum } from '../src/common/enum';

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { id: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124' },
    update: {},
    create: {
      id: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
      email: 'default_public@mail.com',
      password: 'super-secret',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@gmail.com' },
    update: {},
    create: {
      email: 'admin@gmail.com',
      password: await argon.hash('12345678'),
    },
  });

  await prisma.merchantCategory.upsert({
    where: { name: MerchantCategoryEnum.HOTEL },
    update: {},
    create: {
      name: MerchantCategoryEnum.HOTEL,
      image: 'image.jpg',
      createdBy: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
    },
  });

  await prisma.merchantCategory.upsert({
    where: { name: MerchantCategoryEnum.TOURISM },
    update: {},
    create: {
      name: MerchantCategoryEnum.TOURISM,
      image: 'image.jpg',
      createdBy: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
    },
  });
}
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
