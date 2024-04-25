import { INestApplication, ValidationPipe, HttpStatus } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as pactum from 'pactum';

import { AppModule } from 'src/app.module';
// import { PrismaService } from 'src/prisma/prisma.service';

import { LoginDto } from 'src/auth/dto';
// import { CreateBannerDto } from '../src/tidakdipakai-banner-promotions/dto';
import { CreateArticleDto } from 'src/articles/dto';
import { CreateHotelDto } from '../src/hotels/dto';
import { CreateTourismDto } from 'src/tourism/dto';

const authDto: LoginDto = {
  email: 'admin@gmail.com',
  password: '12345678',
  rememberMe: false,
};

describe('App e2e', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
      }),
    );

    await app.init();
    await app.listen(3333);

    // const prisma = app.get(PrismaService);

    // prisma.cleanDatabase();

    pactum.request.setBaseUrl('http://localhost:3333');
  });

  afterAll(() => {
    app.close();
  });

  describe('Auth', () => {
    describe('Signup', () => {
      it('should throw if email empty', () => {
        return pactum
          .spec()
          .post('/auth/register')
          .withBody({
            password: authDto.password,
          })
          .expectStatus(HttpStatus.BAD_REQUEST);
      });

      it('should throw if password empty', () => {
        return pactum
          .spec()
          .post('/auth/register')
          .withBody({
            email: authDto.email,
          })
          .expectStatus(HttpStatus.BAD_REQUEST);
      });

      it('should throw if no body provided', () => {
        return pactum
          .spec()
          .post('/auth/register')
          .expectStatus(HttpStatus.BAD_REQUEST);
      });

      it('should register', () => {
        return pactum
          .spec()
          .post('/auth/register')
          .withBody(authDto)
          .expectStatus(HttpStatus.CREATED);
      });
    });

    describe('Login', () => {
      it('should throw if email empty', () => {
        return pactum
          .spec()
          .post('/auth/login')
          .withBody({
            password: authDto.password,
          })
          .expectStatus(HttpStatus.BAD_REQUEST);
      });

      it('should throw if password empty', () => {
        return pactum
          .spec()
          .post('/auth/login')
          .withBody({
            email: authDto.email,
          })
          .expectStatus(HttpStatus.BAD_REQUEST);
      });

      it('should throw if no body provided', () => {
        return pactum
          .spec()
          .post('/auth/login')
          .expectStatus(HttpStatus.BAD_REQUEST);
      });

      it('should login', () => {
        return pactum
          .spec()
          .post('/auth/login')
          .withBody(authDto)
          .expectStatus(HttpStatus.OK);
      });
    });
  });

  describe('CRUD Banner Promotions', () => {
    const createBannerPromotionRequest: any = {
      image: { filename: 'test.jpg', base64: 'loremipsum' },
      isPublished: true,
    };

    it('should login', () => {
      return pactum
        .spec()
        .post('/auth/login')
        .withBody(authDto)
        .expectStatus(HttpStatus.OK)
        .stores('jwt', 'data.access_token');
    });

    it('should return unauthorized', () => {
      return pactum
        .spec()
        .post('/banner-promotions')
        .expectStatus(HttpStatus.UNAUTHORIZED);
    });

    it('should CREATE Banner Promotion', () => {
      return pactum
        .spec()
        .post('/banner-promotions')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .withBody(createBannerPromotionRequest)
        .expectStatus(HttpStatus.CREATED)
        .stores('id', 'data.id');
    });

    it('should UPDATE Banner Promotion', () => {
      return pactum
        .spec()
        .patch('/banner-promotions/$S{id}')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .withBody({
          ...createBannerPromotionRequest,
          isPublished: false,
        })
        .expectStatus(HttpStatus.OK);
    });

    it('should GET Banner Promotions', () => {
      return pactum
        .spec()
        .get('/banner-promotions')
        .expectStatus(HttpStatus.OK);
    });

    it('should DELETE Banner Promotion', () => {
      return pactum
        .spec()
        .delete('/banner-promotions/$S{id}')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .expectStatus(HttpStatus.OK);
    });
  });

  describe('CRUD Articles', () => {
    const createArticleDto: CreateArticleDto = {
      country: 'Country 1',
      tags: ['Tag 1', 'Tag 2'],
      title: 'Test Title',
      description: 'Test Description',
      descPreview: 'Test Preview Description',
      image: { filename: 'test.jpg', base64: 'loremipsum', imageCaption: '' },
      isPublished: true,
    };

    it('should login', () => {
      return pactum
        .spec()
        .post('/auth/login')
        .withBody(authDto)
        .expectStatus(HttpStatus.OK)
        .stores('jwt', 'data.access_token');
    });

    it('should return unauthorized', () => {
      return pactum
        .spec()
        .post('/articles')
        .expectStatus(HttpStatus.UNAUTHORIZED);
    });

    it('should CREATE article', () => {
      return pactum
        .spec()
        .post('/articles')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .withBody(createArticleDto)
        .expectStatus(HttpStatus.CREATED)
        .withRequestTimeout(10000)
        .stores('id', 'data.id');
    });

    it('should UPDATE article', () => {
      return pactum
        .spec()
        .patch('/articles/$S{id}')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .withBody({
          ...createArticleDto,
          title: 'Updated Title',
        })
        .expectStatus(HttpStatus.OK);
    });

    it('should GET spesific created article', () => {
      return pactum.spec().get('/articles/$S{id}').expectStatus(HttpStatus.OK);
    });

    it('should GET articles', () => {
      return pactum.spec().get('/articles').expectStatus(HttpStatus.OK);
    });

    it('should DELETE article', () => {
      return pactum
        .spec()
        .delete('/articles/$S{id}')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .expectStatus(HttpStatus.OK);
    });
  });

  describe('CRUD Hotel', () => {
    const createHotelDto: CreateHotelDto = {
      userEmail: 'admin@gmail.com',
      country: 'Country 1',
      city: 'City 1',
      name: 'Hotel 1',
      phone1: '081234567890',
      image: { filename: 'test.jpg', base64: 'loremipsum' },
      npwp: '1234567890',
      zipCode: '12321',
      picName: 'picName',
      picPhone: 'picPhone',
      picEmail: 'pic@email.com',
      avgRating: 4,
      basePrice: 100000,
      star: 5,
    };

    it('should login', () => {
      return pactum
        .spec()
        .post('/auth/login')
        .withBody(authDto)
        .expectStatus(HttpStatus.OK)
        .stores('jwt', 'data.access_token');
    });

    it('should return unauthorized', () => {
      return pactum
        .spec()
        .post('/hotels')
        .expectStatus(HttpStatus.UNAUTHORIZED);
    });

    it('should CREATE hotel', () => {
      return pactum
        .spec()
        .post('/hotels')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .withBody(createHotelDto)
        .expectStatus(HttpStatus.CREATED)
        .withRequestTimeout(10000)
        .stores('id', 'data.id');
    });

    it('should UPDATE hotel', () => {
      return pactum
        .spec()
        .patch('/hotels/$S{id}')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .withBody({
          ...createHotelDto,
          name: 'Hotel 1 Updated',
        })
        .expectStatus(HttpStatus.OK);
    });

    it('should GET spesific created hotel', () => {
      return pactum.spec().get('/hotels/$S{id}').expectStatus(HttpStatus.OK);
    });

    it('should GET hotels', () => {
      return pactum.spec().get('/hotels').expectStatus(HttpStatus.OK);
    });

    it('should DELETE hotel', () => {
      return pactum
        .spec()
        .delete('/hotels/$S{id}')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .expectStatus(HttpStatus.OK);
    });
  });

  describe('CRUD Tourism', () => {
    const createTourismDto: CreateTourismDto = {
      userEmail: 'admin@gmail.com',
      country: 'Country 1',
      city: 'City 1',
      name: 'Tourism 1',
      phone1: '081234567890',
      image: { filename: 'test.jpg', base64: 'loremipsum' },
      npwp: '1234567890',
      zipCode: '12321',
      picName: 'picName',
      picPhone: 'picPhone',
      picEmail: 'pic@email.com',
      avgRating: 4,
    };

    it('should login', () => {
      return pactum
        .spec()
        .post('/auth/login')
        .withBody(authDto)
        .expectStatus(HttpStatus.OK)
        .stores('jwt', 'data.access_token');
    });

    it('should return unauthorized', () => {
      return pactum
        .spec()
        .post('/hotels')
        .expectStatus(HttpStatus.UNAUTHORIZED);
    });

    it('should CREATE tourism', () => {
      return pactum
        .spec()
        .post('/tourism')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .withBody(createTourismDto)
        .expectStatus(HttpStatus.CREATED)
        .withRequestTimeout(10000)
        .stores('id', 'data.id');
    });

    it('should UPDATE tourism', () => {
      return pactum
        .spec()
        .patch('/tourism/$S{id}')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .withBody({
          ...createTourismDto,
          name: 'Hotel 1 Updated',
        })
        .expectStatus(HttpStatus.OK);
    });

    it('should GET spesific created tourism', () => {
      return pactum.spec().get('/tourism/$S{id}').expectStatus(HttpStatus.OK);
    });

    it('should GET tourisms', () => {
      return pactum.spec().get('/tourism').expectStatus(HttpStatus.OK);
    });

    it('should DELETE tourism', () => {
      return pactum
        .spec()
        .delete('/tourism/$S{id}')
        .withHeaders({
          Authorization: 'Bearer $S{jwt}',
        })
        .expectStatus(HttpStatus.OK);
    });
  });
});
