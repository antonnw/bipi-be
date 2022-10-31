import { Injectable, HttpStatus } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon from 'argon2';

import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto';
import { serviceData, getUtcDateTime } from 'src/common/utils';
import { Role } from 'src/common/enum';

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
      if (!(await argon.verify(user.password, password)))
        throw 'Credentials incorrect';

      delete user.password;
      return serviceData('Login Success', HttpStatus.OK, {
        access_token: await this.signToken(user.id, user.email),
      });
    } catch (error) {
      return serviceData('Login Failed', HttpStatus.FORBIDDEN, null, error);
    }
  }

  async register(authDto: LoginDto) {
    try {
      const password = await argon.hash(authDto.password);

      const user = await this.prisma.user.create({
        data: {
          email: authDto.email,
          // role: Role.MEMBER,
          password,
          createdAt: getUtcDateTime(),
        },
      });

      delete user.password;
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

      return serviceData(
        'Register Failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
        null,
        error,
      );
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
