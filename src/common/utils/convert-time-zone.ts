export const convertTimeZone = (utc, timezone: string) => {
  return new Date(utc).toLocaleString('en-US', {
    timeZone: timezone,
  });
};

export function getCurrentDateTimeString() {
  const date = new Date();
  return (
    date.getFullYear() +
    (date.getMonth() + 1).toString().padStart(2, '0') +
    date.getDate().toString().padStart(2, '0')
  );
}
