import { Injectable, HttpStatus } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
// import * as argon from 'argon2';
import * as bcrypt from 'bcrypt';
import * as passwordGenerator from 'generate-password';

import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto';
import { serviceData, getUtcDateTime, errorHandler } from 'src/common/utils';
import * as moment from 'moment';
import { ConfigEnum } from 'src/common/enum';
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async login({ email, password }: LoginDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) throw 'Credentials incorrect';

      if (!(await bcrypt.compare(user.password, password)))
        throw 'Credentials incorrect';

      return serviceData('Login Success', HttpStatus.OK, {
        access_token: await this.signToken(user.id, user.email),
      });
    } catch (error) {
      return serviceData('Login Failed', HttpStatus.FORBIDDEN, null, error);
    }
  }

  // TODO: create userSetting also
  async register(authDto: LoginDto) {
    try {
      const password = await bcrypt.hash(
        authDto.password,
        ConfigEnum.PASSWORD_SALT,
      );

      // const password = await argon.hash(authDto.password);

      const user = await this.prisma.user.create({
        data: {
          email: authDto.email,
          username: moment().utc().format('YYYYMMDDHHmmss'),
          password,
          createdAt: getUtcDateTime(),
        },
      });

      return serviceData('Register Success', HttpStatus.CREATED, {
        access_token: await this.signToken(user.id, user.email),
      });
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          return serviceData(
            'Register Failed',
            HttpStatus.FORBIDDEN,
            null,
            'Credentials taken',
          );
        }
      }

      return errorHandler('Register Failed', error);
    }
  }

  async loginWithProvider({ email, provider, providerId }) {
    try {
      let user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        const randomPassword = passwordGenerator.generate({
            length: 16,
            numbers: true,
            uppercase: true,
            symbols: true,
          }),
          encryptedPassword = await bcrypt.hash(
            randomPassword,
            ConfigEnum.PASSWORD_SALT,
          ); // await argon.hash(randomPassword);

        user = await this.prisma.user.create({
          data: {
            email,
            username: await bcrypt.hash('username', ConfigEnum.PASSWORD_SALT),
            password: encryptedPassword,
            createdAt: getUtcDateTime(),
          },
        });

        // TODO: send email to user the password
      }

      await this.prisma.user.update({
        where: { email },
        data: {
          provider,
          providerId,
        },
      });

      return serviceData('Login Success', HttpStatus.OK, {
        access_token: await this.signToken(user.id, user.email),
      });
    } catch (error) {
      return serviceData('Login Failed', HttpStatus.FORBIDDEN, null, error);
    }
  }

  async signToken(userId: string, email: string): Promise<string> {
    const payload = {
      id: userId,
      email,
    };

    const secret = this.config.get('JWT_SECRET');

    const token = await this.jwt.signAsync(payload, {
      expiresIn: this.config.get('JWT_EXPIRES_IN'),
      secret: secret,
    });

    return token;
  }
}
