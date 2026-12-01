import RequestUtil from '../utils/requestUtils.js';
import logger from '../helpers/logger.js';

export function responseHandler(req, res, next) {
  // res.sendResponse(message, statusCode, data, pagination)
  res.sendResponse = (message = 'OK', statusCode = 200, data = null, pagination = null) => {

    const duration_ms = req.startTime ? Date.now() - req.startTime : null;

    const response = RequestUtil.prepareResponse(
      statusCode,
      message,
      data,
      pagination && Object.keys(pagination).length > 0
        ? pagination
        : undefined,
    );

    logger.info('Response', {
      requestId: res.locals.requestId,
      method: req.method,
      url: req.originalUrl || req.url,
      statusCode: statusCode,
      duration_ms: duration_ms,
      response_data: data,
      message: message,
    });

    return res.status(statusCode).json(response);
  };

  next();
}
