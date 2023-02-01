// import { PrismaClient } from '@prisma/client';
// import * as bcrypt from 'bcrypt';

// import {
//   MerchantCategoryEnum,
//   ConfigEnum,
//   ArticleStatus,
// } from '../src/common/enum';
// import { randomString } from '../src/common/utils';

// const prisma = new PrismaClient();

// function randomNumber(max) {
//   return Math.floor(Math.random() * max);
// }

// async function main() {
//   await prisma.user.upsert({
//     where: { id: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124' },
//     update: {},
//     create: {
//       id: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
//       email: 'default_public@mail.com',
//       username: 'default_public',
//       password: 'super-secret',
//     },
//   });

//   const adminUser = await prisma.user.upsert({
//     where: { email: 'admin@gmail.com' },
//     update: {},
//     create: {
//       email: 'admin@gmail.com',
//       username: 'admin',
//       password: await bcrypt.hash('12345678', ConfigEnum.PASSWORD_SALT),
//       isAdmin: true,
//     },
//   });

//   await prisma.merchantCategory.upsert({
//     where: { name: MerchantCategoryEnum.HOTEL },
//     update: {},
//     create: {
//       name: MerchantCategoryEnum.HOTEL,
//       image: 'image.jpg',
//       createdBy: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
//     },
//   });

//   await prisma.merchantCategory.upsert({
//     where: { name: MerchantCategoryEnum.TOURISM },
//     update: {},
//     create: {
//       name: MerchantCategoryEnum.TOURISM,
//       image: 'image.jpg',
//       createdBy: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
//     },
//   });

//   await prisma.category.upsert({
//     where: { name: 'news' },
//     update: {},
//     create: {
//       name: 'news',
//       createdBy: 'fbf65e57-1089-4cc1-a1ef-8f0c33494124',
//     },
//   });

//   // ! Sample seed data
//   // foreach 10 data to create random country name
//   const countries = [];
//   const cities = [];
//   const categories = [];
//   const tags = [];
//   const users = [];
//   for (let i = 0; i < 10; i++) {
//     const country = await prisma.country.upsert({
//       where: { name: `country-${randomString(20)}` },
//       update: {},
//       create: {
//         name: `country-${randomString(20)}`,
//         createdBy: adminUser.id,
//         createdAt: new Date(),
//         updatedAt: new Date(),
//       },
//     });
//     countries.push(country);

//     // foreach 10 data to create random city name for each country
//     for (let j = 0; j < 10; j++) {
//       const city = await prisma.city.upsert({
//         where: { name: `city-${randomString(20)}` },
//         update: {},
//         create: {
//           name: `city-${randomString(20)}`,
//           createdBy: adminUser.id,
//           createdAt: new Date(),
//           updatedAt: new Date(),
//           country: {
//             connect: { id: country.id },
//           },
//         },
//       });
//       cities.push(city);
//     }
//   }

//   // foreach 10 data to create random tags
//   for (let i = 0; i < 10; i++) {
//     const category = await prisma.category.upsert({
//       where: { name: `category-${randomString(20)}` },
//       update: {},
//       create: {
//         name: `category-${randomString(20)}`,
//         createdBy: adminUser.id,
//         createdAt: new Date(),
//         updatedAt: new Date(),
//       },
//     });
//     categories.push(category);

//     const tag = await prisma.tag.upsert({
//       where: { name: `tag-${randomString(20)}` },
//       update: {},
//       create: {
//         name: `tag-${randomString(20)}`,
//         createdBy: adminUser.id,
//         createdAt: new Date(),
//         updatedAt: new Date(),
//       },
//     });
//     tags.push(tag);
//   }

//   // foreach to generate 5 users data include traveler data
//   for (let i = 1; i <= 8; i++) {
//     const user = await prisma.user.create({
//       data: {
//         email: `user-${randomString(20)}`,
//         username: `user-${randomString(20)}`,
//         password: await bcrypt.hash('12345678', ConfigEnum.PASSWORD_SALT),
//         isTraveler: true,
//         traveler: {
//           create: {
//             name: `user-${i}`,
//             birthDate: new Date(),
//             bio: `user-${i}`,
//             phone: '08123456789',
//             image: '',
//             createdBy: adminUser.id,
//             city: {
//               connect: { id: cities[i].id },
//             },
//           },
//         },
//       },
//     });

//     users.push(user);
//   }

//   // foreach to generate 50 articles data connect to generated category, tags, user, country and city
//   for (let i = 1; i <= 50; i++) {
//     const articles = await prisma.article.create({
//       data: {
//         title: `article-${i}`,
//         content: `article-content-${i}`,
//         slug: `article-${randomString(20)}`,
//         image: '',
//         imageCaption: '',
//         publishStatus: ArticleStatus.PUBLISHED,
//         createdBy: users[randomNumber(7)].id,
//         createdAt: new Date(),
//         updatedAt: new Date(),
//         category: {
//           connect: { id: categories[randomNumber(9)].id },
//         },
//         tags: {
//           connect: { id: tags[randomNumber(9)].id },
//         },
//         user: {
//           connect: { id: users[randomNumber(7)].id },
//         },
//         country: {
//           connect: { id: countries[randomNumber(9)].id },
//         },
//         city: {
//           connect: { id: cities[randomNumber(9)].id },
//         },
//       },
//     });

//     // foreach to generate 1 or 2 subarticle data connect to generated user and article
//     for (let j = 1; j <= randomNumber(2) + 1; j++) {
//       const subArticles = await prisma.article.create({
//         data: {
//           title: `sub-article-${j}`,
//           content: `sub-article-content-${j}`,
//           description: `sub-article-description-${j}`,
//           slug: `sub-article-${randomString(20)}`,
//           image: '',
//           imageCaption: '',
//           publishStatus: ArticleStatus.PUBLISHED,
//           isSubArticle: true,
//           mainArticleId: articles.id,
//           createdBy: adminUser.id,
//           createdAt: new Date(),
//           updatedAt: new Date(),
//           category: {
//             connect: { id: categories[randomNumber(9)].id },
//           },
//           tags: {
//             connect: { id: tags[randomNumber(9)].id },
//           },
//           user: {
//             connect: { id: users[Math.floor(Math.random() * 4)].id },
//           },
//           country: {
//             connect: { id: countries[randomNumber(9)].id },
//           },
//           city: {
//             connect: { id: cities[randomNumber(9)].id },
//           },
//         },
//       });

//       // foreach to generate 5 comments data connect to generated user and article
//       for (let j = 1; j <= 3; j++) {
//         const comments = await prisma.articleComment.create({
//           data: {
//             comment: `comment-${randomString(20)}`,
//             createdBy: adminUser.id,
//             createdAt: new Date(),
//             updatedAt: new Date(),
//             user: {
//               connect: { id: users[Math.floor(Math.random() * 4)].id },
//             },
//             article: {
//               connect: { id: articles.id },
//             },
//           },
//         });

//         // foreach to generate subcomment data connect to generated user and comment
//         for (let k = 1; k <= 2; k++) {
//           const subcomments = await prisma.articleComment.create({
//             data: {
//               comment: `subcomment-${randomString(20)}`,
//               createdBy: adminUser.id,
//               createdAt: new Date(),
//               updatedAt: new Date(),
//               isSubComment: true,
//               mainCommentId: comments.id,
//               user: {
//                 connect: { id: users[Math.floor(Math.random() * 4)].id },
//               },
//               article: {
//                 connect: { id: articles.id },
//               },
//             },
//           });
//         }
//       }
//     }
//   }
// }

// main()
//   .then(async () => {
//     await prisma.$disconnect();
//   })
//   .catch(async (e) => {
//     console.error(e);
//     await prisma.$disconnect();
//     process.exit(1);
//   });
