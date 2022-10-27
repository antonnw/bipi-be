## Description

Bipi Backend using
[Nest](https://github.com/nestjs/nest) framework TypeScript.

## Installation

- clone project
- run `npm install`
- set database url in `.env` file
- run `npm run prisma:migrate` then `npx prisma generate`
- insert user in database use uuid stored in `.env` file with PUBLIC_USER_UUID key

## Running the app

```bash
# development
npm run start

# watch mode
npm run start:dev

# production mode
npm run start:prod

# build
npm run build
```

## Using Prisma

modify schema.prisma

```bash
# generate migration file & apply migration file to database
npm run prisma:migrate
npx prisma generate
```
