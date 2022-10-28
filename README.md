## Description

Bipi Backend using
[Nest](https://github.com/nestjs/nest) framework TypeScript.

## Installation

- clone project
- run `npm install`
- set database url in `.env` file
- run `npm run prisma:migrate`
- run `npm run prisma:seed` to create public user (for non login logger)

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
# generate @prisma/client sync to schema
npm run prisma:generate
```
