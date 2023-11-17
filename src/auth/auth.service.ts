import { Injectable, HttpStatus } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as passwordGenerator from 'generate-password';

import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, LoginProviderDto, RegisterDto } from './dto';
import {
  serviceData,
  getUtcDateTime,
  errorHandler,
  randomString,
} from 'src/common/utils';
import { ConfigEnum } from 'src/common/enum';
import { Traveler } from '@prisma/client';

import { getUsername } from 'src/common/utils';
import * as messages from 'src/common/messages.json';
import { MailService } from 'src/mail/mail.service';
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
    private mail: MailService,
  ) {}

  async login({ email, password }: LoginDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
        include: { traveler: true },
      });

      if (!user) throw 'Credentials incorrect';

      if (!(await bcrypt.compare(password, user.password)))
        throw 'Credentials incorrect';

      return serviceData('Login Success', HttpStatus.OK, {
        access_token: await this.signToken(
          user.id,
          user.email,
          user.username,
          user.isAdmin,
          user.traveler.image,
        ),
      });
    } catch (error) {
      return serviceData('Login Failed', HttpStatus.FORBIDDEN, null, error);
    }
  }

  async register(dto: RegisterDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const IsUsernameExist = await this.isUsernameExist(dto.username);
        const IsEmailExist = await tx.user.findUnique({
          where: { email: dto.email },
        });

        if (IsUsernameExist) {
          return serviceData(
            messages.eng.user['register-user-fail'],
            HttpStatus.BAD_REQUEST,
            { message: 'Username already Exist' },
          );
        }

        if (IsEmailExist) {
          return serviceData(
            messages.eng.user['register-user-fail'],
            HttpStatus.BAD_REQUEST,
            { message: 'Email already Exist' },
          );
        }

        const password = await bcrypt.hash(
          dto.password,
          ConfigEnum.PASSWORD_SALT,
        );

        // if password and confirmPasswiord is not equal then return service data bad request
        if (dto.password !== dto.confirmPassword) {
          return serviceData('Register Failed', HttpStatus.BAD_REQUEST, null, {
            message: 'Password and Confirm Password is not equal!',
          });
        }

        const user = await tx.user.create({
          data: {
            email: dto.email,
            username: dto.username,
            password,
            isTraveler: true,
            createdAt: getUtcDateTime(),
          },
        });

        await tx.traveler.create({
          data: {
            name: dto.name,
            phone: '',
            image: '',
            user: {
              connect: { id: user.id },
            },
            createdAt: getUtcDateTime(),
            createdBy: user.id,
          },
        });

        await tx.userSetting.create({
          data: {
            user: {
              connect: { id: user.id },
            },
            allowEmailNotification: false,
            recommendedReading: false,
            newPostFromBipiStaff: false,
          },
        });

        const ccEmails = [
          { Email: 'anton.nyoto.w@gmail.com', Name: 'Name CC 1' },
          { Email: 'christoforus13@gmail.com', Name: 'Name CC 2' },
        ];
        const bccEmails = [
          { Email: 'woriko2970@soebing.com', Name: 'BCC subject 1' },
          { Email: 'ciwik70081@jybra.com', Name: 'BCC subject 2' },
        ];

        await this.mail.sendEmail(dto.email, dto.name);

        return serviceData('Register Success', HttpStatus.CREATED, {
          access_token: await this.signToken(
            user.id,
            user.email,
            user.username,
            user.isAdmin,
          ),
        });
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

  async loginWithProvider({
    email,
    provider,
    providerId,
    name,
    username,
    photo,
  }: LoginProviderDto) {
    try {
      const emailFromUsername = email.includes('@')
        ? email
        : getUsername(email);

      let formattedUsername: string;
      const usernameExist = await this.isUsernameExist(username);
      if (!usernameExist) {
        formattedUsername = username;
      } else {
        formattedUsername = await this.generateFormattedUsername(username);
      }

      let user = await this.prisma.user.findFirst({
        where: { provider, providerId },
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
          );

        user = await this.prisma.user.create({
          data: {
            email: emailFromUsername,
            username: formattedUsername,
            password: encryptedPassword,
            isTraveler: true,
            createdAt: getUtcDateTime(),
          },
        });

        await this.prisma.traveler.create({
          data: {
            name: name,
            phone: '',
            image: photo || '',
            user: {
              connect: { id: user.id },
            },
            createdAt: getUtcDateTime(),
            createdBy: user.id,
          },
        });

        await this.prisma.userSetting.create({
          data: {
            user: {
              connect: { id: user.id },
            },
            allowEmailNotification: false,
            recommendedReading: false,
            newPostFromBipiStaff: false,
          },
        });

        // TODO: send email to user the password
      }

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          provider,
          providerId,
        },
      });

      return serviceData('Login Success', HttpStatus.OK, {
        access_token: await this.signToken(
          user.id,
          user.email,
          user.username,
          user.isAdmin,
          photo || '',
        ),
      });
    } catch (error) {
      return serviceData('Login Failed', HttpStatus.FORBIDDEN, null, error);
    }
  }

  async signToken(
    userId: string,
    email: string,
    username: string,
    isAdmin: boolean,
    photo?: string,
  ): Promise<string> {
    const payload = {
      id: userId,
      email,
      username,
      is_admin: isAdmin,
      photo,
    };

    const secret = this.config.get('JWT_SECRET');

    const token = await this.jwt.signAsync(payload, {
      expiresIn: this.config.get('JWT_EXPIRES_IN'),
      secret: secret,
    });

    return token;
  }

  async isUsernameExist(username: string) {
    const existingUsername = await this.prisma.user.findUnique({
      where: { username },
    });

    return !!existingUsername;
  }

  async generateFormattedUsername(username: string) {
    let formattedUsername = getUsername(username);
    const randomChar = randomString(8 - getUsername(username).length, true);

    while (await this.isUsernameExist(formattedUsername)) {
      formattedUsername = formattedUsername + randomChar;
    }

    return formattedUsername;
  }
}
