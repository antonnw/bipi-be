## Description

Bipi Backend using
[Nest](https://github.com/nestjs/nest) framework TypeScript.

## Installation

- clone project
- create 2 database (1 for dev, 1 for testing(if needed))
- run `npm install`
- set database url in `.env` and `.env.test` file
- To initialize both `dev` and `test database` use command below
  - run `npm run prisma:migrate:all`
  - run `npm run prisma:seed:all`
- To initialize `dev database` use command below
  - run `npm run prisma:migrate:dev`
  - run `npm run prisma:seed:dev`
- To initialize `test database` use command below
  - run `npm run prisma:migrate:test`
  - run `npm run prisma:seed:test`
- to push database in production level use command below
  - run `npm run prisma:db:push`
- set absolute path on test/jest-e2e.json for run testing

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
