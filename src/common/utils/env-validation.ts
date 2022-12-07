import * as Joi from '@hapi/joi';

export const envValidationSchema = Joi.object({
  PORT: Joi.number().required(),

  APP_NAME: Joi.string().required(),
  APP_ENV: Joi.string().required(),
  APP_URL: Joi.string().required(),

  DATABASE_URL: Joi.string().required(),

  JWT_SECRET: Joi.string().required(),
  JWT_EXPIRES_IN: Joi.string().required(),

  PATH_BANNER_IMAGE: Joi.string().required(),
  PATH_ARTICLE_IMAGE: Joi.string().required(),
  PATH_HOTEL_IMAGE: Joi.string().required(),
  PATH_TOURISM_IMAGE: Joi.string().required(),
  PATH_TRAVELER_IMAGE: Joi.string().required(),

  GOOGLE_CLIENT_ID: Joi.string(),
  GOOGLE_CLIENT_SECRET: Joi.string(),
  GOOGLE_CALLBACK_URL: Joi.string(),

  FACEBOOK_CLIENT_ID: Joi.string(),
  FACEBOOK_CLIENT_SECRET: Joi.string(),
  FACEBOOK_CALLBACK_URL: Joi.string(),

  TWITTER_CONSUMER_KEY: Joi.string(),
  TWITTER_CONSUMER_SECRET: Joi.string(),
  TWITTER_CALLBACK_URL: Joi.string(),
});
