import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-twitter';

@Injectable()
export class TwitterStrategy extends PassportStrategy(Strategy, 'twitter') {
  constructor(config: ConfigService) {
    super({
      consumerKey: config.get('TWITTER_CONSUMER_KEY'),
      consumerSecret: config.get('TWITTER_CONSUMER_SECRET'),
      callbackURL: config.get('APP_URL') + config.get('TWITTER_CALLBACK_URL'),
      includeEmail: true,
      passReqToCallback: true,
      scope: ['email'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: any,
    done: (err: any, user: any, info?: any) => void,
  ): Promise<any> {
    console.log('LOG TWITTER');
    console.log({ profile });
    const { id } = profile;

    const user = {
      provider: 'twitter',
      providerId: id,
      // email: emails[0].value,
    };

    done(null, user);
  }
}
