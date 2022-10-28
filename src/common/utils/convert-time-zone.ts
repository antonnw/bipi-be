export const convertTimeZone = (utc, timezone: string) => {
  return new Date(utc).toLocaleString('en-US', {
    timeZone: timezone,
  });
};
