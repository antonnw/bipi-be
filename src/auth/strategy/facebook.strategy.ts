import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-facebook';

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
  constructor() {
    super({
      clientID: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
      callbackURL: process.env.APP_URL + process.env.FACEBOOK_CALLBACK_URL,
      enableProof: true,
      profileFields: ['id', 'emails', 'name'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
    done: (err: any, user: any, info?: any) => void,
  ): Promise<any> {
    const { id, emails, username, name, profileUrl } = profile;

    const user = {
      provider: 'facebook',
      providerId: id,
      email: emails?.values || name?.givenName,
      name: name?.givenName + ' ' + name?.familyName,
      username: username || name?.givenName,
      photo: profileUrl,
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
