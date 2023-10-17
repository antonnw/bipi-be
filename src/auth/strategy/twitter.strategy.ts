import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
// import { Strategy } from 'passport-twitter';
import { Strategy } from '@superfaceai/passport-twitter-oauth2';

@Injectable()
export class TwitterStrategy extends PassportStrategy(Strategy, 'twitter') {
  constructor() {
    super({
      clientID: process.env.TWITTER_CLIENT_KEY,
      clientSecret: process.env.TWITTER_CLIENT_SECRET,
      clientType: 'confidential',
      callbackURL: process.env.APP_URL + process.env.TWITTER_CALLBACK_URL,
      includeEmail: true,
      scope: ['tweet.read', 'users.read'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: any,
    done: (err: any, user: any, info?: any) => void,
  ): Promise<any> {
    const { id, username, displayName, emails, photos } = profile;

    const user = {
      provider: 'twitter',
      providerId: id,
      email: emails?.value || username,
      name: displayName,
      username,
      photo: photos[0]?.value,
    };

    done(null, user);
  }

  async authenticate(req: any, options?: any): Promise<void> {
    if (req.query && req.query.error) {
      // Handle errors from Google OAuth
      return this.fail(req.query.error);
    }
    super.authenticate(req, options);
  }
}
