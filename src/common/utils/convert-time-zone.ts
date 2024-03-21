import * as moment from 'moment';
import * as moment_tz from 'moment-timezone';

export const convertTimeZone = (utc, timezone: string) => {
  return new Date(utc).toLocaleString('en-US', {
    timeZone: timezone,
  });
};

export function getCurrentDateTimeString(timezone: string) {
  const date = moment_tz().tz(timezone);
  const resultDate = moment(date).format('YYYYMMDD');
  return resultDate;
}
