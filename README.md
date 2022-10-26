## Description

Bipi Backend using
[Nest](https://github.com/nestjs/nest) framework TypeScript.

## Installation

modify .env file

- set database url
- set public user uuid (by create new user that represent public user (non login user))
- set jwt env

```bash
npm install
```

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
# generate migration file &  apply migration file to database
npm run prisma:migrate

```
