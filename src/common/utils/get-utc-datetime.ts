import * as moment from 'moment';

export function getUtcDateTime() {
  const currentUTCDate: string = new Date().toUTCString();
  const formatedCurrentUTCDate: string = moment(currentUTCDate).format(
    'YYYY-MM-DD HH:mm:ss',
  );
  const formatedCurrentUTCDateInDateFormat = new Date(formatedCurrentUTCDate);

  return formatedCurrentUTCDateInDateFormat;
}
