import { PrismaClient } from '@prisma/client';
import * as argon from 'argon2';
// import { randomUUID } from 'crypto';

import { MerchantCategoryEnum } from '../src/common/enum';

const prisma = new PrismaClient();

async function main() {
  await prisma.user.upsert({
    where: { id: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124' },
    update: {},
    create: {
      id: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
      email: 'default_public@mail.com',
      username: 'default_public',
      password: 'super-secret',
    },
  });

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@gmail.com' },
    update: {},
    create: {
      email: 'admin@gmail.com',
      username: 'admin',
      password: await argon.hash('12345678'),
      isAdmin: true,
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

  await prisma.category.upsert({
    where: { name: 'news' },
    update: {},
    create: {
      name: 'news',
      createdBy: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
    },
  });

  // ! Sample seed data

  // foreach to generate 5 users data include traveler data
  for (let i = 1; i <= 5; i++) {
    const user = await prisma.user.create({
      data: {
        email: `user-${i}`,
        username: `user-${i}`,
        password: await argon.hash('12345678'),
        traveler: {
          create: {
            name: `user-${i}`,
            birthDate: new Date(),
            bio: `user-${i}`,
            phone: '08123456789',
            image: '',
            createdBy: adminUser.id,
            city: {
              connect: { id: i.toString() },
            },
          },
        },
      },
    });

    // foreach 10 data to create random country name
    for (let i = 0; i < 10; i++) {
      const country = await prisma.country.upsert({
        where: { name: `country-${i}` },
        update: {},
        create: {
          name: `country-${i}`,
          createdBy: adminUser.id,
          createdAt: new Date(),
        },
      });

      // foreach 10 data to create random city name for each country
      const cities = await prisma.city.createMany({
        data: Array.from({ length: 10 }, (_, i) => ({
          name: `city-${i}`,
          countryId: country.id,
          createdBy: adminUser.id,
          createdAt: new Date(),
        })),
      });
    }

    // foreach 10 data to create random category name
    const categories = await prisma.category.createMany({
      data: Array.from({ length: 10 }, (_, i) => ({
        name: `category-${i}`,
        createdBy: adminUser.id,
        createdAt: new Date(),
      })),
    });

    // foreach 10 data to create random article tags
    const tags = await prisma.tag.createMany({
      data: Array.from({ length: 10 }, (_, i) => ({
        name: `tag-${i}`,
        createdBy: adminUser.id,
        createdAt: new Date(),
      })),
    });

    // foreach to generate 50 articles data connect to generated category, tags, user, country and city
    for (let i = 1; i <= 50; i++) {
      const articles = await prisma.article.create({
        data: {
          title: `article-${i}`,
          content: `article-content-${i}`,
          slug: `article-${i}`,
          image: '',
          imageCaption: '',
          createdBy: adminUser.id,
          createdAt: new Date(),
          category: {
            connect: { id: i.toString() },
          },
          tags: {
            connect: { id: i.toString() },
          },
          user: {
            connect: { id: i.toString() },
          },
          country: {
            connect: { id: i.toString() },
          },
          city: {
            connect: { id: i.toString() },
          },
        },
      });
    }
  }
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
