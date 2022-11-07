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
    errorNotes: null,
  };

  data && (serviceData.res['data'] = data);
  if (error) {
    serviceData.res['error'] = error;

    serviceData.errorNotes = {
      ExceptionType: error.name,
      ErrorMesage: error.message,
      StackTrace: JSON.stringify(error.stack),
    };
  }

  return serviceData;
}
