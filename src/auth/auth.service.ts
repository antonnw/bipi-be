import { Injectable, HttpStatus, Inject } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime';
import { JwtOptionsFactory, JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as passwordGenerator from 'generate-password';

// import { PrismaService } from '../prisma/prisma.service';
import {
  ResetPassword,
  LoginDto,
  LoginProviderDto,
  RegisterDto,
  TokenReset,
} from './dto';
import {
  serviceData,
  getUtcDateTime,
  errorHandler,
  randomString,
} from 'src/common/utils';
import { ConfigEnum, MailTemplate } from 'src/common/enum';
import { PrismaClient, Traveler } from '@prisma/client';

import { getUsername } from 'src/common/utils';
import * as messages from 'src/common/messages.json';
import { MailService } from 'src/mail/mail.service';
import e from 'express';

type JwtDecoded = {
  id: string;
  iat: number;
  exp: number;
};
@Injectable()
export class AuthService {
  constructor(
    // private prisma: PrismaService,
    @Inject('bipi') private readonly prisma: PrismaClient,
    private jwt: JwtService,
    private config: ConfigService,
    private mail: MailService,
  ) {}

  async login({ email, password, rememberMe = false }: LoginDto) {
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
          rememberMe,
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

        const template = await this.mail.setEmailTemplate(
          MailTemplate.RegisterMail,
          { userName: dto.name },
        );

        await this.mail.sendEmail(dto.email, dto.name, template);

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
        where: {
          ...(emailFromUsername.includes('@') && {
            OR: [{ email: emailFromUsername }],
          }),
          ...(!emailFromUsername.includes('@') && {
            provider,
            providerId,
          }),
        },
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
    rememberMe = true,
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
      expiresIn: rememberMe ? this.config.get('JWT_EXPIRES_IN') : '1d',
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

  async sendResetPasswordToken(dto: TokenReset) {
    try {
      const isUserExist = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (!isUserExist) {
        return serviceData(
          messages.eng.user['forget-password-failed'],
          HttpStatus.BAD_REQUEST,
          { message: 'User does not exist' },
        );
      }

      const existingToken = isUserExist.tokenResetPassword;
      if (existingToken) {
        const isExistingTokenValid = await this.checkResetToken(existingToken);
        if (isExistingTokenValid) {
          /** Jika token yang ada masih valid, gunakan token tersebut dan kirim ulang email */
          // const template = await this.mail.setEmailTemplate(
          //   MailTemplate.ForgetPasswordMail,
          //   {
          //     userName: isUserExist.username,
          //     url: `${process.env.FE_DOMAIN}reset-password/`,
          //     resetToken: existingToken,
          //     team: process.env.EMAIL_NAME,
          //   },
          // );

          // await this.mail.sendEmail(
          //   isUserExist.email,
          //   isUserExist.username,
          //   template,
          // );

          return serviceData(
            'Token Reset Password Already Sent and Still Valid',
            HttpStatus.OK,
          );
        }
      }

      const resetToken = this.jwt.sign(
        {
          id: isUserExist.id,
        },
        {
          secret: process.env.JWT_SECRET,
          expiresIn: '30min',
        },
      );

      const template = await this.mail.setEmailTemplate(
        MailTemplate.ForgetPasswordMail,
        {
          userName: isUserExist.username,
          url: process.env.FE_DOMAIN + 'reset-password/',
          resetToken,
          team: process.env.EMAIL_NAME,
        },
      );

      /* insert reset token to field */
      await this.prisma.user.update({
        where: { email: dto.email },
        data: {
          tokenResetPassword: resetToken,
        },
      });

      await this.mail.sendEmail(
        isUserExist.email,
        isUserExist.username,
        template,
      );

      return serviceData('Token Reset Password Sent', HttpStatus.CREATED);
    } catch (error) {
      return serviceData(
        'Reset Password Failed',
        HttpStatus.FORBIDDEN,
        null,
        '',
      );
    }
  }

  async resetPassword(dto: ResetPassword, resetToken: string) {
    try {
      const isResetTokenValid = await this.checkResetToken(resetToken);

      if (!isResetTokenValid) {
        return serviceData(
          messages.eng.user['forget-password-failed'],
          HttpStatus.BAD_REQUEST,
          { message: 'Token is expired!' },
        );
      }
      const requestedUser = this.jwt.decode(resetToken);

      const user = await this.prisma.user.findUnique({
        where: { id: requestedUser['id'] },
      });

      /** check if reset token still available */
      if (!user || user.tokenResetPassword !== resetToken) {
        return serviceData(
          messages.eng.user['forget-password-failed'],
          HttpStatus.BAD_REQUEST,
          { message: 'Token is not available!' },
        );
      }

      if (!user) {
        return serviceData(
          messages.eng.user['forget-password-failed'],
          HttpStatus.BAD_REQUEST,
          { message: 'User not found!' },
        );
      }

      if (dto.confirmNewPassword !== dto.newPassword) {
        return serviceData(
          messages.eng.user['forget-password-failed'],
          HttpStatus.BAD_REQUEST,
          { message: 'Confirmation password does not matches' },
        );
      }

      const encryptedPassword = await bcrypt.hash(
        dto.newPassword,
        ConfigEnum.PASSWORD_SALT,
      );

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          password: encryptedPassword,
          tokenResetPassword: null, //delete reset token when success changing password
          updatedAt: getUtcDateTime(),
        },
      });

      return serviceData('Reset Password Success', HttpStatus.OK);
    } catch (error) {
      return serviceData(
        'Reset Password Failed',
        HttpStatus.FORBIDDEN,
        null,
        '',
      );
    }
  }

  async checkResetToken(resetToken: string) {
    try {
      // const validating = await this.jwt.verify(resetToken, {
      //   secret: process.env.JWT_SECRET,
      // });
      // return validating;

      const user = await this.getUserFromToken(resetToken);
      if (!user) return false;

      if (!this.isTokenStoredInDB(user, resetToken)) return false;

      return this.isTokenValid(resetToken);
    } catch (error) {
      return false;
    }
  }

  // Helper function to get user based on token
  private async getUserFromToken(resetToken: string) {
    const decodedToken = this.jwt.decode(resetToken);
    if (!decodedToken) return null;

    const user = await this.prisma.user.findUnique({
      where: { id: decodedToken['id'] },
    });

    return user || null;
  }

  // Helper function to check if the token is the same as in the DB
  private isTokenStoredInDB(user: any, resetToken: string): boolean {
    return user.tokenResetPassword && user.tokenResetPassword === resetToken;
  }

  // Helper function to validate token with JWT
  private isTokenValid(resetToken: string) {
    try {
      return this.jwt.verify(resetToken, { secret: process.env.JWT_SECRET });
    } catch (error) {
      return false;
    }
  }
}
