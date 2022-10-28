import { PrismaClient } from '@prisma/client';
import * as argon from 'argon2';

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
