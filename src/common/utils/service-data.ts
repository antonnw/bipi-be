export function serviceData(
  activity: string,
  code: number,
  data?: any,
  error?: any,
) {
  const serviceData = {
    activity: activity,
    res: {
      code: code,
      message: activity,
    },
  };

  data && (serviceData.res['data'] = data);
  error && (serviceData.res['error'] = error);

  return serviceData;
}
