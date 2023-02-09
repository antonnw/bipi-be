import { HttpStatus } from '@nestjs/common';
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from '@prisma/client/runtime';
import * as fs from 'fs';

import { serviceData, getUtcDateTime } from './';

export function errorHandler(activity: string, error: any) {
  console.log({ error });
  if (error instanceof PrismaClientKnownRequestError) {
    // error record  not found
    if (error.code === 'P2025') {
      return serviceData(
        activity,
        HttpStatus.NOT_FOUND,
        null,
        error.meta?.cause,
      );
    }

    if (error.code === 'P2002') {
      return serviceData(
        activity,
        HttpStatus.BAD_REQUEST,
        null,
        'Duplicate value on unique field ' + error.meta?.target,
      );
    }
  }

  if (error instanceof PrismaClientValidationError) {
    logToTextFile(error);
    return serviceData(activity, HttpStatus.BAD_REQUEST, null, error.message);
  }

  if (error.name == 'NotFoundError') {
    return serviceData(activity, HttpStatus.NOT_FOUND, null, error.message);
  }

  logToTextFile(error);

  return serviceData(
    activity,
    HttpStatus.INTERNAL_SERVER_ERROR,
    null,
    error.response ? error.response.message : error,
  );
}

const logToTextFile = (e: any) => {
  const error = {
    '[ErrorDate]': getUtcDateTime(),
    '[ExceptionType]': e.name,
    '[ErrorMesage]': e.message,
    '[StackTrace]': JSON.stringify(e.stack),
  };

  fs.appendFile(
    'error-logs.txt',
    JSON.stringify(error) + '\r\n',
    function (err) {
      if (err) throw err;
    },
  );
};
