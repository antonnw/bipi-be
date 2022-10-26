import * as moment from 'moment';

export function getUtcDateTime() {
  return new Date(moment().utc().format('YYYY-MM-DD HH:mm:ss'));
}
