import * as moment from 'moment';
import { getUtcDateTime } from './get-utc-datetime';

export const convertTimeZone = (utc, timezone: string) => {
  return new Date(utc).toLocaleString('en-US', {
    timeZone: timezone,
  });
};

export function getCurrentDateTimeString() {
  const currentUtcDateTime = getUtcDateTime();
  convertTimeZone(currentUtcDateTime, 'Asia/Jakarta');
  const date = new Date();
  const resultDate = moment(date).format('YYYYMMDD');
  return resultDate;
}
